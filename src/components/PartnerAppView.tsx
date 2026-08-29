import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Store,
  Users,
  FileText,
  Wrench,
  Package,
  LifeBuoy,
  CheckCircle2,
  Circle,
  IndianRupee,
  TrendingUp,
  RefreshCw,
  Inbox,
} from "lucide-react";
import { api, ApiError, type ApiEnvelope } from "../lib/api";
import { useAuth } from "../lib/authContext";
import {
  Card,
  CardHeader,
  StatTile,
  StatusPill,
  type StatusTone,
  Button,
  Segmented,
  EmptyState,
  ModuleLoading,
  Pager,
} from "./ui/primitives";

/** Where partner support actually goes — a staffed desk, not an in-app queue. */
const SUPPORT_PHONE = "+91 96676 60773";
const SUPPORT_WHATSAPP = "919667660773";

interface PartnerAppViewProps {
  onNavigateView?: (view: any) => void;
}

interface Summary {
  franchiseNumber: string;
  partnerName: string;
  contactEmail?: string | null;
  status: string;
  activationDate: string | null;
  storeLaunchDate: string | null;
  activeLeadsCount: number;
  wonCustomersCount: number;
  activeQuotationsCount: number;
  runningProjectsCount: number;
  stockCount: number;
  openTickets: number;
  totalRevenueInr: number;
  earnedProfitShare: number;
}

interface Onboarding {
  tasks: Array<{
    id: string;
    taskType: string;
    status: string;
    notes: string | null;
  }>;
  completed: number;
  total: number;
  percentComplete: number;
}

type Tab = "overview" | "leads" | "customers" | "quotations" | "projects" | "stock";

const inr = (n: number) =>
  n >= 10_000_000
    ? `₹${(n / 10_000_000).toFixed(2)} Cr`
    : n >= 100_000
      ? `₹${(n / 100_000).toFixed(1)} L`
      : `₹${Math.round(n).toLocaleString("en-IN")}`;

const date = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

function toneForStatus(status: string): StatusTone {
  const s = (status || "").toUpperCase();
  if (["COMPLETED", "ACTIVE", "CONFIRMED", "RESOLVED", "CLOSED"].includes(s))
    return "good";
  if (["OPEN", "PENDING", "GENERATED", "IN_PROGRESS"].includes(s))
    return "warning";
  if (["REJECTED", "CANCELLED", "FAILED"].includes(s)) return "critical";
  return "info";
}

/**
 * Partner app — the franchisee's own view of their business.
 *
 * Every figure here comes from /api/partner/*, which is scoped server-side to the
 * franchise the signed-in partner owns. The version this replaces rendered
 * src/data/phase4Data.ts and its "add lead" button discarded the record, so the numbers
 * on screen belonged to nobody.
 */
