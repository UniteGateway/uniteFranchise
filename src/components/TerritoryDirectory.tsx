import React, { useEffect, useState } from "react";
import { FranchiseTerritory, ViewMode } from "../types";
import { useAuth } from "../lib/authContext";
import { api, type ApiEnvelope } from "../lib/api";
import { toFranchiseTerritory } from "../lib/adapters";
import { Pager } from "./ui/primitives";
import {
  LandingContainer,
  LandingHeader,
  LandingSection,
  PrimaryCta,
} from "./ui/landing";
import { Search, CheckCircle2, Award } from "lucide-react";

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
  const isProspect = !user;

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

  const tabClass = (on: boolean) =>
    `h-10 rounded-[var(--r)] px-3.5 text-[13px] font-medium transition-colors ${
      on
        ? "bg-[var(--navy)] text-white"
        : "border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-inset)]"
    }`;

  const selectClass =
    "h-10 rounded-[var(--r)] border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[13px] text-[var(--ink)] outline-none focus:border-[var(--navy)]";

  return (
    <LandingSection inset>
      <LandingContainer>
        <LandingHeader
          kicker="Territory directory"
          title={
            <>
              Districts open,
              <br />
              and districts taken.
            </>
          }
          lead={
            isStaff
              ? "Open districts are waiting to be allotted when you activate a franchise. Allotted rows show the partner already trading there. HQ does not apply."
              : "Unit store (₹5 L) or district master rights (₹10 L). Allotted rows show the partner already trading there."
          }
          action={
            <PrimaryCta onClick={() => onSelectView(isStaff ? "admin" : "apply")}>
              {isStaff ? "Manage districts" : "Apply for a district"}
            </PrimaryCta>
          }
        />

        <div className="mb-8 grid gap-px overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4">
          {[
            ["25%", "Service profit share"],
            ["50%", "Bill-savings share"],
            ["Leads", "Company leads shared"],
            ["12.5%", "Inter-territorial"],
          ].map(([figure, label]) => (
            <div key={label} className="bg-[var(--surface)] px-5 py-4">
              <p className="numeral text-[22px] leading-none text-[var(--navy)]">
                {figure}
              </p>
              <p className="mt-1.5 text-[12.5px] text-[var(--ink-3)]">{label}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4 rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("available")}
                className={tabClass(activeTab === "available")}
              >
                Open ({availableCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("completed")}
                className={tabClass(activeTab === "completed")}
              >
                Allotted ({completedCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={tabClass(activeTab === "all")}
              >
                All ({counts.total})
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className={selectClass}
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
                className={selectClass}
              >
                <option value="All Types">All Franchise Types</option>
                <option value="District Rights (10L)">
                  District Rights (₹10 Lakhs)
                </option>
                <option value="Unit Store (5L)">Unit Store (₹5 Lakhs)</option>
              </select>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-4)]" />
            <input
              type="text"
              placeholder="Search district, city, state, or partner"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-11 w-full rounded-[var(--r)] border border-[var(--line-strong)] bg-[var(--surface)] pl-10 pr-4 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-4)] focus:border-[var(--navy)] focus:outline-none focus:ring-4 focus:ring-[var(--navy-50)]"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredTerritories.map((item) => {
            const isAvailable = item.status === "Available";

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow">{item.state}</p>
                      <h3 className="mt-1 font-display text-[22px] leading-tight text-[var(--ink)]">
                        {item.district}
                      </h3>
                    </div>
                    <span className="shrink-0 text-[12px] font-medium text-[var(--navy)]">
                      {isAvailable ? "Open" : "Allotted"}
                    </span>
                  </div>

                  <p className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-[var(--ink-2)]">
                    <Award className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    {item.rightsType}
                  </p>

                  {isAvailable ? (
                    <dl className="mt-4 space-y-2 border-t border-[var(--line)] pt-4 text-[13px]">
                      <div className="flex justify-between gap-3">
                        <dt className="text-[var(--ink-3)]">Irradiation</dt>
                        <dd className="text-[var(--ink)]">{item.solarPotential}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[var(--ink-3)]">Population</dt>
                        <dd className="text-[var(--ink)]">{item.districtPopulation}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[var(--ink-3)]">HQ leads waiting</dt>
                        <dd className="numeral text-[var(--navy)]">
                          {item.activeCompanyLeads}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[var(--ink-3)]">Monthly potential</dt>
                        <dd className="text-[var(--ink)]">
                          {item.monthlyRevenuePotential}
                        </dd>
                      </div>
                    </dl>
                  ) : (
                    <dl className="mt-4 space-y-2 border-t border-[var(--line)] pt-4 text-[13px]">
                      <div>
                        <dt className="eyebrow">Partner</dt>
                        <dd className="mt-1 text-[var(--ink)]">
                          {item.allottedPartnerName}
                        </dd>
                      </div>
                      <div>
                        <dt className="eyebrow">Store</dt>
                        <dd className="mt-1 text-[var(--ink)]">{item.storeName}</dd>
                      </div>
                      <div>
                        <dt className="eyebrow">Address</dt>
                        <dd className="mt-1 text-[var(--ink-2)]">
                          {item.storeAddress} · {item.launchDate}
                        </dd>
                      </div>
                    </dl>
                  )}

                  <ul className="mt-4 space-y-1 text-[12.5px] text-[var(--ink-3)]">
                    {item.rightsType.includes("District") && (
                      <>
                        <li>25% net profit on commercial & EPC</li>
                        <li>50% of power-bill net savings</li>
                        <li>Company leads shared + 12.5% inter-territorial</li>
                      </>
                    )}
                    {item.rightsType.includes("Unit") && (
                      <>
                        <li>20% net profit on service & installation</li>
                        <li>6–10% margin on solar products</li>
                      </>
                    )}
                  </ul>
                </div>

                <div className="mt-5 border-t border-[var(--line)] pt-4">
                  {isProspect && isAvailable ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleApplyClick(
                          item.district,
                          item.state,
                          item.rightsType,
                        )
                      }
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[var(--r)] bg-[var(--navy)] text-[13.5px] font-medium text-white hover:bg-[var(--navy-700)]"
                    >
                      Apply for {item.district}
                    </button>
                  ) : isProspect && !isAvailable ? (
                    <div className="flex items-center justify-between text-[12.5px] text-[var(--ink-3)]">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-[var(--navy)]" />
                        Territory allotted
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectView("apply")}
                        className="text-[var(--navy)] underline decoration-[var(--line-strong)] underline-offset-4 hover:decoration-[var(--navy)]"
                      >
                        Nearby enquiry
                      </button>
                    </div>
                  ) : isStaff && isAvailable ? (
                    <button
                      type="button"
                      onClick={() => onSelectView("admin")}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[var(--r)] border border-[var(--line-strong)] bg-white text-[13.5px] font-medium text-[var(--ink)] hover:bg-[var(--surface-inset)]"
                    >
                      Allot from Admin HQ
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 text-[12.5px] text-[var(--ink-3)]">
                      <CheckCircle2 className="h-4 w-4 text-[var(--navy)]" />
                      Territory allotted
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-4">
          <Pager
            page={meta.page}
            pages={meta.pages}
            total={meta.total}
            onPage={setPage}
          />
        </div>

        {filteredTerritories.length === 0 && (
          <div className="mt-6 rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] px-6 py-12 text-center">
            <p className="text-[15px] font-medium text-[var(--ink)]">
              No districts match these filters
            </p>
            <p className="mx-auto mt-1 max-w-md text-[13px] text-[var(--ink-3)]">
              Try another district, city or state, or clear the filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedState("All States");
                setSelectedRightsFilter("All Types");
                setActiveTab("all");
              }}
              className="mt-4 inline-flex h-10 items-center rounded-[var(--r)] border border-[var(--line-strong)] px-4 text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--surface-inset)]"
            >
              Reset filters
            </button>
          </div>
        )}
      </LandingContainer>
    </LandingSection>
  );
};
