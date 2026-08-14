# UNITE SOLAR FRANCHISE PLATFORM — FIREBASE SETUP GUIDE

This document provides step-by-step instructions for initializing, configuring, and deploying Firebase Authentication, Cloud Firestore, Firebase Storage, and Security Rules for the **Unite Solar Franchise Sales, Application & CRM Platform**.

---

## 1. Firebase Project Overview

- **Project ID**: `gen-lang-client-0939384399`
- **Firestore Database ID**: `ai-studio-unitesolarfranch-424304a2-bb50-4177-bc5c-16cb69f67145`
- **Storage Bucket**: `gen-lang-client-0939384399.firebasestorage.app`

---

## 2. Environment Configuration

Define the following environment variables in your `.env` and deployment secrets:

```env
VITE_FIREBASE_API_KEY=AIzaSyDwgOh4zN_5WQ_CHsPA70eb1bg5ECVLn6U
VITE_FIREBASE_AUTH_DOMAIN=gen-lang-client-0939384399.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=gen-lang-client-0939384399
VITE_FIREBASE_STORAGE_BUCKET=gen-lang-client-0939384399.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=1094342583717
VITE_FIREBASE_APP_ID=1:1094342583717:web:17dd8851b8a6c2d1d1744c
VITE_FIREBASE_FIRESTORE_DATABASE_ID=ai-studio-unitesolarfranch-424304a2-bb50-4177-bc5c-16cb69f67145
```

---

## 3. Firebase Console Configuration Steps

### A. Authentication Setup
1. Go to **Firebase Console** -> **Authentication** -> **Sign-in method**.
2. Enable **Email/Password**.
3. Enable **Phone** authentication for OTP verification.

### B. Firestore Database Setup
1. Go to **Firestore Database**.
2. Database ID: `ai-studio-unitesolarfranch-424304a2-bb50-4177-bc5c-16cb69f67145`.
3. Location: `asia-east1` or default project location.

### C. Firebase Storage Setup
1. Go to **Storage**.
2. Bucket: `gen-lang-client-0939384399.firebasestorage.app`.
3. Storage paths configured:
   - `franchise/applicants/{applicantId}/`
   - `franchise/stores/{storeId}/`
   - `franchise/documents/{applicationId}/`
   - `franchise/agreements/{franchiseId}/`

---

## 4. Initializing & Deploying via Firebase CLI

Install Firebase CLI if needed:
```bash
npm install -g firebase-tools
firebase login
```

Deploy Security Rules & Indexes:
```bash
# Deploy Firestore security rules
firebase deploy --only firestore:rules

# Deploy Firestore composite indexes
firebase deploy --only firestore:indexes

# Deploy Storage security rules
firebase deploy --only storage
```

---

## 5. First Super Admin Setup

The system automatically initializes default Super Admin profile into the `users` collection in Firestore:

- **Email**: `superadmin@unitesolar.in`
- **Role**: `SUPER_ADMIN`
- **Status**: `ACTIVE`

Super Admin credentials and role levels cannot be self-assigned by standard frontend users. All role modifications require an authenticated `SUPER_ADMIN` or `ADMIN` session.

---

## 6. Firestore Database Collections Reference

1. `users`: User profiles with RBAC roles (`SUPER_ADMIN`, `ADMIN`, `SALES_MANAGER`, `SALES_EXECUTIVE`, etc.)
2. `leads`: Field sales lead CRM records with duplicate detection
3. `applicants`: Franchise applicant personal profiles
4. `businesses`: Applicant commercial store & business profiles
5. `stores`: Store physical survey data & geolocation tags
6. `storePhotos`: Store photo checklist images in Firebase Storage
7. `documents`: Uploaded verification documents (PAN, GST, Bank proof)
8. `applications`: Franchise applications (`US-FR-YYYY-XXXXXX`) with snapshotted commercial terms
9. `applicationScores`: Franchise potential score evaluations (0-100)
10. `followups`: Sales team task schedules
11. `leadStatusHistory`: Pipeline stage audit records
12. `territories`: District/City territory rights & availability
13. `franchises`: Activated franchise records (`US-FRANCHISE-XXXXXX`)
14. `franchiseOnboarding`: 12-stage onboarding checklists
15. `products`: Solar modules, inverters, batteries, EV chargers
16. `productCategories`: Product classification taxonomy
17. `partnerBrands`: Tier-1 partner brands (Godrej, Waaree, Luminous, Havells)
18. `inventory`: Stock levels per warehouse / franchise
19. `stockTransactions`: Inbound/Outbound inventory movements
20. `customers`: Franchise end-customer CRM database
21. `quotations` & `quotationItems`: Customer quotes
22. `salesOrders` & `salesOrderItems`: Customer orders
23. `services`: Rooftop installation & EPC service records with dynamic profit sharing
24. `supportTickets`: Technical & operational support tickets
25. `trainingPrograms` & `trainingEnrollments`: Franchise MSME business & technical training
26. `financingPrograms` & `financingApplications`: Bank & subsidy loan assistance applications
27. `notifications`: In-app alert notifications
28. `systemSettings`: Dynamic commercial configuration (franchise fee, profit share %)
29. `auditLogs`: Audit trail for compliance and operations
