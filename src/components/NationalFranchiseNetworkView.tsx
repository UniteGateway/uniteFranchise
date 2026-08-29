import React, { useCallback, useEffect, useRef, useState } from "react";
import { Globe2, Warehouse, Truck, Wrench, MapPin, Building2, RefreshCw } from "lucide-react";
import { api, ApiError, type ApiEnvelope } from "../lib/api";
import { Card, CardHeader, StatTile, StatusPill, type StatusTone, Button, Segmented, EmptyState, ModuleLoading } from "./ui/primitives";

interface Props { onNavigateView?: (view: any) => void }

interface Overview {
  zones: number; warehouses: number; franchises: number; activeFranchises: number;
  statesLive: number; territories: number; shipmentsInTransit: number; openTechnicianJobs: number;
}

type Tab = "zones" | "warehouses" | "shipments" | "jobs";

function tone(s: string): StatusTone {
  const v = (s || "").toUpperCase();
  if (["DELIVERED", "COMPLETED", "ACTIVE"].includes(v)) return "good";
  if (["IN_TRANSIT", "DISPATCHED", "SCHEDULED", "IN_PROGRESS", "PREPARING"].includes(v)) return "warning";
  if (["CANCELLED"].includes(v)) return "critical";
  return "neutral";
}

/**
 * National network — multi-state operations.
 *
 * Reads /api/network/*, backed by the zones, warehouses, shipments and technician_jobs
 * tables. The version this replaces rendered phase5Data.ts, including a hardcoded
 * "142 franchises" that never changed.
 */
