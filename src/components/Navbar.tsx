import React, { useState } from "react";
import { Logo } from "./Logo";
import { ViewMode, UserRole } from "../types";
import {
  Presentation,
  ShieldCheck,
  Calculator,
  Store,
  Grid,
  FileSpreadsheet,
  LayoutDashboard,
  Settings,
  Menu,
  X,
  Phone,
  UserCheck,
  Building2,
  Sparkles,
  MapPin,
  Sliders,
  BarChart3,
  Smartphone,
  Sun,
  ShoppingBag,
  Brain,
  Globe,
  Zap
} from "lucide-react";

interface NavbarProps {
  currentView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  userRole?: UserRole;
  setUserRole?: (role: UserRole) => void;
  role?: UserRole;
  onSelectRole?: (role: UserRole) => void;
  applicationsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onSelectView,
  userRole: explicitUserRole,
  setUserRole: explicitSetUserRole,
  role,
  onSelectRole,
  applicationsCount = 0
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const effectiveRole: UserRole = explicitUserRole || role || "sales";

  const handleRoleChange = (newRole: UserRole) => {
    if (explicitSetUserRole) {
      explicitSetUserRole(newRole);
    }
    if (onSelectRole) {
      onSelectRole(newRole);
    }
  };

  const navItems: { id: ViewMode; label: string; icon: React.FC<{ className?: string }>; badge?: string }[] = [
    { id: "presentation", label: "Pitch", icon: Presentation },
    { id: "benefits", label: "Benefits", icon: ShieldCheck },
    { id: "calculator", label: "ROI Calc", icon: Calculator },
    { id: "territories", label: "Directory", icon: MapPin },
    { id: "products", label: "Products", icon: Grid },
    { id: "crm", label: "Sales CRM", icon: LayoutDashboard },
    { id: "pilot", label: "Pilot Tower", icon: Sliders },
    { id: "enterprise", label: "Enterprise OS", icon: BarChart3 },
    { id: "partner_app", label: "Partner App", icon: Smartphone, badge: "P4" },
    { id: "customer_app", label: "Customer Portal", icon: Sun, badge: "P4" },
    { id: "ecosystem_marketplace", label: "Marketplace & Maps", icon: ShoppingBag, badge: "P4" },
    { id: "ai_engine", label: "AI Engine", icon: Brain, badge: "AI" },
    { id: "national_network", label: "National Scale", icon: Globe, badge: "P5" },
    { id: "unite_energy", label: "Unite Energy", icon: Zap, badge: "P6" },
    { id: "unite_global", label: "Global Network", icon: Globe, badge: "P7" },
    { id: "admin", label: "Admin HQ", icon: Settings },
  ];

  const handleNavClick = (view: ViewMode) => {
    onSelectView(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-emerald-100 shadow-xs">
      {/* Top Banner Positioning Statement */}
      <div className="bg-slate-900 text-white text-xs px-4 py-2 font-medium flex items-center justify-between border-b border-slate-800">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="bg-emerald-600 text-white font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-widest border border-emerald-500/30">
              India Franchise Portal
            </span>
            <span className="hidden sm:inline text-slate-300 text-[11px] font-medium">
              Your Local Solar Business. Powered by Unite Solar.
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-300">
            <a
              href="tel:9667660773"
              className="flex items-center gap-1.5 text-[11px] hover:text-[var(--navy)] transition font-bold"
            >
              <Phone className="w-3.5 h-3.5 text-[var(--navy)]" />
              <span>Helpline: +91 96676 60773</span>
            </a>
            <a
              href="https://wa.me/919667660773?text=Hello%20Unite%20Solar%20Team%2C%20I%20am%20interested%20in%20Franchise%20Opportunities"
              target="_blank"
              rel="noreferrer"
              className="hidden lg:flex items-center gap-1.5 text-[11px] bg-emerald-700/80 hover:bg-emerald-600 text-white px-2.5 py-0.5 rounded-full transition font-semibold"
            >
              <span>WhatsApp Us</span>
            </a>

            {/* Quick Role Toggle Pill */}
            <div className="hidden md:flex items-center bg-slate-800 p-0.5 rounded-full text-[11px] border border-slate-700">
              <button
                onClick={() => handleRoleChange("sales")}
                className={`px-3 py-0.5 rounded-full transition font-semibold ${
                  effectiveRole === "sales"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Sales Rep
              </button>
              <button
                onClick={() => handleRoleChange("partner")}
                className={`px-3 py-0.5 rounded-full transition font-semibold ${
                  effectiveRole === "partner"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Shop Owner
              </button>
              <button
                onClick={() => handleRoleChange("admin")}
                className={`px-3 py-0.5 rounded-full transition font-semibold ${
                  effectiveRole === "admin"
                    ? "bg-[var(--cta)] text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="container mx-auto px-4 py-3.5 flex items-center justify-between">
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleNavClick("presentation")}>
          <Logo size="md" />
        </div>

        {/* Desktop Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1.5 rounded-lg border border-slate-200">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? "bg-white text-emerald-700 shadow-sm border border-emerald-100 font-extrabold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-emerald-600" : "text-[var(--ink-3)]"}`} />
                <span>{item.label}</span>
                {item.id === "crm" && applicationsCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 bg-emerald-600 text-white text-[10px] rounded-full font-bold">
                    {applicationsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Executive User Badge & Apply CTA */}
        <div className="hidden sm:flex items-center gap-3">
          <div className="hidden xl:flex items-center gap-2.5 bg-slate-100 px-3.5 py-2 rounded-full border border-slate-200">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_#EF7D20]"></div>
            <span className="text-[11px] font-bold text-slate-700">
              {effectiveRole === "sales" ? "Arjun Sharma · Senior Executive" : effectiveRole === "partner" ? "Franchise Applicant" : "HQ Admin Mode"}
            </span>
          </div>

          <button
            onClick={() => handleNavClick("apply")}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-sm shadow-emerald-200 hover:shadow-emerald-300 transition transform active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>Apply Now</span>
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-2 shadow-sm animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between p-2 bg-slate-50 rounded-lg text-xs font-medium text-slate-700 mb-2">
            <span>User Role:</span>
            <div className="flex gap-1">
              <button
                onClick={() => handleRoleChange("sales")}
                className={`px-2 py-1 rounded text-xs font-bold ${
                  effectiveRole === "sales" ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"
                }`}
              >
                Sales Rep
              </button>
              <button
                onClick={() => handleRoleChange("partner")}
                className={`px-2 py-1 rounded text-xs font-bold ${
                  effectiveRole === "partner" ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"
                }`}
              >
                Shop Owner
              </button>
              <button
                onClick={() => handleRoleChange("admin")}
                className={`px-2 py-1 rounded text-xs font-bold ${
                  effectiveRole === "admin" ? "bg-[var(--cta)] text-white" : "bg-slate-200 text-slate-700"
                }`}
              >
                Admin
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition text-left ${
                    isActive
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-emerald-600" : "text-[var(--ink-3)]"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => handleNavClick("apply")}
            className="w-full mt-2 flex items-center justify-center gap-2 bg-[var(--cta)] text-white py-3 rounded-xl font-bold text-sm shadow-md"
          >
            <Sparkles className="w-4 h-4" />
            <span>START FRANCHISE APPLICATION</span>
          </button>
        </div>
      )}
    </header>
  );
};
