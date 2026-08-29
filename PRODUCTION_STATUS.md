# Production Status

**Last verified:** 29 August 2026
**Verified by:** running the checks below, not by assertion.

This file replaces `TEST_RESULTS.md` and `PRODUCTION_SIGNOFF.md`, which claimed 168
passing tests, deployed Firestore rules, and an approved production go-live. None of that
was true: the repository contained no tests, and the Firestore layer they referenced has
since been removed entirely. Documents that assert an unearned signoff are worse than no
documents, so they were deleted rather than amended.

## How to reproduce every claim here

```bash
npm install
npm run lint      # TypeScript, including server.ts and scripts/
npm run test      # vitest; count is whatever the suite prints, not a remembered number
npm run build     # client + server bundles
```

## What is verified

| Area | State | Evidence |
|---|---|---|
| TypeScript | Clean | `npm run lint` — 0 errors across `src/`, `server.ts`, `scripts/` |
| Test suite | passing | `npm run test` |
| Build | Clean | `npm run build` |
| Migrations | Applied to the live project | `migration list --linked` shows local == remote |
| Supabase advisors | 1 WARN, 0 errors | leaked-password protection (dashboard toggle) |
| RLS | Enabled on all 34 public tables | asserted in CI, fails the build otherwise |
| Client grants | Limited to 6 tables | asserted in CI, fails the build otherwise |
| Stock concurrency | No lost updates | 20 parallel movements land at exactly 20 |
| Payment replay | Blocked | duplicate `gateway_payment_id` rejected by unique index |
| Dependency audit | No known vulnerabilities | `npm audit --omit=dev` |

### What the tests cover

- **`caseMap`** — camel/snake conversion, jsonb key preservation, and that `pickSnake`
  refuses fields it was not told to allow (the guard against role escalation via request
  body).
- **`scoring`** — dimension caps, the breakdown summing to the reported total, category
  boundaries at 75 and 50, and en-dash/hyphen equivalence in investment ranges.
- **`adapters`** — every pipeline status round-tripping between UI label and database code,
  score-breakdown key alignment with the scoring engine, photo-slot mapping.
- **`solarDesign`** — PM Surya Ghar subsidy tiers at their boundaries, roof feasibility,
  panel count derivation, tariff sensitivity.
- **`middleware`** — rate limit windows and failure-only counting, CORS allowlist
  behaviour, CSP contents, and that a 500's internal message is suppressed in production.
- **`api`** — 11 protected routes refusing anonymous callers, role guards refusing the
  wrong role, deactivated accounts refused despite a valid token, public routes staying
  public, and rate limiting engaging on login and OTP.

## Security posture

| Control | Status |
|---|---|
| CORS | Origin allowlist from config. No wildcard. |
| Security headers | CSP, HSTS in production, `X-Frame-Options: DENY`, nosniff, Referrer-Policy, Permissions-Policy |
| Rate limiting | Postgres `consume_rate_limit` in production (shared across instances). In-process Map in `NODE_ENV=test`. Login is failure-counted. |
| Input validation | Zod schemas on auth, OTP, users, leads, payments, applications. Strict schemas reject unknown keys. |
| Password policy | 12-character minimum |
| Error responses | 5xx messages suppressed in production; a request id is returned for correlation |
| Audit trail | 19 privileged mutations write to `audit_logs` |
| Secrets | Secret key read from a non-`VITE_` variable; startup refuses a `VITE_`-prefixed secret |
| Row Level Security | Enabled on all 34 tables; API uses the secret key and enforces access in `requireRoles` |
| Request tracing | `X-Request-Id` per request, echoed and logged |
| Graceful shutdown | SIGTERM drains in-flight requests, 15s cap |

## Performance

The landing page is the first thing a prospect loads, often on a phone.

| | Before | After |
|---|---|---|
| Eager JS | 1,818 kB (478 kB gzip), single chunk | 733 kB (216 kB gzip) |
| Charting library | eager | deferred to the dashboards |
| PDF generator (576 kB) | eager | loaded only when the prospectus is requested |
| Phase 2–7 consoles | eager | 8 lazy chunks |

