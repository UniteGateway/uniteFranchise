# PHASE 3: ENTERPRISE ARCHITECTURE SPECIFICATION
## Unite Solar Business Operating System (National Scale)

### 1. Executive Summary
Phase 3 transforms the Unite Solar platform from a regional pilot application into a high-throughput, multi-tier **Business Operating System** engineered to support:
- **1,000+ Franchise Partners** across India (Tier-1 District Masters & Unit Stores)
- **Multi-State Operations**: Rajasthan, Maharashtra, Gujarat, Karnataka, Madhya Pradesh, Uttar Pradesh, Telangana, Tamil Nadu
- **Multi-Depot Supply Chain**: Central Depots (Jaipur), Regional Distribution Hubs (Pune, Indore), Franchise Stores, and Project Sites
- **End-to-End Enterprise Flow**: Franchise ➔ Sales CRM ➔ Customer 360 ➔ Solar Project 12-Stage Lifecycle ➔ BOM Engine ➔ Stock CRM ➔ Procurement ➔ Finance & 20% Net Profit Share ➔ Support SLA Automation ➔ Executive BI

---

### 2. Architectural Blueprint & Component Decomposition

```
                         ┌──────────────────────────────────────────────┐
                         │           UNITE SOLAR HQ CONTROL TOWER        │
                         └──────────────────────┬───────────────────────┘
                                                │
         ┌──────────────────────────────────────┼──────────────────────────────────────┐
         │                                      │                                      │
┌────────▼─────────┐                  ┌─────────▼──────────┐                 ┌─────────▼──────────┐
│ FRANCHISE 360 &  │                  │ ADVANCED SALES CRM │                 │ CUSTOMER 360 &     │
│ SCORECARDS       │                  │ & FORECASTING      │                 │ SOLAR PROJECT CRM  │
│ • Unit (5L)/Dist │                  │ • Lead➔Opp➔Won     │                 │ • 12-Stage Solar   │
│ • 4-Pillar Score │                  │ • Weighted Pipeline│                 │ • Auto-BOM Engine  │
│ • Compliance/MSME│                  │ • Target vs Actual │                 │ • DISCOM Subsidies │
└────────┬─────────┘                  └─────────┬──────────┘                 └─────────┬──────────┘
         │                                      │                                      │
         └──────────────────────────────────────┼──────────────────────────────────────┘
                                                │
         ┌──────────────────────────────────────┼──────────────────────────────────────┐
         │                                      │                                      │
┌────────▼─────────┐                  ┌─────────▼──────────┐                 ┌─────────▼──────────┐
│ MULTI-WAREHOUSE  │                  │ PROCUREMENT CRM    │                 │ FINANCE, GST &     │
│ STOCK & SERIALS  │                  │ & SUPPLIER 360     │                 │ 20% PROFIT SHARE   │
│ • Central/Reg/Fr │                  │ • Tier-1 Suppliers │                 │ • Transparent Net  │
│ • 7 Stock States │                  │ • Requisition➔PO   │                 │ • Tally/Zoho Sync  │
│ • Provenance Map │                  │ • GRN ➔ Inventory  │                 │ • 18% GST Engine   │
└────────┬─────────┘                  └─────────┬──────────┘                 └─────────┬──────────┘
         │                                      │                                      │
         └──────────────────────────────────────┴──────────────────────────────────────┘
```

---

### 3. Core Enterprise Modules
1. **HQ Executive Control Tower**: High-level telemetry covering active partners, MW capacity pipeline, nationwide collections, CSAT ratings, and territory opportunity scoring.
2. **Franchise 360 & Performance Scorecard**: Individual partner dossiers combining sales velocity, installation timelines, compliance certification, and stock valuation.
3. **Territory Hierarchy**: Strict 7-level structural hierarchy: `Country ➔ State ➔ Region ➔ District ➔ City ➔ PIN Code ➔ Territory Status`.
4. **12-Stage Solar EPC Lifecycle**: Complete project state machine from Lead Survey to Testing, Commissioning, Grid Net-Metering, and Handover.
5. **Auto-BOM Engine**: Algorithmic generation of PV modules, inverters, structures, cables, DCDB/ACDB, earthing, and lightning arresters with real-time tax and inventory checks.
6. **Multi-Warehouse Stock CRM**: 7 distinct states (`AVAILABLE`, `RESERVED`, `ALLOCATED`, `IN_TRANSIT`, `DAMAGED`, `RETURNED`, `INSTALLED`) with end-to-end serial number provenance tracking.
7. **Transparent 20% Net Profit Share Engine**: Formula-driven net profit allocation for commercial & utility EPC projects.
8. **Automated Support SLA Engine**: Priority-based SLAs (Critical: 2h, High: 8h, Medium: 24h, Low: 72h) with WhatsApp automation triggers.
