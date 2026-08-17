import React, { useState, useEffect } from "react";
import { FranchiseApplication, DynamicFranchiseConfig, PipelineStatus, FollowUpItem, ViewMode, UserRole } from "./types";
import { Navbar } from "./components/Navbar";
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
import { SalesDashboard } from "./components/SalesDashboard";
import { AdminPanel } from "./components/AdminPanel";
import { TerritoryDirectory } from "./components/TerritoryDirectory";
import { PilotControlTower } from "./components/PilotControlTower";
import { EnterpriseOperatingSystem } from "./components/EnterpriseOperatingSystem";
import { PartnerAppView } from "./components/PartnerAppView";
import { CustomerAppView } from "./components/CustomerAppView";
import { EcosystemMarketplaceView } from "./components/EcosystemMarketplaceView";
import { AIEngineControlTower } from "./components/AIEngineControlTower";
import { NationalFranchiseNetworkView } from "./components/NationalFranchiseNetworkView";
import { UniteEnergyMarketplaceView } from "./components/UniteEnergyMarketplaceView";
import { UniteGlobalNetworkView } from "./components/UniteGlobalNetworkView";
import { initialSampleApplications, defaultDynamicConfig, initialFollowUps, defaultFranchiseTerritories } from "./data/defaultData";
import { FranchiseTerritory } from "./types";

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>("presentation");
  const [userRole, setUserRole] = useState<UserRole>("sales");

  // Global state for applications, dynamic config, followups, and territories
  const [applications, setApplications] = useState<FranchiseApplication[]>(initialSampleApplications);
  const [dynamicConfig, setDynamicConfig] = useState<DynamicFranchiseConfig>(defaultDynamicConfig);
  const [followUps, setFollowUps] = useState<FollowUpItem[]>(initialFollowUps);
  const [territories, setTerritories] = useState<FranchiseTerritory[]>(defaultFranchiseTerritories);
  const [submittedApp, setSubmittedApp] = useState<FranchiseApplication | null>(null);

  // Fetch initial configuration and applications from Express API
  useEffect(() => {
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.franchiseFee) {
          setDynamicConfig(data);
        }
      })
      .catch(() => {
        // fallback
      });

    fetch("/api/applications")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setApplications(data);
        }
      })
      .catch(() => {
        // fallback
      });
  }, []);

  // Handlers
  const handleSuccessSubmit = (app: FranchiseApplication) => {
    setApplications((prev) => [app, ...prev]);
    setSubmittedApp(app);
    setViewMode("success");
  };

  const handleUpdateStatus = (id: string, newStatus: PipelineStatus) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status: newStatus, updatedAt: new Date().toISOString() } : app))
    );

    fetch(`/api/applications/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus })
    }).catch(() => {});
  };

  const handleScheduleFollowUp = (newItem: FollowUpItem) => {
    setFollowUps((prev) => [newItem, ...prev]);
  };

  const handleUpdateConfig = (updatedConfig: DynamicFranchiseConfig) => {
    setDynamicConfig(updatedConfig);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-emerald-500 selection:text-white">
      
      {/* Sticky Top Navigation Bar */}
      <Navbar
        currentView={viewMode}
        onSelectView={setViewMode}
        userRole={userRole}
        setUserRole={setUserRole}
        applicationsCount={applications.length}
      />

      {/* Main View Router */}
      <main className="flex-grow">
        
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
              districtServiceProfitShare={dynamicConfig.districtServiceProfitShare}
              districtBillSavingsProfitShare={dynamicConfig.districtBillSavingsProfitShare}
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
            <TerritoryDirectory
              territories={territories}
              onSelectView={setViewMode}
            />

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
          <TerritoryDirectory
            territories={territories}
            onSelectView={setViewMode}
          />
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
            districtBillSavingsProfitShare={dynamicConfig.districtBillSavingsProfitShare}
          />
        )}

        {/* STANDALONE VIEW: STORE BRANDING MOCKUP */}
        {viewMode === "branding" && <StoreBrandingMockup onSelectView={setViewMode} />}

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
        {viewMode === "success" && (
          <ApplicationSuccess
            application={submittedApp || applications[0]}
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
            districtBillSavingsProfitShare={dynamicConfig.districtBillSavingsProfitShare}
            productMarginMin={dynamicConfig.productMarginMin}
            productMarginMax={dynamicConfig.productMarginMax}
          />
        )}

        {/* VIEW 5: SALES CRM & LEAD DASHBOARD */}
        {viewMode === "crm" && (
          <SalesDashboard
            applications={applications}
            followUps={followUps}
            onUpdateStatus={handleUpdateStatus}
            onScheduleFollowUp={handleScheduleFollowUp}
            onSelectView={setViewMode}
          />
        )}

        {/* VIEW 5B: PHASE 2 PILOT CONTROL TOWER */}
        {viewMode === "pilot" && (
          <PilotControlTower
            applications={applications}
            followUps={followUps}
            config={dynamicConfig}
            onUpdateStatus={handleUpdateStatus}
            onSelectView={setViewMode}
          />
        )}

        {/* VIEW 5C: PHASE 3 ENTERPRISE BUSINESS OPERATING SYSTEM */}
        {viewMode === "enterprise" && (
          <EnterpriseOperatingSystem
            onNavigateView={setViewMode}
          />
        )}

        {/* VIEW 5D: PHASE 4 PARTNER MOBILE APPLICATION */}
        {viewMode === "partner_app" && (
          <PartnerAppView
            onNavigateView={setViewMode}
          />
        )}

        {/* VIEW 5E: PHASE 4 CUSTOMER PORTAL */}
        {viewMode === "customer_app" && (
          <CustomerAppView
            onNavigateView={setViewMode}
          />
        )}

        {/* VIEW 5F: PHASE 4 NATIONAL MAPS & ENERGY MARKETPLACE */}
        {viewMode === "ecosystem_marketplace" && (
          <EcosystemMarketplaceView
            onNavigateView={setViewMode}
          />
        )}

        {/* VIEW 5G: PHASE 4 AI ENGINE & GOVERNANCE CONTROL TOWER */}
        {viewMode === "ai_engine" && (
          <AIEngineControlTower
            onNavigateView={setViewMode}
          />
        )}

        {/* VIEW 5H: PHASE 5 NATIONAL FRANCHISE NETWORK & MULTI-STATE SCALE */}
        {viewMode === "national_network" && (
          <NationalFranchiseNetworkView
            onNavigateView={setViewMode}
          />
        )}

        {/* VIEW 5I: PHASE 6 UNITE ENERGY MARKETPLACE & RENEWABLE EXCHANGE */}
        {viewMode === "unite_energy" && (
          <UniteEnergyMarketplaceView
            onNavigateView={setViewMode}
          />
        )}

        {/* VIEW 5J: PHASE 7 UNITE GLOBAL RENEWABLE NETWORK & CROSS-BORDER ECOSYSTEM */}
        {viewMode === "unite_global" && (
          <UniteGlobalNetworkView
            onNavigateView={setViewMode}
          />
        )}

        {/* VIEW 6: CORPORATE ADMIN PANEL */}
        {viewMode === "admin" && (
          <AdminPanel
            applications={applications}
            config={dynamicConfig}
            onUpdateConfig={handleUpdateConfig}
            onUpdateApplicationStatus={handleUpdateStatus}
            onSelectView={setViewMode}
          />
        )}

      </main>

      {/* Global Corporate Footer */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-900">
        <div className="container mx-auto max-w-7xl py-10 px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="font-extrabold text-white text-base tracking-wider uppercase flex items-center justify-center md:justify-start gap-2">
              <span>UNITE SOLAR</span>
              <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded font-mono">INDIA</span>
            </div>
            <p className="text-xs text-slate-400">Your Local Solar Business. Powered by Unite Solar.</p>
            <div className="flex items-center justify-center md:justify-start gap-3 pt-1 text-xs">
              <a href="tel:9667660773" className="text-emerald-400 font-bold hover:underline">
                Call: +91 96676 60773
              </a>
              <span className="text-slate-600">•</span>
              <a href="https://wa.me/919667660773?text=Hello%20Unite%20Solar" target="_blank" rel="noreferrer" className="text-emerald-400 font-bold hover:underline">
                WhatsApp
              </a>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-xs font-bold text-slate-300">
            <button onClick={() => setViewMode("presentation")} className="hover:text-emerald-400">Presentation</button>
            <button onClick={() => setViewMode("apply")} className="hover:text-emerald-400">Apply Now</button>
            <button onClick={() => setViewMode("calculator")} className="hover:text-emerald-400">ROI Calculator</button>
            <button onClick={() => setViewMode("crm")} className="hover:text-emerald-400">Sales CRM</button>
            <button onClick={() => setViewMode("pilot")} className="hover:text-emerald-400 text-orange-400">Pilot Tower (Phase 2)</button>
            <button onClick={() => setViewMode("national_network")} className="hover:text-amber-400 text-amber-400 font-extrabold">National Scale (Phase 5)</button>
            <button onClick={() => setViewMode("unite_energy")} className="hover:text-emerald-400 text-emerald-400 font-extrabold">Unite Energy (Phase 6)</button>
            <button onClick={() => setViewMode("unite_global")} className="hover:text-cyan-400 text-cyan-400 font-extrabold">Global Network (Phase 7)</button>
            <button onClick={() => setViewMode("admin")} className="hover:text-emerald-400">Admin HQ</button>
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
            <span className="text-emerald-500">256-Bit SSL Encryption Active</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_#10b981] animate-pulse"></div>
            <span className="text-white">Cloud Sync: OK</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
