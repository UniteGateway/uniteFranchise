# PHASE 3: REST & ENTERPRISE INTEGRATION API SPECIFICATION

### 1. API Endpoints
- `GET /api/v3/bi/summary`: National executive control tower metrics (Partners, MW Pipeline, Revenue, Profit Shares).
- `GET /api/v3/franchises/360`: All partner 360 dossiers with sales, operations, and compliance scorecards.
- `GET /api/v3/territories/hierarchy`: Full national territory tree with solar irradiation and potential ratings.
- `POST /api/v3/opportunities/advance`: Advance opportunity stage and recalculate weighted pipeline.
- `GET /api/v3/solar-projects`: Retrieve 12-stage solar EPC projects and BOM line items.
- `POST /api/v3/solar-projects/:id/advance-stage`: Transition project to next EPC milestone.
- `GET /api/v3/inventory/multi-warehouse`: Multi-depot inventory states and stock levels.
- `GET /api/v3/serial-numbers/search?q={serial}`: Global serial number provenance lookup.
- `POST /api/v3/procurement/purchase-orders`: Generate purchase order for OEM suppliers.
- `GET /api/v3/finance/profit-share/ledger`: Retrieve transaction-level 20% Net Profit Share calculations.
- `POST /api/v3/finance/profit-share/:id/disburse`: Approve and trigger NEFT/RTGS disbursement reference.
- `GET /api/v3/support/sla/tickets`: Support tickets with real-time SLA countdown and auto-escalation flags.
- `GET /api/v3/integrations/tally-xml`: Export Tally Prime XML accounting vouchers.
- `GET /api/v3/integrations/zoho-books`: Export Zoho Books JSON payload.
