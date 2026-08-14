# PHASE 3: ENTERPRISE DATABASE SCHEMA SPECIFICATION
## Firestore Document & Collection Schemas

### 1. Document Collections Overview
- `/franchise_360_profiles/{franchiseId}`: Complete 360-degree partner profile and 4-pillar scorecards.
- `/territory_hierarchy/{territoryId}`: Country, state, district, city, PIN code node registry with solar irradiation.
- `/opportunities/{opportunityId}`: Opportunity pipeline stage machine and weighted forecast.
- `/customers_360/{customerId}`: Customer CRM records with DISCOM details, installed assets, and warranties.
- `/solar_projects/{projectId}`: 12-stage engineering projects and BOM references.
- `/enterprise_inventory/{skuId}`: Multi-warehouse stock tracking across depots and stores.
- `/serial_numbers/{serialNumber}`: Product lifecycle provenance and warranty registry.
- `/suppliers_360/{supplierId}`: Tier-1 OEM vendor profiles and credit terms.
- `/purchase_orders/{poId}`: Procurement purchase orders and goods receipt status.
- `/profit_shares/{profitShareId}`: Transparent 20% Net Profit Share calculations.
- `/support_tickets/{ticketId}`: SLA-tracked customer and partner service tickets.

### 2. High-Performance Indexing Strategy
1. `territory_hierarchy`: Compound index on `[state ASC, status ASC, marketPotentialRank ASC]`
2. `opportunities`: Compound index on `[franchiseId ASC, stage ASC, expectedCloseDate ASC]`
3. `solar_projects`: Compound index on `[franchiseId ASC, currentStage ASC, scheduledCommissionDate ASC]`
4. `enterprise_inventory`: Compound index on `[warehouseLocation ASC, status ASC, category ASC]`
5. `serial_numbers`: Single field unique index on `serialNumber ASC`
