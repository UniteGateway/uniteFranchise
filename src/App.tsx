import React, { useState, useEffect, lazy, Suspense } from "react";
import {
  FranchiseApplication,
  DynamicFranchiseConfig,
  PipelineStatus,
  ViewMode,
} from "./types";
import { HomeHero } from "./components/HomeHero";
import { SalesPresentation } from "./components/SalesPresentation";
import { FranchiseBenefits } from "./components/FranchiseBenefits";
import { StoreBrandingMockup } from "./components/StoreBrandingMockup";
import { ProductEcosystem } from "./components/ProductEcosystem";
import { WhyUniteSolar } from "./components/WhyUniteSolar";
import { StoreEligibility } from "./components/StoreEligibility";
import { BusinessCalculator } from "./components/BusinessCalculator";
import { MultiStepForm } from "./components/ApplicationForm/MultiStepForm";
import { ApplicationSuccess } from "./components/ApplicationSuccess";
const SalesDashboard = lazy(() =>
  import("./components/SalesDashboard").then((m) => ({
    default: m.SalesDashboard,
  })),
);
const AdminPanel = lazy(() =>
  import("./components/AdminPanel").then((m) => ({ default: m.AdminPanel })),
);
import { TerritoryDirectory } from "./components/TerritoryDirectory";
const EnterpriseOperatingSystem = lazy(() =>
  import("./components/EnterpriseOperatingSystem").then((m) => ({
    default: m.EnterpriseOperatingSystem,
  })),
);
const PartnerAppView = lazy(() =>
  import("./components/PartnerAppView").then((m) => ({
    default: m.PartnerAppView,
  })),
);
const CustomerAppView = lazy(() =>
  import("./components/CustomerAppView").then((m) => ({
    default: m.CustomerAppView,
  })),
);
const EcosystemMarketplaceView = lazy(() =>
  import("./components/EcosystemMarketplaceView").then((m) => ({
    default: m.EcosystemMarketplaceView,
  })),
);
const AIEngineControlTower = lazy(() =>
  import("./components/AIEngineControlTower").then((m) => ({
    default: m.AIEngineControlTower,
  })),
);
const NationalFranchiseNetworkView = lazy(() =>
  import("./components/NationalFranchiseNetworkView").then((m) => ({
    default: m.NationalFranchiseNetworkView,
  })),
);
const UniteEnergyMarketplaceView = lazy(() =>
  import("./components/UniteEnergyMarketplaceView").then((m) => ({
    default: m.UniteEnergyMarketplaceView,
  })),
);
import { LoginScreen } from "./components/LoginScreen";
import { AppShell, canAccessView, defaultViewForRole } from "./components/AppShell";
import { SiteHeader } from "./components/SiteHeader";
import { defaultDynamicConfig } from "./data/defaultData";
import { api, ApiError } from "./lib/api";
import { useAuth } from "./lib/authContext";
import { toDynamicConfigCatalogue, toDbStatus } from "./lib/adapters";

/**
 * Views that expose internal CRM data. Everything else — the marketing pages, the ROI
 * calculator and the application form — stays reachable without an account, matching
 * which API endpoints require a token.
 */
/** Every routable view, used to validate an incoming URL hash. */
const ALL_VIEWS = [
  "presentation",
  "benefits",
  "calculator",
  "branding",
  "products",
  "territories",
  "apply",
  "crm",
  "admin",
  "enterprise",
  "partner_app",
  "customer_app",
  "ecosystem_marketplace",
  "ai_engine",
  "national_network",
  "unite_energy",
  "success",
] as const;

/** Views that require a signed-in user. Anonymous visitors get the login screen. */
const AUTHENTICATED_VIEWS: ReadonlySet<ViewMode> = new Set<ViewMode>([
  "crm",
  "admin",
  "enterprise",
  "partner_app",
  "customer_app",
  "ecosystem_marketplace",
  "ai_engine",
  "national_network",
  "unite_energy",
]);

