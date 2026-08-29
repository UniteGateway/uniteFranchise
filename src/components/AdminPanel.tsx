import React, { useCallback, useEffect, useState } from "react";
import {
  FranchiseApplication,
  DynamicFranchiseConfig,
  PipelineStatus,
  ViewMode,
  CatalogProduct,
} from "../types";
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
} from "lucide-react";
import { api, ApiError, type ApiEnvelope } from "../lib/api";
import { ConfirmDialog, Pager } from "./ui/primitives";
import { toDbStatus, toFranchiseApplication, type ApiApplication } from "../lib/adapters";

interface AdminPanelProps {
  config: DynamicFranchiseConfig;
  onUpdateConfig: (updated: DynamicFranchiseConfig) => void;
  onUpdateApplicationStatus: (id: string, status: PipelineStatus) => Promise<void> | void;
  onActivateFranchise: (id: string) => Promise<void> | void;
  onSelectView: (view: ViewMode) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  config,
  onUpdateConfig,
  onUpdateApplicationStatus,
  onActivateFranchise,
  onSelectView,
}) => {
  const [activeTab, setActiveTab] = useState<
    | "dashboard"
    | "products"
    | "applications"
    | "config"
    | "territories"
    | "health"
  >("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [applications, setApplications] = useState<FranchiseApplication[]>([]);
  const [appMeta, setAppMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [appPage, setAppPage] = useState(1);
  const [pipeline, setPipeline] = useState<{
    byStatus: Record<string, number>;
    totalApplications: number;
    activeFranchises: number;
  } | null>(null);
  const [territoryMeta, setTerritoryMeta] = useState({
    total: 0,
    page: 1,
    pages: 1,
  });
  const [territoryPage, setTerritoryPage] = useState(1);
  const [territorySearch, setTerritorySearch] = useState("");
  const [editingConfig, setEditingConfig] =
    useState<DynamicFranchiseConfig>(config);
  const [newBrandName, setNewBrandName] = useState("");
  // Replaces alert() so a failed save is reported in the page instead of a modal that
  // blocks the tab.
  const [saveMessage, setSaveMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);
  // Id of the product awaiting delete confirmation. window.confirm() blocked the whole tab
  // with unstyled OS chrome; this drives an in-app dialog instead.
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  // Field-level validation for the product form, replacing alert().
  const [productFormError, setProductFormError] = useState<string | null>(null);
  const [liveTerritories, setLiveTerritories] = useState<
    Array<{
      id: string;
      name: string;
      state: string;
      district: string;
      city?: string;
      status: string;
      allottedPartnerName?: string;
    }>
  >([]);
  const [territoriesLoading, setTerritoriesLoading] = useState(false);
  const [newTerritory, setNewTerritory] = useState({
    name: "",
    state: "Rajasthan",
    district: "",
    city: "",
  });
  const [health, setHealth] = useState<{
    api: { status: string; service?: string; version?: string; timestamp?: string } | null;
    ready: { status: string; database?: string } | null;
    error: string | null;
  }>({ api: null, ready: null, error: null });

  // Product Catalog State
  const [selectedProductCategory, setSelectedProductCategory] =
    useState<string>("All");
  const [productSearchQuery, setProductSearchQuery] = useState<string>("");
  const [isProductModalOpen, setIsProductModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<CatalogProduct | null>(
    null,
  );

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
    imageUrl: "",
    inStock: true,
    featured: false,
    description: "",
  });

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchQuery.trim()), 300);
    return () => window.clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setAppPage(1);
  }, [debouncedSearch]);

  const loadPipeline = useCallback(async () => {
    try {
      const r = await api.get<
        ApiEnvelope<{
          byStatus: Record<string, number>;
          totalApplications: number;
          activeFranchises: number;
        }>
      >("/api/dashboard/pipeline");
      setPipeline(r.data ?? null);
    } catch {
      setPipeline(null);
    }
  }, []);

  const loadApplications = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(appPage),
      limit: "20",
    });
    if (debouncedSearch) params.set("search", debouncedSearch);
    const r = await api.get<ApiEnvelope<ApiApplication[]>>(
      `/api/applications?${params.toString()}`,
    );
    setApplications((r.data ?? []).map(toFranchiseApplication));
    setAppMeta({
      total: r.meta?.total ?? r.data?.length ?? 0,
      page: r.meta?.page ?? appPage,
      pages: r.meta?.pages ?? 1,
    });
  }, [appPage, debouncedSearch]);

  useEffect(() => {
    void loadPipeline();
  }, [loadPipeline]);

  useEffect(() => {
    if (activeTab !== "applications" && activeTab !== "dashboard") return;
    void loadApplications().catch(() => {
      setApplications([]);
    });
  }, [activeTab, loadApplications]);

  const filteredApps = applications;

  const statusCount = (ui: PipelineStatus) =>
    Number(pipeline?.byStatus?.[toDbStatus(ui)] ?? 0);

  // Filtered Catalog Products
  const catalogProducts = editingConfig.products || [];
  const filteredProducts = catalogProducts.filter((p) => {
    const matchesCategory =
      selectedProductCategory === "All" ||
      p.category === selectedProductCategory;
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
      // Persists the commercial terms. This previously PUT to /api/config, an endpoint
      // the server never defined, so every save 404'd and fell into the catch below —
      // which reported "updated locally" and lost the change on reload.
      await api.post("/api/settings/update", {
        franchiseFee: configToSave.franchiseFee,
        districtFranchiseFee: configToSave.districtFranchiseFee,
        serviceProfitShare: configToSave.serviceProfitShare,
        districtServiceProfitShare: configToSave.districtServiceProfitShare,
        billSavingsProfitShare: configToSave.billSavingsProfitShare,
        districtBillSavingsProfitShare:
          configToSave.districtBillSavingsProfitShare,
        productMarginMin: configToSave.productMarginMin,
        productMarginMax: configToSave.productMarginMax,
        interTerritorialLeadShare: configToSave.interTerritorialLeadShare,
      });

      setSaveMessage({
        tone: "success",
        text: "Franchise configuration saved.",
      });
    } catch (err) {
      setSaveMessage({
        tone: "error",
        text:
          err instanceof ApiError
            ? `Could not save: ${err.message}`
            : "Could not reach the server. Your change was not saved.",
      });
    }
  };

  const handleAddBrand = async () => {
    if (!newBrandName.trim()) return;

    try {
      // Persisted via POST /api/brands. This previously only pushed onto local state,
      // so a new brand vanished on reload.
      const created = await api.post<ApiEnvelope<any>>("/api/brands", {
        name: newBrandName.trim(),
        category: "Solar & Energy Products",
        // Empty rather than a stock photo: the tile renders a monogram, and a shared
        // Unsplash image made every brand in the catalogue look identical.
        logo: "",
      });

      setEditingConfig({
        ...editingConfig,
        partnerBrands: [...(editingConfig.partnerBrands || []), created.data],
      });
      setNewBrandName("");
      setSaveMessage({
        tone: "success",
        text: `Brand "${created.data.name}" added.`,
      });
    } catch (err) {
      setSaveMessage({
        tone: "error",
        text:
          err instanceof ApiError
            ? `Could not add brand: ${err.message}`
            : "Could not add brand.",
      });
    }
  };

  const handleRemoveBrand = async (brandIdentifier: string) => {
    const brand = (editingConfig.partnerBrands || []).find(
      (b) =>
        (typeof b === "string" ? b : b.id) === brandIdentifier ||
        (typeof b === "string" ? b : b.name) === brandIdentifier,
    );
    const brandId = typeof brand === "string" ? null : brand?.id;

    if (brandId) {
      try {
        await api.delete(`/api/brands/${brandId}`);
      } catch (err) {
        setSaveMessage({
          tone: "error",
          text:
            err instanceof ApiError
              ? `Could not remove brand: ${err.message}`
              : "Could not remove brand.",
        });
        return;
      }
    }

    setEditingConfig({
      ...editingConfig,
      partnerBrands: (editingConfig.partnerBrands || []).filter(
        (b) =>
          (typeof b === "string" ? b : b.id) !== brandIdentifier &&
          (typeof b === "string" ? b : b.name) !== brandIdentifier,
      ),
    });
    setSaveMessage({ tone: "success", text: "Brand removed." });
  };

  useEffect(() => {
    if (activeTab !== "territories") return;
    let cancelled = false;
    setTerritoriesLoading(true);
    void (async () => {
      try {
        const params = new URLSearchParams({
          page: String(territoryPage),
          limit: "20",
        });
        if (territorySearch.trim()) params.set("search", territorySearch.trim());
        const response = await api.get<ApiEnvelope<any[]>>(
          `/api/territories?${params.toString()}`,
          { anonymous: true },
        );
        if (!cancelled) {
          setLiveTerritories(response.data ?? []);
          setTerritoryMeta({
            total: response.meta?.total ?? response.data?.length ?? 0,
            page: response.meta?.page ?? territoryPage,
            pages: response.meta?.pages ?? 1,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setSaveMessage({
            tone: "error",
            text:
              err instanceof ApiError
                ? `Could not load territories: ${err.message}`
                : "Could not load territories.",
          });
        }
      } finally {
        if (!cancelled) setTerritoriesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab, territoryPage, territorySearch]);

  useEffect(() => {
    if (activeTab !== "health") return;
    let cancelled = false;
    void (async () => {
      try {
        const [apiHealth, ready] = await Promise.all([
          api.get<{
            status: string;
            service?: string;
            version?: string;
            timestamp?: string;
          }>("/api/health", { anonymous: true }),
          api.get<{ status: string; database?: string }>("/api/ready", {
            anonymous: true,
          }),
        ]);
        if (!cancelled) setHealth({ api: apiHealth, ready, error: null });
      } catch (err) {
        if (!cancelled) {
          setHealth({
            api: null,
            ready: null,
            error:
              err instanceof ApiError
                ? err.message
                : "Could not reach /api/health or /api/ready.",
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const handleCreateTerritory = async () => {
    if (!newTerritory.name.trim() || !newTerritory.district.trim()) {
      setSaveMessage({
        tone: "error",
        text: "Territory name, state and district are required.",
      });
      return;
    }
    try {
      const created = await api.post<ApiEnvelope<any>>("/api/territories", {
        name: newTerritory.name.trim(),
        state: newTerritory.state.trim(),
        district: newTerritory.district.trim(),
        city: newTerritory.city.trim() || undefined,
        status: "AVAILABLE",
      });
      setLiveTerritories((prev) => [created.data, ...prev]);
      setNewTerritory({ name: "", state: "Rajasthan", district: "", city: "" });
      setSaveMessage({
        tone: "success",
        text: `Territory "${created.data.name}" created.`,
      });
    } catch (err) {
      setSaveMessage({
        tone: "error",
        text:
          err instanceof ApiError
            ? `Could not create territory: ${err.message}`
            : "Could not create territory.",
      });
    }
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
      imageUrl: "",
      inStock: true,
      featured: false,
      description: "Authorized solar product catalog entry.",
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
      setProductFormError("Product name and SKU are both required.");
      return;
    }
    setProductFormError(null);

    const mrp = Number(productForm.mrp) || 0;
    const dealerPrice = Number(productForm.dealerPrice) || 0;
    const calculatedMargin =
      mrp > 0 ? Number((((mrp - dealerPrice) / mrp) * 100).toFixed(1)) : 10;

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
              updatedAt: new Date().toISOString(),
            } as CatalogProduct)
          : p,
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
        imageUrl: productForm.imageUrl || "",
        inStock: productForm.inStock ?? true,
        featured: productForm.featured ?? false,
        description: productForm.description || "",
        updatedAt: new Date().toISOString(),
      };
      updatedProducts.unshift(newProdObj);
    }

    const updatedConfig = { ...editingConfig, products: updatedProducts };
    setEditingConfig(updatedConfig);
    setIsProductModalOpen(false);

    // The catalogue lives in Postgres, not in the commercial-settings blob, so it is
    // written through the products endpoints rather than handleSaveConfig.
    void persistProduct(editingProduct, {
      sku: productForm.sku,
      name: productForm.name,
      mrp,
      sellingPrice: dealerPrice,
      specifications: productForm.specifications,
      warrantyYears: Number(productForm.warrantyYears) || 5,
      imageUrl: productForm.imageUrl,
      inStock: productForm.inStock ?? true,
      featured: productForm.featured ?? false,
    });
  };

  /** Creates or updates a catalogue product against the API. */
  const persistProduct = async (
    existing: CatalogProduct | null,
    body: Record<string, unknown>,
  ) => {
    try {
      if (existing) {
        await api.put(
          `/api/products/${encodeURIComponent(existing.sku || existing.id)}`,
          body,
        );
        setSaveMessage({
          tone: "success",
          text: `"${body.name}" updated in the catalogue.`,
        });
      } else {
        await api.post("/api/products", body);
        setSaveMessage({
          tone: "success",
          text: `"${body.name}" added to the catalogue.`,
        });
      }
    } catch (err) {
      setSaveMessage({
        tone: "error",
        text:
          err instanceof ApiError
            ? `Could not save product: ${err.message}`
            : "Could not save product.",
      });
    }
  };

  // Delete product — the button asks, the dialog's confirm performs.
  const handleDeleteProduct = (productId: string) =>
    setPendingDeleteId(productId);

  const performDeleteProduct = async (productId: string) => {
    setPendingDeleteId(null);

    const target = (editingConfig.products || []).find(
      (p) => p.id === productId,
    );
    const previous = editingConfig;

    setEditingConfig({
      ...editingConfig,
      products: (editingConfig.products || []).filter(
        (p) => p.id !== productId,
      ),
    });

    try {
      await api.delete(
        `/api/products/${encodeURIComponent(target?.sku || productId)}`,
      );
      setSaveMessage({
        tone: "success",
        text: "Product removed from the catalogue.",
      });
    } catch (err) {
      // Put it back rather than showing a catalogue the database disagrees with.
      setEditingConfig(previous);
      setSaveMessage({
        tone: "error",
        text:
          err instanceof ApiError
            ? `Could not delete product: ${err.message}`
            : "Could not delete product.",
      });
    }
  };

  // Quick toggle in-stock
  const handleToggleInStock = (productId: string) => {
    const target = (editingConfig.products || []).find(
      (p) => p.id === productId,
    );
    const updatedProducts = (editingConfig.products || []).map((p) =>
      p.id === productId ? { ...p, inStock: !p.inStock } : p,
    );
    setEditingConfig({ ...editingConfig, products: updatedProducts });

    if (target) {
      void api
        .put(`/api/products/${encodeURIComponent(target.sku || productId)}`, {
          inStock: !target.inStock,
        })
        .catch(() =>
          setSaveMessage({
            tone: "error",
            text: "Could not update the in-stock flag.",
          }),
        );
    }
  };

  // Quick toggle featured
  const handleToggleFeatured = (productId: string) => {
    const target = (editingConfig.products || []).find(
      (p) => p.id === productId,
    );
    const updatedProducts = (editingConfig.products || []).map((p) =>
      p.id === productId ? { ...p, featured: !p.featured } : p,
    );
    setEditingConfig({ ...editingConfig, products: updatedProducts });

    if (target) {
      void api
        .put(`/api/products/${encodeURIComponent(target.sku || productId)}`, {
          featured: !target.featured,
        })
        .catch(() =>
          setSaveMessage({
            tone: "error",
            text: "Could not update the featured flag.",
          }),
        );
    }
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
      "Status",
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
      a.status,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Unite_Solar_Applications_${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Analytics Metrics — from the pipeline RPC, not the current page of rows.
  const approvedApps =
    statusCount("Approved") +
    statusCount("Franchise Activated") +
    statusCount("Store Launched");
  const totalApplications = pipeline?.totalApplications ?? appMeta.total;
  const totalPipelineRevenue =
    totalApplications * (editingConfig?.franchiseFee || 500000);
  const totalCatalogItems = catalogProducts.length;
  const inStockItems = catalogProducts.filter((p) => p.inStock).length;

  return (
    <div className="bg-[var(--ground)] py-8 px-4">
      <div className="container mx-auto max-w-7xl space-y-8">
        {saveMessage && (
          <div
            role="status"
            className={`flex items-start justify-between gap-4 rounded-lg border px-4 py-3 ${
              saveMessage.tone === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <div className="flex items-start gap-2">
              {saveMessage.tone === "success" ? (
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              )}
              <p className="text-sm font-medium">{saveMessage.text}</p>
            </div>
            <button
              onClick={() => setSaveMessage(null)}
              aria-label="Dismiss message"
              className="shrink-0 opacity-60 transition-opacity hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">Corporate portal</p>
            <h1 className="font-display text-[30px] leading-none text-[var(--ink)]">
              Franchise &amp; catalogue administration
            </h1>
            <p className="mt-2 text-[13.5px] text-[var(--ink-3)]">
              Commercial terms, product catalogue, approvals and territory
              records.
            </p>
          </div>

          <button
            onClick={handleExportCSV}
            className="inline-flex h-9 items-center gap-2 rounded-[var(--r)] border border-[var(--line-strong)] bg-white px-3.5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-inset)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
        </div>

        {/* ADMIN TAB NAVIGATION BAR */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`inline-flex items-center gap-1.5 rounded-[var(--r-sm)] px-3 py-1.5 text-[13px] transition-colors ${
                activeTab === "dashboard"
                  ? "bg-[var(--navy-50)] font-medium text-[var(--navy)]"
                  : "text-[var(--ink-3)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink)]"
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>HQ Analytics Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab("products")}
              className={`inline-flex items-center gap-1.5 rounded-[var(--r-sm)] px-3 py-1.5 text-[13px] transition-colors ${
                activeTab === "products"
                  ? "bg-[var(--navy-50)] font-medium text-[var(--navy)]"
                  : "text-[var(--ink-3)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink)]"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Products Catalogue ({catalogProducts.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("applications")}
              className={`inline-flex items-center gap-1.5 rounded-[var(--r-sm)] px-3 py-1.5 text-[13px] transition-colors ${
                activeTab === "applications"
                  ? "bg-[var(--navy-50)] font-medium text-[var(--navy)]"
                  : "text-[var(--ink-3)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink)]"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Applications ({pipeline?.totalApplications ?? appMeta.total})</span>
            </button>

            <button
              onClick={() => setActiveTab("config")}
              className={`inline-flex items-center gap-1.5 rounded-[var(--r-sm)] px-3 py-1.5 text-[13px] transition-colors ${
                activeTab === "config"
                  ? "bg-[var(--navy-50)] font-medium text-[var(--navy)]"
                  : "text-[var(--ink-3)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink)]"
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Dynamic Config</span>
            </button>

            <button
              onClick={() => setActiveTab("territories")}
              className={`inline-flex items-center gap-1.5 rounded-[var(--r-sm)] px-3 py-1.5 text-[13px] transition-colors ${
                activeTab === "territories"
                  ? "bg-[var(--navy-50)] font-medium text-[var(--navy)]"
                  : "text-[var(--ink-3)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink)]"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Territories & Reps</span>
            </button>

            <button
              onClick={() => setActiveTab("health")}
              className={`inline-flex items-center gap-1.5 rounded-[var(--r-sm)] px-3 py-1.5 text-[13px] transition-colors ${
                activeTab === "health"
                  ? "bg-[var(--navy-50)] font-medium text-[var(--navy)]"
                  : "text-[var(--ink-3)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink)]"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>System Health & Monitoring</span>
            </button>
          </div>

          <div className="relative hidden lg:block">
            <Search className="w-3.5 h-3.5 text-[var(--ink-3)] absolute left-2.5 top-2.5" />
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
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-[var(--ink-3)]">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Total Franchise Applications
                  </span>
                  <Users className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-3xl font-semibold text-slate-900">
                  {totalApplications}
                </div>
                <div className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> {approvedApps} Approved
                  Franchises
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-[var(--ink-3)]">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Catalog Products
                  </span>
                  <ShoppingBag className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-3xl font-semibold text-slate-900">
                  {totalCatalogItems}
                </div>
                <div className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {inStockItems} Items
                  In Stock
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-[var(--ink-3)]">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Partner Brands
                  </span>
                  <Package className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-3xl font-semibold text-slate-900">
                  {(editingConfig.partnerBrands || []).length}
                </div>
                <div className="text-[11px] text-[var(--ink-3)] font-medium">
                  Waaree, Godrej, Havells, Luminous...
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-[var(--ink-3)]">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Franchise Pipeline Value
                  </span>
                  <BarChart3 className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-2xl font-semibold text-emerald-800">
                  ₹{(totalPipelineRevenue || 0).toLocaleString("en-IN")}
                </div>
                <div className="text-[11px] text-[var(--ink-3)] font-medium">
                  At ₹5 Lakh 5-Year Licence Fee
                </div>
              </div>
            </div>

            {/* Application Pipeline Overview Bar & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-semibold text-slate-900 text-base">
                    Application Pipeline Overview
                  </h3>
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
                    "Franchise Activated",
                  ].map((status) => {
                    const count = statusCount(status as PipelineStatus);
                    const percent = Math.round(
                      (count / Math.max(1, totalApplications)) * 100,
                    );
                    return (
                      <div key={status} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                          <span>{status}</span>
                          <span className="text-[var(--ink-3)]">
                            {count} Apps ({percent}%)
                          </span>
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
              <div className="bg-slate-900 text-white p-6 rounded-xl shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="text-[10px] uppercase font-bold text-[var(--on-dark-accent)] tracking-wider">
                    HQ Management Actions
                  </span>
                  <h3 className="text-xl font-bold text-[var(--on-dark)]">
                    Catalogue & Config Hub
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Instantly update product catalogs, add new solar brands,
                    adjust commercial margins, or approve incoming dealer
                    applications.
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => {
                      setActiveTab("products");
                      handleOpenCreateProductModal();
                    }}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-2 shadow-md transition"
                  >
                    <Plus className="w-4 h-4" /> Add Product to Catalogue
                  </button>

                  <button
                    onClick={() => setActiveTab("config")}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition"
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
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest block">
                  Product Catalogue Management
                </span>
                <h3 className="font-semibold text-slate-900 text-xl">
                  Authorized Products Catalog ({catalogProducts.length})
                </h3>
                <p className="text-xs text-[var(--ink-3)]">
                  Add, edit, or remove solar equipment, inverters, batteries,
                  and electrical items available to franchise partners.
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
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
              {/* Category Dropdown Filter */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="w-4 h-4 text-[var(--ink-3)] shrink-0" />
                <select
                  value={selectedProductCategory}
                  onChange={(e) => setSelectedProductCategory(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
                >
                  <option value="All">
                    All Categories ({catalogProducts.length})
                  </option>
                  {(editingConfig.productCategories || []).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} (
                      {catalogProducts.filter((p) => p.category === cat).length}
                      )
                    </option>
                  ))}
                </select>
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[var(--ink-3)] absolute left-3 top-2.5" />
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
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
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
                            <span className="font-bold text-slate-900 block line-clamp-1">
                              {p.name}
                            </span>
                            <span className="text-[10px] text-[var(--ink-3)] line-clamp-1">
                              {p.specifications}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-slate-800 block">
                          {p.category}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-bold">
                          {p.brand}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[var(--ink-3)] text-[11px]">
                        {p.sku}
                      </td>
                      <td className="p-3 font-bold text-[var(--ink-3)] line-through">
                        ₹{(p.mrp ?? 0).toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 font-semibold text-emerald-800">
                        ₹
                        {(p.dealerPrice ?? p.sellingPrice ?? 0).toLocaleString(
                          "en-IN",
                        )}
                      </td>
                      <td className="p-3 font-bold text-emerald-700">
                        {p.marginPercent}%
                      </td>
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
                            <span className="text-[9px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded text-center">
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
                <div className="text-center py-12 text-[var(--ink-3)] space-y-2">
                  <Box className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-xs font-bold">
                    No products found in catalogue.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================================== */}
        {/* TAB 2: APPLICATIONS APPROVAL TABLE */}
        {/* ======================================================================== */}
        {activeTab === "applications" && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">
                Submitted Franchise Applications
              </h3>
              <span className="text-xs text-[var(--ink-3)]">
                Showing {filteredApps.length} of {appMeta.total} records
              </span>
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
                    <tr
                      key={app.id}
                      className="hover:bg-slate-50/80 transition"
                    >
                      <td className="p-3 font-mono font-bold text-[var(--ink-3)]">
                        {app.id}
                      </td>
                      <td className="p-3 font-bold text-slate-900">
                        {app.applicant.fullName}
                        <span className="block text-[10px] text-[var(--ink-3)] font-normal">
                          {app.applicant.mobileNumber}
                        </span>
                      </td>
                      <td className="p-3">
                        {app.business.businessName}
                        <span className="block text-[10px] text-emerald-700 font-bold">
                          {app.business.businessType}
                        </span>
                      </td>
                      <td className="p-3">
                        {app.applicant.city}, {app.applicant.state}
                      </td>
                      <td className="p-3">{app.store.storeAreaSqFt} SqFt</td>
                      <td className="p-3 font-semibold text-emerald-800">
                        {app.investment.investmentRange}
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-semibold rounded">
                          {app.salesAssessment?.totalScore || 0}/100
                        </span>
                      </td>
                      <td className="p-3">
                        <select
                          value={app.status}
                          onChange={(e) =>
                            void (async () => {
                              await onUpdateApplicationStatus(
                                app.id,
                                e.target.value as PipelineStatus,
                              );
                              await Promise.all([loadApplications(), loadPipeline()]);
                            })()
                          }
                          className="px-2 py-1 bg-slate-100 border border-slate-300 rounded text-[11px] font-bold"
                        >
                          <option value="Application Submitted">
                            Submitted
                          </option>
                          <option value="Under Evaluation">
                            Under Evaluation
                          </option>
                          <option value="Approved">Approved</option>
                          <option value="Agreement">Agreement Phase</option>
                          <option value="Payment Pending">
                            Payment Pending
                          </option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {["Approved", "Agreement", "Payment Pending"].includes(
                            app.status,
                          ) && (
                            <button
                              type="button"
                              onClick={() =>
                                void (async () => {
                                  await onActivateFranchise(app.id);
                                  await Promise.all([loadApplications(), loadPipeline()]);
                                })()
                              }
                              className="p-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-[10px]"
                              title="Activate franchise — creates partner login and allots territory"
                            >
                              Activate
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              void (async () => {
                                await onUpdateApplicationStatus(app.id, "Approved");
                                await Promise.all([loadApplications(), loadPipeline()]);
                              })()
                            }
                            className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg font-bold text-[10px] flex items-center gap-1"
                            title="Quick Approve"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void (async () => {
                                await onUpdateApplicationStatus(app.id, "Rejected");
                                await Promise.all([loadApplications(), loadPipeline()]);
                              })()
                            }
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
            <Pager
              page={appMeta.page}
              pages={appMeta.pages}
              total={appMeta.total}
              onPage={setAppPage}
            />
          </div>
        )}

        {/* ======================================================================== */}
        {/* TAB 3: DYNAMIC COMMERCIAL CONFIGURATION */}
        {/* ======================================================================== */}
        {activeTab === "config" && (
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900 text-base">
                  Dynamic Commercial Configuration
                </h3>
                <p className="text-xs text-[var(--ink-3)]">
                  Update commercial terms, franchise fees, profit margins, and
                  partner brand logos dynamically.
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
              <div className="space-y-2 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <label className="text-xs font-bold text-slate-800 block">
                  Unit Store Franchise Fee (₹)
                </label>
                <input
                  type="number"
                  value={editingConfig.franchiseFee}
                  onChange={(e) =>
                    setEditingConfig({
                      ...editingConfig,
                      franchiseFee: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-semibold"
                />
                <span className="text-[10px] text-[var(--ink-3)]">
                  Default: ₹5,00,000 (Unit Store)
                </span>
              </div>

              {/* District Master Rights Fee */}
              <div className="space-y-2 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                <label className="text-xs font-bold text-emerald-900 block">
                  District Master Rights Fee (₹)
                </label>
                <input
                  type="number"
                  value={editingConfig.districtFranchiseFee ?? 1000000}
                  onChange={(e) =>
                    setEditingConfig({
                      ...editingConfig,
                      districtFranchiseFee: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-semibold text-emerald-900"
                />
                <span className="text-[10px] text-emerald-700 font-medium">
                  Default: ₹10,00,000 (District Rights)
                </span>
              </div>

              {/* Product Margin Range */}
              <div className="space-y-2 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <label className="text-xs font-bold text-slate-800 block">
                  Product Margin % (Min - Max)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={editingConfig.productMarginMin}
                    onChange={(e) =>
                      setEditingConfig({
                        ...editingConfig,
                        productMarginMin: Number(e.target.value),
                      })
                    }
                    className="w-1/2 px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-semibold"
                  />
                  <input
                    type="number"
                    value={editingConfig.productMarginMax}
                    onChange={(e) =>
                      setEditingConfig({
                        ...editingConfig,
                        productMarginMax: Number(e.target.value),
                      })
                    }
                    className="w-1/2 px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-semibold"
                  />
                </div>
                <span className="text-[10px] text-[var(--ink-3)]">
                  Default: 6% to 10%
                </span>
              </div>

              {/* Unit Store Profit Share */}
              <div className="space-y-2 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <label className="text-xs font-bold text-slate-800 block">
                  Unit Store Profit Share %
                </label>
                <input
                  type="number"
                  value={editingConfig.serviceProfitShare}
                  onChange={(e) =>
                    setEditingConfig({
                      ...editingConfig,
                      serviceProfitShare: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-semibold"
                />
                <span className="text-[10px] text-[var(--ink-3)]">
                  Unit Store: 20% Net Profit Share
                </span>
              </div>

              {/* District Rights Service Profit Share */}
              <div className="space-y-2 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                <label className="text-xs font-bold text-emerald-900 block">
                  District Rights Profit Share %
                </label>
                <input
                  type="number"
                  value={editingConfig.districtServiceProfitShare ?? 25}
                  onChange={(e) =>
                    setEditingConfig({
                      ...editingConfig,
                      districtServiceProfitShare: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-semibold text-emerald-900"
                />
                <span className="text-[10px] text-emerald-700 font-medium">
                  District Rights: 25% Net Profit Share
                </span>
              </div>

              {/* District Power Bill Savings Share */}
              <div className="space-y-2 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                <label className="text-xs font-bold text-emerald-900 block">
                  District Power Bill Savings Share %
                </label>
                <input
                  type="number"
                  value={editingConfig.districtBillSavingsProfitShare ?? 50}
                  onChange={(e) =>
                    setEditingConfig({
                      ...editingConfig,
                      districtBillSavingsProfitShare: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-semibold text-emerald-900"
                />
                <span className="text-[10px] text-emerald-700 font-medium">
                  District Rights: 50% Power Bill Net Savings Share
                </span>
              </div>

              {/* Inter-Territorial Business Lead Share */}
              <div className="space-y-2 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <label className="text-xs font-bold text-slate-800 block">
                  Inter-Territorial Lead Share %
                </label>
                <input
                  type="number"
                  value={editingConfig.interTerritorialLeadShare ?? 12.5}
                  onChange={(e) =>
                    setEditingConfig({
                      ...editingConfig,
                      interTerritorialLeadShare: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-semibold"
                />
                <span className="text-[10px] text-[var(--ink-3)]">
                  Lead basis commission: 12.5%
                </span>
              </div>
            </div>

            {/* Partner Brands Management */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h4 className="font-bold text-slate-900 text-sm">
                Managed Partner Brands & Manufacturers
              </h4>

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
                  const key =
                    typeof brand === "string"
                      ? brand
                      : brand.id || `brand-${idx}`;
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
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-6">
            <h3 className="font-semibold text-slate-900 text-base">
              Territories
            </h3>
            <p className="text-xs text-[var(--ink-3)]">
              Live from GET /api/territories. Creating a row writes to the directory the
              public site uses.
            </p>

            <input
              value={territorySearch}
              onChange={(e) => {
                setTerritorySearch(e.target.value);
                setTerritoryPage(1);
              }}
              placeholder="Search territories…"
              className="w-full max-w-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <input
                value={newTerritory.name}
                onChange={(e) =>
                  setNewTerritory({ ...newTerritory, name: e.target.value })
                }
                placeholder="Territory name"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
              <input
                value={newTerritory.state}
                onChange={(e) =>
                  setNewTerritory({ ...newTerritory, state: e.target.value })
                }
                placeholder="State"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
              <input
                value={newTerritory.district}
                onChange={(e) =>
                  setNewTerritory({ ...newTerritory, district: e.target.value })
                }
                placeholder="District"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
              <input
                value={newTerritory.city}
                onChange={(e) =>
                  setNewTerritory({ ...newTerritory, city: e.target.value })
                }
                placeholder="City (optional)"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
              <button
                type="button"
                onClick={() => void handleCreateTerritory()}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add territory
              </button>
            </div>

            {territoriesLoading ? (
              <p className="text-xs text-[var(--ink-3)]">Loading territories…</p>
            ) : liveTerritories.length === 0 ? (
              <p className="text-xs text-[var(--ink-3)]">
                No territories in the database yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {liveTerritories.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2"
                  >
                    <span className="text-xs font-bold text-slate-900">
                      {t.name}
                    </span>
                    <span className="text-[10px] text-[var(--ink-3)] block">
                      {[t.city, t.district, t.state].filter(Boolean).join(" · ")}
                    </span>
                    <div className="text-xs font-semibold text-emerald-700">
                      {t.status}
                      {t.allottedPartnerName ? ` · ${t.allottedPartnerName}` : ""}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Pager
              page={territoryMeta.page}
              pages={territoryMeta.pages}
              total={territoryMeta.total}
              onPage={setTerritoryPage}
            />
          </div>
        )}

        {/* ======================================================================== */}
        {/* TAB 5: SYSTEM HEALTH & PRODUCTION MONITORING */}
        {/* ======================================================================== */}
        {activeTab === "health" && (
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">
                  Live checks
                </span>
                <h3 className="font-semibold text-slate-900 text-lg">
                  System Health & Monitoring
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 border text-xs font-bold rounded-full ${
                    health.api?.status === "ok" && health.ready?.status === "ready"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : "bg-rose-50 border-rose-200 text-rose-700"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      health.api?.status === "ok" && health.ready?.status === "ready"
                        ? "bg-emerald-500"
                        : "bg-rose-500"
                    }`}
                  ></span>
                  {health.api?.status === "ok" && health.ready?.status === "ready"
                    ? "API AND DATABASE REACHABLE"
                    : health.error
                      ? "CHECK FAILED"
                      : "CHECKING…"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Server className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-900">
                      API liveness (/api/health)
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded-md ${
                      health.api?.status === "ok"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {health.api?.status ?? "UNKNOWN"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  {health.api?.service ?? "Unite Solar Franchise API"}
                </p>
                <div className="text-[10px] text-[var(--ink-3)] flex justify-between pt-1 border-t border-slate-200">
                  <span>Version: {health.api?.version ?? "—"}</span>
                  <span>
                    {health.api?.timestamp
                      ? new Date(health.api.timestamp).toLocaleTimeString()
                      : "—"}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-900">
                      Database readiness (/api/ready)
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded-md ${
                      health.ready?.database === "ok"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {health.ready?.database ?? health.ready?.status ?? "UNKNOWN"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Postgres via Supabase. This process answers only if the database
                  answers.
                </p>
                <div className="text-[10px] text-[var(--ink-3)] flex justify-between pt-1 border-t border-slate-200">
                  <span>Status: {health.ready?.status ?? "—"}</span>
                  <span>{health.error ?? "Express API + Supabase Postgres"}</span>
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
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-[var(--on-dark-accent)] uppercase tracking-wider block">
                  Catalog Editor
                </span>
                <h3 className="font-semibold text-[var(--on-dark)] text-lg">
                  {editingProduct
                    ? "Edit Catalog Product"
                    : "Add New Catalog Product"}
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
                <label className="font-bold text-[var(--on-dark)]">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  placeholder="e.g. Unite Solar 550W Mono PERC Panel"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[var(--on-dark)]">
                  Product Category *
                </label>
                <select
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm({ ...productForm, category: e.target.value })
                  }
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
                <label className="font-bold text-[var(--on-dark)]">Brand Name</label>
                <input
                  type="text"
                  value={productForm.brand}
                  onChange={(e) =>
                    setProductForm({ ...productForm, brand: e.target.value })
                  }
                  placeholder="e.g. Waaree / Godrej / Havells"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[var(--on-dark)]">SKU Code *</label>
                <input
                  type="text"
                  value={productForm.sku}
                  onChange={(e) =>
                    setProductForm({ ...productForm, sku: e.target.value })
                  }
                  placeholder="e.g. US-MOD-550W"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800">
                  Warranty Years
                </label>
                <input
                  type="number"
                  value={productForm.warrantyYears}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      warrantyYears: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800">
                  MRP Price (₹)
                </label>
                <input
                  type="number"
                  value={productForm.mrp}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      mrp: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800">
                  Franchise Wholesale Price (₹)
                </label>
                <input
                  type="number"
                  value={productForm.dealerPrice}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      dealerPrice: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-800">
                  Key Specifications
                </label>
                <input
                  type="text"
                  value={productForm.specifications}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      specifications: e.target.value,
                    })
                  }
                  placeholder="e.g. 550W, 144 Half-Cut Cells, 21.3% Efficiency"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-800">
                  Product Image URL
                </label>
                <input
                  type="text"
                  value={productForm.imageUrl}
                  onChange={(e) =>
                    setProductForm({ ...productForm, imageUrl: e.target.value })
                  }
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-800">Description</label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Detailed product features..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="flex items-center gap-4 pt-2 sm:col-span-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.inStock ?? true}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        inStock: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span className="font-bold text-slate-800">In Stock</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.featured ?? false}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        featured: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-amber-500 rounded"
                  />
                  <span className="font-bold text-slate-800">
                    Featured Product
                  </span>
                </label>
              </div>
            </div>

            {productFormError && (
              <p
                role="alert"
                className="mr-auto self-center text-[12.5px] font-medium text-[var(--bad)]"
              >
                {productFormError}
              </p>
            )}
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
      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete this product?"
        description="It is removed from the catalogue and from the public Products page. This cannot be undone."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => void performDeleteProduct(pendingDeleteId!)}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
};
