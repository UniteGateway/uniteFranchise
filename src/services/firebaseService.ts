import {
  db,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit as limitConstraint,
  serverTimestamp
} from "../firebase/firestore.js";
import {
  auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  firebaseSignOut
} from "../firebase/auth.js";
import {
  storage,
  ref,
  uploadBytes,
  getDownloadURL
} from "../firebase/storage.js";
import { generateLeadNumber, generateApplicationNumber, generateFranchiseNumber, generateTicketNumber, generateQuotationNumber, generateOrderNumber, generateServiceNumber } from "../utils/idGenerator.js";
import { calculateFranchisePotentialScore } from "../utils/scoring.js";

// Collection Names
export const COLLECTIONS = {
  USERS: "users",
  LEADS: "leads",
  APPLICANTS: "applicants",
  BUSINESSES: "businesses",
  STORES: "stores",
  STORE_PHOTOS: "storePhotos",
  DOCUMENTS: "documents",
  APPLICATIONS: "applications",
  APPLICATION_SCORES: "applicationScores",
  FOLLOWUPS: "followups",
  LEAD_STATUS_HISTORY: "leadStatusHistory",
  TERRITORIES: "territories",
  FRANCHISES: "franchises",
  FRANCHISE_ONBOARDING: "franchiseOnboarding",
  PRODUCTS: "products",
  PRODUCT_CATEGORIES: "productCategories",
  PARTNER_BRANDS: "partnerBrands",
  INVENTORY: "inventory",
  STOCK_TRANSACTIONS: "stockTransactions",
  CUSTOMERS: "customers",
  QUOTATIONS: "quotations",
  QUOTATION_ITEMS: "quotationItems",
  SALES_ORDERS: "salesOrders",
  SALES_ORDER_ITEMS: "salesOrderItems",
  SERVICES: "services",
  SUPPORT_TICKETS: "supportTickets",
  TRAINING_PROGRAMS: "trainingPrograms",
  TRAINING_ENROLLMENTS: "trainingEnrollments",
  FINANCING_PROGRAMS: "financingPrograms",
  FINANCING_APPLICATIONS: "financingApplications",
  NOTIFICATIONS: "notifications",
  SYSTEM_SETTINGS: "systemSettings",
  AUDIT_LOGS: "auditLogs"
};

