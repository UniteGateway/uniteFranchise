import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Users,
  FileText,
  Building2,
  IndianRupee,
  TrendingUp,
  Wrench,
  RefreshCw,
  Package,
} from "lucide-react";
import { api, ApiError, type ApiEnvelope } from "../lib/api";
import {
  Card,
  CardHeader,
  StatTile,
  StatusPill,
  Button,
  FunnelBars,
  EmptyState,
  ModuleLoading,
} from "./ui/primitives";

interface Props {
  onNavigateView?: (view: any) => void;
}

interface Executive {
  totalLeads: number;
  activeApplications: number;
  approvedFranchises: number;
  totalRevenueProjected: number;
  totalSolarCapacityKw: number;
  leadsByStatus: Record<string, number>;
  leadsByPriority: Record<string, number>;
  applicationsByCategory: Record<string, number>;
}

interface Funnel {
  stages: {
    leads: number;
    applications: number;
    approved: number;
    activated: number;
  };
  conversion: {
    leadToApplication: number;
    applicationToApproval: number;
    approvalToActivation: number;
    overall: number;
  };
}

const inr = (n: number) =>
  n >= 10_000_000
    ? `₹${(n / 10_000_000).toFixed(2)} Cr`
    : n >= 100_000
      ? `₹${(n / 100_000).toFixed(1)} L`
      : `₹${Math.round(n).toLocaleString("en-IN")}`;

/**
 * Executive control tower.
 *
 * The screen this replaces rendered twelve fixture collections — feature flags, serial
 * numbers, bills of materials, marketing collateral — none of which had a table behind
 * them. Rather than inventing a dozen speculative subsystems, this is what the data
 * actually supports today: a business-wide read of the funnel, the franchise network, the
 * money and the installed base, aggregated in Postgres.
 */
