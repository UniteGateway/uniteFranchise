/**
 * Seeds a fresh Unite Solar Franchise database.
 *
 *   npx tsx scripts/seed.ts
 *
 * Idempotent: every insert is an upsert on a natural key, so running it twice does not
 * duplicate rows. Safe to re-run after a migration.
 *
 * Staff accounts are created in Supabase Auth with app_metadata.role set, and a matching
 * profiles row. When SEED_PASSWORD is set it is used only for superadmin@ and partner@
 * (the sandbox pair). Every other seed account gets its own generated password, printed
 * once on create. Existing accounts are never re-passworded.
 */

import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import territories from "./seedTerritories.json" with { type: "json" };

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error(
    "SUPABASE_URL and SUPABASE_SECRET_KEY must be set in .env before seeding.\n" +
      "See .env.example."
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const SHARED_SEED_EMAILS = new Set([
  "superadmin@unitesolar.in",
  "partner@unitesolar.in"
]);

function newSeedPassword(): string {
  return crypto.randomBytes(12).toString("base64url");
}

function passwordFor(email: string): string {
  if (process.env.SEED_PASSWORD && SHARED_SEED_EMAILS.has(email)) {
    return process.env.SEED_PASSWORD;
  }
  return newSeedPassword();
}

// ---------------------------------------------------------------------------
// Reference data
// ---------------------------------------------------------------------------

const STAFF = [
  { name: "Unite Corporate Super Admin", email: "superadmin@unitesolar.in", phone: "9667660773", role: "SUPER_ADMIN" },
  { name: "Operations Admin", email: "admin@unitesolar.in", phone: "9829012345", role: "ADMIN" },
  { name: "Ramesh Sharma (Zonal Manager)", email: "sales.manager@unitesolar.in", phone: "9829099999", role: "SALES_MANAGER" },
  { name: "Vikram Singh (Field Executive)", email: "sales.exec@unitesolar.in", phone: "9876543210", role: "SALES_EXECUTIVE" },
  { name: "Ananya Deshmukh (Franchise Reviewer)", email: "reviewer@unitesolar.in", phone: "9811122233", role: "FRANCHISE_REVIEWER" },
  { name: "Suresh Gupta (Finance Head)", email: "finance@unitesolar.in", phone: "9844455566", role: "FINANCE" },
  { name: "Er. Deepak Verma (Technical Lead)", email: "tech@unitesolar.in", phone: "9877788899", role: "TECHNICAL_TEAM" },
  { name: "Pooja Malhotra (Customer Care Lead)", email: "care@unitesolar.in", phone: "9833322211", role: "CUSTOMER_CARE" },
  { name: "Mahesh Kumar (Stock & Warehouse Manager)", email: "stock@unitesolar.in", phone: "9855566677", role: "STOCK_MANAGER" },
  { name: "Rajesh Kothari (Franchise Partner)", email: "partner@unitesolar.in", phone: "9829012340", role: "FRANCHISE_PARTNER" }
] as const;

const SETTINGS = [
  { key: "FRANCHISE_FEE", value: "500000", description: "Standard 5-Year Unit Franchise Fee in INR" },
  { key: "DISTRICT_FRANCHISE_FEE", value: "1000000", description: "District Master Franchise Fee in INR" },
  { key: "SERVICE_PROFIT_SHARE", value: "20", description: "Net profit share % on eligible EPC services" },
  { key: "DISTRICT_SERVICE_PROFIT_SHARE", value: "25", description: "District master service profit share %" },
  { key: "BILL_SAVINGS_PROFIT_SHARE", value: "30", description: "Bill savings profit share %" },
  { key: "DISTRICT_BILL_SAVINGS_PROFIT_SHARE", value: "50", description: "District bill savings profit share %" },
  { key: "PRODUCT_MARGIN_MIN", value: "6", description: "Minimum product margin %" },
  { key: "PRODUCT_MARGIN_MAX", value: "10", description: "Maximum product margin %" }
];

const CATEGORIES = [
  { name: "Solar Modules", slug: "solar-modules", description: "Mono PERC, TOPCon & Bifacial PV Panels", display_order: 1 },
  { name: "Solar Inverters", slug: "solar-inverters", description: "On-Grid, Off-Grid & Hybrid String Inverters", display_order: 2 },
  { name: "Batteries", slug: "batteries", description: "Tubular Solar & Lithium-ion Storage", display_order: 3 },
  { name: "Solar Water Pumps", slug: "solar-water-pumps", description: "Submersible & Surface Pumps", display_order: 4 },
  { name: "EV Charging", slug: "ev-charging", description: "AC Fast & DC Ultra-Fast EV Chargers", display_order: 5 }
];

const BRANDS = [
  { name: "Godrej Solar", category: "Inverters & BESS", description: "Premium Solar Inverters", display_order: 1 },
  { name: "Waaree Energies", category: "Solar Panels", description: "Tier-1 Mono PERC Panels", display_order: 2 },
  { name: "Luminous", category: "Batteries", description: "Deep Cycle Tubular Batteries", display_order: 3 },
  { name: "Havells", category: "Electrical", description: "Solar DC Cables & Switchgear", display_order: 4 }
];

const PRODUCTS = [
  {
    sku: "US-MOD-550W",
    name: "Unite Solar 550W Mono PERC Half-Cut Module",
    categorySlug: "solar-modules",
    brandName: "Waaree Energies",
    mrp: 18500, selling_price: 16800, purchase_price: 15200,
    margin_min: 6, margin_max: 9.5,
    specifications: "550W, 144 Half-Cut Cells, 21.3% Efficiency",
    warranty_years: 25, featured: true
  },
  {
    sku: "US-INV-5KW",
    name: "Unite Grid-Tie Solar Inverter 5kW Dual MPPT",
    categorySlug: "solar-inverters",
    brandName: "Godrej Solar",
    mrp: 48000, selling_price: 43200, purchase_price: 38800,
    margin_min: 8, margin_max: 10,
    specifications: "5kW Single Phase, Dual MPPT Tracker, WiFi Monitoring",
    warranty_years: 10, featured: true
  },
  {
    sku: "US-BAT-150AH",
    name: "Unite Solar Tubular Battery 150Ah / 12V C10",
    categorySlug: "batteries",
    brandName: "Luminous",
    mrp: 16200, selling_price: 14800, purchase_price: 13200,
    margin_min: 7, margin_max: 8.6,
    specifications: "150Ah C10 Deep Cycle Tall Tubular Battery",
    warranty_years: 5, featured: false
  }
];

const TRAINING = [
  {
    title: "Unite Solar MSME Franchise Business Mastery",
    category: "Business",
    description: "Comprehensive management, sales CRM & financial operations training.",
    duration_hours: 16
  },
  {
    title: "Solar Engineering & System Design Technical Course",
    category: "Technical",
    description: "Rooftop solar sizing, SLD diagrams & net-metering approval workflows.",
    duration_hours: 24
  }
];

const FINANCING = [
  {
    provider: "State Bank of India (SBI Surya Ghar)",
    program_name: "PM Surya Ghar Subsidy Loan",
    description: "Low-interest rooftop solar financing up to ₹3 Lakhs.",
    eligibility: "Residential customers & small commercial establishments."
  },
  {
    provider: "SIDBI / Union Bank",
    program_name: "MSME Green Solar Business Credit",
    description: "Term loan for franchisee store inventory and working capital.",
    eligibility: "Registered MSME unit franchisees with valid GST."
  }
];

// ---------------------------------------------------------------------------
// Seeding
// ---------------------------------------------------------------------------

function fail(step: string, error: { message: string }): never {
  console.error(`✗ ${step}: ${error.message}`);
  process.exit(1);
}

async function seedStaff() {
  // listUsers is paginated; one page of 200 covers the ten seed accounts comfortably.
  const { data: existing, error: listError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200
  });
  if (listError) fail("listing auth users", listError);

  const byEmail = new Map(
    (existing?.users ?? []).map((u) => [u.email?.toLowerCase(), u])
  );

  let created = 0;
  let updated = 0;
  const createdPasswords: Array<{ email: string; role: string; password: string; shared: boolean }> =
    [];

  for (const person of STAFF) {
    const email = person.email.toLowerCase();
    const found = byEmail.get(email);

    let userId: string;

    if (found) {
      // Keep app_metadata.role authoritative and in step with the profiles row.
      // Do not reset the password of an account that already exists.
      const { error } = await supabase.auth.admin.updateUserById(found.id, {
        app_metadata: { role: person.role, name: person.name }
      });
      if (error) fail(`updating ${email}`, error);
      userId = found.id;
      updated += 1;
    } else {
      const password = passwordFor(email);
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        app_metadata: { role: person.role, name: person.name },
        user_metadata: { name: person.name, phone: person.phone }
      });
      if (error || !data.user) fail(`creating ${email}`, error ?? { message: "no user returned" });
      userId = data.user.id;
      created += 1;
      createdPasswords.push({
        email,
        role: person.role,
        password,
        shared: Boolean(process.env.SEED_PASSWORD && SHARED_SEED_EMAILS.has(email))
      });
    }

    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: userId,
        name: person.name,
        email,
        phone: person.phone,
        role: person.role,
        status: "ACTIVE"
      },
      { onConflict: "id" }
    );
    if (profileError) fail(`profile for ${email}`, profileError);
  }

  console.log(`✓ staff accounts: ${created} created, ${updated} updated`);
  return createdPasswords;
}

