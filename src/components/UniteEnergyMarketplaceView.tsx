import React, { useCallback, useEffect, useRef, useState } from "react";
import { Zap, Factory, FileSignature, Sun, RefreshCw, Target } from "lucide-react";
import { api, ApiError, type ApiEnvelope } from "../lib/api";
import { Card, CardHeader, StatTile, StatusPill, type StatusTone, Button, Segmented, EmptyState, ModuleLoading } from "./ui/primitives";

interface Props { onNavigateView?: (view: any) => void }

interface Overview {
  projects: number; operationalProjects: number; totalSupplyMw: number;
  availableMw: number; buyers: number; openDemandMw: number; expressionsOfInterest: number;
}

type Tab = "projects" | "buyers" | "requirements" | "eoi";

function tone(s: string): StatusTone {
  const v = (s || "").toUpperCase();
  if (["OPERATIONAL", "VERIFIED", "CONTRACTED", "ACCEPTED"].includes(v)) return "good";
  if (["UNDER_CONSTRUCTION", "OPEN", "MATCHING", "SUBMITTED", "UNDER_REVIEW", "ESTIMATED"].includes(v)) return "warning";
  if (["REJECTED", "WITHDRAWN", "DECOMMISSIONED"].includes(v)) return "critical";
  return "neutral";
}

/**
 * Unite Energy — renewable project exchange.
 *
 * Reads /api/energy/*. Projects, buyers, requirements and expressions of interest are
 * real rows; the match list is computed on request from capacity, technology, state and
 * tariff, and shows its reasoning so a human can disagree with the ranking.
 */
