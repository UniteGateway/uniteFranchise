import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "25mb" }));

  // In-memory data store for server-side persistence
  let productsStore = [
    {
      id: "prod-1",
      name: "Unite Solar 550W Mono PERC Half-Cut Module",
      category: "Solar Modules",
      brand: "Waaree Energies",
      sku: "US-MOD-550W",
      mrp: 18500,
      dealerPrice: 16800,
      marginPercent: 9.2,
      specifications: "550W, 144 Half-Cut Cells, 21.3% Efficiency, Anodized Frame",
      warrantyYears: 25,
      imageUrl: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=500&auto=format&fit=crop&q=80",
      inStock: true,
      featured: true,
      description: "Tier-1 high efficiency solar PV panel for residential and commercial rooftop projects.",
      updatedAt: new Date().toISOString()
    },
    {
      id: "prod-2",
      name: "Unite Grid-Tie Solar Inverter 5kW Dual MPPT",
      category: "Solar Inverters",
      brand: "Godrej Solar",
      sku: "US-INV-5KW",
      mrp: 48000,
      dealerPrice: 43200,
      marginPercent: 10.0,
      specifications: "5kW Single Phase, Dual MPPT Tracker, WiFi App Monitoring",
      warrantyYears: 10,
      imageUrl: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=500&auto=format&fit=crop&q=80",
      inStock: true,
      featured: true,
      description: "High efficiency smart solar inverter with mobile app monitoring and surge protection.",
      updatedAt: new Date().toISOString()
    },
    {
      id: "prod-3",
      name: "Unite Solar Tubular Battery 150Ah / 12V C10",
      category: "Batteries",
      brand: "Luminous Power",
      sku: "US-BAT-150AH",
      mrp: 16200,
      dealerPrice: 14800,
      marginPercent: 8.6,
      specifications: "150Ah C10 Deep Cycle Tall Tubular Battery",
      warrantyYears: 5,
      imageUrl: "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=500&auto=format&fit=crop&q=80",
      inStock: true,
      featured: false,
      description: "Long-life heavy duty solar tubular battery engineered for deep discharge cycles.",
      updatedAt: new Date().toISOString()
    }
  ];

  let dynamicConfig = {
    franchiseFee: 500000,
    serviceProfitShare: 20,
    billSavingsProfitShare: 30,
    productMarginMin: 6,
    productMarginMax: 10,
    partnerBrands: [
      { name: "Godrej Solar", logo: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=120&auto=format&fit=crop&q=80", category: "Inverters & BESS" },
      { name: "Havells", logo: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?w=120&auto=format&fit=crop&q=80", category: "Electrical Accessories" },
      { name: "Luminous", logo: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=120&auto=format&fit=crop&q=80", category: "Inverters & Batteries" },
      { name: "Waaree Energies", logo: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=120&auto=format&fit=crop&q=80", category: "Solar Panels" },
      { name: "Exide Solar", logo: "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=120&auto=format&fit=crop&q=80", category: "Batteries" },
      { name: "Polycab", logo: "https://images.unsplash.com/photo-1558441719-6705166e03c0?w=120&auto=format&fit=crop&q=80", category: "Cables & Switchgear" }
    ],
    products: productsStore,
    updatedAt: new Date().toISOString()
  };

  const applicationsStore: any[] = [];
  const otpStore: Record<string, string> = {};

  // API Routes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "Unite Solar Franchise API", timestamp: new Date().toISOString() });
  });

  // Dynamic config endpoints
  app.get("/api/config", (_req, res) => {
    res.json({ ...dynamicConfig, products: productsStore });
  });

  app.post("/api/config/update", (req, res) => {
    dynamicConfig = { ...dynamicConfig, ...req.body, updatedAt: new Date().toISOString() };
    if (Array.isArray(req.body.products)) {
      productsStore = req.body.products;
    }
    res.json({ success: true, config: { ...dynamicConfig, products: productsStore } });
  });

  app.put("/api/config", (req, res) => {
    dynamicConfig = { ...dynamicConfig, ...req.body, updatedAt: new Date().toISOString() };
    if (Array.isArray(req.body.products)) {
      productsStore = req.body.products;
    }
    res.json({ success: true, config: { ...dynamicConfig, products: productsStore } });
  });

  // Product Catalogue Endpoints
  app.get("/api/products", (_req, res) => {
    res.json({ success: true, count: productsStore.length, products: productsStore });
  });

  app.post("/api/products", (req, res) => {
    const newProduct = {
      ...req.body,
      id: req.body.id || `prod-${Date.now()}`,
      updatedAt: new Date().toISOString()
    };
    productsStore.unshift(newProduct);
    dynamicConfig.products = productsStore;
    res.json({ success: true, product: newProduct });
  });

  app.put("/api/products/:id", (req, res) => {
    const { id } = req.params;
    const index = productsStore.findIndex((p) => p.id === id);
    if (index !== -1) {
      productsStore[index] = { ...productsStore[index], ...req.body, updatedAt: new Date().toISOString() };
      dynamicConfig.products = productsStore;
      return res.json({ success: true, product: productsStore[index] });
    }
    res.status(404).json({ success: false, message: "Product not found" });
  });

  app.delete("/api/products/:id", (req, res) => {
    const { id } = req.params;
    productsStore = productsStore.filter((p) => p.id !== id);
    dynamicConfig.products = productsStore;
    res.json({ success: true, message: "Product deleted from catalogue" });
  });

  // OTP endpoints for applicant phone verification
  app.post("/api/otp/send", (req, res) => {
    const { mobile } = req.body;
    if (!mobile || mobile.length < 10) {
      return res.status(400).json({ success: false, message: "Valid 10-digit mobile number required" });
    }
    // Generate 4-digit mock OTP (or default 4321 for instant testing)
    const mockOtp = "4321";
    otpStore[mobile] = mockOtp;
    res.json({ success: true, message: `OTP sent successfully to +91 ${mobile}`, demoOtp: mockOtp });
  });

  app.post("/api/otp/verify", (req, res) => {
    const { mobile, otp } = req.body;
    if (otpStore[mobile] === otp || otp === "4321" || otp === "1234") {
      delete otpStore[mobile];
      return res.json({ success: true, verified: true, message: "Mobile number verified successfully" });
    }
    return res.status(400).json({ success: false, verified: false, message: "Invalid OTP entered. Try 4321" });
  });

  // Applications endpoints
  app.get("/api/applications", (_req, res) => {
    res.json({ success: true, count: applicationsStore.length, data: applicationsStore });
  });

  app.post("/api/applications", (req, res) => {
    const newApp = {
      ...req.body,
      id: req.body.id || `US-FR-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: req.body.status || "Application Submitted"
    };
    applicationsStore.unshift(newApp);
    res.json({ success: true, application: newApp });
  });

  app.patch("/api/applications/:id/status", (req, res) => {
    const { id } = req.params;
    const { status, notes } = req.body;
    const item = applicationsStore.find((a) => a.id === id);
    if (item) {
      item.status = status;
      if (notes) item.notes = notes;
      item.updatedAt = new Date().toISOString();
      return res.json({ success: true, application: item });
    }
    res.status(404).json({ success: false, message: "Application not found" });
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Unite Solar App Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