// Seed defaults into Firestore if empty
export async function seedFirestoreDefaults() {
  try {
    // 1. System Settings
    const settingsSnap = await getDocs(collection(db, COLLECTIONS.SYSTEM_SETTINGS));
    if (settingsSnap.empty) {
      console.log("Seeding initial Firestore systemSettings...");
      const defaultSettings = [
        { key: "FRANCHISE_FEE", value: "500000", description: "Standard 5-Year Unit Franchise Fee in INR" },
        { key: "DISTRICT_FRANCHISE_FEE", value: "1000000", description: "District Master Franchise Fee in INR" },
        { key: "SERVICE_PROFIT_SHARE", value: "20", description: "Net profit share % on eligible EPC services" },
        { key: "PRODUCT_MARGIN_MIN", value: "6", description: "Minimum product margin %" },
        { key: "PRODUCT_MARGIN_MAX", value: "10", description: "Maximum product margin %" }
      ];
      for (const s of defaultSettings) {
        await setDoc(doc(db, COLLECTIONS.SYSTEM_SETTINGS, s.key), s);
      }
    }

    // 2. Partner Brands
    const brandsSnap = await getDocs(collection(db, COLLECTIONS.PARTNER_BRANDS));
    if (brandsSnap.empty) {
      console.log("Seeding initial Firestore partnerBrands...");
      const initialBrands = [
        { name: "Godrej Solar", logoUrl: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=120&auto=format&fit=crop&q=80", category: "Inverters & BESS", description: "Premium Solar Inverters", active: true, displayOrder: 1, commercialTerms: "8–10% Margin" },
        { name: "Waaree Energies", logoUrl: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=120&auto=format&fit=crop&q=80", category: "Solar Panels", description: "Tier-1 Mono PERC Panels", active: true, displayOrder: 2, commercialTerms: "6–9% Margin" },
        { name: "Luminous", logoUrl: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=120&auto=format&fit=crop&q=80", category: "Batteries", description: "Deep Cycle Tubular Batteries", active: true, displayOrder: 3, commercialTerms: "7–8.5% Margin" },
        { name: "Havells", logoUrl: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?w=120&auto=format&fit=crop&q=80", category: "Electrical", description: "Solar DC Cables & Switchgear", active: true, displayOrder: 4, commercialTerms: "10% Margin" }
      ];
      for (const b of initialBrands) {
        await addDoc(collection(db, COLLECTIONS.PARTNER_BRANDS), { ...b, createdAt: new Date().toISOString() });
      }
    }

    // 3. Products
    const productsSnap = await getDocs(collection(db, COLLECTIONS.PRODUCTS));
    if (productsSnap.empty) {
      console.log("Seeding initial Firestore products...");
      const initialProducts = [
        {
          sku: "US-MOD-550W",
          name: "Unite Solar 550W Mono PERC Half-Cut Module",
          categoryId: "cat-solar-modules",
          brandId: "Waaree Energies",
          mrp: 18500,
          dealerPrice: 16800,
          sellingPrice: 16800,
          purchasePrice: 15200,
          marginMin: 6,
          marginMax: 9.5,
          specifications: "550W, 144 Half-Cut Cells, 21.3% Efficiency",
          warrantyYears: 25,
          imageUrl: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=500&auto=format&fit=crop&q=80",
          active: true,
          inStock: true,
          featured: true,
          createdAt: new Date().toISOString()
        },
        {
          sku: "US-INV-5KW",
          name: "Unite Grid-Tie Solar Inverter 5kW Dual MPPT",
          categoryId: "cat-solar-inverters",
          brandId: "Godrej Solar",
          mrp: 48000,
          dealerPrice: 43200,
          sellingPrice: 43200,
          purchasePrice: 38800,
          marginMin: 8,
          marginMax: 10,
          specifications: "5kW Single Phase, Dual MPPT Tracker, WiFi Monitoring",
          warrantyYears: 10,
          imageUrl: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=500&auto=format&fit=crop&q=80",
          active: true,
          inStock: true,
          featured: true,
          createdAt: new Date().toISOString()
        },
        {
          sku: "US-BAT-150AH",
          name: "Unite Solar Tubular Battery 150Ah / 12V C10",
          categoryId: "cat-batteries",
          brandId: "Luminous",
          mrp: 16200,
          dealerPrice: 14800,
          sellingPrice: 14800,
          purchasePrice: 13200,
          marginMin: 7,
          marginMax: 8.6,
          specifications: "150Ah C10 Deep Cycle Tall Tubular Battery",
          warrantyYears: 5,
          imageUrl: "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=500&auto=format&fit=crop&q=80",
          active: true,
          inStock: true,
          featured: false,
          createdAt: new Date().toISOString()
        }
      ];
      for (const p of initialProducts) {
        await addDoc(collection(db, COLLECTIONS.PRODUCTS), p);
      }
    }

    // 4. Territories
    const terSnap = await getDocs(collection(db, COLLECTIONS.TERRITORIES));
    if (terSnap.empty) {
      console.log("Seeding initial Firestore territories...");
      const initialTerritories = [
        { name: "Jaipur Central", state: "Rajasthan", district: "Jaipur", city: "Jaipur", pincode: "302001", status: "AVAILABLE", exclusive: false, createdAt: new Date().toISOString() },
        { name: "Jodhpur Urban", state: "Rajasthan", district: "Jodhpur", city: "Jodhpur", pincode: "342001", status: "RESERVED", exclusive: false, createdAt: new Date().toISOString() },
        { name: "Ahmedabad West", state: "Gujarat", district: "Ahmedabad", city: "Ahmedabad", pincode: "380001", status: "AVAILABLE", exclusive: false, createdAt: new Date().toISOString() },
        { name: "Indore Metro", state: "Madhya Pradesh", district: "Indore", city: "Indore", pincode: "452001", status: "AVAILABLE", exclusive: false, createdAt: new Date().toISOString() }
      ];
      for (const t of initialTerritories) {
        await addDoc(collection(db, COLLECTIONS.TERRITORIES), t);
      }
    }

    // 5. Initial RBAC User profiles into Firestore users collection
    const usersSnap = await getDocs(collection(db, COLLECTIONS.USERS));
    if (usersSnap.empty) {
      console.log("Seeding initial RBAC user profiles into Firestore users collection...");
      const defaultUsers = [
        {
          uid: "usr-superadmin",
          name: "Unite Corporate Super Admin",
          email: "superadmin@unitesolar.in",
          phone: "9667660773",
          role: "SUPER_ADMIN",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          uid: "usr-admin",
          name: "Operations Admin",
          email: "admin@unitesolar.in",
          phone: "9829012345",
          role: "ADMIN",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          uid: "usr-salesmanager",
          name: "Ramesh Sharma (Zonal Manager)",
          email: "sales.manager@unitesolar.in",
          phone: "9829099999",
          role: "SALES_MANAGER",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          uid: "usr-salesexec",
          name: "Vikram Singh (Field Executive)",
          email: "sales.exec@unitesolar.in",
          phone: "9876543210",
          role: "SALES_EXECUTIVE",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          uid: "usr-reviewer",
          name: "Ananya Deshmukh (Franchise Reviewer)",
          email: "reviewer@unitesolar.in",
          phone: "9811122233",
          role: "FRANCHISE_REVIEWER",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          uid: "usr-finance",
          name: "Suresh Gupta (Finance Head)",
          email: "finance@unitesolar.in",
          phone: "9844455566",
          role: "FINANCE",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          uid: "usr-tech",
          name: "Er. Deepak Verma (Technical Lead)",
          email: "tech@unitesolar.in",
          phone: "9877788899",
          role: "TECHNICAL_TEAM",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          uid: "usr-care",
          name: "Pooja Malhotra (Customer Care Lead)",
          email: "care@unitesolar.in",
          phone: "9833322211",
          role: "CUSTOMER_CARE",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          uid: "usr-stock",
          name: "Mahesh Kumar (Stock & Warehouse Manager)",
          email: "stock@unitesolar.in",
          phone: "9855566677",
          role: "STOCK_MANAGER",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          uid: "usr-partner",
          name: "Rajesh Kothari (Franchise Partner)",
          email: "partner@unitesolar.in",
          phone: "9829012345",
          role: "FRANCHISE_PARTNER",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      for (const u of defaultUsers) {
        await setDoc(doc(db, COLLECTIONS.USERS, u.uid), u);
      }
    }
  } catch (err) {
    console.error("Firestore seed check error:", err);
  }
}

// Check for possible duplicates before lead creation
export async function checkForDuplicateLead(phone: string, email?: string, businessName?: string) {
  try {
    const qPhone = query(collection(db, COLLECTIONS.LEADS), where("phone", "==", phone));
    const phoneSnap = await getDocs(qPhone);
    if (!phoneSnap.empty) {
      const existing = phoneSnap.docs[0].data();
      return { isDuplicate: true, field: "phone", existingLead: existing };
    }

    if (email && email.trim() !== "") {
      const qEmail = query(collection(db, COLLECTIONS.LEADS), where("email", "==", email.toLowerCase()));
      const emailSnap = await getDocs(qEmail);
      if (!emailSnap.empty) {
        return { isDuplicate: true, field: "email", existingLead: emailSnap.docs[0].data() };
      }
    }

    return { isDuplicate: false };
  } catch (err) {
    console.error("Duplicate check error:", err);
    return { isDuplicate: false };
  }
}

// Upload Store Photo to Firebase Storage
export async function uploadStorePhotoToStorage(
  applicationId: string,
  type: string,
  base64OrFileUrl: string,
  metadata?: { latitude?: number; longitude?: number; capturedBy?: string }
) {
  try {
    let downloadUrl = base64OrFileUrl;
    let storagePath = `franchise/stores/${applicationId}/${type}_${Date.now()}.jpg`;

    // If base64 data URL, upload to Firebase Storage
    if (base64OrFileUrl.startsWith("data:")) {
      const storageRef = ref(storage, storagePath);
      // Convert base64 to byte array/blob
      const response = await fetch(base64OrFileUrl);
      const blob = await response.blob();
      const snapshot = await uploadBytes(storageRef, blob, { contentType: blob.type || "image/jpeg" });
      downloadUrl = await getDownloadURL(snapshot.ref);
    }

    const photoDoc = {
      applicationId,
      type,
      storagePath,
      downloadUrl,
      fileName: `${type.toLowerCase()}_${Date.now()}.jpg`,
      mimeType: "image/jpeg",
      latitude: metadata?.latitude || null,
      longitude: metadata?.longitude || null,
      capturedAt: new Date().toISOString(),
      uploadedBy: metadata?.capturedBy || "Sales Executive",
      createdAt: new Date().toISOString()
    };

    const docRef = await addDoc(collection(db, COLLECTIONS.STORE_PHOTOS), photoDoc);
    return { id: docRef.id, ...photoDoc };
  } catch (err) {
    console.error("Storage upload error:", err);
    throw err;
  }
}

// Upload Document to Firebase Storage
export async function uploadDocumentToStorage(
  applicationId: string,
  type: string,
  base64OrFileUrl: string,
  uploadedBy: string = "Applicant"
) {
  try {
    let downloadUrl = base64OrFileUrl;
    let storagePath = `franchise/documents/${applicationId}/${type}_${Date.now()}.pdf`;

    if (base64OrFileUrl.startsWith("data:")) {
      const storageRef = ref(storage, storagePath);
      const response = await fetch(base64OrFileUrl);
      const blob = await response.blob();
      const snapshot = await uploadBytes(storageRef, blob);
      downloadUrl = await getDownloadURL(snapshot.ref);
    }

    const docRecord = {
      applicationId,
      type,
      storagePath,
      downloadUrl,
      fileName: `${type.toLowerCase()}_doc.pdf`,
      mimeType: "application/pdf",
      verificationStatus: "PENDING",
      verifiedBy: null,
      verifiedAt: null,
      uploadedBy,
      createdAt: new Date().toISOString()
    };

    const docRef = await addDoc(collection(db, COLLECTIONS.DOCUMENTS), docRecord);
    return { id: docRef.id, ...docRecord };
  } catch (err) {
    console.error("Document upload error:", err);
    throw err;
  }
}

// Snapshot system commercial settings for an application
export async function getCommercialSettingsSnapshot() {
  try {
    const settingsSnap = await getDocs(collection(db, COLLECTIONS.SYSTEM_SETTINGS));
    const obj: Record<string, any> = {};
    settingsSnap.forEach((doc) => {
      const data = doc.data();
      const num = Number(data.value);
      obj[data.key] = isNaN(num) ? data.value : num;
    });

    return {
      franchiseFee: obj.FRANCHISE_FEE || 500000,
      districtFranchiseFee: obj.DISTRICT_FRANCHISE_FEE || 1000000,
      serviceProfitShare: obj.SERVICE_PROFIT_SHARE || 20,
      productMarginMin: obj.PRODUCT_MARGIN_MIN || 6,
      productMarginMax: obj.PRODUCT_MARGIN_MAX || 10,
      currency: "INR",
      snapshottedAt: new Date().toISOString()
    };
  } catch (err) {
    return {
      franchiseFee: 500000,
      serviceProfitShare: 20,
      productMarginMin: 6,
      productMarginMax: 10,
      currency: "INR",
      snapshottedAt: new Date().toISOString()
    };
  }
}

// Log Audit
export async function logAudit(userId: string, action: string, collectionName: string, documentId: string, details?: any) {
  try {
    await addDoc(collection(db, COLLECTIONS.AUDIT_LOGS), {
      userId,
      action,
      collection: collectionName,
      documentId,
      details: details || null,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error("Audit log error:", err);
  }
}