Filtering, searching and pagination run in Postgres, with trigram GIN indexes backing
every `search` parameter. The previous implementation loaded whole tables into the API and
filtered them in JavaScript.

## Verified against the live database

The `unite-franchise` project (`dlmsrbjnqkvaxcijbnty`, Mumbai) is provisioned, migrated and
seeded. The full pipeline was exercised end to end against it:

| Step | Result |
|---|---|
| Login as SUPER_ADMIN, wrong password refused | real Supabase session, 959-char JWT |
| FRANCHISE_PARTNER hitting audit-logs / payments / users | 403 on all three |
| Lead created, status advanced | `US-LD-2026-330576`, 2 history rows with actor |
| OTP send → verify | code never in the response; wrong code counted, right code passed |
| Application submitted **anonymously** | `US-FR-2026-970886`, scored 97/100 HIGH_POTENTIAL |
| Linked lead auto-advanced | → `APPLICATION_SUBMITTED`, score inherited |
| Approved, then activated | `US-FRANCHISE-999882`, 12 onboarding tasks (3 pre-completed) |
| **Process killed and restarted** | lead, application, franchise and audit log all intact |
| Token from the old process on the new one | HTTP 200 — sessions live in Supabase |
| 20 concurrent stock purchases via the API | quantity exactly 20, 20 ledger rows |
| Oversell of 500 against 20 on hand | refused: "Insufficient stock: 20 on hand" |
| Leaked-publishable-key simulation | 4 catalogue tables readable; 11 business tables all `42501` |

That restart test is the one that matters: the previous build kept everything in a
JavaScript array and lost all of it on restart.

### Bugs found by clicking through the deployed build

A headless pass over all twelve sidebar destinations, plus every write the UI performs,
turned up five defects that reading the code had not:

| Bug | Effect | Fix |
|---|---|---|
| `follow_ups.lead_id` sent an application id | Scheduling a follow-up from the pipeline failed with `follow_ups_lead_id_fkey` for any application submitted from the public site | `POST /api/followups` now takes `applicationId`, resolves the lead, and creates one from the applicant if the application arrived without a lead |
| `AUTHENTICATED_VIEWS` decided both "requires login" and "renders in the shell" | A signed-in admin clicking **Products** or **Territories** was dropped onto the public marketing header and lost the sidebar | Split out `SHELL_VIEWS`; the auth gate is unchanged |
| `partnerName` returned `req.user.name` | HQ staff inspecting a partner saw *their own* name on the partner's dashboard | Resolves the franchise owner from `partner_user_id` |
| Funnel divided non-nested stage counts | Executive dashboard showed a **200%** lead-to-application conversion | `rate()` returns null when the stages cannot express a conversion; the UI renders "—" |
| Partner app was a dead screen for HQ | Staff have no franchise, so every `/api/partner/*` call 404'd | Franchise picker wired to the `?franchiseId=` the API already supported |

Verified after the fixes: all twelve destinations stay inside the shell, zero console
errors, zero failing network requests, and all nine UI write paths return 2xx
(applications status, follow-ups, AI log + review, settings, brands, product
create/update/delete, marketplace enquiry).

A second pass over the **public** site found the catalogue had never been real:

| Bug | Effect | Fix |
|---|---|---|
| App loaded `/api/settings` | That endpoint returns only the commercial figures, so `partnerBrands`, `products` and `productCategories` sat on hardcoded defaults forever — the public site advertised 12 invented categories against the 5 in the database | Loads `/api/config`, which carries the catalogue |
| `/api/config` returns normalised rows | Rendering a category object as a React child crashed every public page with React error #31 | `toDynamicConfigCatalogue()` in `src/lib/adapters.ts`, covered by 5 tests |
| Brand logo fell back to a stock Unsplash photo | Every brand tile showed the same borrowed image, and CSP blocked it anyway so it rendered as a broken icon | Falls back to a monogram; AdminPanel no longer writes stock photos into new brands or products |
| `"Offer All 12 Product Categories"` hardcoded | Contradicted the "5 Categories Available" label directly above it | Derived from the live category count |

