import React, { useEffect, useState } from "react";
import { FranchiseTerritory, ViewMode } from "../types";
import { useAuth } from "../lib/authContext";
import { api, type ApiEnvelope } from "../lib/api";
import { toFranchiseTerritory } from "../lib/adapters";
import { Pager } from "./ui/primitives";
import {
  MapPin,
  Search,
  Filter,
  CheckCircle2,
  Sparkles,
  Award,
  Users,
  Building2,
  ArrowRight,
  TrendingUp,
  Sun,
  ShieldCheck,
  Zap,
  PhoneCall,
} from "lucide-react";

interface TerritoryDirectoryProps {
  onSelectView: (view: ViewMode) => void;
  onApplyForTerritory?: (
    district: string,
    state: string,
    rightsType: string,
  ) => void;
}

export const TerritoryDirectory: React.FC<TerritoryDirectoryProps> = ({
  onSelectView,
  onApplyForTerritory,
}) => {
  const { user, hasRole } = useAuth();
  // Signed-in Unite staff, as opposed to a prospect browsing the public directory.
  const isStaff = Boolean(user) && !hasRole("FRANCHISE_PARTNER");

  const [activeTab, setActiveTab] = useState<"available" | "completed" | "all">(
    "available",
  );
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedState, setSelectedState] = useState<string>("All States");
  const [selectedRightsFilter, setSelectedRightsFilter] =
    useState<string>("All Types");
  const [page, setPage] = useState(1);
  const [territories, setTerritories] = useState<FranchiseTerritory[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [counts, setCounts] = useState({
    available: 0,
    allotted: 0,
    total: 0,
    states: [] as string[],
  });

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300);
    return () => window.clearTimeout(t);
  }, [searchTerm]);

  useEffect(() => {
    setPage(1);
  }, [activeTab, debouncedSearch, selectedState, selectedRightsFilter]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const r = await api.get<
          ApiEnvelope<{
            available: number;
            allotted: number;
            total: number;
            states: string[];
          }>
        >("/api/territories/summary", { anonymous: true });
        if (!cancelled && r.data) {
          setCounts({
            available: r.data.available ?? 0,
            allotted: r.data.allotted ?? 0,
            total: r.data.total ?? 0,
            states: r.data.states ?? [],
          });
        }
      } catch {
        // Tab counts stay at zero until the directory loads.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (activeTab === "available") params.set("status", "AVAILABLE");
      if (activeTab === "completed") params.set("status", "ALLOTTED");
      if (selectedState !== "All States") params.set("state", selectedState);
      if (debouncedSearch) params.set("search", debouncedSearch);
      try {
        const r = await api.get<ApiEnvelope<Array<Record<string, any>>>>(
          `/api/territories?${params.toString()}`,
          { anonymous: true },
        );
        if (cancelled) return;
        let rows = (r.data ?? []).map(toFranchiseTerritory);
        if (selectedRightsFilter === "District Rights (10L)") {
          rows = rows.filter((item) => item.rightsType.includes("District"));
        } else if (selectedRightsFilter === "Unit Store (5L)") {
          rows = rows.filter((item) => item.rightsType.includes("Unit"));
        }
        setTerritories(rows);
        setMeta({
          total: r.meta?.total ?? rows.length,
          page: r.meta?.page ?? page,
          pages: r.meta?.pages ?? 1,
        });
      } catch {
        if (!cancelled) {
          setTerritories([]);
          setMeta({ total: 0, page: 1, pages: 1 });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab, debouncedSearch, selectedState, selectedRightsFilter, page]);

  const statesList = ["All States", ...counts.states];
  const filteredTerritories = territories;
  const availableCount = counts.available;
  const completedCount = counts.allotted;

  const handleApplyClick = (
    district: string,
    state: string,
    rightsType: string,
  ) => {
    if (onApplyForTerritory) {
      onApplyForTerritory(district, state, rightsType);
      return;
    }
    onSelectView("apply");
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4">
      <div className="container mx-auto max-w-6xl space-y-8">
        {/* Header Title Section */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>Unite Solar Franchise Allotment Network</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-slate-900 tracking-tight">
            Territory & Franchise Directory
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Explore{" "}
            <strong className="text-slate-900">
              Available District Master Rights
            </strong>{" "}
            (10 Lakhs) & <strong className="text-slate-900">Unit Stores</strong>{" "}
            (5 Lakhs), or view active{" "}
            <strong className="text-slate-900">
              Completed Allotted Franchises
            </strong>{" "}
            across India.
          </p>
        </div>

        {/* Highlight Banner: District Rights Terms */}
        <div className="p-6 sm:p-8 rounded-xl text-white shadow-sm border border-emerald-500/30 flex flex-col lg:flex-row items-center justify-between gap-6 bg-[var(--navy)]">
          <div className="space-y-3 text-center lg:text-left max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-orange-500/20 text-[var(--accent-weak)] border border-orange-500/30 px-3 py-1 rounded-full text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>NEW: District Master Franchise Rights</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold">
              Own Exclusive District Solar Rights (₹10 Lakhs)
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
              <div className="bg-white/10 p-2.5 rounded-xl border border-white/10">
                <span className="text-[var(--on-dark-accent)] font-extrabold text-sm block">
                  25%
                </span>
                <span className="text-slate-300">Service Net Profit Share</span>
              </div>
              <div className="bg-white/10 p-2.5 rounded-xl border border-white/10">
                <span className="text-[var(--on-dark-accent)] font-extrabold text-sm block">
                  50%
                </span>
                <span className="text-slate-300">
                  Power Bill Net Savings Share
                </span>
              </div>
              <div className="bg-white/10 p-2.5 rounded-xl border border-white/10">
                <span className="text-[var(--on-dark-amber)] font-extrabold text-sm block">
                  Company Leads
                </span>
                <span className="text-slate-300">Revenue Shared</span>
              </div>
              <div className="bg-white/10 p-2.5 rounded-xl border border-white/10">
                <span className="text-[var(--on-dark-accent)] font-extrabold text-sm block">
                  12.5%
                </span>
                <span className="text-slate-300">
                  Inter-Territorial Business
                </span>
              </div>
            </div>
          </div>

          {/* Staff manage districts; prospects apply for them. Offering HQ an "Apply for
                district rights" button made no sense — they grant the rights. */}
          <div className="shrink-0 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button
              onClick={() => onSelectView(isStaff ? "admin" : "apply")}
              className="bg-[var(--cta)] hover:bg-[var(--cta-hover)] text-white font-bold px-6 py-3.5 rounded-lg text-xs uppercase tracking-wider shadow-sm shadow-orange-500/30 transition flex items-center justify-center gap-2"
            >
              <span>
                {isStaff ? "Manage Districts" : "Apply For District Rights"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Selection Bar & Filters */}
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-100 pb-4">
            {/* Tabs */}
            <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-lg w-full md:w-auto">
              <button
                onClick={() => setActiveTab("available")}
                className={`flex-1 md:flex-none px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                  activeTab === "available"
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>Available Franchise List ({availableCount})</span>
              </button>

              <button
                onClick={() => setActiveTab("completed")}
                className={`flex-1 md:flex-none px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                  activeTab === "completed"
                    ? "bg-slate-900 text-white shadow-md shadow-slate-300"
                    : "text-[var(--ink-2)] hover:text-[var(--ink)]"
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-[var(--navy)]" />
                <span>Completed Franchise List ({completedCount})</span>
              </button>

              <button
                onClick={() => setActiveTab("all")}
                className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                  activeTab === "all"
                    ? "bg-slate-200 text-slate-900"
                    : "text-[var(--ink-3)] hover:text-slate-900"
                }`}
              >
                <span>All ({counts.total})</span>
              </button>
            </div>

            {/* Quick State & Rights Filters */}
            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                {statesList.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                value={selectedRightsFilter}
                onChange={(e) => setSelectedRightsFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="All Types">All Franchise Types</option>
                <option value="District Rights (10L)">
                  District Rights (₹10 Lakhs)
                </option>
                <option value="Unit Store (5L)">Unit Store (₹5 Lakhs)</option>
              </select>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-3)]" />
            <input
              type="text"
              placeholder="Search by District, City, State, or Franchise Partner Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-11 pr-4 py-3 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Territory Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTerritories.map((item) => {
            const isAvailable = item.status === "Available";

            return (
              <div
                key={item.id}
                className={`bg-white rounded-xl p-6 border transition shadow-sm hover:shadow-sm flex flex-col justify-between ${
                  isAvailable
                    ? "border-emerald-200 hover:border-emerald-400"
                    : "border-slate-200 bg-slate-50/50"
                }`}
              >
                <div className="space-y-4">
                  {/* Card Header Tag & Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--ink-3)] block">
                        {item.state}
                      </span>
                      <h3 className="text-xl font-semibold text-slate-900 leading-snug">
                        {item.district}
                      </h3>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border shrink-0 ${
                        isAvailable
                          ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                          : "bg-slate-900 text-[var(--on-dark-accent)] border-slate-800"
                      }`}
                    >
                      {isAvailable ? "Available" : "Allotted Store"}
                    </span>
                  </div>

                  {/* Rights Badge */}
                  <div className="flex items-center gap-2">
                    <span className="bg-orange-50 text-[var(--warn)] border border-orange-200 text-xs font-extrabold px-3 py-1 rounded-xl flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" />
                      <span>{item.rightsType}</span>
                    </span>
                  </div>

                  {/* Status Specific Info */}
                  {isAvailable ? (
                    <div className="bg-emerald-50/60 p-4 rounded-lg border border-emerald-100 space-y-2.5 text-xs text-slate-700">
                      <div className="flex justify-between items-center">
                        <span className="text-[var(--ink-3)] font-medium">
                          Solar Irradiation:
                        </span>
                        <span className="font-bold text-emerald-800">
                          {item.solarPotential}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[var(--ink-3)] font-medium">
                          District Population:
                        </span>
                        <span className="font-bold text-slate-900">
                          {item.districtPopulation}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[var(--ink-3)] font-medium">
                          HQ Active Leads Waiting:
                        </span>
                        <span className="font-extrabold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-md">
                          {item.activeCompanyLeads} Company Leads
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-1 border-t border-emerald-200/60">
                        <span className="text-[var(--ink-3)] font-medium">
                          Monthly Revenue Potential:
                        </span>
                        <span className="font-semibold text-slate-900">
                          {item.monthlyRevenuePotential}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-100 p-4 rounded-lg border border-slate-200 space-y-2 text-xs">
                      <div>
                        <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block">
                          Allotted Partner
                        </span>
                        <span className="font-semibold text-slate-900 text-sm">
                          {item.allottedPartnerName}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block">
                          Store Name
                        </span>
                        <span className="font-bold text-slate-800">
                          {item.storeName}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block">
                          Address & Launch
                        </span>
                        <span className="text-slate-600 font-medium">
                          {item.storeAddress} · Launch: {item.launchDate}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Highlights Summary */}
                  <div className="space-y-1.5 text-[11px] text-slate-600">
                    {item.rightsType.includes("District") && (
                      <>
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>
                            25% Net Profit Share on Commercial & EPC Projects
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>50% Share on Power Bill Net Savings</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>
                            Company Lead Revenue Shared + 12.5%
                            Inter-Territorial
                          </span>
                        </div>
                      </>
                    )}
                    {item.rightsType.includes("Unit") && (
                      <>
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>
                            20% Net Profit Share on Service & Installation
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>
                            6% – 10% Margin on Solar Products & Accessories
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Card Action Button */}
                <div className="pt-4 mt-4 border-t border-slate-100">
                  {isAvailable ? (
                    <button
                      onClick={() =>
                        handleApplyClick(
                          item.district,
                          item.state,
                          item.rightsType,
                        )
                      }
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2"
                    >
                      <span>Apply For {item.district} Rights</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--ink-3)] bg-slate-200/60 p-2.5 rounded-xl">
                      <span className="flex items-center gap-1.5 text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Fully Allotted Territory</span>
                      </span>
                      <button
                        onClick={() => onSelectView("apply")}
                        className="text-emerald-700 underline hover:text-emerald-900"
                      >
                        Inquire Nearby
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <Pager
          page={meta.page}
          pages={meta.pages}
          total={meta.total}
          onPage={setPage}
        />

        {filteredTerritories.length === 0 && (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-3">
            <Search className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900">
              No territories match your filter criteria
            </h3>
            <p className="text-[var(--ink-3)] text-xs max-w-md mx-auto">
              Try searching with another district, city name, or state, or
              submit a custom territory request.
            </p>
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedState("All States");
                setSelectedRightsFilter("All Types");
                setActiveTab("all");
              }}
              className="mt-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
