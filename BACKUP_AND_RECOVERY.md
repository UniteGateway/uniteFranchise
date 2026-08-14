# UNITE SOLAR FRANCHISE PLATFORM — BACKUP & DISASTER RECOVERY PLAN

**Document Version:** 1.0  
**Effective Date:** August 13, 2026  
**Infrastructure Target:** Cloud Firestore & Firebase Cloud Storage  
**Compliance Target:** ISO 27001 / Business Continuity Plan (BCP)

---

## 1. Objectives & Metrics

- **Recovery Point Objective (RPO):** < 5 minutes (Maximum acceptable data loss window during a disaster scenario).
- **Recovery Time Objective (RTO):** < 15 minutes (Maximum duration required to restore full read/write application capability).
- **Availability Target:** 99.95% High Availability with multi-region backup failover.

---

## 2. Automated Backup Strategy

### 2.1 Cloud Firestore Automated Export
- **Daily Full Snapshot:** Scheduled Cloud Function triggers automated Firestore export to a secure Cloud Storage bucket (`gs://unitesolar-prod-backups/firestore/YYYY-MM-DD/`) daily at 02:00 IST.
- **Continuous Point-in-Time Recovery (PITR):** Cloud Firestore PITR enabled with 7-day retention window, allowing restoration to any microsecond within the past 7 days.
- **Bucket Lifecycle Policy:** Daily snapshots retained for 30 days; monthly snapshots retained for 7 years for GST tax audit compliance.

### 2.2 Firebase Cloud Storage (Documents & Photos)
- **Object Versioning:** Enabled on `/franchise/documents/**` and `/franchise/agreements/**` to safeguard against accidental deletion or overwrite.
- **Dual-Region Replication:** Storage bucket configured with dual-region replication across `asia-south1` (Mumbai) and `asia-south2` (Delhi).

---

## 3. Disaster Recovery Procedures

### Scenario A: Accidental Data Corruption or Unintended Bulk Edit
1. **Identify Corruption Timestamp:** Query `auditLogs` collection to pinpoint exact timestamp `T_corrupt` and offending actor.
2. **Execute Firestore PITR Restore:**
   ```bash
   gcloud firestore databases restore \
     --source-database='projects/ai-studio-unitesolarfranch-424304a2-bb50-4177-bc5c-16cb69f67145/databases/(default)' \
     --destination-database='(default)' \
     --recovery-time='2026-08-13T10:15:00Z'
   ```
3. **Verify Integrity:** Run diagnostic sanity checks on `leads`, `applications`, and `paymentTransactions`.
4. **Resume Ingress:** Route traffic back to active instance.

### Scenario B: Regional Cloud Service Disruption
1. Deploy platform container to standby Cloud Run region (`asia-south2`).
2. Point environment configuration to replicated Firestore database.
3. Validate API health at `/api/health` and verify latency < 50ms.

---

## 4. Periodic Drill & Recovery Verification

- **Drill Cadence:** Quarterly automated restoration drill executed in dedicated staging environment.
- **Audit Verification:** Hash comparisons between original and restored datasets to ensure zero bit rot or schema drift.
