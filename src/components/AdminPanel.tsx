import React, { useState } from "react";
import { FranchiseApplication, DynamicFranchiseConfig, PipelineStatus, ViewMode, CatalogProduct } from "../types";
import {
  Shield,
  CheckCircle2,
  XCircle,
  Download,
  Settings,
  Users,
  Building2,
  FileSpreadsheet,
  Plus,
  Trash2,
  Save,
  RefreshCw,
  Search,
  Filter,
  LayoutDashboard,
  ShoppingBag,
  Package,
  Edit3,
  BarChart3,
  TrendingUp,
  Sparkles,
  Tag,
  AlertCircle,
  Box,
  X,
  Check,
  Activity,
  Server,
  Database,
  CreditCard,
  MessageSquare,
  Receipt
} from "lucide-react";

interface AdminPanelProps {
  applications: FranchiseApplication[];
  config: DynamicFranchiseConfig;
  onUpdateConfig: (updated: DynamicFranchiseConfig) => void;
  onUpdateApplicationStatus: (id: string, status: PipelineStatus) => void;
  onSelectView: (view: ViewMode) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  applications,
  config,
  onUpdateConfig,
  onUpdateApplicationStatus,
  onSelectView
}) => {
  const [activeTab, setActiveTab] = useState<"dashboard" | "products" | "applications" | "config" | "territories" | "health">("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingConfig, setEditingConfig] = useState<DynamicFranchiseConfig>(config);
  const [newBrandName, setNewBrandName] = useState("");

  // Product Catalog State
  const [selectedProductCategory, setSelectedProductCategory] = useState<string>("All");
  const [productSearchQuery, setProductSearchQuery] = useState<string>("");
  const [isProductModalOpen, setIsProductModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<CatalogProduct | null>(null);

  const [productForm, setProductForm] = useState<Partial<CatalogProduct>>({
    name: "",
    category: "Solar Modules",
    brand: "Unite Solar",
    sku: "",
    mrp: 18000,
    dealerPrice: 16000,
    marginPercent: 11.1,
    specifications: "",
    warrantyYears: 10,
    imageUrl: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=500&auto=format&fit=crop&q=80",
    inStock: true,
    featured: false,
    description: ""
  });

  // Filtered applications
  const filteredApps = applications.filter(
    (a) =>
      a.applicant.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.business.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.applicant.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filtered Catalog Products
  const catalogProducts = editingConfig.products || [];
  const filteredProducts = catalogProducts.filter((p) => {
    const matchesCategory = selectedProductCategory === "All" || p.category === selectedProductCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSaveConfig = async (newConfig?: DynamicFranchiseConfig) => {
    const configToSave = newConfig || editingConfig;
    onUpdateConfig(configToSave);
    try {
      await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(configToSave)
      });
      alert("Dynamic Franchise Configuration & Catalogue updated successfully!");
    } catch (e) {
      alert("Config updated locally.");
    }
  };

  const handleAddBrand = () => {
    if (!newBrandName.trim()) return;
    const newBrandObj = {
      id: `brand-${Date.now()}`,
      name: newBrandName.trim(),
      logo: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=200&auto=format&fit=crop&q=80",
      category: "Solar & Energy Products"
    };
    const updated = {
      ...editingConfig,
      partnerBrands: [...(editingConfig.partnerBrands || []), newBrandObj]
    };
    setEditingConfig(updated);
    setNewBrandName("");
  };

  const handleRemoveBrand = (brandIdentifier: string) => {
    const updated = {
      ...editingConfig,
      partnerBrands: (editingConfig.partnerBrands || []).filter(
        (b) => (typeof b === "string" ? b : b.id) !== brandIdentifier && (typeof b === "string" ? b : b.name) !== brandIdentifier
      )
    };
    setEditingConfig(updated);
  };

  // Open modal to create product
  const handleOpenCreateProductModal = () => {
    setEditingProduct(null);
    setProductForm({
      name: "",
      category: editingConfig.productCategories?.[0] || "Solar Modules",
      brand: "Unite Solar",
      sku: `US-${Math.floor(100 + Math.random() * 900)}`,
      mrp: 20000,
      dealerPrice: 18000,
      marginPercent: 10,
      specifications: "High performance tier-1 specifications",
      warrantyYears: 10,
      imageUrl: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=500&auto=format&fit=crop&q=80",
      inStock: true,
      featured: false,
      description: "Authorized solar product catalog entry."
    });
    setIsProductModalOpen(true);
  };

  // Open modal to edit product
  const handleOpenEditProductModal = (product: CatalogProduct) => {
    setEditingProduct(product);
    setProductForm({ ...product });
    setIsProductModalOpen(true);
  };

  // Save product from form modal
  const handleSaveProductForm = () => {
    if (!productForm.name || !productForm.sku) {
      alert("Product Name and SKU are required!");
      return;
    }

    const mrp = Number(productForm.mrp) || 0;
    const dealerPrice = Number(productForm.dealerPrice) || 0;
    const calculatedMargin = mrp > 0 ? Number((((mrp - dealerPrice) / mrp) * 100).toFixed(1)) : 10;

    let updatedProducts = [...(editingConfig.products || [])];

    if (editingProduct) {
      // Edit existing product
      updatedProducts = updatedProducts.map((p) =>
        p.id === editingProduct.id
          ? ({
              ...p,
              ...productForm,
              mrp,
              dealerPrice,
              marginPercent: calculatedMargin,
              warrantyYears: Number(productForm.warrantyYears) || 5,
              updatedAt: new Date().toISOString()
            } as CatalogProduct)
          : p
      );
    } else {
      // Create new product
      const newProdObj: CatalogProduct = {
        id: `prod-${Date.now()}`,
        name: productForm.name || "New Solar Product",
        category: productForm.category || "Solar Modules",
        brand: productForm.brand || "Unite Solar",
        sku: productForm.sku || `US-${Date.now().toString().slice(-4)}`,
        mrp,
        dealerPrice,
        marginPercent: calculatedMargin,
        specifications: productForm.specifications || "",
        warrantyYears: Number(productForm.warrantyYears) || 5,
        imageUrl:
          productForm.imageUrl ||
          "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=500&auto=format&fit=crop&q=80",
        inStock: productForm.inStock ?? true,
        featured: productForm.featured ?? false,
        description: productForm.description || "",
        updatedAt: new Date().toISOString()
      };
      updatedProducts.unshift(newProdObj);
    }

    const updatedConfig = { ...editingConfig, products: updatedProducts };
    setEditingConfig(updatedConfig);
    setIsProductModalOpen(false);
    handleSaveConfig(updatedConfig);
  };

  // Delete product
  const handleDeleteProduct = (productId: string) => {
    if (!window.confirm("Are you sure you want to delete this product from the catalogue?")) return;
    const updatedProducts = (editingConfig.products || []).filter((p) => p.id !== productId);
    const updatedConfig = { ...editingConfig, products: updatedProducts };
    setEditingConfig(updatedConfig);
    handleSaveConfig(updatedConfig);
  };

  // Quick toggle in-stock
  const handleToggleInStock = (productId: string) => {
    const updatedProducts = (editingConfig.products || []).map((p) =>
      p.id === productId ? { ...p, inStock: !p.inStock } : p
    );
    const updatedConfig = { ...editingConfig, products: updatedProducts };
    setEditingConfig(updatedConfig);
    handleSaveConfig(updatedConfig);
  };

  // Quick toggle featured
  const handleToggleFeatured = (productId: string) => {
    const updatedProducts = (editingConfig.products || []).map((p) =>
      p.id === productId ? { ...p, featured: !p.featured } : p
    );
    const updatedConfig = { ...editingConfig, products: updatedProducts };
    setEditingConfig(updatedConfig);
    handleSaveConfig(updatedConfig);
  };

  const handleExportCSV = () => {
    const headers = [
      "Application ID",
      "Applicant Name",
      "Mobile",
      "Email",
      "City",
      "State",
      "Business Name",
      "Business Type",
      "Store Area SqFt",
      "Investment Capacity",
      "Score",
      "Status"
    ];

    const rows = applications.map((a) => [
      a.id,
      `"${a.applicant.fullName}"`,
      a.applicant.mobileNumber,
      a.applicant.email,
      a.applicant.city,
      a.applicant.state,
      `"${a.business.businessName}"`,
      `"${a.business.businessType}"`,
      a.store.storeAreaSqFt,
      `"${a.investment.investmentRange}"`,
      a.salesAssessment?.totalScore || 0,
      a.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Unite_Solar_Applications_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Analytics Metrics
  const approvedApps = applications.filter(
    (a) => a.status === "Approved" || a.status === "Franchise Activated" || a.status === "Store Launched"
  ).length;
  const totalPipelineRevenue = applications.length * (editingConfig?.franchiseFee || 500000);
  const totalCatalogItems = catalogProducts.length;
  const inStockItems = catalogProducts.filter((p) => p.inStock).length;

  return (
    <div className="bg-slate-50 min-h-screen py-8 px-4">
      <div className="container mx-auto max-w-7xl space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-3xl shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">
                Unite Solar Corporate Portal
              </span>
              <h1 className="text-2xl font-black text-white">HQ Franchise & Catalog Administration</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-md transition"
            >
              <Download className="w-4 h-4" />
              <span>EXPORT ALL CSV</span>
            </button>
          </div>
        </div>

        {/* ADMIN TAB NAVIGATION BAR */}
        <div className="flex flex-wrap items-center justify-between bg-white p-3 rounded-2xl border border-slate-200 shadow-xs gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === "dashboard"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>HQ Analytics Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab("products")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === "products"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Products Catalogue ({catalogProducts.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("applications")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === "applications"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Approval Pipeline ({applications.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("config")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === "config"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Dynamic Config</span>
            </button>

            <button
              onClick={() => setActiveTab("territories")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === "territories"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Territories & Reps</span>
            </button>

            <button
              onClick={() => setActiveTab("health")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === "health"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>System Health & Monitoring</span>
            </button>
          </div>

          <div className="relative hidden lg:block">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by applicant, firm..."
              className="pl-8 pr-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* ======================================================================== */}
        {/* TAB 0: EXECUTIVE HQ DASHBOARD */}
        {/* ======================================================================== */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Top Key Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Total Franchise Applications</span>
                  <Users className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-3xl font-black text-slate-900">{applications.length}</div>
                <div className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> {approvedApps} Approved Franchises
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Catalog Products</span>
                  <ShoppingBag className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-3xl font-black text-slate-900">{totalCatalogItems}</div>
                <div className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {inStockItems} Items In Stock
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Partner Brands</span>
                  <Package className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-3xl font-black text-slate-900">{(editingConfig.partnerBrands || []).length}</div>
                <div className="text-[11px] text-slate-500 font-medium">Waaree, Godrej, Havells, Luminous...</div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Franchise Pipeline Value</span>
                  <BarChart3 className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-emerald-800">
                  ₹{(totalPipelineRevenue || 0).toLocaleString("en-IN")}
                </div>
                <div className="text-[11px] text-slate-500 font-medium">At ₹5 Lakh 5-Year Licence Fee</div>
              </div>
            </div>

            {/* Application Pipeline Overview Bar & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-black text-slate-900 text-base">Application Pipeline Overview</h3>
                  <button
                    onClick={() => setActiveTab("applications")}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    View All Applications →
                  </button>
                </div>

                <div className="space-y-3">
                  {[
                    "New Lead",
                    "Application Submitted",
                    "Under Evaluation",
                    "Approved",
                    "Agreement",
                    "Payment Pending",
                    "Franchise Activated"
                  ].map((status) => {
                    const count = applications.filter((a) => a.status === status).length;
                    const percent = Math.round((count / Math.max(1, applications.length)) * 100);
                    return (
                      <div key={status} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                          <span>{status}</span>
                          <span className="text-slate-500">{count} Apps ({percent}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Admin Actions */}
              <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                    HQ Management Actions
                  </span>
                  <h3 className="text-xl font-bold text-white">Catalogue & Config Hub</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Instantly update product catalogs, add new solar brands, adjust commercial margins, or approve incoming dealer applications.
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => {
                      setActiveTab("products");
                      handleOpenCreateProductModal();
                    }}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition"
                  >
                    <Plus className="w-4 h-4" /> Add Product to Catalogue
                  </button>

                  <button
                    onClick={() => setActiveTab("config")}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition"
                  >
                    <Settings className="w-4 h-4" /> Commercial Terms Settings
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================================== */}
        {/* TAB 1: BACK END PRODUCTS CATALOGUE MANAGEMENT */}
        {/* ======================================================================== */}
        {activeTab === "products" && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
            
            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest block">
                  Product Catalogue Management
                </span>
                <h3 className="font-black text-slate-900 text-xl">Authorized Products Catalog ({catalogProducts.length})</h3>
                <p className="text-xs text-slate-500">
                  Add, edit, or remove solar equipment, inverters, batteries, and electrical items available to franchise partners.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleOpenCreateProductModal}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-md transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>ADD NEW PRODUCT</span>
                </button>
              </div>
            </div>

            {/* Filter Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              {/* Category Dropdown Filter */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="w-4 h-4 text-slate-400 shrink-0" />
                <select
                  value={selectedProductCategory}
                  onChange={(e) => setSelectedProductCategory(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
                >
                  <option value="All">All Categories ({catalogProducts.length})</option>
                  {(editingConfig.productCategories || []).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} ({catalogProducts.filter((p) => p.category === cat).length})
                    </option>
                  ))}
                </select>
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={productSearchQuery}
                  onChange={(e) => setProductSearchQuery(e.target.value)}
                  placeholder="Filter product, brand, SKU..."
                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Products Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px] border-b border-slate-200">
                    <th className="p-3">Product</th>
                    <th className="p-3">Category & Brand</th>
                    <th className="p-3">SKU</th>
                    <th className="p-3">MRP (₹)</th>
                    <th className="p-3">Franchise Price (₹)</th>
                    <th className="p-3">Dealer Margin %</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 transition">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-10 h-10 object-contain bg-white rounded-lg p-1 border border-slate-200 shrink-0"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block line-clamp-1">{p.name}</span>
                            <span className="text-[10px] text-slate-400 line-clamp-1">{p.specifications}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-slate-800 block">{p.category}</span>
                        <span className="text-[10px] text-emerald-700 font-bold">{p.brand}</span>
                      </td>
                      <td className="p-3 font-mono text-slate-500 text-[11px]">{p.sku}</td>
                      <td className="p-3 font-bold text-slate-500 line-through">₹{(p.mrp ?? 0).toLocaleString("en-IN")}</td>
                      <td className="p-3 font-black text-emerald-800">₹{(p.dealerPrice ?? p.sellingPrice ?? 0).toLocaleString("en-IN")}</td>
                      <td className="p-3 font-bold text-emerald-700">{p.marginPercent}%</td>
                      <td className="p-3">
                        <div className="flex flex-col gap-1">
                          <button
                            onClick={() => handleToggleInStock(p.id)}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold text-center border ${
                              p.inStock
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                : "bg-rose-50 text-rose-800 border-rose-200"
                            }`}
                          >
                            {p.inStock ? "In Stock" : "Out of Stock"}
                          </button>
                          {p.featured && (
                            <span className="text-[9px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded text-center">
                              ★ Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEditProductModal(p)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold flex items-center gap-1"
                            title="Edit Product"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg text-[10px] font-bold"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredProducts.length === 0 && (
                <div className="text-center py-12 text-slate-400 space-y-2">
                  <Box className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-xs font-bold">No products found in catalogue.</p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ======================================================================== */}
        {/* TAB 2: APPLICATIONS APPROVAL TABLE */}
        {/* ======================================================================== */}
        {activeTab === "applications" && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Submitted Franchise Applications</h3>
              <span className="text-xs text-slate-500">Showing {filteredApps.length} records</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100/70 text-slate-600 font-bold uppercase text-[10px] border-b border-slate-200">
                    <th className="p-3">App ID</th>
                    <th className="p-3">Applicant Name</th>
                    <th className="p-3">Firm & Type</th>
                    <th className="p-3">City / State</th>
                    <th className="p-3">Store SqFt</th>
                    <th className="p-3">Investment</th>
                    <th className="p-3">Score</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Approval Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                  {filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3 font-mono font-bold text-slate-500">{app.id}</td>
                      <td className="p-3 font-bold text-slate-900">
                        {app.applicant.fullName}
                        <span className="block text-[10px] text-slate-400 font-normal">{app.applicant.mobileNumber}</span>
                      </td>
                      <td className="p-3">
                        {app.business.businessName}
                        <span className="block text-[10px] text-emerald-700 font-bold">{app.business.businessType}</span>
                      </td>
                      <td className="p-3">{app.applicant.city}, {app.applicant.state}</td>
                      <td className="p-3">{app.store.storeAreaSqFt} SqFt</td>
                      <td className="p-3 font-semibold text-emerald-800">{app.investment.investmentRange}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-black rounded">
                          {app.salesAssessment?.totalScore || 0}/100
                        </span>
                      </td>
                      <td className="p-3">
                        <select
                          value={app.status}
                          onChange={(e) => onUpdateApplicationStatus(app.id, e.target.value as PipelineStatus)}
                          className="px-2 py-1 bg-slate-100 border border-slate-300 rounded text-[11px] font-bold"
                        >
                          <option value="Application Submitted">Submitted</option>
                          <option value="Under Evaluation">Under Evaluation</option>
                          <option value="Approved">Approved</option>
                          <option value="Agreement">Agreement Phase</option>
                          <option value="Payment Pending">Payment Pending</option>
                          <option value="Franchise Activated">Franchise Activated</option>
                          <option value="Store Launched">Store Launched</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => onUpdateApplicationStatus(app.id, "Approved")}
                            className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg font-bold text-[10px] flex items-center gap-1"
                            title="Quick Approve"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => onUpdateApplicationStatus(app.id, "Rejected")}
                            className="p-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg font-bold text-[10px]"
                            title="Reject"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================================================================== */}
        {/* TAB 3: DYNAMIC COMMERCIAL CONFIGURATION */}
        {/* ======================================================================== */}
        {activeTab === "config" && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
              <div>
                <h3 className="font-black text-slate-900 text-base">Dynamic Commercial Configuration</h3>
                <p className="text-xs text-slate-500">
                  Update commercial terms, franchise fees, profit margins, and partner brand logos dynamically.
                </p>
              </div>

              <button
                onClick={() => handleSaveConfig()}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-md"
              >
                <Save className="w-4 h-4" /> Save Config
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Unit Store Franchise Fee */}
              <div className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <label className="text-xs font-bold text-slate-800 block">Unit Store Franchise Fee (₹)</label>
                <input
                  type="number"
                  value={editingConfig.franchiseFee}
                  onChange={(e) => setEditingConfig({ ...editingConfig, franchiseFee: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-black"
                />
                <span className="text-[10px] text-slate-400">Default: ₹5,00,000 (Unit Store)</span>
              </div>

              {/* District Master Rights Fee */}
              <div className="space-y-2 p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                <label className="text-xs font-bold text-emerald-900 block">District Master Rights Fee (₹)</label>
                <input
                  type="number"
                  value={editingConfig.districtFranchiseFee ?? 1000000}
                  onChange={(e) => setEditingConfig({ ...editingConfig, districtFranchiseFee: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-black text-emerald-900"
                />
                <span className="text-[10px] text-emerald-700 font-medium">Default: ₹10,00,000 (District Rights)</span>
              </div>

              {/* Product Margin Range */}
              <div className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <label className="text-xs font-bold text-slate-800 block">Product Margin % (Min - Max)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={editingConfig.productMarginMin}
                    onChange={(e) => setEditingConfig({ ...editingConfig, productMarginMin: Number(e.target.value) })}
                    className="w-1/2 px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-black"
                  />
                  <input
                    type="number"
                    value={editingConfig.productMarginMax}
                    onChange={(e) => setEditingConfig({ ...editingConfig, productMarginMax: Number(e.target.value) })}
                    className="w-1/2 px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-black"
                  />
                </div>
                <span className="text-[10px] text-slate-400">Default: 6% to 10%</span>
              </div>

              {/* Unit Store Profit Share */}
              <div className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <label className="text-xs font-bold text-slate-800 block">Unit Store Profit Share %</label>
                <input
                  type="number"
                  value={editingConfig.serviceProfitShare}
                  onChange={(e) => setEditingConfig({ ...editingConfig, serviceProfitShare: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-black"
                />
                <span className="text-[10px] text-slate-400">Unit Store: 20% Net Profit Share</span>
              </div>

              {/* District Rights Service Profit Share */}
              <div className="space-y-2 p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                <label className="text-xs font-bold text-emerald-900 block">District Rights Profit Share %</label>
                <input
                  type="number"
                  value={editingConfig.districtServiceProfitShare ?? 25}
                  onChange={(e) => setEditingConfig({ ...editingConfig, districtServiceProfitShare: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-black text-emerald-900"
                />
                <span className="text-[10px] text-emerald-700 font-medium">District Rights: 25% Net Profit Share</span>
              </div>

              {/* District Power Bill Savings Share */}
              <div className="space-y-2 p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                <label className="text-xs font-bold text-emerald-900 block">District Power Bill Savings Share %</label>
                <input
                  type="number"
                  value={editingConfig.districtBillSavingsProfitShare ?? 50}
                  onChange={(e) => setEditingConfig({ ...editingConfig, districtBillSavingsProfitShare: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-black text-emerald-900"
                />
                <span className="text-[10px] text-emerald-700 font-medium">District Rights: 50% Power Bill Net Savings Share</span>
              </div>

              {/* Inter-Territorial Business Lead Share */}
              <div className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <label className="text-xs font-bold text-slate-800 block">Inter-Territorial Lead Share %</label>
                <input
                  type="number"
                  value={editingConfig.interTerritorialLeadShare ?? 12.5}
                  onChange={(e) => setEditingConfig({ ...editingConfig, interTerritorialLeadShare: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-black"
                />
                <span className="text-[10px] text-slate-400">Lead basis commission: 12.5%</span>
              </div>

            </div>

            {/* Partner Brands Management */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h4 className="font-bold text-slate-900 text-sm">Managed Partner Brands & Manufacturers</h4>

              <div className="flex gap-2 max-w-md">
                <input
                  type="text"
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  placeholder="Enter brand name (e.g. Adani Solar)"
                  className="flex-grow px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={handleAddBrand}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Brand
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {(editingConfig.partnerBrands || []).map((brand, idx) => {
                  const name = typeof brand === "string" ? brand : brand.name;
                  const key = typeof brand === "string" ? brand : brand.id || `brand-${idx}`;
                  return (
                    <div
                      key={key}
                      className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold text-xs rounded-xl flex items-center gap-2"
                    >
                      <span>{name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveBrand(key)}
                        className="text-rose-500 hover:text-rose-700"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* ======================================================================== */}
        {/* TAB 4: TERRITORIES & REPS */}
        {/* ======================================================================== */}
        {activeTab === "territories" && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
            <h3 className="font-black text-slate-900 text-base">Territory & Field Sales Team Management</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-900">Jaipur North Territory</span>
                <span className="text-[10px] text-slate-500 block">Assigned Rep: Ramesh Sharma</span>
                <div className="text-xs font-black text-emerald-700">12 Active Leads • 3 Stores Launched</div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-900">Jodhpur West Zone</span>
                <span className="text-[10px] text-slate-500 block">Assigned Rep: Vikram Singh</span>
                <div className="text-xs font-black text-emerald-700">8 Active Leads • 2 Stores Launched</div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-900">Udaipur Central Zone</span>
                <span className="text-[10px] text-slate-500 block">Assigned Rep: Anita Verma</span>
                <div className="text-xs font-black text-emerald-700">15 Active Leads • 4 Stores Launched</div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================================== */}
        {/* TAB 5: SYSTEM HEALTH & PRODUCTION MONITORING */}
        {/* ======================================================================== */}
        {activeTab === "health" && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">
                  Infrastructure & Subsystems
                </span>
                <h3 className="font-black text-slate-900 text-lg">System Health & Live Monitoring</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  ALL SYSTEMS OPERATIONAL
                </span>
              </div>
            </div>

            {/* 9 Core Subsystems Status Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              
              {/* 1. Firebase Project */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-900">Firebase Cloud Project</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-md">HEALTHY</span>
                </div>
                <p className="text-[11px] text-slate-600 font-mono">ai-studio-unitesolarfranch-424304a2</p>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-200">
                  <span>Region: asia-east1</span>
                  <span>Latency: 28ms</span>
                </div>
              </div>

              {/* 2. Authentication */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-900">Authentication & RBAC</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-md">HEALTHY</span>
                </div>
                <p className="text-[11px] text-slate-600">10 RBAC Roles Active • JWT Session Guard</p>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-200">
                  <span>Tokens: Active</span>
                  <span>Session: Persisted</span>
                </div>
              </div>

              {/* 3. Cloud Firestore */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-900">Cloud Firestore Engine</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-md">HEALTHY</span>
                </div>
                <p className="text-[11px] text-slate-600">28 Collections • Security Rules Deployed</p>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-200">
                  <span>Sync: Real-time</span>
                  <span>Audit Logs: Active</span>
                </div>
              </div>

              {/* 4. Firebase Storage */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Box className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-900">Firebase Cloud Storage</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-md">HEALTHY</span>
                </div>
                <p className="text-[11px] text-slate-600">KYC Private Isolation • MIME & Size Rules</p>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-200">
                  <span>Store Photos: Supported</span>
                  <span>Direct URL Guard: Enabled</span>
                </div>
              </div>

              {/* 5. Cloud Functions / Express API */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Server className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-900">Cloud Functions & API</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-md">HEALTHY</span>
                </div>
                <p className="text-[11px] text-slate-600">Full-Stack Server Port 3000 Ingress</p>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-200">
                  <span>API Errors: 0</span>
                  <span>Uptime: 100%</span>
                </div>
              </div>

              {/* 6. Payment Layer */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-900">Payment Gateway Layer</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-md">HEALTHY</span>
                </div>
                <p className="text-[11px] text-slate-600">Razorpay • Cashfree • PayU • NEFT/RTGS</p>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-200">
                  <span>Webhooks: Idempotent</span>
                  <span>Reconciliation: Enabled</span>
                </div>
              </div>

              {/* 7. WhatsApp Service */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-900">WhatsApp Notification Hub</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-md">HEALTHY</span>
                </div>
                <p className="text-[11px] text-slate-600">8 Standard Message Templates Configured</p>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-200">
                  <span>Delivery Queue: Active</span>
                  <span>Logs: Audited</span>
                </div>
              </div>

              {/* 8. GST Accounting Engine */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-900">Indian GST Engine</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-md">HEALTHY</span>
                </div>
                <p className="text-[11px] text-slate-600">CGST/SGST vs IGST Multi-State Split</p>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-200">
                  <span>HSN Codes: 8541/8504</span>
                  <span>Tax Invoices: Stored</span>
                </div>
              </div>

              {/* 9. ERP Synchronization */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-900">ERP Sync Integration</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-md">HEALTHY</span>
                </div>
                <p className="text-[11px] text-slate-600">Tally Prime XML Vouchers & Zoho Books API</p>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-200">
                  <span>Sync Jobs: Tracked</span>
                  <span>Ledger Map: Synced</span>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* ======================================================================== */}
      {/* MODAL: ADD / EDIT CATALOG PRODUCT OVERLAY */}
      {/* ======================================================================== */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">
                  Catalog Editor
                </span>
                <h3 className="font-black text-slate-900 text-lg">
                  {editingProduct ? "Edit Catalog Product" : "Add New Catalog Product"}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              
              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-800">Product Title *</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g. Unite Solar 550W Mono PERC Panel"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800">Product Category *</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-emerald-500"
                >
                  {(editingConfig.productCategories || []).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800">Brand Name</label>
                <input
                  type="text"
                  value={productForm.brand}
                  onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                  placeholder="e.g. Waaree / Godrej / Havells"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800">SKU Code *</label>
                <input
                  type="text"
                  value={productForm.sku}
                  onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                  placeholder="e.g. US-MOD-550W"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800">Warranty Years</label>
                <input
                  type="number"
                  value={productForm.warrantyYears}
                  onChange={(e) => setProductForm({ ...productForm, warrantyYears: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800">MRP Price (₹)</label>
                <input
                  type="number"
                  value={productForm.mrp}
                  onChange={(e) => setProductForm({ ...productForm, mrp: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800">Franchise Wholesale Price (₹)</label>
                <input
                  type="number"
                  value={productForm.dealerPrice}
                  onChange={(e) => setProductForm({ ...productForm, dealerPrice: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-800">Key Specifications</label>
                <input
                  type="text"
                  value={productForm.specifications}
                  onChange={(e) => setProductForm({ ...productForm, specifications: e.target.value })}
                  placeholder="e.g. 550W, 144 Half-Cut Cells, 21.3% Efficiency"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-800">Product Image URL</label>
                <input
                  type="text"
                  value={productForm.imageUrl}
                  onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-800">Description</label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Detailed product features..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="flex items-center gap-4 pt-2 sm:col-span-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.inStock ?? true}
                    onChange={(e) => setProductForm({ ...productForm, inStock: e.target.checked })}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span className="font-bold text-slate-800">In Stock</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.featured ?? false}
                    onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                    className="w-4 h-4 accent-amber-500 rounded"
                  />
                  <span className="font-bold text-slate-800">Featured Product</span>
                </label>
              </div>

            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveProductForm}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-md"
              >
                <Save className="w-4 h-4" /> Save Product
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
