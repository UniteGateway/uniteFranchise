import bcrypt from "bcryptjs";
import {
  seedFirestoreDefaults,
  COLLECTIONS
} from "./firebaseService.js";
import {
  db as firestoreDb,
  collection,
  getDocs,
  doc,
  setDoc,
  addDoc,
  updateDoc
} from "../firebase/firestore.js";

// Stateful Database with Firestore Synchronization
export class DataStore {
  public users: any[] = [];
  public systemSettings: any[] = [];
  public territories: any[] = [];
  public leads: any[] = [];
  public leadStatusHistory: any[] = [];
  public applicants: any[] = [];
  public businesses: any[] = [];
  public stores: any[] = [];
  public storePhotos: any[] = [];
  public documents: any[] = [];
  public applications: any[] = [];
  public followUps: any[] = [];
  public franchises: any[] = [];
  public onboardingTasks: any[] = [];
  public productCategories: any[] = [];
  public partnerBrands: any[] = [];
  public products: any[] = [];
  public inventory: any[] = [];
  public stockTransactions: any[] = [];
  public customers: any[] = [];
  public quotations: any[] = [];
  public salesOrders: any[] = [];
  public services: any[] = [];
  public supportTickets: any[] = [];
  public trainingPrograms: any[] = [];
  public trainingEnrollments: any[] = [];
  public financingPrograms: any[] = [];
  public financingApplications: any[] = [];
  public notifications: any[] = [];
  public auditLogs: any[] = [];
  public otps: Record<string, string> = {};

  constructor() {
    this.seedDefaults();
    this.initFirestoreSync();
  }

  private async initFirestoreSync() {
    try {
      await seedFirestoreDefaults();
      await this.loadFromFirestore();
    } catch (err) {
      console.error("Firestore sync init error:", err);
    }
  }

  public async loadFromFirestore() {
    try {
      // 1. Leads
      const leadsSnap = await getDocs(collection(firestoreDb, COLLECTIONS.LEADS));
      if (!leadsSnap.empty) {
        this.leads = leadsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }

      // 2. Applications
      const appSnap = await getDocs(collection(firestoreDb, COLLECTIONS.APPLICATIONS));
      if (!appSnap.empty) {
        this.applications = appSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }

      // 3. System Settings
      const settSnap = await getDocs(collection(firestoreDb, COLLECTIONS.SYSTEM_SETTINGS));
      if (!settSnap.empty) {
        this.systemSettings = settSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }

      // 4. Products
      const prodSnap = await getDocs(collection(firestoreDb, COLLECTIONS.PRODUCTS));
      if (!prodSnap.empty) {
        this.products = prodSnap.docs.map((d) => {
          const data = d.data();
          const dealerPrice = data.dealerPrice ?? data.sellingPrice ?? 0;
          return {
            id: d.id,
            ...data,
            dealerPrice,
            sellingPrice: data.sellingPrice ?? dealerPrice,
            mrp: data.mrp ?? 0
          };
        });
      }

      // 5. Territories
      const terSnap = await getDocs(collection(firestoreDb, COLLECTIONS.TERRITORIES));
      if (!terSnap.empty) {
        this.territories = terSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }

      // 6. Partner Brands
      const brandSnap = await getDocs(collection(firestoreDb, COLLECTIONS.PARTNER_BRANDS));
      if (!brandSnap.empty) {
        this.partnerBrands = brandSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }

      // 7. Franchises
      const fncSnap = await getDocs(collection(firestoreDb, COLLECTIONS.FRANCHISES));
      if (!fncSnap.empty) {
        this.franchises = fncSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }

      // 8. Users
      const usrSnap = await getDocs(collection(firestoreDb, COLLECTIONS.USERS));
      if (!usrSnap.empty) {
        const fsUsers = usrSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
        // Merge with local seed users if missing
        fsUsers.forEach((fu) => {
          if (!this.users.some((u) => u.email === fu.email || u.id === fu.id)) {
            this.users.push(fu);
          }
        });
      }
    } catch (err) {
      console.error("Firestore loading error:", err);
    }
  }

  // Firestore Sync Helper for new documents
  public async syncDocToFirestore(collectionName: string, docId: string, data: any) {
    try {
      await setDoc(doc(firestoreDb, collectionName, docId), data, { merge: true });
    } catch (err) {
      console.error(`Firestore sync error for ${collectionName}/${docId}:`, err);
    }
  }

