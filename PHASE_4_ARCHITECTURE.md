# UNITE SOLAR FRANCHISE PLATFORM — PHASE 4 ARCHITECTURE
## NATIONAL DIGITAL ENERGY ECOSYSTEM ARCHITECTURE & SPECIFICATION

### 1. Executive Overview
Phase 4 transforms Unite Solar from an enterprise franchise operating system into a **National Digital Energy Ecosystem**. The platform unites:
- **Franchise Partner Mobile & Web App**: Rapid lead acquisition, instant on-site quotation generation, EPC commission tracking, stock visibility, and training.
- **Customer Solar App & Telemetry Portal**: Generation curves, carbon offset tracker, lifetime bill savings, DISCOM net-metering telemetry, and paperless warranty/service claims.
- **AI Engine & Control Tower**: Enterprise AI orchestration across sales copilot, preliminary engineering design, inventory forecasting, territory expansion intelligence, and strict cryptographic governance.
- **Energy Marketplace & Financing**: Multi-tier solar hardware procurement, pre-approved customer solar financing (NBFC/Bank integrations), turnkey store launch dossiers, and legal digital E-Signatures (Aadhaar eSign / Digital Signatures).
- **National Scale & Multi-Tier Topology**: Dynamic multi-warehouse stock routing, district clustering, sub-franchisee networks, and automated GST/TDS tax compliance.

---

### 2. Microservice & API Endpoints (/api/v1)

| Module | Endpoint | Method | Description |
|---|---|---|---|
| **Partner App** | `/api/v1/partner/dashboard-summary` | `GET` | Aggregated MTD earnings, lead velocity, active project milestones |
| **Partner App** | `/api/v1/partner/leads` | `GET`, `POST` | Geo-tagged lead creation and pipeline status transitions |
| **Partner App** | `/api/v1/partner/quotations` | `POST` | Instant BOM pricing and PDF proposal generation with PM Surya Ghar subsidy |
| **Customer Portal** | `/api/v1/customer/profile` | `GET` | Customer solar installation details and subsidy application status |
| **Customer Portal** | `/api/v1/customer/telemetry` | `GET` | Real-time solar kWh generation, grid export, and battery storage metrics |
| **Customer Portal** | `/api/v1/customer/ledger` | `GET` | Milestone payment schedule, invoice downloads, and subsidy credits |
| **AI Control Tower** | `/api/v1/ai/solar-design` | `POST` | Preliminary plant sizing, BOM generation, and shadow loss estimation |
| **AI Control Tower** | `/api/v1/ai/inventory-forecast` | `GET` | 30-day stockout prediction and purchase order optimization |
| **AI Control Tower** | `/api/v1/ai/territory-intelligence` | `GET` | DNI irradiation and commercial rooftop density opportunity scoring |
| **Marketplace** | `/api/v1/marketplace/listings` | `GET` | Tier-1 certified solar modules, smart inverters, and BOS components |
| **Financing** | `/api/v1/financing/programs` | `GET`, `POST` | Solar loan tenure, EMI calculation, and NBFC instant approvals |
| **E-Signature** | `/api/v1/esign/transactions` | `GET`, `POST` | Aadhaar XML eSign / OTP cryptographic signature agreements |

---

### 3. Data Integrity & Security Standards
- **Strict Role-Based Access Control (RBAC)**: Enforced across 10 corporate & partner roles.
- **Cryptographic Auditability**: Every sensitive financial transition, document signature, and AI recommendation is hashed with a verifiable audit log.
- **Zero Hallucination Protocol**: AI models are sandboxed to verified enterprise knowledge articles and cannot issue legally binding or financial commitments without Corporate Manager approval.