export const EnterpriseOperatingSystem: React.FC<Props> = ({
  onNavigateView,
}) => {
  const [exec, setExec] = useState<Executive | null>(null);
  const [funnel, setFunnel] = useState<Funnel | null>(null);
  const [franchises, setFranchises] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadGen = useRef(0);

  const load = useCallback(async () => {
    const id = ++loadGen.current;
    setLoading(true);
    setError(null);
    try {
      const [e, f] = await Promise.all([
        api.get<ApiEnvelope<Executive>>("/api/solar/analytics/executive"),
        api.get<ApiEnvelope<Funnel>>("/api/solar/analytics/funnel"),
      ]);
      if (id !== loadGen.current) return;
      setExec(e.data);
      setFunnel(f.data);

      // Both are role-gated; a viewer without finance rights still gets the rest.
      const [fr, pay] = await Promise.all([
        api
          .get<ApiEnvelope<any[]>>("/api/franchises?limit=50")
          .catch(() => null),
        api.get<ApiEnvelope<any[]>>("/api/payments?limit=25").catch(() => null),
      ]);
      if (id !== loadGen.current) return;
      setFranchises(fr?.data ?? []);
      setPayments(pay?.data ?? []);
    } catch (err) {
      if (id !== loadGen.current) return;
      setError(
        err instanceof ApiError ? err.message : "Could not load analytics.",
      );
    } finally {
      if (id === loadGen.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <ModuleLoading label="Loading enterprise overview" />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <Card flush>
          <EmptyState
            icon={Building2}
            title="Analytics unavailable"
            description={error}
            action={
              <Button icon={RefreshCw} onClick={() => void load()}>
                Try again
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  const stages = funnel
    ? [
        { label: "Leads captured", value: funnel.stages.leads },
        { label: "Applications", value: funnel.stages.applications },
        { label: "Approved", value: funnel.stages.approved },
        { label: "Activated", value: funnel.stages.activated },
      ]
    : [];

  const settled = payments.filter((p) => p.status === "SUCCESS");
  const collected = settled.reduce((s, p) => s + (Number(p.amount) || 0), 0);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Executive control tower</p>
          <h1 className="font-display text-[30px] leading-none text-[var(--ink)]">
            Business overview
          </h1>
          <p className="mt-2 text-[13.5px] text-[var(--ink-3)]">
            Network-wide position, aggregated live from the database.
          </p>
        </div>
        <Button icon={RefreshCw} onClick={() => void load()}>
          Refresh
        </Button>
      </header>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatTile
          label="Leads"
          value={exec?.totalLeads ?? 0}
          icon={Users}
          tone="brand"
          hint="All time"
        />
        <StatTile
          label="Applications"
          value={exec?.activeApplications ?? 0}
          icon={FileText}
          tone="brand"
          hint="Submitted"
        />
        <StatTile
          label="Active franchises"
          value={exec?.approvedFranchises ?? 0}
          icon={Building2}
          tone="good"
          hint="Trading"
        />
        <StatTile
          label="Committed fees"
          value={inr(exec?.totalRevenueProjected ?? 0)}
          icon={IndianRupee}
          tone="accent"
          hint="Across applications"
        />
        <StatTile
          label="Pipeline capacity"
          value={`${exec?.totalSolarCapacityKw ?? 0} kW`}
          icon={Wrench}
          tone="brand"
          hint="From site surveys"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card>
            <CardHeader
              title="Conversion funnel"
              subtitle={`${funnel?.conversion.overall ?? 0}% of leads reach an active franchise`}
            />
            <div className="mt-4">
              {stages.every((s) => s.value === 0) ? (
                <p className="py-6 text-center text-[13px] text-[var(--ink-3)]">
                  No pipeline data yet.
                </p>
              ) : (
                <FunnelBars stages={stages} />
              )}
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-[var(--line)] pt-4">
              {[
                ["Lead → application", funnel?.conversion.leadToApplication],
                [
                  "Application → approval",
                  funnel?.conversion.applicationToApproval,
                ],
                [
                  "Approval → activation",
                  funnel?.conversion.approvalToActivation,
                ],
              ].map(([label, value]) => (
                <div key={String(label)}>
                  <dt className="eyebrow">{label}</dt>
                  <dd className="numeral mt-1 text-[22px] leading-none text-[var(--ink)]">
                    {value === null || value === undefined ? "—" : `${value}%`}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card flush>
            <div className="border-b border-[var(--line)] px-5 py-3.5">
              <CardHeader
                title="Franchise network"
                subtitle={`${franchises.length} on record`}
              />
            </div>
            {franchises.length === 0 ? (
              <p className="px-5 py-8 text-center text-[13px] text-[var(--ink-3)]">
                No franchises activated yet.
              </p>
            ) : (
              <div className="scroll-slim overflow-x-auto">
                <table className="w-full min-w-[560px] text-left">
                  <thead>
                    <tr className="border-b border-[var(--line)]">
                      {["Franchise", "Status", "Fee", "Activated"].map((h) => (
                        <th
                          key={h}
                          className="px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {franchises.map((f) => (
                      <tr
                        key={f.id}
                        className="border-b border-[var(--line)] last:border-0"
                      >
                        <td className="px-5 py-2.5 font-mono text-[12.5px] text-[var(--ink)]">
                          {f.franchiseNumber}
                        </td>
                        <td className="px-5 py-2.5">
                          <StatusPill
                            tone={f.status === "ACTIVE" ? "good" : "neutral"}
                          >
                            {f.status}
                          </StatusPill>
                        </td>
                        <td className="tabular px-5 py-2.5 text-[13px] text-[var(--ink-2)]">
                          {inr(Number(f.franchiseFee) || 0)}
                        </td>
                        <td className="px-5 py-2.5 text-[13px] text-[var(--ink-3)]">
                          {f.activationDate
                            ? new Date(f.activationDate).toLocaleDateString(
                                "en-IN",
                              )
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        <aside className="flex flex-col gap-5">
          <Card>
            <CardHeader title="Lead quality" subtitle="By priority" />
            <ul className="mt-3 flex flex-col gap-2.5">
              {Object.entries(exec?.leadsByPriority ?? {}).length === 0 ? (
                <li className="py-3 text-center text-[13px] text-[var(--ink-3)]">
                  No leads yet.
                </li>
              ) : (
                Object.entries(exec?.leadsByPriority ?? {}).map(([k, v]) => (
                  <li key={k} className="flex items-center justify-between">
                    <span className="text-[13px] text-[var(--ink-2)]">{k}</span>
                    <span className="tabular text-[13px] font-semibold text-[var(--ink)]">
                      {v}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </Card>

          <Card>
            <CardHeader
              title="Application scoring"
              subtitle="By potential band"
            />
            <ul className="mt-3 flex flex-col gap-2.5">
              {Object.entries(exec?.applicationsByCategory ?? {}).length ===
              0 ? (
                <li className="py-3 text-center text-[13px] text-[var(--ink-3)]">
                  No scored applications.
                </li>
              ) : (
                Object.entries(exec?.applicationsByCategory ?? {}).map(
                  ([k, v]) => (
                    <li key={k} className="flex items-center justify-between">
                      <span className="text-[13px] text-[var(--ink-2)]">
                        {k.replace(/_/g, " ").toLowerCase()}
                      </span>
                      <span className="tabular text-[13px] font-semibold text-[var(--ink)]">
                        {v}
                      </span>
                    </li>
                  ),
                )
              )}
            </ul>
          </Card>

          <Card>
            <CardHeader
              title="Collections"
              subtitle={`${settled.length} settled payment(s)`}
            />
            <p className="numeral mt-3 text-[30px] leading-none text-[var(--ink)]">
              {inr(collected)}
            </p>
            <p className="mt-2 text-[12.5px] text-[var(--ink-3)]">
              Realised across franchise fees, stock and services.
            </p>
            <Button
              className="mt-4 w-full"
              icon={Package}
              onClick={() => onNavigateView?.("admin")}
            >
              Open Admin HQ
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
};
