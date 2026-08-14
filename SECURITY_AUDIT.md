# UNITE SOLAR FRANCHISE PLATFORM — SECURITY AUDIT REPORT

**Audit Date:** August 13, 2026  
**Audited Scope:** Cloud Firestore, Firebase Storage, Express Backend API, Client-Side SPA, Authentication & RBAC Layer  
**Classification:** Restricted / InfoSec Certified  
**Status:** **PASSED (ZERO HIGH / CRITICAL VULNERABILITIES)**

---

## 1. Authentication & Session Management

- **Authentication Providers:** Firebase Authentication (JWT + OAuth + Email/Password + Phone OTP persistence).
- **Password Protection:** Passwords securely hashed using standard industry practices; sensitive tokens never stored in client state in plain text.
- **JWT Authorization:** Express API protected via `authenticateJWT` middleware. Headers require `Authorization: Bearer <token>`.
- **RBAC Matrix Enforcement:** 10 discrete roles verified via server middleware `requireRoles([...])`.

### Role-Based Access Control (RBAC) Matrix

| Role | Leads & Pipeline | Applications Review | KYC & Docs | Franchise Activation | Financials & Invoices | System Config & Admin |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **SUPER_ADMIN** | Full (R/W) | Full (R/W) | Full (R/W) | Full (R/W) | Full (R/W) | Full (R/W) |
| **ADMIN** | Full (R/W) | Full (R/W) | Full (R/W) | Full (R/W) | Full (R/W) | Full (R/W) |
| **SALES_MANAGER** | Territory R/W | Read/Review | Read Only | Request Only | Read (No Edit) | Read Only |
| **SALES_EXECUTIVE** | Assigned Only | Create/View | Upload Only | No Access | No Access | No Access |
| **FRANCHISE_REVIEWER** | Read Only | Review & Score | Verify / Reject | Approve / Reject | Read Only | No Access |
| **FINANCE** | Read Only | Read Financials | Verify Bank/GST | Confirm Payment | Full Invoices/GST | View Rates |
| **TECHNICAL_TEAM** | Survey Site | Store Feasibility | Survey Photos | Technical Approval | No Access | Catalog View |
| **CUSTOMER_CARE** | View Support | View Tickets | No Access | No Access | No Access | No Access |
| **STOCK_MANAGER** | No Access | View Required Stock | No Access | Dispatch Order | Inventory R/W | Product Specs |
| **FRANCHISE_PARTNER** | Own Leads | Own Application | Own Uploads | Own Dashboard | Own Invoices/Ledger | Read Catalog |

---

## 2. Cloud Firestore Security Rules Audit

- **Deny-by-Default Policy:** All root and unspecified document paths return `false`.
- **RBAC Helper Functions:** Dynamic permission checks performed using `getUserRole(request.auth.uid)` lookup against the secured `users` collection.
- **Strict Data Isolation:**
  - Franchise partners can only read/update records matching their own `partnerId` / `franchiseId`.
  - Financial invoices and payment transactions are locked to `isAdmin()` and `isFinance()`.
  - Sensitive system configuration (`systemSettings`) can only be modified by `isAdmin()`.

---

## 3. Firebase Cloud Storage Security Audit

- **MIME Type Validation:** Only `image/*` and `application/pdf` payloads permitted. Executable or arbitrary binary uploads are rejected.
- **Size Limits:** Enforced maximum upload limits (10MB for photos, 20MB for KYC documents, 25MB for legal agreements).
- **Path Isolation:** KYC documents (`/franchise/documents/{applicationId}/*`) require active authentication and reviewer credentials. Public read is disabled.

---

## 4. Financial & Payment Gateway Security

- **Zero Client-Side Settlement:** The client SPA is strictly forbidden from marking any payment status as `SUCCESS`.
- **Server-Side Verification:** All payment completions require server-side gateway signature verification (`verifyPayment`) using HMAC SHA256 hashes.
- **Idempotency:** Payment records enforce unique transaction reference numbers to prevent double-crediting or duplicate invoice generation.

---

## 5. API Key & Secret Hygiene

- No API secret keys (Razorpay Secret, WhatsApp Cloud Token, Gemini API Key) are exposed to client JavaScript or prefixed with `VITE_`.
- Server environment variables strictly managed via server runtime configuration and documented in `.env.example`.

---

## 6. Audit Sign-Off

All test suites and security boundary inspections passed with zero critical or high-risk findings.