export const UniteEnergyMarketplaceView: React.FC<Props> = () => {
  const [tab, setTab] = useState<Tab>("projects");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [rows, setRows] = useState<Record<string, any[]>>({});
  const [matches, setMatches] = useState<any[] | null>(null);
  const [matchFor, setMatchFor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState({ name: "", totalCapacityMw: "10", state: "Rajasthan" });
  const [buyerForm, setBuyerForm] = useState({ name: "", city: "Jaipur", state: "Rajasthan" });
  const loadGen = useRef(0);

  const load = useCallback(async () => {
    const id = ++loadGen.current;
    setLoading(true); setError(null);
    try {
      const o = await api.get<ApiEnvelope<Overview>>("/api/energy/overview");
      if (id !== loadGen.current) return;
      setOverview(o.data);
      const lists = await Promise.all((["projects", "buyers", "requirements", "eoi"] as const).map(async (k) => {
        try { const r = await api.get<ApiEnvelope<any[]>>(`/api/energy/${k}`); return [k, r.data ?? []] as const; }
        catch { return [k, []] as const; }
      }));
      if (id !== loadGen.current) return;
      setRows(Object.fromEntries(lists));
    } catch (err) {
      if (id !== loadGen.current) return;
      setError(err instanceof ApiError ? err.message : "Could not load the exchange.");
    } finally { if (id === loadGen.current) setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const createProject = async () => {
    if (!projectForm.name.trim()) return;
    setCreateError(null);
    try {
      await api.post("/api/energy/projects", {
        name: projectForm.name.trim(),
        totalCapacityMw: Number(projectForm.totalCapacityMw),
        state: projectForm.state,
      });
      setProjectForm({ name: "", totalCapacityMw: "10", state: "Rajasthan" });
      await load();
    } catch (err) {
      setCreateError(err instanceof ApiError ? err.message : "Could not create project.");
    }
  };

  const createBuyer = async () => {
    if (!buyerForm.name.trim()) return;
    setCreateError(null);
    try {
      await api.post("/api/energy/buyers", buyerForm);
      setBuyerForm({ name: "", city: "Jaipur", state: "Rajasthan" });
      await load();
    } catch (err) {
      setCreateError(err instanceof ApiError ? err.message : "Could not register buyer.");
    }
  };

  const runMatch = async (requirementId: string, code: string) => {
    setMatchFor(code);
    try {
      const r = await api.get<ApiEnvelope<{ matches: any[] }>>(`/api/energy/match/${requirementId}`);
      setMatches(r.data.matches);
    } catch {
      setMatches([]);
    }
  };

  if (loading) return <ModuleLoading label="Loading energy exchange" />;
  if (error) return <div className="mx-auto max-w-[1400px] px-4 py-10"><Card flush><EmptyState icon={Zap} title="Exchange unavailable" description={error} action={<Button icon={RefreshCw} onClick={() => void load()}>Try again</Button>} /></Card></div>;

  const COLUMNS: Record<Tab, Array<[string, (r: any) => React.ReactNode]>> = {
    projects: [
      ["Project", (r) => <div><div className="font-medium text-[var(--ink)]">{r.name}</div><div className="text-[12px] text-[var(--ink-3)]">{r.developer ?? "—"}</div></div>],
      ["Technology", (r) => r.technology.replace(/_/g, " ")],
      ["State", (r) => r.state ?? "—"],
      ["Available", (r) => <span className="tabular">{r.availableCapacityMw} / {r.totalCapacityMw} MW</span>],
      ["Tariff", (r) => r.expectedTariff ? <span className="tabular">₹{r.expectedTariff}/kWh</span> : "—"],
      ["Stage", (r) => <StatusPill tone={tone(r.codStage)}>{r.codStage.replace(/_/g, " ")}</StatusPill>],
      ["Diligence", (r) => <StatusPill tone={tone(r.verificationStatus)}>{r.verificationStatus}</StatusPill>]
    ],
    buyers: [
      ["Buyer", (r) => <span className="font-medium text-[var(--ink)]">{r.name}</span>],
      ["Type", (r) => r.buyerType.replace(/_/g, " ")],
      ["Location", (r) => [r.city, r.state].filter(Boolean).join(", ") || "—"],
      ["Sanctioned load", (r) => r.sanctionedLoadMw ? <span className="tabular">{r.sanctionedLoadMw} MW</span> : "—"]
    ],
    requirements: [
      ["Reference", (r) => <span className="font-mono text-[12.5px]">{r.requirementCode}</span>],
      ["Buyer", (r) => r.buyer?.name ?? "—"],
      ["Needs", (r) => <span className="tabular">{r.requiredCapacityMw} MW</span>],
      ["Target tariff", (r) => r.targetTariff ? <span className="tabular">₹{r.targetTariff}</span> : "—"],
      ["Status", (r) => <StatusPill tone={tone(r.status)}>{r.status}</StatusPill>],
      ["", (r) => <button onClick={() => void runMatch(r.id, r.requirementCode)} className="rounded-md px-2 py-1 text-[12.5px] font-medium text-[var(--navy)] hover:bg-[var(--navy-50)]">Find matches</button>]
    ],
    eoi: [
      ["Reference", (r) => <span className="font-mono text-[12.5px]">{r.eoiNumber}</span>],
      ["Project", (r) => r.project?.name ?? "—"],
      ["Capacity", (r) => <span className="tabular">{r.capacityMw} MW</span>],
      ["Offered", (r) => r.offeredTariff ? <span className="tabular">₹{r.offeredTariff}</span> : "—"],
      ["Status", (r) => <StatusPill tone={tone(r.status)}>{r.status}</StatusPill>]
    ]
  };

  const data = rows[tab] ?? [];
  const cols = COLUMNS[tab];

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Renewable exchange</p>
          <h1 className="font-display text-[30px] leading-none text-[var(--ink)]">Unite Energy</h1>
          <p className="mt-2 text-[13.5px] text-[var(--ink-3)]">Project supply, industrial demand, and the matches between them.</p>
        </div>
        <Button icon={RefreshCw} onClick={() => void load()}>Refresh</Button>
      </header>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatTile label="Total supply" value={`${overview?.totalSupplyMw ?? 0} MW`} icon={Sun} tone="brand" hint={`${overview?.projects ?? 0} projects`} />
        <StatTile label="Available" value={`${overview?.availableMw ?? 0} MW`} icon={Zap} tone="accent" hint="Uncontracted" />
        <StatTile label="Operational" value={overview?.operationalProjects ?? 0} icon={Sun} tone="good" hint="Generating today" />
        <StatTile label="Open demand" value={`${overview?.openDemandMw ?? 0} MW`} icon={Factory} tone="warning" hint={`${overview?.buyers ?? 0} buyers`} />
        <StatTile label="Interests" value={overview?.expressionsOfInterest ?? 0} icon={FileSignature} tone="brand" hint="EOIs raised" />
      </div>

      <div className="mb-4">
        <Segmented<Tab> value={tab} onChange={setTab} options={[
          { value: "projects", label: "Projects", count: rows.projects?.length ?? 0 },
          { value: "buyers", label: "Buyers", count: rows.buyers?.length ?? 0 },
          { value: "requirements", label: "Demand", count: rows.requirements?.length ?? 0 },
          { value: "eoi", label: "Interests", count: rows.eoi?.length ?? 0 }
        ]} />
      </div>

      {matches && (
        <Card className="mb-4">
          <CardHeader
            title={`Matches for ${matchFor}`}
            subtitle="Ranked live from capacity, technology, state and tariff"
            action={<Button variant="ghost" onClick={() => { setMatches(null); setMatchFor(null); }}>Close</Button>}
          />
          {matches.length === 0 ? (
            <p className="mt-4 text-[13px] text-[var(--ink-3)]">No project currently has enough uncontracted capacity.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2">
              {matches.map((m) => (
                <li key={m.id} className="flex items-center gap-3 rounded-[var(--r)] border border-[var(--line)] px-4 py-3">
                  <span className="numeral w-12 shrink-0 text-[22px] leading-none text-[var(--navy)]">{m.matchScore}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-[var(--ink)]">{m.name}</p>
                    <p className="truncate text-[12px] text-[var(--ink-3)]">{m.reasons.join(" · ")}</p>
                  </div>
                  <span className="tabular shrink-0 text-[13px] text-[var(--ink-2)]">{m.availableCapacityMw} MW</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {createError && <p role="alert" className="mb-3 text-[13px] text-[var(--bad)]">{createError}</p>}

      {tab === "projects" && (
        <div className="mb-3 flex flex-wrap gap-2">
          <input value={projectForm.name} onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })} placeholder="Project name" className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <input type="number" min={0.1} step={0.1} value={projectForm.totalCapacityMw} onChange={(e) => setProjectForm({ ...projectForm, totalCapacityMw: e.target.value })} className="w-28 rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <input value={projectForm.state} onChange={(e) => setProjectForm({ ...projectForm, state: e.target.value })} placeholder="State" className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <Button onClick={() => void createProject()}>List project</Button>
        </div>
      )}
      {tab === "buyers" && (
        <div className="mb-3 flex flex-wrap gap-2">
          <input value={buyerForm.name} onChange={(e) => setBuyerForm({ ...buyerForm, name: e.target.value })} placeholder="Buyer name" className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <input value={buyerForm.city} onChange={(e) => setBuyerForm({ ...buyerForm, city: e.target.value })} placeholder="City" className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <input value={buyerForm.state} onChange={(e) => setBuyerForm({ ...buyerForm, state: e.target.value })} placeholder="State" className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <Button onClick={() => void createBuyer()}>Register buyer</Button>
        </div>
      )}

      <Card flush>
        {data.length === 0 ? (
          <EmptyState icon={Target} title={`No ${tab} yet`} description="Records created through the API appear here." />
        ) : (
          <div className="scroll-slim overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead><tr className="border-b border-[var(--line)]">
                {cols.map(([h], i) => <th key={h || i} className="whitespace-nowrap px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">{h}</th>)}
              </tr></thead>
              <tbody>
                {data.map((r, i) => (
                  <tr key={r.id ?? i} className="border-b border-[var(--line)] last:border-0 hover:bg-[var(--surface-2)]">
                    {cols.map(([h, render], j) => <td key={h || j} className="px-5 py-2.5 text-[13px] text-[var(--ink-2)]">{render(r)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
