import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting Unite Solar database seed...");

  // 1. Password Hashing
  const defaultPasswordHash = await bcrypt.hash("UniteSolar2026!", 10);

  // 2. Users & Roles
  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@unitesolar.in" },
    update: {},
    create: {
      name: "Unite Corporate Super Admin",
      email: "superadmin@unitesolar.in",
      phone: "9667660773",
      passwordHash: defaultPasswordHash,
      role: "SUPER_ADMIN",
      status: "ACTIVE"
    }
  });

  const salesManager = await prisma.user.upsert({
    where: { email: "sales.manager@unitesolar.in" },
    update: {},
    create: {
      name: "Ramesh Sharma (Zonal Head)",
      email: "sales.manager@unitesolar.in",
      phone: "9829012345",
      passwordHash: defaultPasswordHash,
      role: "SALES_MANAGER",
      status: "ACTIVE"
    }
  });

  const salesExec = await prisma.user.upsert({
    where: { email: "sales.exec@unitesolar.in" },
    update: {},
    create: {
      name: "Vikram Singh (Senior Field Exec)",
      email: "sales.exec@unitesolar.in",
      phone: "9876543210",
      passwordHash: defaultPasswordHash,
      role: "SALES_EXECUTIVE",
      status: "ACTIVE"
    }
  });

  console.log(`Seeded users: ${superAdmin.email}, ${salesManager.email}, ${salesExec.email}`);

  // 3. System Commercial Settings
  const settings = [
    { key: "FRANCHISE_FEE", value: "500000", description: "Standard 5-Year Unit Franchise Licence Fee in INR" },
    { key: "SERVICE_PROFIT_SHARE", value: "20", description: "Net profit share % on eligible EPC and engineering services" },
    { key: "PRODUCT_MARGIN_MIN", value: "6", description: "Minimum product distribution margin %" },
    { key: "PRODUCT_MARGIN_MAX", value: "10", description: "Maximum product distribution margin %" },
    { key: "DISTRICT_FRANCHISE_FEE", value: "1000000", description: "District Master Franchise Licence Fee in INR" },
    { key: "BILL_SAVINGS_PROFIT_SHARE", value: "30", description: "Power bill net savings share % for solar PPA projects" }
  ];

  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: { value: s.value, description: s.description },
      create: s
    });
  }

  console.log("Seeded system commercial settings.");

  // 4. Sample Territories
  const territoriesData = [
    { name: "Jaipur Central", state: "Rajasthan", district: "Jaipur", city: "Jaipur", pincode: "302001", status: "AVAILABLE" as const },
    { name: "Jodhpur Urban", state: "Rajasthan", district: "Jodhpur", city: "Jodhpur", pincode: "342001", status: "RESERVED" as const },
    { name: "Ahmedabad West", state: "Gujarat", district: "Ahmedabad", city: "Ahmedabad", pincode: "380001", status: "AVAILABLE" as const },
    { name: "Indore Metro", state: "Madhya Pradesh", district: "Indore", city: "Indore", pincode: "452001", status: "AVAILABLE" as const },
    { name: "Lucknow North", state: "Uttar Pradesh", district: "Lucknow", city: "Lucknow", pincode: "226001", status: "AVAILABLE" as const }
  ];

  for (const t of territoriesData) {
    const existing = await prisma.territory.findFirst({ where: { name: t.name } });
    if (!existing) {
      await prisma.territory.create({ data: t });
    }
  }

  // 5. Product Categories
  const categoriesData = [
    { name: "Solar Modules", slug: "solar-modules", description: "Mono PERC, TOPCon & Bifacial PV Panels", displayOrder: 1 },
    { name: "Solar Inverters", slug: "solar-inverters", description: "On-Grid, Off-Grid & Hybrid String Inverters", displayOrder: 2 },
    { name: "Batteries", slug: "batteries", description: "Tubular Solar & Lithium-ion Energy Storage", displayOrder: 3 },
    { name: "Solar Water Pumps", slug: "solar-water-pumps", description: "Submersible & Surface Agricultural Pumps", displayOrder: 4 },
    { name: "EV Charging", slug: "ev-charging", description: "AC Fast & DC Ultra-Fast EV Chargers", displayOrder: 5 },
    { name: "Solar Street Lights", slug: "solar-street-lights", description: "All-In-One Integrated LED Solar Lights", displayOrder: 6 }
  ];

  const catMap: Record<string, string> = {};
  for (const c of categoriesData) {
    const cat = await prisma.productCategory.upsert({
      where: { slug: c.slug },
      update: {},
      create: c
    });
    catMap[c.name] = cat.id;
  }

  // 6. Partner Brands
  const brandsData = [
    { name: "Godrej Solar", logo: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=120&auto=format&fit=crop&q=80", category: "Inverters & BESS", description: "Premium Solar Inverters & Energy Solutions", displayOrder: 1 },
    { name: "Waaree Energies", logo: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=120&auto=format&fit=crop&q=80", category: "Solar Panels", description: "Tier-1 Mono PERC & TOPCon Modules", displayOrder: 2 },
    { name: "Luminous", logo: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=120&auto=format&fit=crop&q=80", category: "Inverters & Batteries", description: "Trusted Solar Inverters & Tubular Batteries", displayOrder: 3 },
    { name: "Havells", logo: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?w=120&auto=format&fit=crop&q=80", category: "Electrical Accessories", description: "Cables, Switchgear & Solar Protection", displayOrder: 4 },
    { name: "Polycab", logo: "https://images.unsplash.com/photo-1558441719-6705166e03c0?w=120&auto=format&fit=crop&q=80", category: "Cables & Switchgear", description: "DC Solar Cables & Distribution Boxes", displayOrder: 5 }
  ];

  const brandMap: Record<string, string> = {};
  for (const b of brandsData) {
    const brand = await prisma.partnerBrand.upsert({
      where: { name: b.name },
      update: {},
      create: b
    });
    brandMap[b.name] = brand.id;
  }

  // 7. Initial Seed Products
  const productsData = [
    {
      sku: "US-MOD-550W",
      name: "Unite Solar 550W Mono PERC Half-Cut Module",
      categoryId: catMap["Solar Modules"],
      brandId: brandMap["Waaree Energies"],
      mrp: 18500,
      sellingPrice: 16800,
      purchasePrice: 15200,
      marginMin: 6,
      marginMax: 9.5,
      specifications: "550W, 144 Half-Cut Cells, 21.3% Efficiency, Anodized Frame",
      warrantyYears: 25,
      imageUrl: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=500&auto=format&fit=crop&q=80",
      featured: true,
      description: "Tier-1 high efficiency solar PV panel for residential and commercial rooftop projects."
    },
    {
      sku: "US-INV-5KW",
      name: "Unite Grid-Tie Solar Inverter 5kW Dual MPPT",
      categoryId: catMap["Solar Inverters"],
      brandId: brandMap["Godrej Solar"],
      mrp: 48000,
      sellingPrice: 43200,
      purchasePrice: 38800,
      marginMin: 8,
      marginMax: 10,
      specifications: "5kW Single Phase, Dual MPPT Tracker, WiFi App Monitoring",
      warrantyYears: 10,
      imageUrl: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=500&auto=format&fit=crop&q=80",
      featured: true,
      description: "High efficiency smart solar inverter with mobile app monitoring and surge protection."
    },
    {
      sku: "US-BAT-150AH",
      name: "Unite Solar Tubular Battery 150Ah / 12V C10",
      categoryId: catMap["Batteries"],
      brandId: brandMap["Luminous"],
      mrp: 16200,
      sellingPrice: 14800,
      purchasePrice: 13200,
      marginMin: 7,
      marginMax: 8.6,
      specifications: "150Ah C10 Deep Cycle Tall Tubular Battery",
      warrantyYears: 5,
      imageUrl: "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=500&auto=format&fit=crop&q=80",
      featured: false,
      description: "Long-life heavy duty solar tubular battery engineered for deep discharge cycles."
    }
  ];

  for (const p of productsData) {
    if (p.categoryId) {
      await prisma.product.upsert({
        where: { sku: p.sku },
        update: {},
        create: p
      });
    }
  }

  console.log("Seeded product categories, partner brands, and initial products.");
  console.log("Unite Solar database seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Database seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
