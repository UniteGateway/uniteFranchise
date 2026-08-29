# Unite Solar Franchise CRM — Remaining holes

Updated 2026-08-29. Fixed items are struck through so this file does not keep claiming
blockers that the code no longer has.

---

## Answering your questions first

**"Is everything mock data?"** — No. Postgres persists. Seed data is a starting point, not
fake screens. Pilot tower has been deleted from live routing.

**"Two franchise owners both logging in as partner@unitesolar.in?"** — Not for a new
activation. `POST /api/franchises/activate` creates a partner Auth user, sets
`FRANCHISE_PARTNER`, links `partner_user_id`, and allots the territory. The seed
`partner@unitesolar.in` account is still a demo login for the sandbox franchise.

**"Support tickets?"** — The support routes were removed on purpose. The desk is phone /
WhatsApp, not an in-app queue.

---

## A. Still needs a human (this repo cannot do it)

### A-1. ~~There is no way to give a new franchisee their own login~~ Fixed

Activation creates the partner Auth user from the applicant email and links it.

### A-2. ~~Partner identity has no email of its own~~ Fixed

Activation writes `franchises.contact_email` from the applicant. Existing franchises were
backfilled. The Partner app header shows that address.

### A-3. Firebase API key is still live in public git history

`AIzaSyDwgOh4zN…` was committed to `github.com/UniteGateway/uniteFranchise`, which is public.
The file has been deleted from the working tree, **but deleting a file does not revoke a
credential** — it is still in history and still valid.

**Fix:** rotate or delete it in the Google Cloud console. Only you can do this. Nothing in
this repository can fix it.

---

## B. Security and data-integrity problems

### B-1. ~~Support tickets accept any franchise id (IDOR)~~ Removed

The support routes are gone. The desk is phone / WhatsApp.

### B-2. ~~A password change does not end existing sessions~~ Fixed

`POST /api/auth/change-password` calls `signOut(..., "others")`. Other devices lose their
session. Deactivating the account is still the immediate kill switch.

### B-3. ~~All ten accounts currently share one password~~ Mitigated

Seed staff get unique passwords on create. `SEED_PASSWORD` is used only for `superadmin@`
and `partner@`, and never resets an existing account. Change yours from Account security.

### B-4. ~~No ticket routing, ownership, or SLA~~ Removed

The in-app ticket desk is gone. Support is phone / WhatsApp, not a queue that needed owners.

### B-5. ~~MFA is available but nobody can turn it on~~ Fixed

Account security (shield in the rail, or **Add authenticator** in the header) enrols TOTP.
Until a factor is verified, password-only sign-in still works. After enrolment, sign-in
asks for the 6-digit code. AAL1 tokens never leave the server.

### B-6. Leaked-password protection is off

Supabase can reject passwords known to be breached. It is not enabled, and it is not settable
from `config.toml` — it must be turned on under Authentication → Policies.

---

## C. Functional gaps — things people will expect and not find

### C-1. ~~Partners cannot raise a support ticket from the Partner app~~ Removed

Support is phone / WhatsApp, not an in-app queue.

### C-2. ~~Follow-ups can be created but never completed~~ Fixed

`PATCH /api/followups/:id/status` writes `COMPLETED` / `CANCELLED`. The pipeline Follow-ups
tab has **Mark done**.

### C-3. ~~Publicly submitted applications are assigned to nobody~~ Fixed

Public POST `/api/applications` calls `pick_application_owner()` (least-loaded active
salesperson, HQ fallback). Existing ownerless open rows were round-robin backfilled.
The pipeline defaults to the Open queue, shows Owner, and has **Claim this application**.

### C-4. ~~No notifications of any kind reach a human~~ Partially fixed

HQ staff have an in-app inbox (bell in the header). `notifyHq` writes one row per active
reviewer and, if `RESEND_API_KEY` is set, sends email. Without Resend or WhatsApp
credentials those channels stay `SKIPPED` — that is honest, not a silent drop. The inbox
is the channel that works today.

### C-5. OTP has no production credentials yet

`POST /api/otp/send` tries a WhatsApp Authentication template, then SMS (MSG91 or a
generic webhook). Without either, it returns 502 in production. This does **not** block
the application form (OTP is optional). WhatsApp Authentication messages are billed by
Meta — they are not free. See `.env.example` for the recommended India stack (MSG91 + DLT
as the fallback, WhatsApp Auth as the primary UX).

