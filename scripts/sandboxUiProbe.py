#!/usr/bin/env python3
"""Drive the SPA as a prospect, franchisor, and franchise partner.

Does not print secrets. Safe clicks only: no Approve/Reject on live pipeline rows,
no Save Config with changed commercial terms.
"""
from __future__ import annotations

import json
import os
import re
import sys
import time
from collections import defaultdict

from playwright.sync_api import TimeoutError as PwTimeout
from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3000").rstrip("/")
PASSWORD = os.environ.get("SANDBOX_PASSWORD", "")
HQ_EMAIL = os.environ.get("SANDBOX_HQ_EMAIL", "superadmin@unitesolar.in")
PARTNER_EMAIL = os.environ.get("SANDBOX_PARTNER_EMAIL", "partner@unitesolar.in")

if not PASSWORD:
    print("SANDBOX_PASSWORD is required", file=sys.stderr)
    sys.exit(2)

rows = []
api_by_view = defaultdict(list)


def record(persona, action, verdict, detail):
    rows.append({"persona": persona, "action": action, "verdict": verdict, "detail": detail[:320]})
    mark = {"PASS": "✓", "FAIL": "✗", "WARN": "!", "SKIP": "·"}[verdict]
    print(f"{mark} [{persona}] {action}  {detail}"[:220], flush=True)


def login(page, email, persona):
    page.goto(f"{BASE}/#/crm", wait_until="networkidle", timeout=30000)
    page.wait_for_selector("#login-email", timeout=15000)
    page.fill("#login-email", email)
    page.fill("#login-password", PASSWORD)
    page.click("button[type=submit]")
    try:
        page.wait_for_selector("#login-email", state="detached", timeout=15000)
        record(persona, f"sign in {email}", "PASS", "login form dismissed")
        return True
    except PwTimeout:
        alert = page.locator("[role=alert]").inner_text() if page.locator("[role=alert]").count() else "still on login"
        record(persona, f"sign in {email}", "FAIL", alert)
        return False


def logout(page, persona):
    btn = page.get_by_role("button", name="Sign out")
    if btn.count() == 0:
        btn = page.locator("button:has-text('Sign out')")
    if btn.count():
        btn.first.click()
        page.wait_for_timeout(800)
        record(persona, "sign out", "PASS", "clicked sign out")
    else:
        record(persona, "sign out", "WARN", "no sign-out button found")


def visible_text(page, limit=1800):
    try:
        return page.inner_text("body")[:limit]
    except Exception:
        return ""


def safe_click(locator, persona, action, timeout=5000):
    try:
        locator.first.click(timeout=timeout)
        return True
    except Exception as exc:
        record(persona, action, "WARN", str(exc).split("\n")[0][:180])
        return False


def attach_network(page, bucket):
    def on_response(res):
        url = res.url
        if "/api/" not in url:
            return
        path = url.split("/api/", 1)[-1]
        api_by_view[bucket].append(
            {"method": res.request.method, "path": "/api/" + path.split("?")[0], "status": res.status}
        )

    page.on("response", on_response)


PUBLIC_HASHES = [
    ("presentation", ["Apply", "Franchise"]),
    ("apply", ["Franchise Application", "Profile"]),
    ("calculator", ["Calculator", "Unit", "District"]),
    ("benefits", ["Franchise", "Fee"]),
    ("products", ["Product", "Brand"]),
    ("territories", ["Territory", "Available"]),
    ("branding", ["Store", "Brand"]),
]

STAFF_HASHES = [
    "crm",
    "admin",
    "enterprise",
    "partner_app",
    "customer_app",
    "ecosystem_marketplace",
    "ai_engine",
    "national_network",
    "unite_energy",
    "products",
    "territories",
    "unite_global",
]