### Test records currently in the database

The end-to-end run left real rows behind: 1 lead, 1 applicant/business/store, 1
application, 1 franchise with 12 onboarding tasks, 1 inventory row with 21 stock
transactions, 1 consumed OTP challenge, and 23 audit entries. They are kept deliberately so
the UI has something to show. To clear them and keep only the seeded reference data, delete
the franchise, application and lead from the dashboard — the foreign keys cascade.

## Not done — read before going live

1. ~~Rotate the seeded staff password.~~ **Done.** All ten accounts were rotated to a
   24-character CSPRNG password on 2026-08-18; the previous one is rejected (401). The new
   password was written to `~/unite-franchise-credentials.txt` (mode 600) rather than
   printed to a terminal or chat. Each user should still set their own from there.

   Note: **Account security → Update password** revokes other sessions and keeps this one.
   A recovery-link reset revokes every session. Deactivate the account to cut access on the
   next request even if a token is still in memory.

2. **Rotate the Firebase key.** `AIzaSyDwgOh4zN…` was committed to this repository. It has
   been removed from the working tree but **remains in git history**, so it must be rotated
   or deleted in the Google Cloud console. Removing a file does not revoke a credential.

3. **Set `AUTH_SITE_URL` to the real domain and re-push the auth config.** It is currently
   `http://localhost:3000`, which is what password-reset links will point at.

4. **Enable leaked-password protection** in the dashboard under Authentication → Policies.
   It is the one remaining advisor warning and is not settable from `config.toml`.

5. **MFA is optional, not forced.** Enrol under the shield icon in the signed-in shell.
   After a TOTP factor is verified, sign-in holds the AAL1 session server-side until the
   code is checked. Password-only HQ / sandbox logins keep working until you enrol.

6. **Configure the integrations.** Without credentials, WhatsApp notifications are recorded
   as `SKIPPED`, OTP send returns 502 in production, Razorpay initiation is refused, and
   HQ email copies skip without `RESEND_API_KEY`. Offline payment gateways work, and the
   public application form does **not** require OTP. See `SUPABASE_SETUP.md`.

7. **Rate limiting is in Postgres** (`rate_limit_buckets` + `consume_rate_limit`), so two
   app instances share one budget. If the RPC is missing the process falls back to memory
   and logs once. The OTP resend window is a separate Postgres constraint.

8. **Set `TRUST_PROXY_HOPS`.** It defaults to 0. Behind a load balancer, `req.ip` will be
   the proxy's address and rate limiting will treat every user as one client. Set it to the
   real number of proxies — too high lets a client spoof its IP and escape limits entirely.

9. **Pilot tower is gone.** It is not in live routing (`#/pilot` falls through to the
   presentation). Do not bring it back.

10. **The `/api/v1` fixture surface has been removed.** `phase4.ts`, `phase5.ts`,
   `phase6.ts` and `phase7.ts` (plus their four `src/data/phase*Data.ts` files — 6,083
   lines total) served invented data, and `POST /api/v1/partner/leads` returned
   `success: true` with a fabricated id while storing nothing. They are deleted and
   unmounted; those paths now 404.

11. **No load testing has been done.** Concurrency was verified for the specific race that
   mattered (stock movements), not under sustained load.

12. **No error tracking.** Client sourcemaps are off by default to avoid publishing source.
   Set `SOURCEMAP=hidden` once Sentry or similar is wired up.

## Deployment

`Dockerfile` builds a multi-stage image that runs `lint`, `test` and `build` before
producing the runtime layer, runs as the unprivileged `node` user, and uses `dumb-init` so
SIGTERM reaches the process and the graceful shutdown handler fires.

Two probes:

- `GET /api/health` — liveness. Does not touch the database, so a database blip cannot
  cause healthy containers to be killed.
- `GET /api/ready` — readiness. Checks the database and returns 503 when it is unreachable.

`.github/workflows/ci.yml` runs typecheck, tests, build and `npm audit` on every push, and
separately applies all migrations to a clean Postgres and asserts that RLS is on for every
table and that no unintended grants exist.
