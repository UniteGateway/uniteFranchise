# PHASE 3: ENTERPRISE SECURITY & RBAC SPECIFICATION

### 1. Role-Based Access Control (RBAC) Matrix
- `SUPER_ADMIN / HQ_MANAGEMENT`: Unrestricted access across all national territories, financial ledgers, feature flags, and approval workflows.
- `REGIONAL_SALES_MANAGER`: Territory allocation, sales target assignments, pipeline reviews, and opportunity approvals.
- `SALES_EXECUTIVE`: Lead capture, opportunity pipeline progression, quotation generation, and customer survey logging.
- `FRANCHISE_PARTNER`: Dedicated Franchise 360 portal view, localized leads, stock requests, project milestones, profit share statements, and support tickets.
- `FINANCE_CONTROLLER`: Fee reconciliation, GST 18% tax invoice auditing, 20% Net Profit Share approval & NEFT disbursement, Tally/Zoho ERP sync.
- `TECHNICAL_FIELD_ENGINEER`: Site survey validations, BOM customizations, installation job card completions, testing & commissioning reports.

### 2. Multi-Tenant Territory & Partner Isolation
- Partner queries enforce `franchiseId === request.auth.uid` or territory boundary restrictions.
- Sensitive financial calculations (Direct Costs, Margin Spreads, ERP credentials) are restricted to authorized server-side API routes.
- Serial number validation prevents counterfeit or duplicate equipment registrations across projects.