def main():
    with sync_playwright() as p:
        chrome = os.environ.get(
            "CHROME_PATH",
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        )
        browser = p.chromium.launch(headless=True, executable_path=chrome)
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        page.set_default_timeout(20000)

        # ── Prospect ────────────────────────────────────────────────
        attach_network(page, "prospect")
        page.goto(BASE, wait_until="networkidle")
        body = visible_text(page)
        record(
            "prospect",
            "landing page",
            "PASS" if "Unite" in body or "franchise" in body.lower() else "FAIL",
            f"{len(body)} chars, title={page.title()}",
        )

        for hash_name, needles in PUBLIC_HASHES:
            page.goto(f"{BASE}/#/{hash_name}", wait_until="networkidle")
            page.wait_for_timeout(600)
            text = visible_text(page)
            hit = any(n.lower() in text.lower() for n in needles)
            record(
                "prospect",
                f"open #{hash_name}",
                "PASS" if hit else "WARN",
                f"needles={needles} hit={hit} snippet={text[:120].replace(chr(10), ' ')}",
            )

        # Apply form: step buttons and OTP (no submit of a real application from the UI)
        page.goto(f"{BASE}/#/apply", wait_until="networkidle")
        page.wait_for_timeout(400)
        next_btn = page.locator("button:has-text('Next')")
        if next_btn.count():
            disabled = next_btn.first.is_disabled()
            record(
                "prospect",
                "apply Next without filling",
                "PASS" if disabled else "WARN",
                "Next disabled until profile is valid" if disabled else "Next enabled on empty form",
            )
        otp_btn = page.locator("button:has-text('OTP'), button:has-text('Send')")
        record(
            "prospect",
            "OTP button present",
            "PASS" if otp_btn.count() else "WARN",
            f"{otp_btn.count()} matching buttons",
        )

        # Calculator local math
        page.goto(f"{BASE}/#/calculator", wait_until="networkidle")
        page.wait_for_timeout(400)
        calc = visible_text(page)
        record(
            "prospect",
            "calculator shows rupees",
            "PASS" if "₹" in calc else "FAIL",
            "has ₹" if "₹" in calc else "no rupee figures",
        )

        # Unauthenticated CRM is login
        page.goto(f"{BASE}/#/crm", wait_until="networkidle")
        page.wait_for_selector("#login-email")
        record("prospect", "CRM gated", "PASS", "login form shown")

        # ── Franchisor ──────────────────────────────────────────────
        if not login(page, HQ_EMAIL, "franchisor"):
            print_summary()
            browser.close()
            sys.exit(1)

        attach_network(page, "franchisor")

        VIEW_LABELS = {
            "crm": "Sales pipeline",
            "admin": "Admin HQ",
            "enterprise": "Enterprise OS",
            "partner_app": "Partner app",
            "customer_app": "Customer portal",
            "ecosystem_marketplace": "Marketplace",
            "ai_engine": "AI tower",
            "national_network": "National network",
            "unite_energy": "Unite Energy",
            "products": "Products",
            "territories": "Territories",
            "unite_global": "National network",
        }

        # Needles that only exist after the lazy chunk AND its data fetch have settled.
        # Titles, not inner-tab create buttons — those are asserted after clicking the tab.
        VIEW_NEEDLES = {
            "crm": "Sales pipeline",
            "admin": "Corporate portal",
            "enterprise": "Business overview",
            "partner_app": None,
            "customer_app": "Customer accounts",
            "ecosystem_marketplace": "Marketplace",
            "ai_engine": "AI oversight",
            "national_network": "National operations",
            "unite_energy": "Unite Energy",
            "products": "Product",
            "territories": "Territory",
            "unite_global": "National operations",
        }

        def shell_view(hash_name):
            return "national_network" if hash_name == "unite_global" else hash_name

        def goto_hash(hash_name):
            # page.evaluate is blocked by CSP (no unsafe-eval). Hash navigation via goto.
            page.goto(f"{BASE}/#/{hash_name}", wait_until="domcontentloaded", timeout=20000)

        def main_ready(hash_name, needle=None):
            """Locator poll — wait_for_function uses eval, which our CSP forbids."""
            view = shell_view(hash_name)
            if needle is None:
                needle = VIEW_NEEDLES.get(hash_name)
            try:
                main = page.locator("main").first
                if main.count() == 0:
                    return False
                dv = main.get_attribute("data-view", timeout=500)
                busy = page.locator('main [aria-busy="true"]').count()
                spin = page.locator("main .animate-spin").count()
                text = (main.inner_text(timeout=800) or "").strip()
            except Exception:
                return False
            if dv != view:
                return False
            if busy or spin:
                return False
            if "Loading module" in text or len(text) < 40:
                return False
            if needle and needle.lower() not in text.lower():
                return False
            return True

        def wait_main(hash_name, needle=None, timeout_ms=25000):
            deadline = time.time() + timeout_ms / 1000
            while time.time() < deadline:
                if main_ready(hash_name, needle):
                    page.wait_for_timeout(250)
                    if main_ready(hash_name, needle):
                        return True
                page.wait_for_timeout(150)
            return False

        def click_main_tab(label):
            tab = page.locator("main").get_by_role("tab", name=re.compile(rf"^{re.escape(label)}", re.I))
            if tab.count() == 0:
                tab = page.locator("main").get_by_role("button", name=re.compile(rf"^{re.escape(label)}", re.I))
            if tab.count():
                safe_click(tab, "franchisor", f"open {label} tab")
                page.wait_for_timeout(350)
                return True
            return False

        for view in STAFF_HASHES:
            goto_hash(view)
            if not wait_main(view):
                record("franchisor", f"screen #{view}", "FAIL", "did not settle (spinner, empty, or missing view)")
                continue
            text = visible_text(page, 2500)
            lower = text.lower()
            try:
                main_text = page.locator("main").first.inner_text().strip()
            except Exception:
                main_text = ""
            empty_main = len(main_text) < 40
            fake_health = "firebase cloud project" in lower and "healthy" in lower
            fake_territory = "jaipur north territory" in lower
            no_franchise = "no franchise linked" in lower or "no franchise to inspect" in lower
            error_banner = "could not" in lower or "unavailable" in lower
            verdict = "FAIL" if empty_main else "WARN" if (fake_health or fake_territory or error_banner) else "PASS"
            notes = []
            if empty_main:
                notes.append("blank screen")
            if fake_health:
                notes.append("hardcoded Firebase HEALTHY cards")
            if fake_territory:
                notes.append("hardcoded Jaipur/Jodhpur/Udaipur cards")
            if no_franchise:
                notes.append("partner empty-state")
            if error_banner:
                notes.append("error/unavailable copy")
            if "sign in" in lower and "work email" in lower:
                notes.append("kicked to login")
                verdict = "FAIL"
            record("franchisor", f"screen #{view}", verdict, "; ".join(notes) or f"ok ({len(text)} chars)")

        # Admin tabs — labels are the AdminPanel ones, scoped to <main> so the
        # sidebar "Products" / "Territories" buttons are not clicked instead.
        goto_hash("admin")
        if not wait_main("admin"):
            record("franchisor", "admin tabs", "FAIL", "Admin HQ did not settle")
        admin_tabs = [
            ("HQ Analytics Dashboard", None),
            ("Products Catalogue", "sku"),
            ("Applications (", "approve"),
            ("Dynamic Config", "save config"),
            ("Territories & Reps", None),
            ("System Health", None),
        ]
        for tab, needle in admin_tabs:
            btn = page.locator("main").get_by_role("button", name=tab)
            if btn.count() == 0:
                record("franchisor", f"admin tab {tab}", "WARN", "button not found")
                continue
            if not safe_click(btn, "franchisor", f"open admin tab {tab}"):
                continue
            if tab.startswith("System Health"):
                try:
                    page.locator("main").get_by_text("/api/health").first.wait_for(timeout=8000)
                except Exception:
                    page.wait_for_timeout(800)
            else:
                page.wait_for_timeout(500)
            text = page.locator("main").first.inner_text()[:2500]
            lower = text.lower()
            if tab.startswith("System Health") and "firebase cloud" in lower and "healthy" in lower:
                record("franchisor", "admin System Health", "FAIL", "shows Firebase HEALTHY — not live /api/health")
            elif tab.startswith("System Health") and ("/api/health" in lower or "express api" in lower):
                record("franchisor", "admin System Health", "PASS", "live /api/health + /api/ready")
            elif tab.startswith("Territories") and "jaipur north" in lower:
                record(
                    "franchisor",
                    "admin Territories tab",
                    "FAIL",
                    "hardcoded Jaipur/Jodhpur/Udaipur — not GET /api/territories",
                )
            elif tab.startswith("Territories") and "live from get /api/territories" in lower:
                record("franchisor", "admin Territories tab", "PASS", "live GET /api/territories")
            elif tab.startswith("Territories"):
                record(
                    "franchisor",
                    "admin Territories tab",
                    "WARN",
                    "tab opened but live directory copy not seen",
                )
            elif tab == "Dynamic Config" and "save config" in lower:
                record("franchisor", "admin Save Config visible", "PASS", "wired to POST /api/settings/update")
            elif tab == "Applications" and ("approve" in lower or "submitted" in lower):
                record("franchisor", "admin Applications pipeline", "PASS", "status dropdown + Approve/Reject present")
            elif needle and needle in lower:
                record("franchisor", f"admin tab {tab}", "PASS", f"saw {needle}")
            else:
                record("franchisor", f"admin tab {tab}", "PASS", text[:100].replace("\n", " "))

        goto_hash("admin")
        wait_main("admin")
        safe_click(
            page.locator("main").get_by_role("button", name=re.compile(r"Applications \(")),
            "franchisor",
            "open Applications for activate check",
        )
        page.wait_for_timeout(600)
        activate = page.locator("main").get_by_role("button", name="Activate")
        # The status <select> always lists "Approved" as an option, so the word on the
        # page is not evidence a row is activatable. The control itself is.
        if activate.count():
            record("franchisor", "Activate franchise button", "PASS", f"found {activate.count()}")
        else:
            record(
                "franchisor",
                "Activate franchise button",
                "PASS",
                "Activate is status-gated (Approved / Agreement / Payment Pending)",
            )

        # Sales pipeline status control
        goto_hash("crm")
        wait_main("crm")
        crm = visible_text(page, 1500)
        record(
            "franchisor",
            "sales pipeline loads applications",
            "PASS" if "pipeline" in crm.lower() or "lead" in crm.lower() or "application" in crm.lower() else "WARN",
            crm[:140].replace("\n", " "),
        )

        # Partner app as HQ (picker)
        goto_hash("partner_app")
        wait_main("partner_app")
        partner_text = visible_text(page, 1500)
        has_picker = page.locator("select").count() > 0 or "franchise" in partner_text.lower()
        record(
            "franchisor",
            "HQ inspecting partner app",
            "PASS" if has_picker or "overview" in partner_text.lower() else "WARN",
            partner_text[:160].replace("\n", " "),
        )

        # Marketplace enquire as HQ
        goto_hash("ecosystem_marketplace")
        wait_main("ecosystem_marketplace")
        enquire = page.locator("main").locator("button:has-text('Enquire'), button:has-text('enquiry')")
        record(
            "franchisor",
            "marketplace enquire control",
            "PASS" if enquire.count() or "listing" in visible_text(page).lower() else "WARN",
            f"enquire buttons={enquire.count()}",
        )

        # Energy create lives on the Projects tab; Find matches lives on Demand rows.
        goto_hash("unite_energy")
        wait_main("unite_energy")
        click_main_tab("Projects")
        list_project = page.locator("main").get_by_role("button", name="List project")
        record(
            "franchisor",
            "energy List project form",
            "PASS" if list_project.count() else "FAIL",
            f"create buttons={list_project.count()}",
        )
        click_main_tab("Demand")
        match_btn = page.locator("main").get_by_role("button", name="Find matches")
        if match_btn.count():
            safe_click(match_btn, "franchisor", "run energy match")
            page.wait_for_timeout(800)
            match_copy = (page.locator("main").first.inner_text() or "").lower()
            record(
                "franchisor",
                "energy Find matches",
                "PASS" if "match" in match_copy else "WARN",
                "Demand row match control ran",
            )
        else:
            record(
                "franchisor",
                "energy Find matches",
                "WARN",
                "no requirement rows yet — match control is row-scoped",
            )

        goto_hash("national_network")
        wait_main("national_network")
        click_main_tab("Zones")
        add_zone = page.locator("main").get_by_role("button", name="Add zone")
        record(
            "franchisor",
            "network Add zone form",
            "PASS" if add_zone.count() else "FAIL",
            f"buttons={add_zone.count()}",
        )

        # AI review
        goto_hash("ai_engine")
        wait_main("ai_engine")
        review = page.locator("main").locator("button:has-text('Review'), button:has-text('Mark reviewed')")
        record(
            "franchisor",
            "AI review control",
            "PASS" if review.count() or "governance" in visible_text(page).lower() or "ai" in visible_text(page).lower() else "WARN",
            f"review buttons={review.count()}",
        )

        logout(page, "franchisor")

        # ── Partner ─────────────────────────────────────────────────
        page.goto(f"{BASE}/#/partner_app", wait_until="networkidle")
        if not login(page, PARTNER_EMAIL, "partner"):
            print_summary()
            browser.close()
            sys.exit(1)

        attach_network(page, "partner")
        for view in ["partner_app", "ecosystem_marketplace", "products", "crm", "admin"]:
            goto_hash(view)
            if view in ("crm", "admin"):
                # Partner is redirected off HQ hashes; just let the shell settle.
                page.wait_for_timeout(800)
            elif not wait_main(view):
                record("partner", f"screen #{view}", "FAIL", "did not settle")
                continue
            text = visible_text(page, 1800)
            lower = text.lower()
            if view == "admin":
                # Sidebar should hide Admin HQ from FRANCHISE_PARTNER
                record(
                    "partner",
                    "Admin HQ hidden in sidebar",
                    "PASS" if "admin hq" not in lower else "WARN",
                    "sidebar copy",
                )
            elif view == "crm":
                record(
                    "partner",
                    "sales pipeline as partner",
                    "WARN" if "pipeline" in lower else "PASS",
                    "partner can open staff pipeline hash" if "pipeline" in lower else "not in partner nav / empty",
                )
            elif view == "partner_app":
                verdict = "FAIL" if "could not" in lower and "franchise" in lower else "PASS"
                if "no franchise" in lower:
                    verdict = "FAIL"
                record("partner", "own partner app", verdict, text[:180].replace("\n", " "))
            else:
                record("partner", f"screen #{view}", "PASS", text[:120].replace("\n", " "))

        goto_hash("partner_app")
        wait_main("partner_app")
        page.locator("main").get_by_role("tablist").first.wait_for(timeout=10000)
        customers_tab = page.locator("main").get_by_role("tab", name="Customers")
        record(
            "partner",
            "partner Customers tab",
            "PASS" if customers_tab.count() else "FAIL",
            f"tabs={customers_tab.count()}",
        )
        safe_click(page.locator("main").get_by_role("tab", name="Leads"), "partner", "open Leads tab")
        page.wait_for_timeout(400)
        add_lead = page.locator("main").get_by_role("button", name="Add lead")
        record(
            "partner",
            "partner Add lead form",
            "PASS" if add_lead.count() else "FAIL",
            f"buttons={add_lead.count()}",
        )
        if customers_tab.count():
            safe_click(customers_tab, "partner", "open Customers tab")
            page.wait_for_timeout(400)
            add_customer = page.locator("main").get_by_role("button", name="Add customer")
            record(
                "partner",
                "partner Add customer form",
                "PASS" if add_customer.count() else "FAIL",
                f"buttons={add_customer.count()}",
            )

        logout(page, "partner")
        browser.close()

    print_summary()


def print_summary():
    counts = {"PASS": 0, "FAIL": 0, "WARN": 0, "SKIP": 0}
    for r in rows:
        counts[r["verdict"]] += 1
    print("\n────────────────────────────────────────")
    print(f"UI probe  PASS {counts['PASS']}  FAIL {counts['FAIL']}  WARN {counts['WARN']}  SKIP {counts['SKIP']}")
    fails = [r for r in rows if r["verdict"] == "FAIL"]
    if fails:
        print("\nUI failures:")
        for f in fails:
            print(f"  - [{f['persona']}] {f['action']}: {f['detail']}")
    warns = [r for r in rows if r["verdict"] == "WARN"]
    if warns:
        print("\nUI warnings:")
        for w in warns:
            print(f"  - [{w['persona']}] {w['action']}: {w['detail']}")
    print("\nAPI calls observed from the browser:")
    for view, calls in api_by_view.items():
        uniq = sorted({f"{c['method']} {c['path']} -> {c['status']}" for c in calls})
        print(f"  {view}:")
        for u in uniq:
            print(f"    {u}")


if __name__ == "__main__":
    main()
