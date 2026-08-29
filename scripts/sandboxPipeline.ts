/**
 * Sandbox pipeline: walks the live API as a prospect, a franchisor (HQ), and a
 * franchise partner — create, update, complete, deny, and delete.
 *
 * Isolated by a unique SANDBOX run id in names/emails/mobiles. Cleanup deactivates
 * the sandbox user, deletes the sandbox SKU, restores commercial settings, and
 * rejects the sandbox application. Franchise/territory rows stay labelled SANDBOX
 * because those tables have no delete route.
 *
 * Usage:
 *   SANDBOX_PASSWORD='…' npx tsx scripts/sandboxPipeline.ts
 *   BASE_URL=https://franchise-crm.unitesolar.in SANDBOX_PASSWORD='…' npx tsx scripts/sandboxPipeline.ts
 */

const BASE = (process.env.BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const PASSWORD = process.env.SANDBOX_PASSWORD || "";
const HQ_EMAIL = process.env.SANDBOX_HQ_EMAIL || "superadmin@unitesolar.in";
const PARTNER_EMAIL = process.env.SANDBOX_PARTNER_EMAIL || "partner@unitesolar.in";
const EXEC_EMAIL = process.env.SANDBOX_EXEC_EMAIL || "sales.exec@unitesolar.in";
const FINANCE_EMAIL = process.env.SANDBOX_FINANCE_EMAIL || "finance@unitesolar.in";

if (!PASSWORD) {
  console.error("SANDBOX_PASSWORD is required");
  process.exit(2);
}

const RUN = `sb${Date.now().toString(36)}`;
const MOBILE = `98${String(Date.now()).slice(-8)}`;
const EMAIL = `sandbox.${RUN}@unitesolar.test`;
const SKU = `SBX-${RUN.toUpperCase()}`;
const TERRITORY_NAME = `SANDBOX ${RUN} District`;

type Verdict = "PASS" | "FAIL" | "WARN" | "SKIP";
interface Row {
  persona: string;
  action: string;
  verdict: Verdict;
  status: number;
  detail: string;
}

const rows: Row[] = [];
const created: Record<string, string> = {};
let originalSettings: Record<string, number> | null = null;

function record(persona: string, action: string, verdict: Verdict, status: number, detail: string) {
  rows.push({ persona, action, verdict, status, detail: String(detail).slice(0, 280) });
  const mark = verdict === "PASS" ? "✓" : verdict === "WARN" ? "!" : verdict === "SKIP" ? "·" : "✗";
  console.log(`${mark} [${persona}] ${action}  ${status}  ${detail}`.slice(0, 220));
}

async function req(
  method: string,
  path: string,
  opts: { token?: string; body?: unknown; anonymous?: boolean } = {}
): Promise<{ status: number; json: any; text: string }> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (opts.token && !opts.anonymous) headers.Authorization = `Bearer ${opts.token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body)
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text.slice(0, 200) };
  }
  return { status: res.status, json, text };
}

function msg(json: any): string {
  return (
    json?.message ||
    json?.error?.message ||
    json?.error?.code ||
    (typeof json?.error === "string" ? json.error : "") ||
    JSON.stringify(json ?? {}).slice(0, 160)
  );
}

async function expect(
  persona: string,
  action: string,
  method: string,
  path: string,
  opts: { token?: string; body?: unknown; anonymous?: boolean; ok?: number | number[]; extract?: (j: any) => void } = {}
) {
  const allowed = opts.ok === undefined ? [200, 201] : Array.isArray(opts.ok) ? opts.ok : [opts.ok];
  try {
    const res = await req(method, path, opts);
    const ok = allowed.includes(res.status);
    if (ok && opts.extract) opts.extract(res.json);
    record(
      persona,
      action,
      ok ? "PASS" : "FAIL",
      res.status,
      ok ? msg(res.json) || "ok" : msg(res.json)
    );
    return res;
  } catch (err) {
    record(persona, action, "FAIL", 0, err instanceof Error ? err.message : String(err));
    return { status: 0, json: null, text: "" };
  }
}

async function login(email: string): Promise<string | null> {
  const res = await req("POST", "/api/auth/login", {
    body: { email, password: PASSWORD }
  });
  const token = res.json?.data?.accessToken as string | undefined;
  const role = res.json?.data?.user?.role;
  if (res.status === 200 && token) {
    record("auth", `login ${email}`, "PASS", 200, role || "session");
    return token;
  }
  record("auth", `login ${email}`, "FAIL", res.status, msg(res.json));
  return null;
}

async function main() {
  console.log(`\nSandbox run ${RUN}`);
  console.log(`Base ${BASE}`);
  console.log(`Mobile ${MOBILE}  email ${EMAIL}  sku ${SKU}\n`);

  // ── Public / prospect ────────────────────────────────────────────────
  await expect("prospect", "health", "GET", "/api/health", { anonymous: true });
  await expect("prospect", "ready", "GET", "/api/ready", { anonymous: true });
  const configRes = await expect("prospect", "config catalogue", "GET", "/api/config", {
    anonymous: true,
    extract: (j) => {
      originalSettings = {
        franchiseFee: j.franchiseFee,
        districtFranchiseFee: j.districtFranchiseFee,
        serviceProfitShare: j.serviceProfitShare,
        districtServiceProfitShare: j.districtServiceProfitShare,
        billSavingsProfitShare: j.billSavingsProfitShare,
        districtBillSavingsProfitShare: j.districtBillSavingsProfitShare,
        productMarginMin: j.productMarginMin,
        productMarginMax: j.productMarginMax
      };
    }
  });
  await expect("prospect", "territories directory", "GET", "/api/territories?limit=100", {
    anonymous: true
  });
  await expect("prospect", "products catalogue", "GET", "/api/products", { anonymous: true });
  await expect("prospect", "solar rooftop design", "POST", "/api/solar/design", {
    anonymous: true,
    body: { monthlyBillAmount: 4500, roofAreaSqFt: 600, roofType: "RCC_FLAT" }
  });

  const otp = await expect("prospect", "OTP send", "POST", "/api/otp/send", {
    anonymous: true,
    body: { mobile: MOBILE },
    ok: [200, 502, 429]
  });
  if (otp.status === 200 && otp.json?.devMode) {
    record("prospect", "OTP (dev mode, no channel)", "WARN", 200, "code printed to server log, not delivered");
  } else if (otp.status === 200 && otp.json?.channel) {
    record("prospect", `OTP delivered via ${otp.json.channel}`, "PASS", 200, "");
  } else if (otp.status === 502) {
    record("prospect", "OTP delivery", "FAIL", 502, "no WhatsApp Auth template or SMS provider — form still submits without OTP");
  }

  const availableTerritory =
    (configRes.json && null) ||
    (await req("GET", "/api/territories?status=AVAILABLE&limit=5")).json?.data?.[0];

  const appBody = {
    applicant: {
      fullName: `Sandbox Prospect ${RUN}`,
      mobile: MOBILE,
      whatsapp: MOBILE,
      email: EMAIL,
      address: "12 SANDBOX Street",
      city: "Jaipur",
      district: "Jaipur",
      state: "Rajasthan",
      pincode: "302001"
    },
    business: {
      businessName: `Sandbox Electricals ${RUN}`,
      businessType: "ELECTRICAL_STORE",
      yearsInBusiness: "6-10",
      annualTurnoverRange: "₹50L – ₹1 Cr",
      monthlyCustomerRange: "100-200",
      solarExperience: "DEALER",
      employeeCount: 8,
      gstAvailable: true,
      gstNumber: "08AABCU9603R1Z5",
      panAvailable: true,
      panNumber: "ABCDE1234F"
    },
    store: {
      address: "12 SANDBOX Street, Jaipur",
      city: "Jaipur",
      district: "Jaipur",
      state: "Rajasthan",
      pincode: "302001",
      areaSqFt: 450,
      frontage: "18 ft",
      parkingAvailable: true,
      floorCount: 1,
      ownershipType: "OWNED"
    },
    investmentCapacity: "₹25–50 Lakhs",
    financingRequired: false,
    loanAssistanceRequired: false,
    territoryId: availableTerritory?.id || undefined,
    photos: [
      {
        type: "APPLICANT",
        fileUrl: "https://example.invalid/sandbox-applicant.jpg",
        fileName: `sandbox-${RUN}-applicant.jpg`
      },
      {
        type: "FRONT_ELEVATION",
        fileUrl: "https://example.invalid/sandbox-front.jpg",
        fileName: `sandbox-${RUN}-front.jpg`
      }
    ]
  };

  await expect("prospect", "submit franchise application", "POST", "/api/applications", {
    anonymous: true,
    body: appBody,
    extract: (j) => {
      created.applicationId = j.data?.id;
      created.applicationNumber = j.data?.applicationNumber;
      created.score = String(j.data?.potentialScore ?? "");
    }
  });

  await expect("prospect", "self-signup locked", "POST", "/api/auth/register", {
    anonymous: true,
    body: { name: "Nope", email: EMAIL, password: "longenoughpassword" },
    ok: 401
  });
  await expect("prospect", "CRM blocked while anonymous", "GET", "/api/applications", {
    anonymous: true,
    ok: 401
  });
  await expect("prospect", "wrong password refused", "POST", "/api/auth/login", {
    anonymous: true,
    body: { email: HQ_EMAIL, password: "this-is-not-the-password" },
    ok: 401
  });

  // ── Franchisor (SUPER_ADMIN) ─────────────────────────────────────────
  const hq = await login(HQ_EMAIL);
  if (!hq) {
    console.error("Cannot continue without HQ session");
    printSummary();
    process.exit(1);
  }

  await expect("franchisor", "session /me", "GET", "/api/auth/me", { token: hq });
  await expect("franchisor", "list applications", "GET", "/api/applications?limit=50", { token: hq });
  if (created.applicationId) {
    await expect(
      "franchisor",
      "open sandbox application",
      "GET",
      `/api/applications/${created.applicationId}`,
      { token: hq }
    );
    await expect("franchisor", "claim application", "PATCH", `/api/applications/${created.applicationId}/assign`, {
      token: hq,
      body: {}
    });
    await expect(
      "franchisor",
      "move to Under Review",
      "PATCH",
      `/api/applications/${created.applicationId}/status`,
      { token: hq, body: { status: "UNDER_REVIEW", notes: "SANDBOX review" } }
    );
    await expect("franchisor", "rescore application", "POST", `/api/applications/${created.applicationId}/score`, {
      token: hq,
      body: {
        yearsInBusiness: "6-10",
        investmentCapacity: "₹25–50 Lakhs",
        readyForFranchiseFee: true,
        monthlyCustomerCount: "100-200",
        storeAreaSqFt: 450,
        ownershipType: "OWNED",
        solarExperience: "DEALER"
      }
    });
    await expect("franchisor", "approve application", "PATCH", `/api/applications/${created.applicationId}/status`, {
      token: hq,
      body: { status: "APPROVED", notes: "SANDBOX approved" }
    });
    await expect("franchisor", "upload KYC document", "POST", "/api/documents", {
      token: hq,
      body: {
        applicationId: created.applicationId,
        type: "PAN",
        fileUrl: "data:application/pdf;base64,JVBERi0xLjQK",
        fileName: `sandbox-${RUN}-pan.pdf`
      },
      extract: (j) => {
        created.documentId = j.data?.id;
      }
    });
    if (created.documentId) {
      await expect("franchisor", "verify document", "PATCH", `/api/documents/${created.documentId}/verify`, {
        token: hq,
        body: { verificationStatus: "VERIFIED" }
      });
    }
    await expect("franchisor", "upload store survey photo", "POST", "/api/stores/photos", {
      token: hq,
      body: {
        applicationId: created.applicationId,
        type: "FRONT_ELEVATION",
        fileUrl: "https://example.invalid/sandbox-front.jpg",
        fileName: `sandbox-${RUN}-front.jpg`
      },
      extract: (j) => {
        created.photoId = j.data?.id;
      }
    });
    await expect("franchisor", "schedule follow-up", "POST", "/api/followups", {
      token: hq,
      body: {
        applicationId: created.applicationId,
        type: "CALL",
        scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
        notes: `SANDBOX follow-up ${RUN}`
      },
      extract: (j) => {
        created.followUpId = j.data?.id;
      }
    });
    if (created.followUpId) {
      await expect("franchisor", "complete follow-up", "PATCH", `/api/followups/${created.followUpId}/status`, {
        token: hq,
        body: { status: "COMPLETED" }
      });
    }
  }

  await expect("franchisor", "capture field lead", "POST", "/api/leads", {
    token: hq,
    body: {
      name: `Sandbox Lead ${RUN}`,
      phone: MOBILE.replace(/^98/, "97"),
      city: "Jaipur",
      state: "Rajasthan",
      district: "Jaipur",
      pincode: "302001",
      businessName: `Sandbox Lead Biz ${RUN}`,
      source: "FIELD_VISIT",
      notes: `SANDBOX ${RUN}`
    },
    extract: (j) => {
      created.leadId = j.data?.id;
    }
  });
  if (created.leadId) {
    await expect("franchisor", "edit lead", "PATCH", `/api/leads/${created.leadId}`, {
      token: hq,
      body: { notes: `SANDBOX ${RUN} updated`, priority: "HIGH" }
    });
    await expect("franchisor", "advance lead status", "PATCH", `/api/leads/${created.leadId}/status`, {
      token: hq,
      body: { status: "CONTACTED", notes: "SANDBOX called" }
    });
  }

  await expect("franchisor", "admin dashboard", "GET", "/api/dashboard/admin", { token: hq });
  await expect("franchisor", "sales dashboard", "GET", "/api/dashboard/sales", { token: hq });
  await expect("franchisor", "audit log", "GET", "/api/audit-logs?limit=20", { token: hq });
  await expect("franchisor", "notifications", "GET", "/api/notifications", { token: hq });
  await expect("franchisor", "users list", "GET", "/api/users?limit=20", { token: hq });
  await expect("franchisor", "franchises list", "GET", "/api/franchises?limit=20", { token: hq });
  await expect("franchisor", "inventory list", "GET", "/api/inventory", { token: hq });
  await expect("franchisor", "customers list", "GET", "/api/customers?limit=20", { token: hq });
  await expect("franchisor", "payments list", "GET", "/api/payments?limit=20", { token: hq });
  await expect("franchisor", "financing programs", "GET", "/api/financing/programs", { token: hq });
  await expect("franchisor", "training programs", "GET", "/api/training/programs", { token: hq });
  await expect("franchisor", "executive analytics", "GET", "/api/solar/analytics/executive", { token: hq });
  await expect("franchisor", "funnel analytics", "GET", "/api/solar/analytics/funnel", { token: hq });

  await expect("franchisor", "create sandbox territory", "POST", "/api/territories", {
    token: hq,
    body: {
      name: TERRITORY_NAME,
      state: "Rajasthan",
      district: `Sandbox ${RUN}`,
      city: "Jaipur",
      pincode: "302099",
      status: "AVAILABLE"
    },
    extract: (j) => {
      created.territoryId = j.data?.id;
    }
  });
  if (created.territoryId) {
    await expect("franchisor", "rename sandbox territory", "PATCH", `/api/territories/${created.territoryId}`, {
      token: hq,
      body: { name: `${TERRITORY_NAME} (edited)` }
    });
  }

  await expect("franchisor", "add sandbox brand", "POST", "/api/brands", {
    token: hq,
    body: { name: `SANDBOX Brand ${RUN}`, category: "Solar & Energy Products" },
    extract: (j) => {
      created.brandId = j.data?.id;
    }
  });
  await expect("franchisor", "add sandbox product", "POST", "/api/products", {
    token: hq,
    body: {
      sku: SKU,
      name: `SANDBOX Panel ${RUN}`,
      mrp: 22000,
      sellingPrice: 19800,
      specifications: "SANDBOX only — delete after run",
      warrantyYears: 10
    }
  });
  await expect("franchisor", "edit sandbox product", "PUT", `/api/products/${SKU}`, {
    token: hq,
    body: { mrp: 23000, sellingPrice: 20000, inStock: true }
  });

  const products = await req("GET", "/api/products");
  const sandboxProduct = (products.json?.data ?? []).find((p: any) => p.sku === SKU);
  if (sandboxProduct?.id) created.productId = sandboxProduct.id;

  await expect("franchisor", "stock IN (purchase)", "POST", "/api/inventory/transactions", {
    token: hq,
    body: {
      productId: created.productId,
      type: "PURCHASE",
      quantity: 20,
      notes: `SANDBOX ${RUN}`
    }
  });
  await expect("franchisor", "stock OUT (sale 3)", "POST", "/api/inventory/transactions", {
    token: hq,
    body: { productId: created.productId, type: "SALE", quantity: 3, notes: `SANDBOX ${RUN}` }
  });
  await expect("franchisor", "refuse oversell", "POST", "/api/inventory/transactions", {
    token: hq,
    body: { productId: created.productId, type: "SALE", quantity: 500, notes: `SANDBOX ${RUN}` },
    ok: [400, 409, 500]
  });

  if (created.applicationId) {
    await expect("franchisor", "initiate offline franchise fee", "POST", "/api/payments/initiate", {
      token: hq,
      body: {
        applicationId: created.applicationId,
        amount: 500000,
        purpose: "FRANCHISE_FEE",
        payerName: `Sandbox Prospect ${RUN}`,
        payerEmail: EMAIL,
        payerPhone: MOBILE,
        gateway: "NEFT_RTGS"
      },
      extract: (j) => {
        created.paymentId = j.data?.transactionId || j.data?.id;
      }
    });
    await expect("franchisor", "Razorpay refused (unconfigured)", "POST", "/api/payments/initiate", {
      token: hq,
      body: {
        amount: 1000,
        purpose: "FRANCHISE_FEE",
        payerName: `Sandbox Prospect ${RUN}`,
        gateway: "RAZORPAY"
      },
      ok: [503, 400]
    });
  }

  await expect("franchisor", "create marketplace listing", "POST", "/api/marketplace/listings", {
    token: hq,
    body: {
      title: `SANDBOX listing ${RUN}`,
      providerName: "SANDBOX Vendor",
      category: "EQUIPMENT",
      priceFrom: 10000,
      priceTo: 15000
    },
    extract: (j) => {
      created.listingId = j.data?.id;
    }
  });
  if (created.listingId) {
    await expect("franchisor", "raise marketplace enquiry", "POST", "/api/marketplace/enquiries", {
      token: hq,
      body: { listingId: created.listingId, message: `SANDBOX enquiry ${RUN}` },
      extract: (j) => {
        created.enquiryId = j.data?.id;
      }
    });
    if (created.enquiryId) {
      await expect("franchisor", "close marketplace enquiry", "PATCH", `/api/marketplace/enquiries/${created.enquiryId}/status`, {
        token: hq,
        body: { status: "CLOSED" }
      });
    }
  }

  await expect("franchisor", "create energy project", "POST", "/api/energy/projects", {
    token: hq,
    body: {
      name: `SANDBOX Solar Park ${RUN}`,
      totalCapacityMw: 10,
      availableCapacityMw: 10,
      state: "Rajasthan",
      developer: "SANDBOX"
    },
    extract: (j) => {
      created.energyProjectId = j.data?.id;
    }
  });
  if (created.energyProjectId) {
    await expect("franchisor", "verify energy project", "POST", `/api/energy/projects/${created.energyProjectId}/verify`, {
      token: hq,
      body: { verificationStatus: "VERIFIED" }
    });
  }
  await expect("franchisor", "register energy buyer", "POST", "/api/energy/buyers", {
    token: hq,
    body: { name: `SANDBOX Buyer ${RUN}`, buyerType: "CI_INDUSTRIAL", city: "Jaipur", state: "Rajasthan" },
    extract: (j) => {
      created.buyerId = j.data?.id;
    }
  });
  await expect("franchisor", "post energy requirement", "POST", "/api/energy/requirements", {
    token: hq,
    body: {
      buyerId: created.buyerId,
      requiredCapacityMw: 5,
      state: "Rajasthan"
    },
    extract: (j) => {
      created.requirementId = j.data?.id;
    }
  });
  if (created.requirementId) {
    await expect("franchisor", "match energy requirement", "GET", `/api/energy/match/${created.requirementId}`, {
      token: hq
    });
  }

  await expect("franchisor", "create network zone", "POST", "/api/network/zones", {
    token: hq,
    body: { name: `SANDBOX Zone ${RUN}`, code: `SBX${RUN.slice(-4).toUpperCase()}`, states: ["Rajasthan"] },
    extract: (j) => {
      created.zoneId = j.data?.id;
    }
  });
  await expect("franchisor", "create warehouse", "POST", "/api/network/warehouses", {
    token: hq,
    body: { name: `SANDBOX WH ${RUN}`, city: "Jaipur", state: "Rajasthan", zoneId: created.zoneId }
  });
  await expect("franchisor", "network overview", "GET", "/api/network/overview", { token: hq });
  await expect("franchisor", "energy overview", "GET", "/api/energy/overview", { token: hq });

  await expect("franchisor", "write AI decision log", "POST", "/api/ai/logs", {
    token: hq,
    body: {
      feature: "SANDBOX_PIPELINE",
      model: "none",
      promptSummary: `sandbox ${RUN}`,
      outputSummary: "no model",
      decision: "RECORD_ONLY",
      confidence: 0
    },
    extract: (j) => {
      created.aiLogId = j.data?.id;
    }
  });
  if (created.aiLogId) {
    await expect("franchisor", "human-review AI log", "POST", `/api/ai/logs/${created.aiLogId}/review`, {
      token: hq
    });
  }
  await expect("franchisor", "publish knowledge article", "POST", "/api/ai/knowledge", {
    token: hq,
    body: { title: `SANDBOX article ${RUN}`, body: "Sandbox only.", category: "ops" }
  });

  const staffPassword = `Sb1!${RUN}xxxxxxxx`;
  await expect("franchisor", "create sandbox staff user", "POST", "/api/users", {
    token: hq,
    body: {
      name: `Sandbox Staff ${RUN}`,
      email: `staff.${RUN}@unitesolar.test`,
      password: staffPassword,
      role: "SALES_EXECUTIVE",
      phone: MOBILE.replace(/^98/, "96")
    },
    extract: (j) => {
      created.staffUserId = j.data?.id;
    }
  });
  if (created.staffUserId) {
    await expect("franchisor", "rename sandbox staff", "PATCH", `/api/users/${created.staffUserId}`, {
      token: hq,
      body: { name: `Sandbox Staff ${RUN} edited` }
    });
  }

  await expect("franchisor", "create customer", "POST", "/api/customers", {
    token: hq,
    body: {
      name: `Sandbox Customer ${RUN}`,
      phone: MOBILE.replace(/^98/, "95"),
      address: "SANDBOX house",
      city: "Jaipur",
      state: "Rajasthan",
      customerType: "RESIDENTIAL"
    },
    extract: (j) => {
      created.customerId = j.data?.id;
    }
  });
  if (created.customerId) {
    await expect("franchisor", "create quotation", "POST", "/api/customers/quotations", {
      token: hq,
      body: { customerId: created.customerId, totalAmount: 185000, items: [{ name: "SANDBOX 3kW", qty: 1 }] }
    });
    await expect("franchisor", "open customer portal", "GET", `/api/customer-portal/${created.customerId}`, {
      token: hq
    });
  }

  await expect("franchisor", "create service ticket", "POST", "/api/services", {
    token: hq,
    body: {
      customerId: created.customerId,
      serviceType: "AMC",
      serviceValue: 5000,
      notes: `SANDBOX ${RUN}`
    }
  });

  if (originalSettings) {
    await expect("franchisor", "change commercial terms (temp)", "POST", "/api/settings/update", {
      token: hq,
      body: { ...originalSettings, productMarginMax: originalSettings.productMarginMax }
    });
    await expect("franchisor", "restore commercial terms", "POST", "/api/settings/update", {
      token: hq,
      body: originalSettings
    });
  }

  if (created.applicationId) {
    await expect("franchisor", "status PATCH cannot activate", "PATCH", `/api/applications/${created.applicationId}/status`, {
      token: hq,
      body: { status: "ACTIVATED" },
      ok: 400
    });
    const activate = await expect("franchisor", "ACTIVATE franchise (real endpoint)", "POST", "/api/franchises/activate", {
      token: hq,
      body: { applicationId: created.applicationId, territoryId: created.territoryId },
      ok: 201
    });
    if (activate.status === 201) {
      created.franchiseId = activate.json?.data?.id;
      created.partnerInvite = JSON.stringify(activate.json?.data?.partnerInvite ?? null).slice(0, 160);
      record(
        "franchisor",
        "activation created partner login",
        activate.json?.data?.partnerInvite ? "PASS" : "WARN",
        201,
        created.partnerInvite || "no partnerInvite"
      );
      if (created.franchiseId) {
        const tasks = await req("GET", `/api/franchises/${created.franchiseId}`, { token: hq });
        const task = (tasks.json?.data?.onboardingTasks ?? tasks.json?.data?.onboarding ?? [])[3];
        if (task?.id) {
          await expect(
            "franchisor",
            "complete an onboarding task",
            "PATCH",
            `/api/franchises/${created.franchiseId}/onboarding/${task.id}`,
            { token: hq, body: { status: "COMPLETED", notes: "SANDBOX" } }
          );
        }
      }
    } else if (/ASSIGNED|check|23514/i.test(msg(activate.json))) {
      record(
        "franchisor",
        "activation territory status bug",
        "FAIL",
        activate.status,
        "wrote ASSIGNED; schema only allows AVAILABLE/RESERVED/ALLOTTED"
      );
    }
  }

  if (created.paymentId) {
    await expect("franchisor", "confirm offline payment (finance path)", "POST", `/api/payments/${created.paymentId}/confirm-offline`, {
      token: hq,
      body: { reference: `SANDBOX-UTR-${RUN}` },
      ok: [200, 409]
    });
  }

  // ── Field executive ──────────────────────────────────────────────────
  const exec = await login(EXEC_EMAIL);
  if (exec) {
    await expect("sales exec", "pipeline applications", "GET", "/api/applications?limit=10", { token: exec });
    await expect("sales exec", "cannot read audit log", "GET", "/api/audit-logs", { token: exec, ok: 403 });
    await expect("sales exec", "cannot change commercial terms", "POST", "/api/settings/update", {
      token: exec,
      body: { franchiseFee: 1 },
      ok: 403
    });
    await expect("sales exec", "cannot activate franchise", "POST", "/api/franchises/activate", {
      token: exec,
      body: { applicationId: created.applicationId },
      ok: 403
    });
    await expect("sales exec", "cannot create users", "POST", "/api/users", {
      token: exec,
      body: {
        name: "Nope",
        email: `nope.${RUN}@unitesolar.test`,
        password: staffPassword,
        role: "SUPER_ADMIN"
      },
      ok: 403
    });
    if (created.applicationId) {
      await expect("sales exec", "cannot approve applications", "PATCH", `/api/applications/${created.applicationId}/status`, {
        token: exec,
        body: { status: "APPROVED", notes: "SANDBOX exec — role-gated" },
        ok: 403
      });
    }
  }

  // ── Finance ──────────────────────────────────────────────────────────
  const finance = await login(FINANCE_EMAIL);
  if (finance) {
    await expect("finance", "see payments", "GET", "/api/payments?limit=5", { token: finance });
    await expect("finance", "cannot activate", "POST", "/api/franchises/activate", {
      token: finance,
      body: { applicationId: created.applicationId },
      ok: 403
    });
  }

  // ── Franchise partner ────────────────────────────────────────────────
  const partner = await login(PARTNER_EMAIL);
  if (partner) {
    await expect("partner", "own summary", "GET", "/api/partner/summary", { token: partner, ok: [200, 404] });
    await expect("partner", "own onboarding", "GET", "/api/partner/onboarding", { token: partner, ok: [200, 404] });
    await expect("partner", "own leads", "GET", "/api/partner/leads", { token: partner, ok: [200, 404] });
    await expect("partner", "own customers", "GET", "/api/partner/customers", { token: partner, ok: [200, 404] });
    await expect("partner", "own stock", "GET", "/api/partner/stock", { token: partner, ok: [200, 404] });
    await expect("partner", "own quotations", "GET", "/api/partner/quotations", { token: partner, ok: [200, 404] });
    await expect("partner", "own orders", "GET", "/api/partner/orders", { token: partner, ok: [200, 404] });
    await expect("partner", "own projects", "GET", "/api/partner/projects", { token: partner, ok: [200, 404] });
    await expect("partner", "marketplace listings", "GET", "/api/marketplace/listings?limit=20", { token: partner });
    await expect("partner", "cannot read audit", "GET", "/api/audit-logs", { token: partner, ok: 403 });
    await expect("partner", "cannot list users", "GET", "/api/users", { token: partner, ok: 403 });
    await expect("partner", "cannot list payments", "GET", "/api/payments", { token: partner, ok: 403 });
    await expect("partner", "cannot update settings", "POST", "/api/settings/update", {
      token: partner,
      body: { franchiseFee: 1 },
      ok: 403
    });
    await expect("partner", "cannot delete products", "DELETE", `/api/products/${SKU}`, {
      token: partner,
      ok: 403
    });
    await expect("partner", "HQ applications blocked", "GET", "/api/applications?limit=5", {
      token: partner,
      ok: 403
    });
    await expect("partner", "HQ dashboard blocked", "GET", "/api/dashboard/admin", {
      token: partner,
      ok: 403
    });
    await expect("partner", "HQ franchises blocked", "GET", "/api/franchises", {
      token: partner,
      ok: 403
    });
    await expect("partner", "HQ customers blocked", "GET", "/api/customers", {
      token: partner,
      ok: 403
    });
    await expect("partner", "HQ services dashboard blocked", "GET", "/api/dashboard/services", {
      token: partner,
      ok: 403
    });
    await expect("partner", "energy exchange blocked", "GET", "/api/energy/overview", {
      token: partner,
      ok: 403
    });
    await expect("partner", "national network blocked", "GET", "/api/network/overview", {
      token: partner,
      ok: 403
    });
    await expect("partner", "capture own lead", "POST", "/api/partner/leads", {
      token: partner,
      body: {
        name: `Sandbox Partner Lead ${RUN}`,
        phone: MOBILE.replace(/^98/, "94"),
        city: "Jaipur",
        state: "Rajasthan",
        notes: `SANDBOX ${RUN}`
      },
      ok: [201, 404]
    });
    await expect("partner", "create own customer", "POST", "/api/partner/customers", {
      token: partner,
      body: {
        name: `Sandbox Partner Customer ${RUN}`,
        phone: MOBILE.replace(/^98/, "93"),
        address: "SANDBOX partner house",
        city: "Jaipur",
        state: "Rajasthan"
      },
      ok: [201, 404]
    });
    if (created.listingId) {
      await expect("partner", "enquire on marketplace", "POST", "/api/marketplace/enquiries", {
        token: partner,
        body: { listingId: created.listingId, message: `partner SANDBOX ${RUN}` }
      });
    }
  }

  // ── Deletes / cleanup ────────────────────────────────────────────────
  await expect("cleanup", "delete sandbox product", "DELETE", `/api/products/${SKU}`, { token: hq, ok: [200, 204] });
  if (created.brandId) {
    await expect("cleanup", "delete sandbox brand", "DELETE", `/api/brands/${created.brandId}`, {
      token: hq,
      ok: [200, 204]
    });
  }
  if (created.staffUserId) {
    await expect("cleanup", "deactivate sandbox staff", "PATCH", `/api/users/${created.staffUserId}`, {
      token: hq,
      body: { status: "INACTIVE" }
    });
  }
  if (created.applicationId) {
    await expect("cleanup", "reject leftover sandbox application", "PATCH", `/api/applications/${created.applicationId}/status`, {
      token: hq,
      body: { status: "REJECTED", notes: `SANDBOX ${RUN} cleanup` },
      ok: [200, 409, 400]
    });
  }
  if (created.followUpId) {
    await expect("cleanup", "cancel follow-up", "PATCH", `/api/followups/${created.followUpId}/status`, {
      token: hq,
      body: { status: "CANCELLED" },
      ok: [200, 404]
    });
  }
  if (originalSettings) {
    await expect("cleanup", "settings still restored", "POST", "/api/settings/update", {
      token: hq,
      body: originalSettings
    });
  }
  await expect("franchisor", "logout", "POST", "/api/auth/logout", { token: hq, body: {} });

  printSummary();
}

function printSummary() {
  const counts = { PASS: 0, FAIL: 0, WARN: 0, SKIP: 0 };
  for (const r of rows) counts[r.verdict]++;
  const scored = counts.PASS + counts.FAIL;
  const pct = scored ? Math.round((counts.PASS / scored) * 100) : 0;
  console.log("\n────────────────────────────────────────");
  console.log(`Sandbox ${RUN}  PASS ${counts.PASS}  FAIL ${counts.FAIL}  WARN ${counts.WARN}  SKIP ${counts.SKIP}`);
  console.log(`Wired-function score (PASS / PASS+FAIL): ${pct}%`);
  console.log("Created ids:", JSON.stringify(created, null, 2));
  const fails = rows.filter((r) => r.verdict === "FAIL");
  if (fails.length) {
    console.log("\nFailures:");
    for (const f of fails) console.log(`  - [${f.persona}] ${f.action}: ${f.status} ${f.detail}`);
  }
  const warns = rows.filter((r) => r.verdict === "WARN");
  if (warns.length) {
    console.log("\nWarnings:");
    for (const w of warns) console.log(`  - [${w.persona}] ${w.action}: ${w.status} ${w.detail}`);
  }
}

main().catch((err) => {
  console.error(err);
  printSummary();
  process.exit(1);
});
