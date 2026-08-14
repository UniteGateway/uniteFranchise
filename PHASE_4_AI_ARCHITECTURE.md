# UNITE SOLAR FRANCHISE PLATFORM — AI GOVERNANCE & ARCHITECTURE
## RESPONSIBLE ENTERPRISE AI FOR NATIONAL SOLAR OPERATIONS

### 1. Fundamental Principles & Guardrails
The Unite Solar AI Architecture strictly enforces the principle: **"Do not build AI merely because AI is available."** Every AI capability is mapped directly to operational efficiency, partner velocity, or risk mitigation.

1. **Mandatory Human-in-the-Loop (HITL)**:
   - AI NEVER approves or rejects franchise applications autonomously.
   - AI NEVER commits company capital or modifies ERP ledger records without explicit Corporate Manager approval.
   - AI NEVER signs legal contracts or issues binding financial guarantees.
2. **Clear Data Distinction**:
   - All AI insights are labeled with strict provenance badges: `ACTUAL` (historical ledger/CRM truth), `FORECAST` (probabilistic projection), or `ESTIMATE` (preliminary calculation).
3. **Restricted Enterprise Knowledge Base (RAG)**:
   - AI assistants query only corporate-verified, version-controlled documentation (`isApprovedForAI: true`). Outdated or draft manuals are blocked at ingestion.
4. **Token Consumption & Cost Governance**:
   - Every inference request is tracked with exact token counts, calculated costs in INR, model provenance, and safety inspection logs.

---

### 2. Core AI Subsystems

#### A. AI Sales Copilot & Objection Assistant
- **Target Users**: Franchise Partners, Store Sales Representatives.
- **Function**: Recommends customized value propositions based on monthly DISCOM electricity tariffs, calculates payback with PM Surya Ghar subsidy rules, and answers customer objections using vetted solar engineering benchmarks.

#### B. AI Preliminary Solar Plant Engineer
- **Input Parameters**: Monthly energy consumption (kWh), Sanctioned Load (kW), Usable Rooftop Area (sq. ft), Customer Category (Residential / Commercial / Industrial).
- **Output**: Preliminary optimal system capacity (kW), panel count, recommended 3-phase grid-tied inverter, generation curves, itemized bill of materials (BOM), and return-on-investment payback timeline.

#### C. AI Predictive Inventory Forecaster & PO Generator
- **Algorithm**: Multi-variable time series analyzing seasonal solar demand, active CRM lead pipelines, regional warehouse buffer thresholds, and supplier lead times.
- **Workflow**: Flags high-risk stockout items (e.g., <7 days remaining) and prepares automated Purchase Order drafts for Hub Manager 1-click authorization.

#### D. AI Territory Expansion & DNI Radiation Intelligence
- **Data Layers**: Satellite Solar Direct Normal Irradiance (DNI), district DISCOM commercial tariffs, unserved inbound inquiries, and existing store radii.
- **Output**: Multi-factor 0-100 Opportunity Score for rapid national franchise territory rollouts.

---

### 3. Cryptographic Governance Audit Schema

```json
{
  "id": "GOV-001",
  "featureName": "SOLAR_DESIGN_RECOMMENDER",
  "aiModel": "gemini-2.5-flash",
  "promptVersion": "v2.4",
  "requestedByRole": "FRANCHISE_ADMIN",
  "requestedByUserId": "USER-JPR-004",
  "timestamp": "2026-08-13T10:14:22Z",
  "dataScopeApproved": true,
  "tokensConsumed": 412,
  "estimatedCostInr": 0.28,
  "humanApprovalRequired": false,
  "humanApprovalStatus": "NOT_REQUIRED",
  "safetyStatus": "SAFE",
  "outputSnippet": "Calculated optimal capacity 10 kW Bifacial TopCon for Sanctioned Load 10 kW."
}
```