async function seedReferenceData() {
  const settings = await supabase
    .from("system_settings")
    .upsert(SETTINGS, { onConflict: "key" });
  if (settings.error) fail("system_settings", settings.error);
  console.log(`✓ system settings: ${SETTINGS.length}`);

  const categories = await supabase
    .from("product_categories")
    .upsert(CATEGORIES, { onConflict: "slug" })
    .select("id, slug");
  if (categories.error) fail("product_categories", categories.error);
  console.log(`✓ product categories: ${CATEGORIES.length}`);

  // partner_brands has no unique key on name, so existing rows are matched by hand to
  // keep the seed idempotent without changing the schema.
  const { data: existingBrands, error: brandsReadError } = await supabase
    .from("partner_brands")
    .select("id, name");
  if (brandsReadError) fail("reading partner_brands", brandsReadError);

  const brandIdByName = new Map(
    (existingBrands ?? []).map((b) => [b.name as string, b.id as string])
  );

  for (const brand of BRANDS) {
    const existingId = brandIdByName.get(brand.name);
    if (existingId) {
      const { error } = await supabase
        .from("partner_brands")
        .update({ ...brand, active: true })
        .eq("id", existingId);
      if (error) fail(`brand ${brand.name}`, error);
    } else {
      const { data, error } = await supabase
        .from("partner_brands")
        .insert({ ...brand, active: true, territories: "Pan-India" })
        .select("id")
        .single();
      if (error) fail(`brand ${brand.name}`, error);
      brandIdByName.set(brand.name, data.id);
    }
  }
  console.log(`✓ partner brands: ${BRANDS.length}`);

  const categoryIdBySlug = new Map(
    (categories.data ?? []).map((c) => [c.slug as string, c.id as string])
  );

  const productRows = PRODUCTS.map(({ categorySlug, brandName, ...rest }) => ({
    ...rest,
    category_id: categoryIdBySlug.get(categorySlug) ?? null,
    brand_id: brandIdByName.get(brandName) ?? null,
    active: true,
    in_stock: true
  }));

  const products = await supabase
    .from("products")
    .upsert(productRows, { onConflict: "sku" });
  if (products.error) fail("products", products.error);
  console.log(`✓ products: ${productRows.length}`);

  // Territories carry the directory copy that used to live in src/data/defaultData.ts.
  const { data: existingTerritories, error: territoriesReadError } = await supabase
    .from("territories")
    .select("id, name");
  if (territoriesReadError) fail("reading territories", territoriesReadError);

  const territoryIdByName = new Map(
    (existingTerritories ?? []).map((t) => [t.name as string, t.id as string])
  );

  for (const territory of territories) {
    const existingId = territoryIdByName.get(territory.name);
    if (existingId) {
      const { error } = await supabase
        .from("territories")
        .update(territory)
        .eq("id", existingId);
      if (error) fail(`territory ${territory.name}`, error);
    } else {
      const { error } = await supabase.from("territories").insert(territory);
      if (error) fail(`territory ${territory.name}`, error);
    }
  }
  console.log(`✓ territories: ${territories.length}`);

  const { data: existingTraining, error: trainingReadError } = await supabase
    .from("training_programs")
    .select("id, title");
  if (trainingReadError) fail("reading training_programs", trainingReadError);

  const trainingByTitle = new Set(
    (existingTraining ?? []).map((t) => t.title as string)
  );

  const newTraining = TRAINING.filter((t) => !trainingByTitle.has(t.title));
  if (newTraining.length > 0) {
    const { error } = await supabase.from("training_programs").insert(newTraining);
    if (error) fail("training_programs", error);
  }
  console.log(`✓ training programmes: ${TRAINING.length} (${newTraining.length} new)`);

  const { data: existingFinancing, error: financingReadError } = await supabase
    .from("financing_programs")
    .select("id, program_name");
  if (financingReadError) fail("reading financing_programs", financingReadError);

  const financingByName = new Set(
    (existingFinancing ?? []).map((f) => f.program_name as string)
  );

  const newFinancing = FINANCING.filter((f) => !financingByName.has(f.program_name));
  if (newFinancing.length > 0) {
    const { error } = await supabase
      .from("financing_programs")
      .insert(newFinancing.map((f) => ({ ...f, active: true })));
    if (error) fail("financing_programs", error);
  }
  console.log(`✓ financing programmes: ${FINANCING.length} (${newFinancing.length} new)`);
}

async function main() {
  console.log(`Seeding ${SUPABASE_URL}\n`);

  const createdPasswords = await seedStaff();
  await seedReferenceData();

  console.log("\nSeed complete.");

  if (createdPasswords.length > 0) {
    const unique = createdPasswords.filter((row) => !row.shared);
    const shared = createdPasswords.filter((row) => row.shared);
    console.log("\n" + "─".repeat(68));
    if (shared.length > 0) {
      console.log(
        "Sandbox logins (superadmin@ / partner@) use SEED_PASSWORD from .env.\n" +
          "That value is not printed here."
      );
    }
    if (unique.length > 0) {
      console.log("Generated passwords for newly created staff (shown once):\n");
      for (const row of unique) {
        console.log(`    ${row.email.padEnd(32)}  ${row.password}`);
      }
      console.log("\nSave these now. Re-running seed does not reset existing passwords.");
    }
    console.log("─".repeat(68));
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
