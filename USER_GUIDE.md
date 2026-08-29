# Unite Solar Franchise CRM — What It Does and Who Can Do What

**Live at:** https://franchise-crm.unitesolar.in
**Sign-in:** click **Sign in** on the public site (top right).
**Credentials:** in `~/unite-franchise-credentials.txt` on Akhil's machine (mode 600).
`SEED_PASSWORD` is used only for `superadmin@` and `partner@`. Other seed staff get unique
passwords printed once on create. Change yours from **Account security** (shield icon).

Everything in this document was read out of the running system, not from a plan. Where
something is not real yet, it says so plainly.

---

## 1. What this system is for

It runs the full life of a Unite Solar franchise, from a shopkeeper first hearing about you
to that shop trading solar and remitting your share:

```
prospect → lead → application (scored) → review → approval → payment →
franchise activated → onboarding checklist → stock → customers → installs → profit share
```

Around that spine sit the wider operations: national logistics, the utility-scale energy
desk, a partner marketplace, and an AI decision log.

---

## 2. The two front doors

### The public site — no account needed

Anyone can reach these. This is what a prospective franchisee sees.

| Page | What it does |
|---|---|
| **Overview** | Commercial terms — fees, profit shares, subsidy position. Read live from the database, so changing them in Admin HQ changes them here. |
| **Investment** | The money case: what it costs, what comes back. |
| **Products** | The real catalogue — partner brands, product categories, SKUs with MRP and dealer price. |
| **Districts** | Territory directory: which districts are open, allotted, or reserved. |
| **Calculator** | ROI calculator a prospect can run themselves. |
| **Apply** | The 8-step franchise application. |

**The application is genuinely open.** A prospect can complete and submit it with no account
and no OTP. Step 1 needs name, mobile, email and city; Step 8 needs the terms checkbox. It
is scored automatically on submission and lands in your pipeline.

The eight steps: profile → business → store → photos → investment → territory → sales
assessment → review and submit.

### The console — sign-in required

Thirteen destinations in the left sidebar, grouped Pipeline / Catalogue / Modules. What you
see depends on your role (section 4).

---

## 3. The ten roles

Ten roles exist in the API. The interface folds them into three navigation personas, but
**the API always enforces the real role** — a tampered browser can at most show itself the
wrong menu, never gain access.

| Role | Persona | Seeded account |
|---|---|---|
| `SUPER_ADMIN` | admin | superadmin@unitesolar.in — Unite Corporate Super Admin |
| `ADMIN` | admin | admin@unitesolar.in — Operations Admin |
| `FRANCHISE_REVIEWER` | admin | reviewer@unitesolar.in — Ananya Deshmukh |
| `FINANCE` | admin | finance@unitesolar.in — Suresh Gupta |
| `SALES_MANAGER` | sales | sales.manager@unitesolar.in — Ramesh Sharma |
| `SALES_EXECUTIVE` | sales | sales.exec@unitesolar.in — Vikram Singh |
| `TECHNICAL_TEAM` | sales | tech@unitesolar.in — Er. Deepak Verma |
| `CUSTOMER_CARE` | sales | care@unitesolar.in — Pooja Malhotra |
| `STOCK_MANAGER` | sales | stock@unitesolar.in — Mahesh Kumar |
| `FRANCHISE_PARTNER` | partner | partner@unitesolar.in — Rajesh Kothari |

---

## 4. Who can do what

Of 132 API endpoints: **14 are public**, **29 are restricted to named roles**, and **89 need
any signed-in account**. The restricted ones are the ones that move money, change commercial
terms, or alter who has access.

### SUPER_ADMIN and ADMIN — everything

The only two roles that can:

- **Activate a franchise** — the moment an approved application becomes a trading business
- **Change commercial terms** — franchise fees, profit shares, margins (this rewrites the public site)
- **Create, edit and deactivate users** — including assigning roles
- **Create and edit territories** — open a district, reserve it, mark it allotted
- **Read the audit log** — every state change, with who did it
- **Delete products** and create partner brands
- **Create network zones**

### FINANCE

- **See all payments** and the executive analytics (revenue, collections)
- **Confirm an offline payment** — the manual receipt path for cheque/NEFT, used when a
  franchisee pays outside the gateway
- **Decide on an energy expression-of-interest** — accept or reject a buyer's EOI

Cannot touch users, terms, or territories.

### FRANCHISE_REVIEWER

- **Verify documents** — mark a submitted KYC/GST/ownership document as checked

This is the compliance gate before approval. Deliberately narrow: a reviewer verifies
paperwork and nothing else.

### SALES_MANAGER

- **Executive and funnel analytics** — pipeline conversion, lead quality
- **See the user list** (to assign work; cannot create or edit users)
- **Read and review the AI decision log**
- **Inspect any franchise's Partner app** via the "Viewing" picker — how HQ supports a
  partner over the phone

### SALES_EXECUTIVE

The field role. Any signed-in permissions: capture leads, work the pipeline, schedule
follow-ups, move applications through their stages, read the catalogue and territories.
No analytics, no user list, no commercial terms.

### STOCK_MANAGER

- **Create and edit products** in the catalogue
- **Create warehouses**, **dispatch shipments**, **update shipment status**
- **Publish marketplace listings**

Cannot delete products (that is admin-only) or create brands.

### TECHNICAL_TEAM

- **Create and verify energy projects** — the due-diligence stamp on a generation asset
- **Write knowledge-base articles**

### CUSTOMER_CARE

Any signed-in permissions, aimed at support tickets and customer records.