export const NationalFranchiseNetworkView: React.FC<Props> = () => {
  const [tab, setTab] = useState<Tab>("zones");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [rows, setRows] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [zoneForm, setZoneForm] = useState({ name: "", code: "", states: "Rajasthan" });
  const [warehouseForm, setWarehouseForm] = useState({ name: "", city: "Jaipur", state: "Rajasthan" });
  const loadGen = useRef(0);

  const load = useCallback(async () => {
    const id = ++loadGen.current;
    setLoading(true); setError(null);
    try {
      const o = await api.get<ApiEnvelope<Overview>>("/api/network/overview");
      if (id !== loadGen.current) return;
      setOverview(o.data);
      const lists = await Promise.all((["zones", "warehouses", "shipments", "jobs"] as const).map(async (k) => {
        try { const r = await api.get<ApiEnvelope<any[]>>(`/api/network/${k}`); return [k, r.data ?? []] as const; }
        catch { return [k, []] as const; }
      }));
      if (id !== loadGen.current) return;
      setRows(Object.fromEntries(lists));
    } catch (err) {
      if (id !== loadGen.current) return;
      setError(err instanceof ApiError ? err.message : "Could not load the network.");
    } finally { if (id === loadGen.current) setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const createZone = async () => {
    if (!zoneForm.name.trim()) return;
    setCreateError(null);
    try {
      await api.post("/api/network/zones", {
        name: zoneForm.name.trim(),
        code: zoneForm.code.trim() || undefined,
        states: zoneForm.states.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setZoneForm({ name: "", code: "", states: "Rajasthan" });
      await load();
    } catch (err) {
      setCreateError(err instanceof ApiError ? err.message : "Could not create zone.");
    }
  };

  const createWarehouse = async () => {
    if (!warehouseForm.name.trim()) return;
    setCreateError(null);
    try {
      await api.post("/api/network/warehouses", warehouseForm);
      setWarehouseForm({ name: "", city: "Jaipur", state: "Rajasthan" });
      await load();
    } catch (err) {
      setCreateError(err instanceof ApiError ? err.message : "Could not create warehouse.");
    }
  };

  if (loading) return <ModuleLoading label="Loading national network" />;
  if (error) return <div className="mx-auto max-w-[1400px] px-4 py-10"><Card flush><EmptyState icon={Globe2} title="Network unavailable" description={error} action={<Button icon={RefreshCw} onClick={() => void load()}>Try again</Button>} /></Card></div>;

  const COLUMNS: Record<Tab, Array<[string, (r: any) => React.ReactNode]>> = {
    zones: [
      ["Zone", (r) => <span className="font-medium text-[var(--ink)]">{r.name}</span>],
      ["Code", (r) => <span className="font-mono text-[12.5px]">{r.code ?? "—"}</span>],
      ["States", (r) => (r.states ?? []).join(", ") || "—"]
    ],
    warehouses: [
      ["Warehouse", (r) => <span className="font-medium text-[var(--ink)]">{r.name}</span>],
      ["Tier", (r) => <StatusPill tone="info">{r.tier}</StatusPill>],
      ["Zone", (r) => r.zone?.name ?? "—"],
      ["Location", (r) => [r.city, r.state].filter(Boolean).join(", ") || "—"],
      ["Capacity", (r) => r.capacitySqFt ? <span className="tabular">{r.capacitySqFt.toLocaleString("en-IN")} sq ft</span> : "—"]
    ],
    shipments: [
      ["Shipment", (r) => <span className="font-mono text-[12.5px]">{r.shipmentNumber}</span>],
      ["From", (r) => r.fromWarehouse?.name ?? "—"],
      ["Carrier", (r) => r.carrier ?? "—"],
      ["Items", (r) => <span className="tabular">{(r.items ?? []).length}</span>],
      ["Status", (r) => <StatusPill tone={tone(r.status)}>{r.status}</StatusPill>]
    ],
    jobs: [
      ["Job", (r) => <span className="font-mono text-[12.5px]">{r.jobNumber}</span>],
      ["Type", (r) => r.jobType],
      ["Customer", (r) => r.customer?.name ?? "—"],
      ["Capacity", (r) => r.capacityKw ? <span className="tabular">{r.capacityKw} kW</span> : "—"],
      ["Status", (r) => <StatusPill tone={tone(r.status)}>{r.status}</StatusPill>]
    ]
  };

  const data = rows[tab] ?? [];
  const cols = COLUMNS[tab];

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">National operations</p>
          <h1 className="font-display text-[30px] leading-none text-[var(--ink)]">Network</h1>
          <p className="mt-2 text-[13.5px] text-[var(--ink-3)]">Zones, warehousing, logistics and field engineering.</p>
        </div>
        <Button icon={RefreshCw} onClick={() => void load()}>Refresh</Button>
      </header>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <StatTile label="Zones" value={overview?.zones ?? 0} icon={Globe2} tone="brand" />
        <StatTile label="States live" value={overview?.statesLive ?? 0} icon={MapPin} tone="brand" hint="From territories" />
        <StatTile label="Franchises" value={overview?.activeFranchises ?? 0} icon={Building2} tone="good" hint={`${overview?.franchises ?? 0} total`} />
        <StatTile label="Warehouses" value={overview?.warehouses ?? 0} icon={Warehouse} tone="brand" />
        <StatTile label="In transit" value={overview?.shipmentsInTransit ?? 0} icon={Truck} tone="warning" />
        <StatTile label="Open jobs" value={overview?.openTechnicianJobs ?? 0} icon={Wrench} tone="warning" />
      </div>

      <div className="mb-4">
        <Segmented<Tab> value={tab} onChange={setTab} options={[
          { value: "zones", label: "Zones", count: rows.zones?.length ?? 0 },
          { value: "warehouses", label: "Warehouses", count: rows.warehouses?.length ?? 0 },
          { value: "shipments", label: "Shipments", count: rows.shipments?.length ?? 0 },
          { value: "jobs", label: "Field jobs", count: rows.jobs?.length ?? 0 }
        ]} />
      </div>

      {createError && <p role="alert" className="mb-3 text-[13px] text-[var(--bad)]">{createError}</p>}

      {tab === "zones" && (
        <div className="mb-3 flex flex-wrap gap-2">
          <input value={zoneForm.name} onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })} placeholder="Zone name" className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <input value={zoneForm.code} onChange={(e) => setZoneForm({ ...zoneForm, code: e.target.value })} placeholder="Code" className="w-28 rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <input value={zoneForm.states} onChange={(e) => setZoneForm({ ...zoneForm, states: e.target.value })} placeholder="States (comma separated)" className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <Button onClick={() => void createZone()}>Add zone</Button>
        </div>
      )}
      {tab === "warehouses" && (
        <div className="mb-3 flex flex-wrap gap-2">
          <input value={warehouseForm.name} onChange={(e) => setWarehouseForm({ ...warehouseForm, name: e.target.value })} placeholder="Warehouse name" className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <input value={warehouseForm.city} onChange={(e) => setWarehouseForm({ ...warehouseForm, city: e.target.value })} placeholder="City" className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <input value={warehouseForm.state} onChange={(e) => setWarehouseForm({ ...warehouseForm, state: e.target.value })} placeholder="State" className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]" />
          <Button onClick={() => void createWarehouse()}>Add warehouse</Button>
        </div>
      )}

      <Card flush>
        {data.length === 0 ? (
          <EmptyState icon={Globe2} title={`No ${tab} yet`} description="Records created through the API or admin tools appear here." />
        ) : (
          <div className="scroll-slim overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead><tr className="border-b border-[var(--line)]">
                {cols.map(([h]) => <th key={h} className="whitespace-nowrap px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">{h}</th>)}
              </tr></thead>
              <tbody>
                {data.map((r, i) => (
                  <tr key={r.id ?? i} className="border-b border-[var(--line)] last:border-0 hover:bg-[var(--surface-2)]">
                    {cols.map(([h, render]) => <td key={h} className="px-5 py-2.5 text-[13px] text-[var(--ink-2)]">{render(r)}</td>)}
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