/**
 * Views that render inside the console shell for a signed-in user.
 *
 * A superset of AUTHENTICATED_VIEWS: the product catalogue and the territory directory are
 * public marketing pages, but they are also sidebar destinations. Deciding the chrome from
 * AUTHENTICATED_VIEWS alone meant a signed-in admin who clicked "Products" or "Territories"
 * was dropped back onto the public marketing header, losing the sidebar entirely.
 */
const SHELL_VIEWS: ReadonlySet<ViewMode> = new Set<ViewMode>([
  ...AUTHENTICATED_VIEWS,
  "products",
  "territories",
]);

export function App() {
  const { user, uiRole, initializing, signOut } = useAuth();

  // Views are addressable via the URL hash. Before this, every screen was pure React
  // state: nothing could be bookmarked or shared, the browser Back button did nothing,
  // and a refresh dumped the user back to the landing page.
  const readHash = (): ViewMode => {
    const raw = window.location.hash.replace(/^#\/?/, "");
    if (raw === "unite_global") return "national_network";
    return (ALL_VIEWS as readonly string[]).includes(raw)
      ? (raw as ViewMode)
      : "presentation";
  };

  const [viewMode, setViewModeState] = useState<ViewMode>(readHash);

  const setViewMode = (next: ViewMode) => {
    setViewModeState(next);
    const target = `#/${next}`;
    if (window.location.hash !== target) window.location.hash = target;
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  // Back/forward buttons and hand-edited URLs both drive the view.
  useEffect(() => {
    const onHashChange = () => setViewModeState(readHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Partners cannot open HQ hashes (#/crm, #/admin). The API already 403s; this stops
  // them landing on an error banner.
  useEffect(() => {
    if (!user) return;
    if (viewMode === "unite_global") {
      setViewMode("national_network");
      return;
    }
    if (!canAccessView(viewMode, user.role)) {
      setViewMode(defaultViewForRole(user.role));
    }
  }, [user, viewMode]);

  const [dynamicConfig, setDynamicConfig] =
    useState<DynamicFranchiseConfig>(defaultDynamicConfig);
  const [submittedApp, setSubmittedApp] = useState<FranchiseApplication | null>(
    null,
  );
  const [loadError, setLoadError] = useState<string | null>(null);

  // Public data: commercial settings and the territory directory. Both endpoints are
  // unauthenticated, so this runs whether or not anyone is signed in.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        // /api/config, not /api/settings: settings returns only the commercial figures,
        // so partnerBrands, products and productCategories stayed on their hardcoded
        // defaults forever — the public catalogue never showed the real database rows.
        const settings = await api.get<Record<string, any>>("/api/config", {
          anonymous: true,
        });
        if (!cancelled && settings) {
          // The catalogue arrives as normalised rows and has to be reshaped before it can
          // be rendered; the commercial figures are already in the right shape.
          setDynamicConfig((current) => ({
            ...current,
            ...settings,
            ...toDynamicConfigCatalogue(settings),
          }));
        }
      } catch {
        // Falls back to defaultDynamicConfig, so the landing page still renders.
      }

    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSuccessSubmit = (app: FranchiseApplication) => {
    setSubmittedApp(app);
    setViewMode("success");
  };

  const handleActivateFranchise = async (id: string) => {
    try {
      await api.post("/api/franchises/activate", { applicationId: id });
      setLoadError(null);
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? `Could not activate franchise: ${err.message}`
          : "Could not activate franchise.",
      );
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: PipelineStatus) => {
    if (newStatus === "Franchise Activated") {
      await handleActivateFranchise(id);
      return;
    }

    try {
      await api.patch(`/api/applications/${id}/status`, {
        status: toDbStatus(newStatus),
      });
      setLoadError(null);
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? `Could not update status: ${err.message}`
          : "Could not update status.",
      );
    }
  };

  const handleUpdateConfig = (updatedConfig: DynamicFranchiseConfig) => {
    setDynamicConfig(updatedConfig);
  };

  // Wait for the stored session to be validated before deciding what to render, so a
  // signed-in user is not flashed the login screen on reload.
  if (initializing) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-500" />
      </div>
    );
  }

  if (!user && AUTHENTICATED_VIEWS.has(viewMode)) {
    return <LoginScreen onBackToSite={() => setViewMode("presentation")} />;
  }

  // The active screen. Rendered inside the signed-in app shell, or inside the
  // public marketing chrome, depending on the route.
  const screen = (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4" role="status" aria-busy="true" aria-label="Loading module">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" aria-hidden="true" />
          <p className="text-sm font-medium text-[var(--ink-3)]">
            Loading module…
          </p>
        </div>
      }
    >
      {/* VIEW 1: FULL PRESENTATION LANDING PAGE */}
      {viewMode === "presentation" && (
        <div className="space-y-0">
          {/* Hero Section */}
          <HomeHero
            onSelectView={setViewMode}
            franchiseFee={dynamicConfig.franchiseFee}
            serviceProfitShare={dynamicConfig.serviceProfitShare}
            billSavingsProfitShare={dynamicConfig.billSavingsProfitShare}
            districtFranchiseFee={dynamicConfig.districtFranchiseFee}
            districtServiceProfitShare={
              dynamicConfig.districtServiceProfitShare
            }
            districtBillSavingsProfitShare={
              dynamicConfig.districtBillSavingsProfitShare
            }
            interTerritorialLeadShare={dynamicConfig.interTerritorialLeadShare}
          />

          {/* Interactive Pitch Deck Slide Presentation */}
          <SalesPresentation onSelectView={setViewMode} />

          {/* Financial & Support Franchise Benefits */}
          <FranchiseBenefits
            onSelectView={setViewMode}
            franchiseFee={dynamicConfig.franchiseFee}
            productMarginMin={dynamicConfig.productMarginMin}
            productMarginMax={dynamicConfig.productMarginMax}
            serviceProfitShare={dynamicConfig.serviceProfitShare}
            billSavingsProfitShare={dynamicConfig.billSavingsProfitShare}
          />

          {/* Available & Completed Territory List Section */}
          <TerritoryDirectory onSelectView={setViewMode} />

          {/* Interactive 3D/Canvas Store Front Branding Simulator */}
          <StoreBrandingMockup onSelectView={setViewMode} />

          {/* Product & Partner Brands Catalog */}
          <ProductEcosystem
            partnerBrands={dynamicConfig.partnerBrands}
            productCategories={dynamicConfig.productCategories}
            products={dynamicConfig.products}
            onSelectView={setViewMode}
          />

          {/* Competitive Comparison Matrix */}
          <WhyUniteSolar onSelectView={setViewMode} />

          {/* 30-Second Store Eligibility Diagnostic Tool */}
          <StoreEligibility onSelectView={setViewMode} />
        </div>
      )}

      {/* STANDALONE VIEW: TERRITORY & FRANCHISE DIRECTORY */}
      {viewMode === "territories" && (
        <TerritoryDirectory onSelectView={setViewMode} />
      )}

      {/* STANDALONE VIEW: FRANCHISE BENEFITS */}
      {viewMode === "benefits" && (
        <FranchiseBenefits
          onSelectView={setViewMode}
          franchiseFee={dynamicConfig.franchiseFee}
          districtFranchiseFee={dynamicConfig.districtFranchiseFee}
          productMarginMin={dynamicConfig.productMarginMin}
          productMarginMax={dynamicConfig.productMarginMax}
          serviceProfitShare={dynamicConfig.serviceProfitShare}
          districtServiceProfitShare={dynamicConfig.districtServiceProfitShare}
          billSavingsProfitShare={dynamicConfig.billSavingsProfitShare}
          districtBillSavingsProfitShare={
            dynamicConfig.districtBillSavingsProfitShare
          }
        />
      )}

      {/* STANDALONE VIEW: STORE BRANDING MOCKUP */}
      {viewMode === "branding" && (
        <StoreBrandingMockup onSelectView={setViewMode} />
      )}

      {/* STANDALONE VIEW: PRODUCT ECOSYSTEM */}
      {viewMode === "products" && (
        <ProductEcosystem
          partnerBrands={dynamicConfig.partnerBrands}
          productCategories={dynamicConfig.productCategories}
          products={dynamicConfig.products}
          onSelectView={setViewMode}
        />
      )}

      {/* VIEW 2: MULTI-STEP FRANCHISE APPLICATION FORM WIZARD */}
      {viewMode === "apply" && (
        <MultiStepForm
          onSuccessSubmit={handleSuccessSubmit}
          onSelectView={setViewMode}
        />
      )}

      {/* VIEW 3: APPLICATION SUCCESS SCREEN */}
      {viewMode === "success" && submittedApp && (
        <ApplicationSuccess
          application={submittedApp}
          onSelectView={setViewMode}
        />
      )}

      {/* VIEW 4: FINANCIAL ROI CALCULATOR */}
      {viewMode === "calculator" && (
        <BusinessCalculator
          onSelectView={setViewMode}
          franchiseFee={dynamicConfig.franchiseFee}
          serviceProfitShare={dynamicConfig.serviceProfitShare}
          billSavingsProfitShare={dynamicConfig.billSavingsProfitShare}
          districtFranchiseFee={dynamicConfig.districtFranchiseFee}
          districtServiceProfitShare={dynamicConfig.districtServiceProfitShare}
          districtBillSavingsProfitShare={
            dynamicConfig.districtBillSavingsProfitShare
          }
          productMarginMin={dynamicConfig.productMarginMin}
          productMarginMax={dynamicConfig.productMarginMax}
        />
      )}

      {/* VIEW 5: SALES CRM & LEAD DASHBOARD */}
      {viewMode === "crm" && (
        <SalesDashboard
          onUpdateStatus={handleUpdateStatus}
          onActivateFranchise={handleActivateFranchise}
          onSelectView={setViewMode}
        />
      )}

      {/* VIEW 5B: PHASE 2 PILOT CONTROL TOWER */}

      {/* VIEW 5C: PHASE 3 ENTERPRISE BUSINESS OPERATING SYSTEM */}
      {viewMode === "enterprise" && (
        <EnterpriseOperatingSystem onNavigateView={setViewMode} />
      )}

      {/* VIEW 5D: PHASE 4 PARTNER MOBILE APPLICATION */}
      {viewMode === "partner_app" && (
        <PartnerAppView onNavigateView={setViewMode} />
      )}

      {/* VIEW 5E: PHASE 4 CUSTOMER PORTAL */}
      {viewMode === "customer_app" && (
        <CustomerAppView onNavigateView={setViewMode} />
      )}

      {/* VIEW 5F: PHASE 4 NATIONAL MAPS & ENERGY MARKETPLACE */}
      {viewMode === "ecosystem_marketplace" && (
        <EcosystemMarketplaceView onNavigateView={setViewMode} />
      )}

      {/* VIEW 5G: PHASE 4 AI ENGINE & GOVERNANCE CONTROL TOWER */}
      {viewMode === "ai_engine" && (
        <AIEngineControlTower onNavigateView={setViewMode} />
      )}

      {/* VIEW 5H: PHASE 5 NATIONAL FRANCHISE NETWORK & MULTI-STATE SCALE */}
      {viewMode === "national_network" && (
        <NationalFranchiseNetworkView onNavigateView={setViewMode} />
      )}

      {/* VIEW 5I: PHASE 6 UNITE ENERGY MARKETPLACE & RENEWABLE EXCHANGE */}
      {viewMode === "unite_energy" && (
        <UniteEnergyMarketplaceView onNavigateView={setViewMode} />
      )}

      {/* VIEW 6: CORPORATE ADMIN PANEL */}
      {viewMode === "admin" && (
        <AdminPanel
          config={dynamicConfig}
          onUpdateConfig={handleUpdateConfig}
          onUpdateApplicationStatus={handleUpdateStatus}
          onActivateFranchise={handleActivateFranchise}
          onSelectView={setViewMode}
        />
      )}
    </Suspense>
  );

  // Signed-in tooling gets the application shell: a left rail with grouped, labelled
  // destinations. The public pages keep their own chrome — a prospect should never see
  // internal navigation.
  if (user && SHELL_VIEWS.has(viewMode)) {
    return (
      <AppShell view={viewMode} onNavigate={setViewMode}>
        {loadError && (
          <div
            role="alert"
            className="border-b border-[#f5c6c1] bg-[var(--bad-weak)] px-4 py-2.5"
          >
            <p className="text-[13px] text-[var(--bad)]">{loadError}</p>
          </div>
        )}
        {screen}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-emerald-500 selection:text-white">
      {/* Sticky Top Navigation Bar */}
      <SiteHeader view={viewMode} onNavigate={setViewMode} />

      {loadError && (
        <div
          role="alert"
          className="bg-red-50 border-b border-red-200 px-4 py-2.5"
        >
          <p className="text-sm text-red-700 text-center">{loadError}</p>
        </div>
      )}

      {/* Main View Router. The Phase 2-7 consoles are code-split, so they need a
          Suspense boundary while their chunk downloads. */}
      <main className="flex-grow" data-view={viewMode}>{screen}</main>

      <footer className="bg-slate-950 text-slate-400 border-t border-slate-900">
        <div className="container mx-auto max-w-7xl py-10 px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="font-extrabold text-white text-base tracking-wider uppercase flex items-center justify-center md:justify-start gap-2">
              <span>UNITE SOLAR</span>
              <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded font-mono">
                INDIA
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Your Local Solar Business. Powered by Unite Solar.
            </p>
            <div className="flex items-center justify-center md:justify-start gap-3 pt-1 text-xs">
              <a
                href="tel:9667660773"
                className="text-emerald-400 font-bold hover:underline"
              >
                Call: +91 96676 60773
              </a>
              <span className="text-[var(--on-dark-2)]">•</span>
              <a
                href="https://wa.me/919667660773?text=Hello%20Unite%20Solar"
                target="_blank"
                rel="noreferrer"
                className="text-emerald-400 font-bold hover:underline"
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-xs font-bold text-slate-300">
            <button
              onClick={() => setViewMode("presentation")}
              className="hover:text-emerald-400"
            >
              Presentation
            </button>
            <button
              onClick={() => setViewMode("apply")}
              className="hover:text-emerald-400"
            >
              Apply Now
            </button>
            <button
              onClick={() => setViewMode("calculator")}
              className="hover:text-emerald-400"
            >
              ROI Calculator
            </button>
            <button
              onClick={() => setViewMode("crm")}
              className="hover:text-emerald-400"
            >
              Sales CRM
            </button>
            <button
              onClick={() => setViewMode("national_network")}
              className="hover:text-amber-400 text-amber-400 font-extrabold"
            >
              National Scale (Phase 5)
            </button>
            <button
              onClick={() => setViewMode("admin")}
              className="hover:text-emerald-400"
            >
              Admin HQ
            </button>
          </div>

          <div className="text-[11px] text-slate-400 text-center md:text-right space-y-0.5">
            <div>© {new Date().getFullYear()} Unite Solar Energy Pvt. Ltd.</div>
            <div>PM Surya Ghar Authorized Franchising Partner Network</div>
          </div>
        </div>

        {/* Geometric Balance Bottom System Bar */}
        <div className="bg-slate-900 py-3 px-6 sm:px-10 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-800 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          <div className="flex items-center gap-4">
            <span>Franchise System v2.4.0</span>
            <div className="w-1 h-1 bg-slate-700 rounded-full hidden sm:block"></div>
            <span className="text-[var(--on-dark-accent)]">
              256-Bit SSL Encryption Active
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_#EF7D20] animate-pulse"></div>
            <span className="text-white">Cloud Sync: OK</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
