import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  User,
  Receipt,
  Wrench,
  LifeBuoy,
  IndianRupee,
  Search,
  RefreshCw,
  Activity,
  Users,
} from "lucide-react";
import { api, ApiError, type ApiEnvelope } from "../lib/api";
import {
  Card,
  CardHeader,
  StatTile,
  StatusPill,
  type StatusTone,
  Button,
  EmptyState,
  ModuleLoading,
  Pager,
} from "./ui/primitives";

interface CustomerAppViewProps {
  onNavigateView?: (view: any) => void;
}

interface Portal {
  profile: Record<string, any>;
  ledger: {
    orderTotal: number;
    serviceTotal: number;
    billedTotal: number;
    paid: number;
    outstanding: number;
  };
  orders: any[];
  quotations: any[];
  services: any[];
  payments: any[];
  telemetry: { available: boolean; reason: string };
}

const inr = (n: number) =>
  n >= 100_000
    ? `₹${(n / 100_000).toFixed(1)} L`
    : `₹${Math.round(n).toLocaleString("en-IN")}`;

function tone(status: string): StatusTone {
  const s = (status || "").toUpperCase();
  if (["COMPLETED", "CONFIRMED", "RESOLVED", "CLOSED", "SUCCESS"].includes(s))
    return "good";
  if (["OPEN", "PENDING", "GENERATED", "INITIATED"].includes(s))
    return "warning";
  if (["FAILED", "CANCELLED", "REJECTED"].includes(s)) return "critical";
  return "info";
}

/**
 * Customer portal.
 *
 * Customers are rows in `customers`, not auth users — there is no customer login — so
 * this is the view staff and franchise partners use to see one customer's whole position:
 * orders, quotations, installations and payments, all from the database.
 *
 * Live generation telemetry is deliberately not shown. It requires an inverter
 * integration that does not exist, and inventing kilowatt-hours a customer might act on
 * would be worse than saying so.
 */