### FRANCHISE_PARTNER

Sees only the **Partner app**, and only **their own** franchise. Every partner query is
scoped server-side to the franchise they own — one partner can never read another's
pipeline, customers, or revenue. Covered in section 5.

---

## 5. The thirteen console destinations

### Pipeline

**Sales pipeline** — the main working screen. Leads and applications with their scores and
stages, follow-ups, a missing-documents chase, and the conversion funnel. Moving an
application through `SUBMITTED → UNDER_REVIEW → APPROVED → ACTIVATED` happens here, and
every move is written to the audit log with the actor. New applications, payments and
document uploads also land in the bell inbox in the top bar.

*Scheduling a follow-up* on an application that arrived from the public site (so has no lead
behind it) will create the lead for you from the applicant's own details and link them —
you do not have to key it in twice.

**Territories** — the district directory: rights type, solar potential, population, status.
Admins can open, reserve, or allot a district; everyone else reads it.

### Catalogue

**Products** — partner brands, categories, and SKUs with MRP, dealer price and derived
margin. Stock managers and admins edit; this is the same data the public Products page shows.

**Admin HQ** — commercial terms (fees, profit shares, margins), brand management, product
management, and system settings. **Changing a figure here changes the public website
immediately.** Admin-only.

### Modules

**Enterprise OS** — the executive view. Network-wide leads, applications, active franchises,
committed fees, pipeline capacity, the conversion funnel, lead quality by priority,
application scoring bands, and collections.

*On the funnel:* where two stages are not nested — applications can arrive without a lead,
and an activated franchise is no longer counted as approved — the rate shows **—** rather
than a misleading percentage.

**Partner app** — the franchisee's own view: their leads, quotations, orders, customers,
installation projects, stock on hand, revenue and earned profit share, plus the 12-task
store launch checklist. A partner sees only their own; HQ staff get a **Viewing** picker to
inspect any franchise. Support tickets were removed; the desk is phone / WhatsApp.

**Customer portal** — a staff view of a customer row (orders, installation, payments). There
is no customer self-login, and inverter kWh is not live telemetry.

**Marketplace** — partner listings and enquiries. Enquiries are attributed to the signed-in
user and persist.

**AI tower** — a governance record of machine suggestions: which feature called a model,
what it decided, its confidence, and whether a human accepted it. Also holds the knowledge
base. Note the banner: **no model is connected yet.** This console records and reviews
decisions; it does not make them. Once you wire a model to a feature, its calls appear here
for review.

**National network** — zones, warehouses, shipments in transit, and field technician jobs
across states.

**Unite Energy** — the utility-scale desk: generation projects with capacity and tariff,
industrial buyers, their demand, and **live match scoring** between them with stated reasons
(same state, within target tariff, already operational). EOIs go to Finance to accept.

**Public site** — jumps back to the marketing site.

---

## 6. Things worth knowing

**Everything persists.** This was proven by killing the server process and restarting it —
leads, applications, franchises and audit entries all survived. An earlier build of this app
kept everything in a JavaScript array and lost it on restart.

**Stock cannot be oversold.** Twenty simultaneous purchases against twenty units land at
exactly twenty, because the decrement happens inside a Postgres row lock. An attempt to buy
500 against 20 on hand is refused outright.

**Every state change is logged.** Who, what, when — readable by admins under the audit log.

**Sessions survive deploys.** Auth lives in Supabase, not in the app's memory, so shipping a
new version does not sign everyone out.

**Row-level security is on.** Even if the public API key leaked, only the four catalogue
tables are readable; all eleven business tables refuse.

**Changing your password from Account security signs out every other session** and keeps
this one. A recovery-link reset signs out every session and asks you to sign in again.
Deactivating an account still takes effect on the next request because the API re-reads
status from the database rather than trusting the JWT.

---

## 7. Not finished yet

Honest list. None of these are cosmetic.

1. **Rotate the Firebase key.** `AIzaSyDwgOh4zN…` is still in this repository's git history on
   a public GitHub remote. Removing the file did not revoke the credential — it must be
   rotated or deleted in the Google Cloud console.
2. **Integrations have no credentials.** WhatsApp notifications record as `SKIPPED`, OTP send
   returns 502 without a WhatsApp Authentication template or SMS provider, Razorpay
   initiation is refused, and HQ email copies skip without `RESEND_API_KEY`. Offline
   payment confirmation and the public application form still work — the form does not
   require OTP. WhatsApp OTPs are paid (Meta Authentication templates), not free.
3. **MFA is optional.** TOTP enrolment lives under the shield icon. Sign-in asks for a code
   only after a factor is verified. Existing HQ / sandbox password logins keep working
   until you enrol.
4. **Leaked-password protection** is still off — enable it under Authentication → Policies.
5. **No load testing at 10k franchises.** Indexes and pagination are in; a soak against the
   live project was not run.
6. **No error tracking.** Wire up Sentry (or similar) with a DSN before you rely on this daily.
7. **Customer self-login and live inverter telemetry are not built.** Do not demo them as live.

---

## 8. If something looks wrong

- **A number looks impossible** — check whether it is one of the funnel rates showing **—**.
  That is deliberate, and means the two stages cannot express a conversion.
- **Partner app says "No franchise linked"** — that account is not attached to a franchise.
  An admin links it at activation. HQ staff should use the **Viewing** picker instead.
- **A page will not load** — the app returns a real error with a request id. Quote that id;
  it appears in the server logs.
- **Someone should not have access** — deactivate the account (immediate) rather than
  changing the password (leaves existing sessions alive).