  private async seedDefaults() {
    const passwordHash = await bcrypt.hash("UniteSolar2026!", 10);

    // Users (Complete 10-Role RBAC Matrix)
    this.users = [
      {
        id: "usr-superadmin",
        uid: "usr-superadmin",
        name: "Unite Corporate Super Admin",
        email: "superadmin@unitesolar.in",
        phone: "9667660773",
        passwordHash,
        role: "SUPER_ADMIN",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      },
      {
        id: "usr-admin",
        uid: "usr-admin",
        name: "Operations Admin",
        email: "admin@unitesolar.in",
        phone: "9829012345",
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      },
      {
        id: "usr-salesmanager",
        uid: "usr-salesmanager",
        name: "Ramesh Sharma (Zonal Manager)",
        email: "sales.manager@unitesolar.in",
        phone: "9829099999",
        passwordHash,
        role: "SALES_MANAGER",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      },
      {
        id: "usr-salesexec",
        uid: "usr-salesexec",
        name: "Vikram Singh (Field Executive)",
        email: "sales.exec@unitesolar.in",
        phone: "9876543210",
        passwordHash,
        role: "SALES_EXECUTIVE",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      },
      {
        id: "usr-reviewer",
        uid: "usr-reviewer",
        name: "Ananya Deshmukh (Franchise Reviewer)",
        email: "reviewer@unitesolar.in",
        phone: "9811122233",
        passwordHash,
        role: "FRANCHISE_REVIEWER",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      },
      {
        id: "usr-finance",
        uid: "usr-finance",
        name: "Suresh Gupta (Finance Head)",
        email: "finance@unitesolar.in",
        phone: "9844455566",
        passwordHash,
        role: "FINANCE",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      },
      {
        id: "usr-tech",
        uid: "usr-tech",
        name: "Er. Deepak Verma (Technical Lead)",
        email: "tech@unitesolar.in",
        phone: "9877788899",
        passwordHash,
        role: "TECHNICAL_TEAM",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      },
      {
        id: "usr-care",
        uid: "usr-care",
        name: "Pooja Malhotra (Customer Care Lead)",
        email: "care@unitesolar.in",
        phone: "9833322211",
        passwordHash,
        role: "CUSTOMER_CARE",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      },
      {
        id: "usr-stock",
        uid: "usr-stock",
        name: "Mahesh Kumar (Stock & Warehouse Manager)",
        email: "stock@unitesolar.in",
        phone: "9855566677",
        passwordHash,
        role: "STOCK_MANAGER",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      },
      {
        id: "usr-partner",
        uid: "usr-partner",
        name: "Rajesh Kothari (Franchise Partner)",
        email: "partner@unitesolar.in",
        phone: "9829012345",
        passwordHash,
        role: "FRANCHISE_PARTNER",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      }
    ];

    // System Commercial Settings
    this.systemSettings = [
      { id: "sett-1", key: "FRANCHISE_FEE", value: "500000", description: "Standard 5-Year Unit Franchise Fee in INR" },
      { id: "sett-2", key: "DISTRICT_FRANCHISE_FEE", value: "1000000", description: "District Master Franchise Fee in INR" },
      { id: "sett-3", key: "SERVICE_PROFIT_SHARE", value: "20", description: "Net profit share % on eligible EPC services" },
      { id: "sett-4", key: "PRODUCT_MARGIN_MIN", value: "6", description: "Minimum product margin %" },
      { id: "sett-5", key: "PRODUCT_MARGIN_MAX", value: "10", description: "Maximum product margin %" }
    ];

    // Territories
    this.territories = [
      { id: "ter-1", name: "Jaipur Central", state: "Rajasthan", district: "Jaipur", city: "Jaipur", pincode: "302001", status: "AVAILABLE", exclusive: false },
      { id: "ter-2", name: "Jodhpur Urban", state: "Rajasthan", district: "Jodhpur", city: "Jodhpur", pincode: "342001", status: "RESERVED", exclusive: false },
      { id: "ter-3", name: "Ahmedabad West", state: "Gujarat", district: "Ahmedabad", city: "Ahmedabad", pincode: "380001", status: "AVAILABLE", exclusive: false },
      { id: "ter-4", name: "Indore Metro", state: "Madhya Pradesh", district: "Indore", city: "Indore", pincode: "452001", status: "AVAILABLE", exclusive: false }
    ];

    // Categories
    this.productCategories = [
      { id: "cat-1", name: "Solar Modules", slug: "solar-modules", description: "Mono PERC, TOPCon & Bifacial PV Panels", displayOrder: 1 },
      { id: "cat-2", name: "Solar Inverters", slug: "solar-inverters", description: "On-Grid, Off-Grid & Hybrid String Inverters", displayOrder: 2 },
      { id: "cat-3", name: "Batteries", slug: "batteries", description: "Tubular Solar & Lithium-ion Storage", displayOrder: 3 },
      { id: "cat-4", name: "Solar Water Pumps", slug: "solar-water-pumps", description: "Submersible & Surface Pumps", displayOrder: 4 },
      { id: "cat-5", name: "EV Charging", slug: "ev-charging", description: "AC Fast & DC Ultra-Fast EV Chargers", displayOrder: 5 }
    ];

    // Partner Brands
    this.partnerBrands = [
      { id: "brd-1", name: "Godrej Solar", logo: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=120&auto=format&fit=crop&q=80", category: "Inverters & BESS", description: "Premium Solar Inverters", active: true, displayOrder: 1 },
      { id: "brd-2", name: "Waaree Energies", logo: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=120&auto=format&fit=crop&q=80", category: "Solar Panels", description: "Tier-1 Mono PERC Panels", active: true, displayOrder: 2 },
      { id: "brd-3", name: "Luminous", logo: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=120&auto=format&fit=crop&q=80", category: "Batteries", description: "Deep Cycle Tubular Batteries", active: true, displayOrder: 3 },
      { id: "brd-4", name: "Havells", logo: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?w=120&auto=format&fit=crop&q=80", category: "Electrical", description: "Solar DC Cables & Switchgear", active: true, displayOrder: 4 }
    ];

    // Products
    this.products = [
      {
        id: "prod-1",
        sku: "US-MOD-550W",
        name: "Unite Solar 550W Mono PERC Half-Cut Module",
        categoryId: "cat-1",
        brandId: "brd-2",
        mrp: 18500,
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
        id: "prod-2",
        sku: "US-INV-5KW",
        name: "Unite Grid-Tie Solar Inverter 5kW Dual MPPT",
        categoryId: "cat-2",
        brandId: "brd-1",
        mrp: 48000,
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
        id: "prod-3",
        sku: "US-BAT-150AH",
        name: "Unite Solar Tubular Battery 150Ah / 12V C10",
        categoryId: "cat-3",
        brandId: "brd-3",
        mrp: 16200,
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

    // Training Programs
    this.trainingPrograms = [
      { id: "tp-1", title: "Unite Solar MSME Franchise Business Mastery", category: "Business", description: "Comprehensive management, sales CRM & financial operations training.", durationHours: 16 },
      { id: "tp-2", title: "Solar Engineering & System Design Technical Course", category: "Technical", description: "Rooftop solar sizing, SLD diagrams & net-metering approval workflows.", durationHours: 24 }
    ];

    // Financing Programs
    this.financingPrograms = [
      { id: "fp-1", provider: "State Bank of India (SBI Surya Ghar)", programName: "PM Surya Ghar Subsidy Loan", description: "Low-interest rooftop solar financing up to ₹3 Lakhs.", eligibility: "Residential customers & small commercial establishments.", active: true },
      { id: "fp-2", provider: "SIDBI / Union Bank", programName: "MSME Green Solar Business Credit", description: "Term loan for franchisee store inventory and working capital.", eligibility: "Registered MSME unit franchisees with valid GST.", active: true }
    ];

    // Sample Lead
    const lead1 = {
      id: "lead-101",
      leadNumber: "US-LD-2026-100852",
      source: "FIELD_VISIT",
      name: "Rajesh Kothari",
      phone: "9829012345",
      whatsapp: "9829012345",
      email: "kothari.electric@gmail.com",
      city: "Jaipur",
      state: "Rajasthan",
      district: "Jaipur",
      pincode: "302001",
      businessName: "Kothari Electricals & Hardware",
      businessType: "ELECTRICAL_STORE",
      salespersonId: "usr-salesexec",
      territoryId: "ter-1",
      status: "INTERESTED",
      priority: "HIGH",
      notes: "Established store for 12 years. High daily footfall. Interested in ₹5 Lakh franchise fee model.",
      potentialScore: 84,
      createdAt: new Date().toISOString()
    };
    this.leads.push(lead1);

    // Sample Support Ticket
    this.supportTickets.push({
      id: "tkt-101",
      ticketNumber: "US-TKT-771029",
      category: "TECHNICAL",
      priority: "HIGH",
      subject: "5kW Inverter WiFi Dongle Pairing Assistance",
      description: "Franchise technician requires support connecting Godrej inverter dongle to local client router.",
      status: "OPEN",
      createdAt: new Date().toISOString()
    });
  }
}

export const db = new DataStore();
