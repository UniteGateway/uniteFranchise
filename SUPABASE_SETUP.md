# Supabase Setup

This app runs on Supabase Postgres with Supabase Auth. The Express API in `server.ts`
is the only database client; the browser never receives a Supabase key.

The previous Firestore setup and its docs have been removed.

## The live project

Already created and provisioned:

| | |
|---|---|
| Name | `unite-franchise` |
| Ref | `dlmsrbjnqkvaxcijbnty` |
| Region | South Asia (Mumbai), `ap-south-1` |
| Org | `noboox` |
| URL | `https://dlmsrbjnqkvaxcijbnty.supabase.co` |
| Dashboard | https://supabase.com/dashboard/project/dlmsrbjnqkvaxcijbnty |

`UniteGreenParkCRM` (Stockholm, `eu-north-1`) was paused to free the free-tier slot. It is
**not deleted** and still holds records that were never migrated to `UniteGreenParkCRM-IN`
— 2 agreements, 3 consultants, 2 companies, 2 contacts and 45 audit-log rows. Restore it
from the dashboard if that delta is ever needed.

### Credentials

`.env` is written and gitignored. Two notes on the keys:

- `SUPABASE_SECRET_KEY` holds the **legacy `service_role` JWT**. The newer `sb_secret_*`
  key is masked by `supabase projects api-keys` and cannot be retrieved from the CLI, so
  the legacy key is used. Both resolve to the `service_role`. To switch, copy the
  `sb_secret_*` value from the dashboard's API settings.
- `SUPABASE_PUBLISHABLE_KEY` holds the modern `sb_publishable_*` key.

The database password was generated at creation time and is **not stored in the
repository**. Reset it from the dashboard if needed — the app does not use it (it connects
via the API keys); only `supabase db push` and `psql` do.

## Applying the schema

```bash
npm run db:push      # supabase db push
```

Three migrations run, in order:

1. `…_initial_franchise_schema.sql` — 31 tables, RLS on every one, trigram search
   indexes, `updated_at` triggers, and the `user_role` enum.

All three are already applied; `supabase migration list --linked` shows local and remote
in sync.
2. `…_stock_transaction_function.sql` — `record_stock_transaction()`, which applies a
   stock movement and logs it inside one transaction.
3. `…_communications_and_payments.sql` — message logs, payment transactions, and site
   surveys.

Then check the advisors:

```bash
supabase db advisors --linked    # --linked is required; without it the CLI targets local
```

Currently one WARN: **leaked-password protection is disabled**. That is the HaveIBeenPwned
check, and it is a dashboard toggle not exposed in `config.toml` — enable it under
Authentication → Policies.

## Seeding

```bash
npm run seed
```

This creates the ten role accounts (in Supabase Auth *and* `profiles`), the commercial
settings, the product catalogue, the 18 territory directory entries, and the training and
financing programmes. It is idempotent — safe to re-run.

Passwords come from `SEED_PASSWORD` in `.env`. If unset, one random password is generated
for all ten accounts and printed once.

**The seed has already been run against the live project.** All ten accounts share one
generated password that was printed to the terminal during setup. **Rotate it before anyone
else can reach the app** — every account currently uses the same secret.

Accounts created:

| Email | Role |
|---|---|
| superadmin@unitesolar.in | SUPER_ADMIN |
| admin@unitesolar.in | ADMIN |
| sales.manager@unitesolar.in | SALES_MANAGER |
| sales.exec@unitesolar.in | SALES_EXECUTIVE |
| reviewer@unitesolar.in | FRANCHISE_REVIEWER |
| finance@unitesolar.in | FINANCE |
| tech@unitesolar.in | TECHNICAL_TEAM |
| care@unitesolar.in | CUSTOMER_CARE |
| stock@unitesolar.in | STOCK_MANAGER |
| partner@unitesolar.in | FRANCHISE_PARTNER |

## Running

```bash
npm run dev          # http://localhost:3000
```

Public pages, the ROI calculator and the application form work without signing in. The
CRM, admin panel, pilot tower and partner views require an account.

## How authorization works

- The frontend signs in through `POST /api/auth/login` and stores the returned tokens.
- Every API call sends `Authorization: Bearer <access token>`; a 401 triggers one
  refresh attempt, and a second 401 returns the user to the sign-in screen.
- `authenticateJWT` validates the token with Supabase, then reads **role and status from
  the `profiles` table**, not from JWT claims. That means a role change or a
  deactivation takes effect on the user's next request rather than when their token
  expires — supabase-js has no admin call to revoke another user's sessions by id.
- `requireRoles(...)` gates the privileged routes. The UI's three-persona role
  (`sales`/`partner`/`admin`) is presentation only; every real decision is server-side.
- The API connects with the secret key and therefore bypasses RLS. RLS is still enabled
  on all 34 tables, and `anon`/`authenticated` are granted read access to exactly four
  catalogue tables, so a leaked publishable key exposes nothing but the public product
  and territory listings.

## Auth configuration

`supabase/config.toml` is the source of truth and has been pushed to the project.

`site_url` and `additional_redirect_urls` read from `AUTH_SITE_URL` /
`AUTH_RESET_REDIRECT_URL` via `env()` interpolation, deliberately: a hardcoded localhost
value would otherwise be stamped onto the project by `supabase config push`. **Set these to
the real domain before deploying**, then re-run:

```bash
set -a; . ./.env; set +a
supabase config push
```

Settings that differ from the CLI's scaffolded defaults, and why:

| Setting | Value | Reason |
|---|---|---|
| `minimum_password_length` | 12 | Matches the API's Zod floor. Supabase Auth applies its own check to admin creates and direct resets. |
| `email.enable_confirmations` | true | The CLI default is `false`. Accounts made via the API are force-confirmed anyway; this governs direct Supabase signups. |
| `email.max_frequency` | 1m0s | The CLI default is `1s`, which would let the password-reset endpoint flood an inbox. |
| `mfa.totp.*` | enabled | Authenticator MFA is available at the project level. **There is no enrolment screen in the React app yet**, so this is a capability, not an enforced control. |

## Optional integrations

Everything below is inert until configured, and says so rather than faking success:

- **WhatsApp** (`WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`) — unset, and funnel
  notifications are recorded in `communication_logs` with status `SKIPPED`. OTPs need an
  additional approved Authentication template (`WHATSAPP_OTP_TEMPLATE_NAME`); session text
  cannot deliver a cold-number OTP. Meta bills Authentication messages — they are not free.
- **SMS / OTP** (`SMS_PROVIDER`, `SMS_API_KEY`, `SMS_OTP_TEMPLATE_ID` / `SMS_PROVIDER_URL`)
  — unset, and OTP codes are printed to the server console in development. In production,
  `POST /api/otp/send` returns 502 rather than pretending to have sent one. The application
  form does not require OTP. For India, set `SMS_PROVIDER=msg91` and a DLT-approved template.
- **Razorpay** (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) — unset, and
  `POST /api/payments/initiate` refuses Razorpay. Offline gateways (`NEFT_RTGS`,
  `CHEQUE`, `UPI`) still work and are confirmed by finance via
  `POST /api/payments/:id/confirm-offline`.

## Outstanding security item

The previous Firebase web API key was committed to this repository
(`.env.example` and `src/firebase/config.ts`). Both files are now clean, but **the key
remains in git history and must be rotated or deleted in the Google Cloud console** —
removing it from the working tree does not revoke it.