export const PartnerAppView: React.FC<PartnerAppViewProps> = ({
  onNavigateView,
}) => {
  const { hasRole } = useAuth();
  // HQ staff have no franchise of their own, so /api/partner/* would 404 for them. The API
  // already lets these roles pass ?franchiseId= to inspect a partner's account (how HQ
  // supports a partner over the phone); this picker is the UI for that.
  const isStaff = hasRole("SUPER_ADMIN", "ADMIN", "SALES_MANAGER");

  const [tab, setTab] = useState<Tab>("overview");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [onboarding, setOnboarding] = useState<Onboarding | null>(null);
  const [rows, setRows] = useState<Record<string, any[]>>({});
  const [listMeta, setListMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [listPage, setListPage] = useState(1);
  const [listLoading, setListLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [franchises, setFranchises] = useState<
    Array<{ id: string; franchiseNumber: string; status: string }>
  >([]);
  const [franchiseId, setFranchiseId] = useState<string | null>(null);
  const [franchiseSearch, setFranchiseSearch] = useState("");
  const [listLoaded, setListLoaded] = useState(!isStaff);
  const summaryGen = useRef(0);
  const listGen = useRef(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [leadForm, setLeadForm] = useState({
    name: "",
    phone: "",
    city: "",
    state: "Rajasthan",
  });
  const [customerForm, setCustomerForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    state: "Rajasthan",
  });
  const [stockForm, setStockForm] = useState({
    productId: "",
    type: "PURCHASE",
    quantity: "1",
  });
  const [saving, setSaving] = useState(false);

  // Staff pick a franchise before anything can load; partners never see this list.
  // Search is server-side so HQ is not limited to the first 100 franchises.
  useEffect(() => {
    if (!isStaff) return;
    let cancelled = false;
    const handle = window.setTimeout(() => {
      void (async () => {
        try {
          const params = new URLSearchParams({ limit: "20" });
          if (franchiseSearch.trim()) params.set("search", franchiseSearch.trim());
          const r = await api.get<ApiEnvelope<any[]>>(
            `/api/franchises?${params.toString()}`,
          );
          if (cancelled) return;
          const list = (r.data ?? []).map((f) => ({
            id: String(f.id),
            franchiseNumber: String(f.franchiseNumber ?? f.id),
            status: String(f.status ?? ""),
          }));
          setFranchises(list);
          setFranchiseId((current) => {
            if (current && list.some((f) => f.id === current)) return current;
            return current ?? list[0]?.id ?? null;
          });
        } catch {
          // Non-fatal: without the list the screen just falls back to the caller's own franchise.
        } finally {
          if (!cancelled) setListLoaded(true);
        }
      })();
    }, franchiseSearch ? 300 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [isStaff, franchiseSearch]);

  const withScope = useCallback(
    (path: string, extra?: Record<string, string>) => {
      const params = new URLSearchParams(extra);
      if (franchiseId) params.set("franchiseId", franchiseId);
      const qs = params.toString();
      return `/api/partner/${path}${qs ? `?${qs}` : ""}`;
    },
    [franchiseId],
  );

  const load = useCallback(async () => {
    // Staff must wait for the franchise list; firing now would 404 on their own account.
    if (isStaff && !listLoaded) return;
    if (isStaff && !franchiseId) {
      setLoading(false);
      setError("No franchise selected. Pick one above to inspect it.");
      return;
    }
    const id = ++summaryGen.current;

    setLoading(true);
    setError(null);
    try {
      const [s, o] = await Promise.all([
        api.get<ApiEnvelope<Summary>>(withScope("summary")),
        api.get<ApiEnvelope<Onboarding>>(withScope("onboarding")),
      ]);
      if (id !== summaryGen.current) return;
      setSummary(s.data);
      setOnboarding(o.data);
    } catch (err) {
      if (id !== summaryGen.current) return;
      setError(
        err instanceof ApiError
          ? err.code === "NO_FRANCHISE"
            ? isStaff
              ? "No franchise selected. Pick one above to inspect it."
              : "This account is not linked to a franchise yet. An administrator links it when the franchise is activated."
            : err.message
          : "Could not reach the server.",
      );
    } finally {
      if (id === summaryGen.current) setLoading(false);
    }
  }, [isStaff, franchiseId, listLoaded, withScope]);

  const loadList = useCallback(async () => {
    if (tab === "overview") return;
    if (isStaff && !listLoaded) return;
    if (isStaff && !franchiseId) return;
    const id = ++listGen.current;
    setListLoading(true);
    try {
      const r = await api.get<ApiEnvelope<any[]>>(
        withScope(tab, { page: String(listPage), limit: "20" }),
      );
      if (id !== listGen.current) return;
      setRows((current) => ({ ...current, [tab]: r.data ?? [] }));
      setListMeta({
        total: r.meta?.total ?? (r.data ?? []).length,
        page: r.meta?.page ?? listPage,
        pages: r.meta?.pages ?? 1,
      });
    } catch {
      if (id !== listGen.current) return;
      setRows((current) => ({ ...current, [tab]: [] }));
      setListMeta({ total: 0, page: 1, pages: 1 });
    } finally {
      if (id === listGen.current) setListLoading(false);
    }
  }, [tab, listPage, isStaff, listLoaded, franchiseId, withScope]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const completeTask = async (taskId: string) => {
    setSaving(true);
    setFormError(null);
    try {
      const path = franchiseId
        ? `/api/partner/onboarding/${taskId}?franchiseId=${encodeURIComponent(franchiseId)}`
        : `/api/partner/onboarding/${taskId}`;
      await api.patch(path, { status: "COMPLETED" });
      await load();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not complete the task.");
    } finally {
      setSaving(false);
    }
  };

  const addLead = async () => {
    if (!leadForm.name.trim() || !leadForm.phone.trim() || !leadForm.city.trim()) {
      setFormError("Lead name, phone and city are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const path = franchiseId
        ? `/api/partner/leads?franchiseId=${encodeURIComponent(franchiseId)}`
        : "/api/partner/leads";
      await api.post(path, leadForm);
      setLeadForm({ name: "", phone: "", city: "", state: "Rajasthan" });
      await Promise.all([load(), loadList()]);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not add lead.");
    } finally {
      setSaving(false);
    }
  };

  const addCustomer = async () => {
    if (
      !customerForm.name.trim() ||
      !customerForm.phone.trim() ||
      !customerForm.address.trim() ||
      !customerForm.city.trim()
    ) {
      setFormError("Customer name, phone, address and city are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const path = franchiseId
        ? `/api/partner/customers?franchiseId=${encodeURIComponent(franchiseId)}`
        : "/api/partner/customers";
      await api.post(path, customerForm);
      setCustomerForm({
        name: "",
        phone: "",
        address: "",
        city: "",
        state: "Rajasthan",
      });
      await Promise.all([load(), loadList()]);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not add customer.");
    } finally {
      setSaving(false);
    }
  };

  const moveStock = async () => {
    if (!stockForm.productId.trim() || !stockForm.quantity) {
      setFormError("Product and quantity are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const path = franchiseId
        ? `/api/partner/stock?franchiseId=${encodeURIComponent(franchiseId)}`
        : "/api/partner/stock";
      await api.post(path, {
        productId: stockForm.productId.trim(),
        type: stockForm.type,
        quantity: Number(stockForm.quantity),
      });
      setStockForm({ productId: "", type: "PURCHASE", quantity: "1" });
      await Promise.all([load(), loadList()]);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not record stock.");
    } finally {
      setSaving(false);
    }
  };

  const tabs = useMemo(
    () => [
      { value: "overview" as const, label: "Overview" },
      {
        value: "leads" as const,
        label: "Leads",
        count: summary?.activeLeadsCount ?? 0,
      },
      {
        value: "customers" as const,
        label: "Customers",
        count: summary?.wonCustomersCount ?? 0,
      },
      {
        value: "quotations" as const,
        label: "Quotations",
        count: summary?.activeQuotationsCount ?? 0,
      },
      {
        value: "projects" as const,
        label: "Projects",
        count: summary?.runningProjectsCount ?? 0,
      },
      {
        value: "stock" as const,
        label: "Stock",
        count: summary?.stockCount ?? 0,
      },
    ],
    [summary],
  );

  if (loading) {
    return <ModuleLoading label="Loading partner app" />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <EmptyState
            icon={Store}
            title={isStaff ? "No franchise to inspect" : "No franchise linked"}
            description={
              isStaff && franchises.length === 0
                ? "No franchises exist yet. One appears here once an application is approved and activated."
                : error
            }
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

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">
            {summary?.franchiseNumber} · activated{" "}
            {date(summary?.activationDate ?? null)}
          </p>
          <h1 className="font-display text-[30px] leading-none text-[var(--ink)]">
            {summary?.partnerName}
          </h1>
          <p className="mt-2 text-[13.5px] text-[var(--ink-3)]">
            {summary?.contactEmail ? `${summary.contactEmail} · ` : ""}
            Your store, pipeline and commercial position.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isStaff && (
            <label className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--ink-3)]">
              <span className="eyebrow">Viewing</span>
              <input
                value={franchiseSearch}
                onChange={(e) => setFranchiseSearch(e.target.value)}
                placeholder="Search franchise number…"
                aria-label="Search franchises"
                className="w-44 rounded-[var(--r-sm)] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1.5 text-[13px] text-[var(--ink)]"
              />
              <select
                value={franchiseId ?? ""}
                onChange={(e) => {
                  setFranchiseId(e.target.value || null);
                  setListPage(1);
                }}
                className="rounded-[var(--r-sm)] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1.5 text-[13px] text-[var(--ink)]"
              >
                {franchises.length === 0 && (
                  <option value="">No matches</option>
                )}
                {franchises.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.franchiseNumber}
                  </option>
                ))}
              </select>
            </label>
          )}
          <StatusPill tone={summary?.status === "ACTIVE" ? "good" : "warning"}>
            {summary?.status ?? "UNKNOWN"}
          </StatusPill>
          <Button icon={RefreshCw} onClick={() => void load()}>
            Refresh
          </Button>
        </div>
      </header>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatTile
          label="Active leads"
          value={summary?.activeLeadsCount ?? 0}
          icon={Users}
          tone="brand"
          hint="Captured by you"
        />
        <StatTile
          label="Customers"
          value={summary?.wonCustomersCount ?? 0}
          icon={Store}
          tone="good"
          hint="Won and onboarded"
        />
        <StatTile
          label="Open quotations"
          value={summary?.activeQuotationsCount ?? 0}
          icon={FileText}
          tone="warning"
          hint="Awaiting decision"
        />
        <StatTile
          label="Order revenue"
          value={inr(summary?.totalRevenueInr ?? 0)}
          icon={IndianRupee}
          tone="brand"
          hint="All sales orders"
        />
        <StatTile
          label="Your profit share"
          value={inr(summary?.earnedProfitShare ?? 0)}
          icon={TrendingUp}
          tone="accent"
          hint="Earned on services"
        />
      </div>

      <div className="mb-4">
        <Segmented<Tab>
          value={tab}
          onChange={(next) => {
            setTab(next);
            setListPage(1);
          }}
          options={tabs}
        />
      </div>

      {formError && (
        <p role="alert" className="mb-4 text-[13px] text-[var(--bad)]">
          {formError}
        </p>
      )}

      {tab === "overview" ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Card flush>
            <div className="border-b border-[var(--line)] px-5 py-4">
              <CardHeader
                title="Store launch checklist"
                subtitle={`${onboarding?.completed ?? 0} of ${onboarding?.total ?? 0} complete`}
              />
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-inset)]">
                <div
                  className="h-full rounded-full bg-[var(--navy)] transition-[width] duration-700"
                  style={{ width: `${onboarding?.percentComplete ?? 0}%` }}
                />
              </div>
            </div>
            <ul className="divide-y divide-[var(--line)]">
              {(onboarding?.tasks ?? []).map((task) => {
                const done = task.status === "COMPLETED";
                return (
                  <li
                    key={task.id}
                    className="flex items-center gap-3 px-5 py-3"
                  >
                    {done ? (
                      <CheckCircle2
                        className="h-[17px] w-[17px] shrink-0 text-[var(--good)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="h-[17px] w-[17px] shrink-0 text-[var(--ink-4)]"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`flex-1 text-[13.5px] ${done ? "text-[var(--ink-3)] line-through" : "text-[var(--ink)]"}`}
                    >
                      {task.taskType}
                    </span>
                    {done ? (
                      <StatusPill tone="good">Done</StatusPill>
                    ) : (
                      <Button
                        variant="ghost"
                        disabled={saving}
                        onClick={() => void completeTask(task.id)}
                      >
                        Mark complete
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>

          <aside className="flex flex-col gap-5">
            <Card>
              <CardHeader title="Your store" subtitle="Franchise record" />
              <dl className="mt-4 flex flex-col gap-3">
                {[
                  ["Franchise number", summary?.franchiseNumber ?? "—"],
                  ["Activated", date(summary?.activationDate ?? null)],
                  ["Target launch", date(summary?.storeLaunchDate ?? null)],
                  [
                    "Running projects",
                    String(summary?.runningProjectsCount ?? 0),
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-baseline justify-between gap-3 border-b border-[var(--line)] pb-2 last:border-0"
                  >
                    <dt className="text-[13px] text-[var(--ink-3)]">{label}</dt>
                    <dd className="text-[13px] font-medium text-[var(--ink)]">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>

            {/* Support is handled outside this app, so this links out rather than running an
                in-app ticket queue nobody is staffed to answer. */}
            <Card>
              <CardHeader
                title="Need help?"
                subtitle="Unite Solar support desk"
              />
              <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-3)]">
                Technical, stock or customer issues go to the Unite Solar
                support desk. Call or message and the relevant team picks it up.
              </p>
              <a
                href={`tel:${SUPPORT_PHONE.replace(/\s+/g, "")}`}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-transparent bg-[var(--navy)] px-3 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[var(--navy-700)]"
              >
                <LifeBuoy className="h-4 w-4" aria-hidden="true" />
                Call {SUPPORT_PHONE}
              </a>
              <a
                href={`https://wa.me/${SUPPORT_WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--line-strong)] bg-white px-3 py-2 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-2)]"
              >
                Message on WhatsApp
              </a>
            </Card>
          </aside>
        </div>
      ) : (
        <PartnerTable
          tab={tab}
          rows={rows}
          listLoading={listLoading}
          listMeta={listMeta}
          onPage={setListPage}
          leadForm={leadForm}
          setLeadForm={setLeadForm}
          onAddLead={() => void addLead()}
          customerForm={customerForm}
          setCustomerForm={setCustomerForm}
          onAddCustomer={() => void addCustomer()}
          stockForm={stockForm}
          setStockForm={setStockForm}
          onMoveStock={() => void moveStock()}
          saving={saving}
        />
      )}
    </div>
  );
};

/** Renders whichever list the active tab selects, with a per-tab column set. */
const PartnerTable: React.FC<{
  tab: Tab;
  rows: Record<string, any[]>;
  listLoading: boolean;
  listMeta: { total: number; page: number; pages: number };
  onPage: (page: number) => void;
  leadForm: { name: string; phone: string; city: string; state: string };
  setLeadForm: (next: { name: string; phone: string; city: string; state: string }) => void;
  onAddLead: () => void;
  customerForm: { name: string; phone: string; address: string; city: string; state: string };
  setCustomerForm: (next: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
  }) => void;
  onAddCustomer: () => void;
  stockForm: { productId: string; type: string; quantity: string };
  setStockForm: (next: { productId: string; type: string; quantity: string }) => void;
  onMoveStock: () => void;
  saving: boolean;
}> = ({
  tab,
  rows,
  listLoading,
  listMeta,
  onPage,
  leadForm,
  setLeadForm,
  onAddLead,
  customerForm,
  setCustomerForm,
  onAddCustomer,
  stockForm,
  setStockForm,
  onMoveStock,
  saving,
}) => {
  const key = tab;
  const data = rows[key] ?? [];

  const EMPTY: Record<
    string,
    { icon: any; title: string; description: string }
  > = {
    leads: {
      icon: Users,
      title: "No leads yet",
      description: "Leads you capture in the field appear here.",
    },
    customers: {
      icon: Store,
      title: "No customers yet",
      description: "Customers you onboard at the store appear here.",
    },
    quotations: {
      icon: FileText,
      title: "No quotations",
      description: "Quotations you raise for customers appear here.",
    },
    projects: {
      icon: Wrench,
      title: "No projects",
      description: "Installation projects and their profit share appear here.",
    },
    stock: {
      icon: Package,
      title: "No stock allocated",
      description: "Inventory allocated to your store appears here.",
    },
  };

  const formBar =
    tab === "leads" ? (
      <div className="flex flex-wrap gap-2 border-b border-[var(--line)] p-4">
        <input
          value={leadForm.name}
          onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
          placeholder="Name"
          className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]"
        />
        <input
          value={leadForm.phone}
          onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
          placeholder="Phone"
          className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]"
        />
        <input
          value={leadForm.city}
          onChange={(e) => setLeadForm({ ...leadForm, city: e.target.value })}
          placeholder="City"
          className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]"
        />
        <Button disabled={saving} onClick={onAddLead}>
          Add lead
        </Button>
      </div>
    ) : tab === "customers" ? (
      <div className="flex flex-wrap gap-2 border-b border-[var(--line)] p-4">
        <input
          value={customerForm.name}
          onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
          placeholder="Name"
          className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]"
        />
        <input
          value={customerForm.phone}
          onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
          placeholder="Phone"
          className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]"
        />
        <input
          value={customerForm.address}
          onChange={(e) =>
            setCustomerForm({ ...customerForm, address: e.target.value })
          }
          placeholder="Address"
          className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]"
        />
        <input
          value={customerForm.city}
          onChange={(e) => setCustomerForm({ ...customerForm, city: e.target.value })}
          placeholder="City"
          className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]"
        />
        <Button disabled={saving} onClick={onAddCustomer}>
          Add customer
        </Button>
      </div>
    ) : tab === "stock" ? (
      <div className="flex flex-wrap gap-2 border-b border-[var(--line)] p-4">
        <input
          value={stockForm.productId}
          onChange={(e) => setStockForm({ ...stockForm, productId: e.target.value })}
          placeholder="Product id"
          className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]"
        />
        <select
          value={stockForm.type}
          onChange={(e) => setStockForm({ ...stockForm, type: e.target.value })}
          className="rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]"
        >
          <option value="PURCHASE">Stock in</option>
          <option value="SALE">Stock out</option>
        </select>
        <input
          type="number"
          min={1}
          value={stockForm.quantity}
          onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
          className="w-24 rounded-[var(--r-sm)] border border-[var(--line-strong)] px-2.5 py-1.5 text-[13px]"
        />
        <Button disabled={saving} onClick={onMoveStock}>
          Record movement
        </Button>
      </div>
    ) : null;

  if (listLoading) {
    return (
      <Card flush>
        {formBar}
        <ModuleLoading label="Loading" />
      </Card>
    );
  }

  if (data.length === 0) {
    const e = EMPTY[key];
    return (
      <Card flush>
        {formBar}
        <EmptyState
          icon={e?.icon ?? Inbox}
          title={e?.title ?? "Nothing here"}
          description={e?.description ?? ""}
        />
      </Card>
    );
  }

  const columns: Record<
    string,
    Array<[string, (r: any) => React.ReactNode]>
  > = {
    customers: [
      [
        "Customer",
        (r) => <span className="font-medium text-[var(--ink)]">{r.name}</span>,
      ],
      ["Phone", (r) => r.phone],
      ["City", (r) => r.city],
      ["Type", (r) => r.customerType ?? "—"],
    ],
    leads: [
      [
        "Lead",
        (r) => <span className="font-medium text-[var(--ink)]">{r.name}</span>,
      ],
      ["Phone", (r) => r.phone],
      ["City", (r) => r.city],
      ["Score", (r) => <span className="tabular">{r.potentialScore}</span>],
      [
        "Status",
        (r) => (
          <StatusPill tone={toneForStatus(r.status)}>{r.status}</StatusPill>
        ),
      ],
    ],
    quotations: [
      [
        "Quotation",
        (r) => (
          <span className="font-mono text-[12.5px]">{r.quotationNumber}</span>
        ),
      ],
      ["Customer", (r) => r.customer?.name ?? "—"],
      [
        "Amount",
        (r) => (
          <span className="tabular">{inr(Number(r.totalAmount) || 0)}</span>
        ),
      ],
      [
        "Status",
        (r) => (
          <StatusPill tone={toneForStatus(r.status)}>{r.status}</StatusPill>
        ),
      ],
    ],
    projects: [
      [
        "Project",
        (r) => (
          <span className="font-mono text-[12.5px]">{r.serviceNumber}</span>
        ),
      ],
      ["Customer", (r) => r.customer?.name ?? "—"],
      [
        "Value",
        (r) => (
          <span className="tabular">{inr(Number(r.serviceValue) || 0)}</span>
        ),
      ],
      [
        "Your share",
        (r) => (
          <span className="tabular font-medium text-[var(--navy)]">
            {inr(Number(r.franchiseProfitShare) || 0)}
          </span>
        ),
      ],
      [
        "Status",
        (r) => (
          <StatusPill tone={toneForStatus(r.status)}>{r.status}</StatusPill>
        ),
      ],
    ],
    stock: [
      [
        "Product",
        (r) => (
          <span className="font-medium text-[var(--ink)]">
            {r.product?.name ?? "—"}
          </span>
        ),
      ],
      [
        "SKU",
        (r) => (
          <span className="font-mono text-[12.5px]">
            {r.product?.sku ?? "—"}
          </span>
        ),
      ],
      ["On hand", (r) => <span className="tabular">{r.quantity}</span>],
      [
        "Available",
        (r) => (
          <span className="tabular font-medium">{r.availableQuantity}</span>
        ),
      ],
    ],
    tickets: [
      [
        "Ticket",
        (r) => (
          <span className="font-mono text-[12.5px]">{r.ticketNumber}</span>
        ),
      ],
      [
        "Subject",
        (r) => <span className="text-[var(--ink)]">{r.subject}</span>,
      ],
      ["Priority", (r) => r.priority],
      [
        "Status",
        (r) => (
          <StatusPill tone={toneForStatus(r.status)}>{r.status}</StatusPill>
        ),
      ],
    ],
  };

  const cols = columns[key] ?? [];

  return (
    <Card flush>
      {formBar}
      <div className="scroll-slim overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--line)]">
              {cols.map(([label]) => (
                <th
                  key={label}
                  className="whitespace-nowrap px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr
                key={row.id ?? i}
                className="border-b border-[var(--line)] last:border-0 hover:bg-[var(--surface-2)]"
              >
                {cols.map(([label, render]) => (
                  <td
                    key={label}
                    className="px-4 py-2.5 text-[13px] text-[var(--ink-2)]"
                  >
                    {render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager
        page={listMeta.page}
        pages={listMeta.pages}
        total={listMeta.total}
        onPage={onPage}
      />
    </Card>
  );
};