export const CustomerAppView: React.FC<CustomerAppViewProps> = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [portal, setPortal] = useState<Portal | null>(null);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadGen = useRef(0);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery]);

  const loadCustomers = useCallback(async () => {
    const id = ++loadGen.current;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (debouncedQuery) params.set("search", debouncedQuery);
      const r = await api.get<ApiEnvelope<any[]>>(
        `/api/customers?${params.toString()}`,
      );
      if (id !== loadGen.current) return;
      const rows = r.data ?? [];
      setCustomers(rows);
      setMeta({
        total: r.meta?.total ?? rows.length,
        page: r.meta?.page ?? page,
        pages: r.meta?.pages ?? 1,
      });
      setSelectedId((current) => {
        if (current && rows.some((c) => c.id === current)) return current;
        return rows[0]?.id ?? null;
      });
    } catch (err) {
      if (id !== loadGen.current) return;
      setError(
        err instanceof ApiError ? err.message : "Could not load customers.",
      );
    } finally {
      if (id === loadGen.current) setLoading(false);
    }
  }, [page, debouncedQuery]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  useEffect(() => {
    if (!selectedId) {
      setPortal(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const r = await api.get<ApiEnvelope<Portal>>(
          `/api/customer-portal/${selectedId}`,
        );
        if (!cancelled) setPortal(r.data);
      } catch (err) {
        if (!cancelled) {
          setPortal(null);
          setError(
            err instanceof ApiError
              ? err.message
              : "Could not load this customer.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const visible = customers;

  if (loading) {
    return <ModuleLoading label="Loading customers" />;
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Customer portal</p>
          <h1 className="font-display text-[30px] leading-none text-[var(--ink)]">
            Customer accounts
          </h1>
          <p className="mt-2 text-[13.5px] text-[var(--ink-3)]">
            Orders, installations, payments and support for a single customer.
          </p>
        </div>
        <Button icon={RefreshCw} onClick={() => void loadCustomers()}>
          Refresh
        </Button>
      </header>

      {customers.length === 0 ? (
        <Card flush>
          <EmptyState
            icon={Users}
            title="No customers yet"
            description="Customers created by a franchise partner appear here, with their full order and service history."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
          {/* Customer list */}
          <Card flush className="h-fit">
            <div className="border-b border-[var(--line)] p-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-4)]"
                  aria-hidden="true"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search customers…"
                  aria-label="Search customers"
                  className="h-8 w-full rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--surface-2)] pl-8 pr-2 text-[13px] focus:border-[var(--navy-100)] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <ul className="scroll-slim max-h-[520px] divide-y divide-[var(--line)] overflow-y-auto">
              {visible.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setSelectedId(c.id)}
                    className={`flex w-full flex-col items-start gap-0.5 px-4 py-2.5 text-left transition-colors ${
                      c.id === selectedId
                        ? "bg-[var(--navy-50)]"
                        : "hover:bg-[var(--surface-2)]"
                    }`}
                  >
                    <span className="text-[13.5px] font-medium text-[var(--ink)]">
                      {c.name}
                    </span>
                    <span className="tabular text-[12px] text-[var(--ink-3)]">
                      {c.phone} · {c.city}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Pager
              page={meta.page}
              pages={meta.pages}
              total={meta.total}
              onPage={setPage}
            />
          </Card>

          {/* Portal */}
          <div className="min-w-0">
            {!portal ? (
              <Card flush>
                <EmptyState
                  icon={User}
                  title="Select a customer"
                  description={error ?? "Pick a customer to see their account."}
                />
              </Card>
            ) : (
              <div className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <StatTile
                    label="Billed"
                    value={inr(portal.ledger.billedTotal)}
                    icon={Receipt}
                    tone="brand"
                    hint="Orders + services"
                  />
                  <StatTile
                    label="Paid"
                    value={inr(portal.ledger.paid)}
                    icon={IndianRupee}
                    tone="good"
                    hint="Settled payments"
                  />
                  <StatTile
                    label="Outstanding"
                    value={inr(portal.ledger.outstanding)}
                    icon={IndianRupee}
                    tone={portal.ledger.outstanding > 0 ? "warning" : "neutral"}
                    hint="Still due"
                  />
                  <StatTile
                    label="Installations"
                    value={portal.services.length}
                    icon={Wrench}
                    tone="brand"
                    hint="Service projects"
                  />
                </div>

                <Card>
                  <CardHeader
                    title={portal.profile.name}
                    subtitle={`${portal.profile.customerType} · ${portal.profile.city}`}
                  />
                  <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                    {[
                      ["Phone", portal.profile.phone],
                      ["Email", portal.profile.email || "—"],
                      ["Address", portal.profile.address],
                      ["State", portal.profile.state || "—"],
                      [
                        "Franchise",
                        portal.profile.franchise?.franchiseNumber ??
                          "Unassigned",
                      ],
                      [
                        "Customer since",
                        new Date(portal.profile.createdAt).toLocaleDateString(
                          "en-IN",
                        ),
                      ],
                    ].map(([label, value]) => (
                      <div key={String(label)} className="min-w-0">
                        <dt className="eyebrow">{label}</dt>
                        <dd className="truncate text-[13px] text-[var(--ink)]">
                          {String(value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Card>

                {/* Generation telemetry: stated as unavailable rather than faked. */}
                <Card>
                  <div className="flex items-start gap-3">
                    <Activity
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-4)]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[13.5px] font-medium text-[var(--ink)]">
                        Live generation data not connected
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-3)]">
                        {portal.telemetry.reason}
                      </p>
                    </div>
                  </div>
                </Card>

                {(
                  [
                    [
                      "Installations",
                      portal.services,
                      [
                        "serviceNumber",
                        "serviceType",
                        "serviceValue",
                        "status",
                      ],
                    ],
                    [
                      "Orders",
                      portal.orders,
                      ["orderNumber", "totalAmount", "status"],
                    ],
                    [
                      "Quotations",
                      portal.quotations,
                      ["quotationNumber", "totalAmount", "status"],
                    ],
                  ] as const
                ).map(([title, list, cols]) => (
                  <Card key={title} flush>
                    <div className="border-b border-[var(--line)] px-5 py-3.5">
                      <CardHeader
                        title={title}
                        subtitle={`${list.length} record${list.length === 1 ? "" : "s"}`}
                      />
                    </div>
                    {list.length === 0 ? (
                      <p className="px-5 py-6 text-center text-[13px] text-[var(--ink-3)]">
                        Nothing recorded.
                      </p>
                    ) : (
                      <div className="scroll-slim overflow-x-auto">
                        <table className="w-full min-w-[520px] text-left">
                          <thead>
                            <tr className="border-b border-[var(--line)]">
                              {cols.map((c) => (
                                <th
                                  key={c}
                                  className="whitespace-nowrap px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]"
                                >
                                  {c
                                    .replace(/([A-Z])/g, " $1")
                                    .replace(/^./, (m) => m.toUpperCase())}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {list.map((row: any, i: number) => (
                              <tr
                                key={row.id ?? i}
                                className="border-b border-[var(--line)] last:border-0"
                              >
                                {cols.map((c) => (
                                  <td
                                    key={c}
                                    className="px-5 py-2.5 text-[13px] text-[var(--ink-2)]"
                                  >
                                    {c === "status" ? (
                                      <StatusPill tone={tone(row[c])}>
                                        {row[c]}
                                      </StatusPill>
                                    ) : c.toLowerCase().includes("amount") ||
                                      c.toLowerCase().includes("value") ? (
                                      <span className="tabular">
                                        {inr(Number(row[c]) || 0)}
                                      </span>
                                    ) : (
                                      String(row[c] ?? "—")
                                    )}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