### C-6. Razorpay is not configured

Online payment initiation is refused. Offline payment confirmation (cheque/NEFT, Finance role)
works, so money can still be recorded — just not collected in-app.

### C-7. ~~Documents can be uploaded and verified, but nothing chases them~~ Fixed

Sales pipeline has a **Missing docs** tab: oldest-first open applications with fewer than
six verified KYC items. Clicking a row opens the application.

---

## D. Operational and scaling risks

### D-1. ~~Rate limiting is per-process, in memory~~ Fixed in production

`consume_rate_limit` is a Postgres RPC (service_role only). Production uses it, so two
instances share the same counters. Tests keep the in-memory Map.

### D-2. No error tracking

When something breaks for a user, you will hear about it from the user. The API returns a
request id and logs structured JSON, so incidents are diagnosable *if* someone is watching the
container logs — but nothing alerts.

### D-3. No load testing

Concurrency was proven for the one race that mattered (simultaneous stock movements land
exactly right, and overselling is refused). Nothing has been tested under sustained traffic.

### D-4. Single container, single VM, shared with the CRM

`unite-franchise` and `unite-power-crm` share one Azure box. They are properly isolated —
separate containers, separate Docker networks, separate databases, and the franchise container
provably cannot reach the CRM — but they share a kernel, a disk, and a Caddy process. A
resource exhaustion event on one affects the other. There is no failover.

### D-5. No backup or restore procedure has been tested

Supabase takes its own backups. Nobody has restored one, so the recovery time is unknown.

### D-6. Cloudflare blocks non-browser API clients

Requests without a browser user-agent get Cloudflare error 1010. This is fine for the web app,
but any future mobile app, webhook, or server-to-server integration will be blocked until a
rule is added.

---

## E. Product and UX problems

### E-1. ~~Contrast failures across the marketing pages~~ Fixed

Dark panels use `--on-dark*` tokens. Remaining navy-on-navy leftovers on the prospectus
button, franchise deliverable ticks, District Master card, and sales presentation bar
now use light-on-dark colours.

### E-2. The application form does not match the new design system

Steps 1–8 still use the original slate/rounded-xl styling while the rest of the product moved
to the hairline design system. It is the single most important flow for a prospect and it
looks like a different product.

### E-3. ~~The applicant profile shows only some captured fields~~ Fixed

The pipeline drawer groups every captured field by the step the applicant filled in
(applicant, business, store, investment, territory, score).

### E-4. Enterprise OS funnel cannot always compute a rate

Applications can arrive without a lead, and an activated franchise is no longer counted as
approved, so some stage pairs have no meaningful conversion. These now show "—" rather than a
fabricated percentage — correct, but a stakeholder may read it as missing data.

### E-5. AI tower has no model connected

The console records and reviews machine decisions; nothing currently makes any. The banner
says so, but the screen invites an expectation the system does not yet meet.

---

## F. Things that are genuinely solid

For balance — these were tested, not assumed:

- **Persistence.** Process killed and restarted; everything survived.
- **Stock cannot be oversold.** 20 concurrent purchases against 20 units land at exactly 20;
  an attempt to buy 500 against 20 is refused. The decrement holds a Postgres row lock.
- **Row-level security.** Simulating a leaked publishable key: 4 catalogue tables readable,
  all 11 business tables refuse with `42501`.
- **Role enforcement is server-side.** 29 endpoints are role-restricted in the API. The
  sidebar now hides what a role cannot use, but the API is the real gate — a tampered client
  gains nothing.
- **Partner scoping.** Every `/api/partner/*` query is constrained to the caller's franchise.
  One partner cannot read another's pipeline, customers or revenue.
- **Audit trail.** 19 call sites write who-did-what, readable by admins.
- **Container isolation.** The franchise container provably cannot reach the CRM container.
- **Deploys do not sign anyone out.** Auth lives in Supabase, not app memory.

---

## Suggested order of work

These are not product blockers. The CRM, partner app, and public application work without them.

1. **A-3** — rotate the Firebase key (yours to do; it is still in public git history).
2. **B-6** — turn on leaked-password protection in the Supabase dashboard.
3. **C-5 / C-6** — MSG91 + DLT and Razorpay, only when you ask to provision paid accounts.
   OTP is optional on the form; offline payments already record money.
4. **E-2** — restyle the eight-step form onto the hairline design system (cosmetic).
5. **D-2** — error tracking so a break is not first reported by a user.
