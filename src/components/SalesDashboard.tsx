import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FranchiseApplication,
  PipelineStatus,
  FollowUpItem,
  ViewMode,
} from "../types";
import {
  Search,
  Plus,
  FileText,
  CheckCircle2,
  CalendarClock,
  Building2,
  MapPin,
  Phone,
  X,
  Inbox,
  ArrowRight,
  Target,
  UserPlus,
} from "lucide-react";
import {
  Card,
  CardHeader,
  StatTile,
  StatusPill,
  type StatusTone,
  Button,
  Segmented,
  EmptyState,
  FunnelBars,
  IconTile,
  ModuleLoading,
  Pager,
} from "./ui/primitives";
import { api, type ApiEnvelope } from "../lib/api";
import {
  toDbStatus,
  toFranchiseApplication,
  toUiStatus,
  type ApiApplication,
} from "../lib/adapters";

interface SalesDashboardProps {
  onUpdateStatus: (id: string, newStatus: PipelineStatus) => Promise<void> | void;
  onActivateFranchise: (id: string) => Promise<void> | void;
  onSelectView: (view: ViewMode) => void;
}

interface PipelineMetrics {
  byStatus: Record<string, number>;
  pendingFollowUps: number;
  totalApplications: number;
  activeFranchises: number;
  committedFees?: number;
  approvedApplications?: number;
}

/** The pipeline in order. Used for the funnel and for the stage filter. */
const STAGES: PipelineStatus[] = [
  "New Lead",
  "Contacted",
  "Site Visit",
  "Application Submitted",
  "Under Evaluation",
  "Approved",
  "Agreement",
  "Payment Pending",
  "Franchise Activated",
  "Store Launched",
  "Rejected",
];

/** Reserved status colours. Every pill also carries its label, so never colour alone. */
function toneFor(status: PipelineStatus): StatusTone {
  if (status === "Rejected") return "critical";
  if (
    status === "Franchise Activated" ||
    status === "Store Launched" ||
    status === "Approved"
  )
    return "good";
  if (status === "Payment Pending" || status === "Under Evaluation")
    return "warning";
  if (status === "New Lead" || status === "Contacted") return "neutral";
  return "info";
}

const inr = (n: number) =>
  n >= 10_000_000
    ? `₹${(n / 10_000_000).toFixed(2)} Cr`
    : n >= 100_000
      ? `₹${(n / 100_000).toFixed(1)} L`
      : `₹${n.toLocaleString("en-IN")}`;

function mapFollowUpType(raw: unknown): FollowUpItem["type"] {
  const key = String(raw ?? "")
    .toUpperCase()
    .replace(/[^A-Z]+/g, "_");
  const types: Record<string, FollowUpItem["type"]> = {
    CALL: "Call",
    STORE_VISIT: "Store Visit",
    DEMO: "Demo",
    FRANCHISE_PRESENTATION: "Franchise Presentation",
    DOCUMENT_COLLECTION: "Document Collection",
    AGREEMENT_DISCUSSION: "Agreement Discussion",
    PAYMENT_FOLLOW_UP: "Payment Follow-up",
    PAYMENT_FOLLOWUP: "Payment Follow-up",
  };
  return types[key] ?? "Call";
}

function mapFollowUp(row: Record<string, any>): FollowUpItem {
  return {
    id: row.id,
    applicationId: row.leadId ?? row.applicationId ?? "",
    applicantName: "",
    businessName: "",
    type: mapFollowUpType(row.type),
    scheduledDate: String(row.scheduledAt ?? "").slice(0, 10),
    scheduledTime: String(row.scheduledAt ?? "").slice(11, 16),
    salesperson: "",
    notes: row.notes ?? "",
    completed: row.status === "COMPLETED" || row.status === "CANCELLED",
  };
}

export const SalesDashboard: React.FC<SalesDashboardProps> = ({
  onUpdateStatus,
  onActivateFranchise,
  onSelectView,
}) => {
  const [tab, setTab] = useState<"pipeline" | "followups" | "documents">("pipeline");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<"ALL" | "OPEN" | PipelineStatus>("OPEN");
  const [page, setPage] = useState(1);
  const [applications, setApplications] = useState<FranchiseApplication[]>([]);
  const [listMeta, setListMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [pipeline, setPipeline] = useState<PipelineMetrics | null>(null);
  const [followUps, setFollowUps] = useState<FollowUpItem[]>([]);
  const [followMeta, setFollowMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [followPage, setFollowPage] = useState(1);
  const [chase, setChase] = useState<
    Array<{
      id: string;
      applicationNumber: string;
      status: string;
      fullName: string;
      businessName?: string | null;
      city?: string | null;
      mobile?: string | null;
      missing: string[];
      verifiedCount: number;
    }>
  >([]);
  const [chaseMeta, setChaseMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [chasePage, setChasePage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<FranchiseApplication | null>(null);
  const [scheduleFor, setScheduleFor] = useState<FranchiseApplication | null>(
    null,
  );

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, stageFilter]);

  const loadPipeline = useCallback(async () => {
    try {
      const r = await api.get<ApiEnvelope<PipelineMetrics>>("/api/dashboard/pipeline");
      setPipeline(r.data ?? null);
    } catch {
      setPipeline(null);
    }
  }, []);

  const loadApplications = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "20",
    });
    if (debouncedQuery) params.set("search", debouncedQuery);
    if (stageFilter === "OPEN") params.set("queue", "open");
    else if (stageFilter !== "ALL") params.set("status", toDbStatus(stageFilter));
    const r = await api.get<ApiEnvelope<ApiApplication[]>>(
      `/api/applications?${params.toString()}`,
    );
    setApplications((r.data ?? []).map(toFranchiseApplication));
    setListMeta({
      total: r.meta?.total ?? r.data?.length ?? 0,
      page: r.meta?.page ?? page,
      pages: r.meta?.pages ?? 1,
    });
  }, [page, debouncedQuery, stageFilter]);

  const loadFollowUps = useCallback(async () => {
    const r = await api.get<ApiEnvelope<Array<Record<string, any>>>>(
      `/api/followups?page=${followPage}&limit=20&status=PENDING`,
    );
    setFollowUps((r.data ?? []).map(mapFollowUp));
    setFollowMeta({
      total: r.meta?.total ?? r.data?.length ?? 0,
      page: r.meta?.page ?? followPage,
      pages: r.meta?.pages ?? 1,
    });
  }, [followPage]);

  const loadChase = useCallback(async () => {
    const r = await api.get<
      ApiEnvelope<
        Array<{
          id: string;
          applicationNumber: string;
          status: string;
          fullName: string;
          businessName?: string | null;
          city?: string | null;
          mobile?: string | null;
          missing: string[];
          verifiedCount: number;
        }>
      >
    >(`/api/documents/chase?page=${chasePage}&limit=20`);
    setChase(r.data ?? []);
    setChaseMeta({
      total: r.meta?.total ?? r.data?.length ?? 0,
      page: r.meta?.page ?? chasePage,
      pages: r.meta?.pages ?? 1,
    });
  }, [chasePage]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void (async () => {
      try {
        await Promise.all([loadPipeline(), loadApplications(), loadFollowUps(), loadChase()]);
      } catch {
        // Errors surface as empty lists; the shell still renders.
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadPipeline, loadApplications, loadFollowUps, loadChase]);

  const handleStatus = async (id: string, status: PipelineStatus) => {
    await onUpdateStatus(id, status);
    await Promise.all([loadPipeline(), loadApplications()]);
  };

  const handleActivate = async (id: string) => {
    await onActivateFranchise(id);
    await Promise.all([loadPipeline(), loadApplications()]);
  };

  const handleClaim = async (id: string) => {
    try {
      await api.patch(`/api/applications/${id}/assign`, {});
      await Promise.all([loadPipeline(), loadApplications()]);
      const r = await api.get<ApiEnvelope<ApiApplication>>(`/api/applications/${id}`);
      if (r.data) setSelected(toFranchiseApplication(r.data));
    } catch {
      // Leave the drawer open; the row is still unassigned.
    }
  };

  const handleScheduleFollowUp = async (item: FollowUpItem) => {
    setFollowUps((prev) => [item, ...prev]);
    if (!item.applicationId) return;
    const scheduledAt = new Date(
      `${item.scheduledDate}T${item.scheduledTime || "09:00"}:00`,
    );
    if (Number.isNaN(scheduledAt.getTime())) return;
    try {
      await api.post("/api/followups", {
        applicationId: item.applicationId,
        type: item.type.toUpperCase().replace(/[^A-Z]+/g, "_"),
        scheduledAt: scheduledAt.toISOString(),
        notes: item.notes,
      });
      await Promise.all([loadFollowUps(), loadPipeline()]);
    } catch {
      setFollowUps((prev) => prev.filter((f) => f.id !== item.id));
    }
  };

  const openApplication = async (id: string) => {
    const existing = applications.find((app) => app.id === id);
    if (existing) {
      setSelected(existing);
      return;
    }
    try {
      const r = await api.get<ApiEnvelope<ApiApplication>>(`/api/applications/${id}`);
      if (r.data) setSelected(toFranchiseApplication(r.data));
    } catch {
      // Row stays on the chase list; the drawer just does not open.
    }
  };

  const handleCompleteFollowUp = async (id: string) => {
    const previous = followUps;
    setFollowUps((prev) =>
      prev.map((f) => (f.id === id ? { ...f, completed: true } : f)),
    );
    try {
      await api.patch(`/api/followups/${id}/status`, { status: "COMPLETED" });
      await Promise.all([loadFollowUps(), loadPipeline()]);
    } catch {
      setFollowUps(previous);
    }
  };

  const countOf = (ui: PipelineStatus) =>
    Number(pipeline?.byStatus?.[toDbStatus(ui)] ?? 0);

  const metrics = useMemo(() => {
    const total = pipeline?.totalApplications ?? 0;
    const approved =
      pipeline?.approvedApplications ??
      countOf("Approved") +
      countOf("Agreement") +
      countOf("Payment Pending") +
      countOf("Franchise Activated") +
      countOf("Store Launched");
    const activated = pipeline?.activeFranchises ?? countOf("Franchise Activated") + countOf("Store Launched");
    const pending = countOf("Application Submitted") + countOf("Under Evaluation");
    const openFollowUps = pipeline?.pendingFollowUps ?? followUps.filter((f) => !f.completed).length;
    const pipelineValue = Number(pipeline?.committedFees ?? approved * 500000);
    const conversion = total > 0 ? Math.round((activated / total) * 100) : 0;
    return {
      total,
      approved,
      activated,
      pending,
      openFollowUps,
      pipelineValue,
      conversion,
    };
    // countOf closes over pipeline
  }, [pipeline, followUps]);

  const funnel = useMemo(() => {
    return STAGES.filter((s) => s !== "Rejected")
      .map((label) => ({ label, value: countOf(label) }))
      .filter(
        (s, i, arr) => s.value > 0 || i < 5 || arr.every((x) => x.value === 0),
      );
  }, [pipeline]);

  const visible = applications;
  const stageCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const stage of STAGES) counts.set(stage, countOf(stage));
    return counts;
  }, [pipeline]);

  if (loading && applications.length === 0 && !pipeline) {
    return <ModuleLoading label="Loading sales pipeline" />;
  }

  return (
    <div className="bg-[var(--ground)]">
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        {/* ── Header ─────────────────────────────────────────────────── */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <IconTile icon={Target} tone="brand" />
            <div>
              <h1 className="font-display text-[26px] leading-none text-[var(--ink)]">
                Sales pipeline
              </h1>
              <p className="text-[13px] text-[var(--ink-3)]">
                Franchise applications from first contact to store launch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              icon={Plus}
              variant="primary"
              onClick={() => onSelectView("apply")}
            >
              New application
            </Button>
          </div>
        </header>

        {/* ── Stat row ───────────────────────────────────────────────── */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <StatTile
            label="Applications"
            value={metrics.total}
            icon={FileText}
            tone="brand"
            hint="All time"
          />
          <StatTile
            label="Awaiting review"
            value={metrics.pending}
            icon={Inbox}
            tone="warning"
            hint={metrics.pending > 0 ? "Needs a reviewer" : "Queue is clear"}
          />
          <StatTile
            label="Approved"
            value={metrics.approved}
            icon={CheckCircle2}
            tone="good"
            hint="Past evaluation"
          />
          <StatTile
            label="Active franchises"
            value={metrics.activated}
            icon={Building2}
            tone="brand"
            hint={`${metrics.conversion}% of applications`}
          />
          <StatTile
            label="Committed fees"
            value={inr(metrics.pipelineValue)}
            icon={Target}
            tone="accent"
            hint="Active franchise fees"
          />
        </div>

        {/* ── Main grid ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* Pipeline table */}
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <Segmented<"pipeline" | "followups" | "documents">
                value={tab}
                onChange={setTab}
                options={[
                  {
                    value: "pipeline",
                    label: "Applications",
                    count: listMeta.total,
                  },
                  {
                    value: "followups",
                    label: "Follow-ups",
                    count: metrics.openFollowUps,
                  },
                  {
                    value: "documents",
                    label: "Missing docs",
                    count: chaseMeta.total,
                  },
                ]}
              />

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-4)]"
                  aria-hidden="true"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, business, city…"
                  aria-label="Search applications"
                  className="h-8 w-full rounded-lg border border-[var(--line)] bg-white pl-8 pr-3 text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-4)] focus:border-[var(--navy-100)] focus:outline-none sm:w-72"
                />
              </div>
            </div>

            {tab === "documents" ? (
              <Card flush>
                {chase.length === 0 ? (
                  <EmptyState
                    icon={FileText}
                    title="No missing documents in the open pipeline"
                    description="Applications still in review that lack the six KYC items (PAN, GST, Aadhaar, rent agreement, bank statement, shop front) appear here, oldest first."
                  />
                ) : (
                  <ul className="divide-y divide-[var(--line)]">
                    {chase.map((row) => (
                      <li key={row.id}>
                        <button
                          type="button"
                          onClick={() => void openApplication(row.id)}
                          className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-[var(--surface-inset)]"
                        >
                          <IconTile icon={FileText} tone="warning" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13.5px] font-medium text-[var(--ink)]">
                              {row.fullName}
                              {row.businessName ? ` · ${row.businessName}` : ""}
                            </p>
                            <p className="truncate text-[12px] text-[var(--ink-3)]">
                              {row.applicationNumber}
                              {row.city ? ` · ${row.city}` : ""}
                              {row.mobile ? ` · ${row.mobile}` : ""}
                            </p>
                            <p className="mt-1 text-[12px] text-[var(--warn)]">
                              Missing: {row.missing.length ? row.missing.join(", ") : "unverified KYC"}
                            </p>
                          </div>
                          <StatusPill tone={toneFor(toUiStatus(row.status))}>
                            {toUiStatus(row.status)}
                          </StatusPill>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <Pager
                  page={chaseMeta.page}
                  pages={chaseMeta.pages}
                  total={chaseMeta.total}
                  onPage={setChasePage}
                />
              </Card>
            ) : tab === "pipeline" ? (
              <Card flush>
                {/* Stage filter strip */}
                <div className="scroll-slim flex items-center gap-1 overflow-x-auto border-b border-[var(--line)] px-3 py-2">
                  <button
                    onClick={() => setStageFilter("OPEN")}
                    className={`whitespace-nowrap rounded-md px-2 py-1 text-[12.5px] font-medium ${
                      stageFilter === "OPEN"
                        ? "bg-[var(--surface-inset)] text-[var(--ink)]"
                        : "text-[var(--ink-3)] hover:text-[var(--ink)]"
                    }`}
                  >
                    Open
                  </button>
                  <button
                    onClick={() => setStageFilter("ALL")}
                    className={`whitespace-nowrap rounded-md px-2 py-1 text-[12.5px] font-medium ${
                      stageFilter === "ALL"
                        ? "bg-[var(--surface-inset)] text-[var(--ink)]"
                        : "text-[var(--ink-3)] hover:text-[var(--ink)]"
                    }`}
                  >
                    All
                  </button>
                  {STAGES.filter((s) => (stageCounts.get(s) ?? 0) > 0).map(
                    (stage) => (
                      <button
                        key={stage}
                        onClick={() => setStageFilter(stage)}
                        className={`whitespace-nowrap rounded-md px-2 py-1 text-[12.5px] font-medium ${
                          stageFilter === stage
                            ? "bg-[var(--surface-inset)] text-[var(--ink)]"
                            : "text-[var(--ink-3)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {stage}
                        <span className="tabular ml-1 text-[11px] text-[var(--ink-4)]">
                          {stageCounts.get(stage)}
                        </span>
                      </button>
                    ),
                  )}
                </div>

                {visible.length === 0 ? (
                  <EmptyState
                    icon={Inbox}
                    title={
                      listMeta.total === 0 && !debouncedQuery && (stageFilter === "OPEN" || stageFilter === "ALL")
                        ? "No applications yet"
                        : "Nothing matches"
                    }
                    description={
                      listMeta.total === 0 && !debouncedQuery && (stageFilter === "OPEN" || stageFilter === "ALL")
                        ? "Applications submitted from the public site land here, along with any captured by field executives."
                        : "Try a different search term or clear the stage filter."
                    }
                    action={
                      listMeta.total === 0 && !debouncedQuery && (stageFilter === "OPEN" || stageFilter === "ALL") ? (
                        <Button
                          icon={Plus}
                          onClick={() => onSelectView("apply")}
                        >
                          Start an application
                        </Button>
                      ) : (
                        <Button
                          onClick={() => {
                            setQuery("");
                            setStageFilter("OPEN");
                          }}
                        >
                          Clear filters
                        </Button>
                      )
                    }
                  />
                ) : (
                  // Its own horizontal scroller, so a wide table never makes the page rock.
                  <div className="scroll-slim overflow-x-auto">
                    <table className="w-full min-w-[720px] border-collapse text-left">
                      <thead>
                        <tr className="border-b border-[var(--line)]">
                          {[
                            "Applicant",
                            "Business",
                            "Location",
                            "Stage",
                            "Score",
                            "Owner",
                            "Action",
                          ].map((h) => (
                            <th
                              key={h}
                              className="whitespace-nowrap px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {visible.map((app) => (
                          <tr
                            key={app.id}
                            onClick={() => setSelected(app)}
                            className="cursor-pointer border-b border-[var(--line)] last:border-0 hover:bg-[var(--surface-2)]"
                          >
                            <td className="px-4 py-2.5">
                              <div className="text-[13.5px] font-medium text-[var(--ink)]">
                                {app.applicant.fullName}
                              </div>
                              <div className="tabular text-[12px] text-[var(--ink-3)]">
                                {app.applicant.mobileNumber}
                              </div>
                            </td>
                            <td className="px-4 py-2.5">
                              <div className="max-w-[200px] truncate text-[13px] text-[var(--ink-2)]">
                                {app.business.businessName || "—"}
                              </div>
                              <div className="text-[12px] text-[var(--ink-4)]">
                                {app.business.businessType}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 text-[13px] text-[var(--ink-2)]">
                              {app.applicant.city || "—"}
                            </td>
                            <td className="px-4 py-2.5">
                              <StatusPill tone={toneFor(app.status)}>
                                {app.status}
                              </StatusPill>
                            </td>
                            <td className="px-4 py-2.5">
                              <span className="tabular text-[13px] font-semibold text-[var(--ink)]">
                                {app.salesAssessment?.totalScore ?? 0}
                              </span>
                              <span className="text-[11px] text-[var(--ink-4)]">
                                /100
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 text-[12.5px] text-[var(--ink-3)]">
                              {app.assignedSalesperson || "Unassigned"}
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <button
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setSelected(app);
                                }}
                                aria-label={`Open ${app.applicant.fullName}`}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12.5px] font-medium text-[var(--navy-700)] hover:bg-[var(--navy-100)]"
                              >
                                Open
                                <ArrowRight
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <Pager
                  page={listMeta.page}
                  pages={listMeta.pages}
                  total={listMeta.total}
                  onPage={setPage}
                />
              </Card>
            ) : (
              <Card flush>
                {followUps.length === 0 ? (
                  <EmptyState
                    icon={CalendarClock}
                    title="No follow-ups scheduled"
                    description="Open an application and schedule a call or store visit; it will appear here and on the lead's timeline."
                  />
                ) : (
                  <ul className="divide-y divide-[var(--line)]">
                    {followUps.map((f) => (
                      <li
                        key={f.id}
                        className="flex items-center gap-3 px-4 py-3"
                      >
                        <IconTile
                          icon={f.type === "Call" ? Phone : MapPin}
                          tone={f.completed ? "good" : "neutral"}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-medium text-[var(--ink)]">
                            {f.type}
                            {f.applicantName ? ` · ${f.applicantName}` : ""}
                          </p>
                          <p className="truncate text-[12px] text-[var(--ink-3)]">
                            {f.notes || "No notes"}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="tabular text-[12.5px] text-[var(--ink-2)]">
                            {f.scheduledDate}
                          </p>
                          <p className="tabular text-[11.5px] text-[var(--ink-4)]">
                            {f.scheduledTime}
                          </p>
                        </div>
                        {f.completed ? (
                          <StatusPill tone="good">Done</StatusPill>
                        ) : (
                          // Until this existed a follow-up could be created but never
                          // closed, so the open count only ever grew.
                          <Button
                            icon={CheckCircle2}
                            onClick={() => void handleCompleteFollowUp(f.id)}
                            aria-label={`Mark ${f.type} follow-up complete`}
                          >
                            Mark done
                          </Button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                <Pager
                  page={followMeta.page}
                  pages={followMeta.pages}
                  total={followMeta.total}
                  onPage={setFollowPage}
                />
              </Card>
            )}
          </div>

          {/* ── Side column ──────────────────────────────────────────── */}
          <aside className="flex min-w-0 flex-col gap-5">
            <Card>
              <CardHeader
                title="Pipeline funnel"
                subtitle="Where applications currently sit"
              />
              <div className="mt-4">
                {metrics.total === 0 ? (
                  <p className="py-6 text-center text-[13px] text-[var(--ink-3)]">
                    Nothing in the pipeline yet.
                  </p>
                ) : (
                  <FunnelBars stages={funnel} />
                )}
              </div>
            </Card>

            <Card>
              <CardHeader title="Today" subtitle="What needs attention" />
              <ul className="mt-3 flex flex-col gap-2.5">
                <li className="flex items-center justify-between gap-3">
                  <span className="text-[13px] text-[var(--ink-2)]">
                    Open follow-ups
                  </span>
                  <span className="tabular text-[13px] font-semibold text-[var(--ink)]">
                    {metrics.openFollowUps}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-[13px] text-[var(--ink-2)]">
                    Awaiting review
                  </span>
                  <span className="tabular text-[13px] font-semibold text-[var(--ink)]">
                    {metrics.pending}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-[13px] text-[var(--ink-2)]">
                    Conversion to active
                  </span>
                  <span className="tabular text-[13px] font-semibold text-[var(--ink)]">
                    {metrics.conversion}%
                  </span>
                </li>
              </ul>
            </Card>
          </aside>
        </div>
      </div>

      {/* ── Detail drawer ────────────────────────────────────────────── */}
      {selected && (
        <ApplicationDrawer
          application={selected}
          onClose={() => setSelected(null)}
          onUpdateStatus={(id, status) => void handleStatus(id, status)}
          onActivateFranchise={(id) => void handleActivate(id)}
          onClaim={(id) => void handleClaim(id)}
          onSchedule={() => {
            setScheduleFor(selected);
            setSelected(null);
          }}
        />
      )}

      {scheduleFor && (
        <ScheduleModal
          application={scheduleFor}
          onClose={() => setScheduleFor(null)}
          onSchedule={(item) => {
            void handleScheduleFollowUp(item);
            setScheduleFor(null);
          }}
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Detail drawer
// ---------------------------------------------------------------------------

const ApplicationDrawer: React.FC<{
  application: FranchiseApplication;
  onClose: () => void;
  onUpdateStatus: (id: string, status: PipelineStatus) => void;
  onActivateFranchise: (id: string) => void;
  onClaim: (id: string) => void;
  onSchedule: () => void;
}> = ({ application, onClose, onUpdateStatus, onActivateFranchise, onClaim, onSchedule }) => (
  <div className="fixed inset-0 z-50 flex justify-end">
    <div
      className="absolute inset-0 bg-[var(--ink)]/25"
      onClick={onClose}
      aria-hidden="true"
    />
    <div
      role="dialog"
      aria-label={`Application from ${application.applicant.fullName}`}
      className="scroll-slim relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[var(--line)] bg-white"
    >
      <div className="sticky top-0 flex items-start justify-between gap-3 border-b border-[var(--line)] bg-white px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate text-[16px] font-semibold text-[var(--ink)]">
            {application.applicant.fullName}
          </h2>
          <p className="truncate text-[13px] text-[var(--ink-3)]">
            {application.business.businessName || "No business name"}
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close"
          className="rounded-md p-1 text-[var(--ink-3)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink)]"
        >
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-5 px-5 py-5">
        <div className="flex items-center gap-2">
          <StatusPill tone={toneFor(application.status)}>
            {application.status}
          </StatusPill>
          <span className="tabular text-[12.5px] text-[var(--ink-3)]">
            Score {application.salesAssessment?.totalScore ?? 0}/100
          </span>
        </div>
        <p className="text-[12.5px] text-[var(--ink-3)]">
          Owner: {application.assignedSalesperson || "Unassigned"}
        </p>
        {!application.assignedSalesperson && (
          <Button icon={UserPlus} onClick={() => onClaim(application.id)}>
            Claim this application
          </Button>
        )}

        {/* The application captures around fifty fields across eight steps; this drawer used
            to show ten of them, so a reviewer had to open the database to make a decision.
            Grouped by the step the applicant filled in. */}
        {(
          [
            [
              "Applicant",
              [
                ["Mobile", application.applicant.mobileNumber],
                ["WhatsApp", application.applicant.whatsAppNumber],
                ["Email", application.applicant.email],
                ["Date of birth", application.applicant.dateOfBirth],
                ["Address", application.applicant.residentialAddress],
                ["City", application.applicant.city],
                ["State", application.applicant.state],
                ["PIN code", application.applicant.pinCode],
              ],
            ],
            [
              "Business",
              [
                ["Trading name", application.business.businessName],
                ["Type", application.business.businessType],
                ["Years trading", application.business.yearsInBusiness],
                ["Annual turnover", application.business.annualTurnoverRange],
                ["Employees", application.business.numberOfEmployees],
                [
                  "Monthly customers",
                  application.business.customerBaseEstimate,
                ],
                [
                  "GST",
                  application.business.gstAvailable
                    ? application.business.gstNumber || "Yes"
                    : "No",
                ],
                [
                  "PAN",
                  application.business.panAvailable
                    ? application.business.panNumber || "Yes"
                    : "No",
                ],
                [
                  "Existing dealerships",
                  application.business.existingDealerships,
                ],
              ],
            ],
            [
              "Store",
              [
                ["Address", application.store.storeAddress],
                [
                  "Area",
                  application.store.storeAreaSqFt
                    ? `${application.store.storeAreaSqFt} sq ft`
                    : "",
                ],
                [
                  "Frontage",
                  application.store.frontageFt
                    ? `${application.store.frontageFt} ft`
                    : "",
                ],
                [
                  "Storage",
                  application.store.storageAreaSqFt
                    ? `${application.store.storageAreaSqFt} sq ft`
                    : "",
                ],
                ["Floors", application.store.numberOfFloors],
                ["Ownership", application.store.ownershipType],
                ["Parking", application.store.parkingAvailable ? "Yes" : "No"],
                [
                  "Geotag",
                  application.store.latitude && application.store.longitude
                    ? `${application.store.latitude}, ${application.store.longitude}`
                    : "",
                ],
              ],
            ],
            [
              "Investment",
              [
                ["Range", application.investment.investmentRange],
                ["Fee readiness", application.investment.franchiseFeeReadiness],
                [
                  "Working capital",
                  application.investment.workingCapitalAvailable,
                ],
                [
                  "Monthly investment",
                  application.investment.expectedMonthlyInvestment,
                ],
                [
                  "Financing",
                  application.investment.financingRequired
                    ? "Required"
                    : "Not required",
                ],
                [
                  "Loan assistance",
                  application.investment.loanAssistanceRequested
                    ? "Requested"
                    : "No",
                ],
              ],
            ],
            [
              "Capability",
              [
                [
                  "Customers / month",
                  application.potential.monthlyCustomersServed,
                ],
                [
                  "Sells electrical",
                  application.potential.sellsElectricalProducts ? "Yes" : "No",
                ],
                [
                  "Sales staff",
                  application.potential.hasSalesStaff ? "Yes" : "No",
                ],
                [
                  "Install technicians",
                  application.potential.hasInstallationTechnicians
                    ? "Yes"
                    : "No",
                ],
                [
                  "Delivery vehicle",
                  application.potential.hasDeliveryVehicle ? "Yes" : "No",
                ],
                [
                  "Solar experience",
                  application.potential.hasSolarExperience ? "Yes" : "No",
                ],
              ],
            ],
          ] as Array<[string, Array<[string, unknown]>]>
        ).map(([section, rows]) => {
          // Hide a whole section the applicant left empty rather than printing a wall of dashes.
          const filled = rows.filter(
            ([, v]) =>
              v !== null &&
              v !== undefined &&
              String(v).trim() !== "" &&
              String(v) !== "0",
          );
          if (filled.length === 0) return null;
          return (
            <section key={section} className="mt-5 first:mt-0">
              <h3 className="eyebrow mb-2">{section}</h3>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                {filled.map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-4)]">
                      {label}
                    </dt>
                    <dd className="break-words text-[13px] text-[var(--ink)]">
                      {String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}

        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
            Move to stage
          </p>
          <div className="flex flex-wrap gap-1.5">
            {STAGES.filter((stage) => stage !== "Store Launched").map((stage) => (
              <button
                key={stage}
                disabled={stage === application.status}
                onClick={() => {
                  if (stage === "Franchise Activated") {
                    onActivateFranchise(application.id);
                  } else {
                    onUpdateStatus(application.id, stage);
                  }
                  onClose();
                }}
                className="rounded-md border border-[var(--line)] px-2 py-1 text-[12px] font-medium text-[var(--ink-2)] transition-colors hover:border-[var(--navy-100)] hover:bg-[var(--navy-50)] hover:text-[var(--navy)] disabled:cursor-not-allowed disabled:bg-[var(--surface-inset)] disabled:text-[var(--ink-4)] disabled:hover:border-[var(--line)]"
              >
                {stage}
              </button>
            ))}
          </div>
        </div>

        <Button icon={CalendarClock} onClick={onSchedule} className="w-full">
          Schedule a follow-up
        </Button>
      </div>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Schedule modal
// ---------------------------------------------------------------------------

const ScheduleModal: React.FC<{
  application: FranchiseApplication;
  onClose: () => void;
  onSchedule: (item: FollowUpItem) => void;
}> = ({ application, onClose, onSchedule }) => {
  const [type, setType] = useState<FollowUpItem["type"]>("Call");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("10:00");
  const [notes, setNotes] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[var(--ink)]/25"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-label="Schedule a follow-up"
        className="relative w-full max-w-sm rounded-[14px] border border-[var(--line)] bg-white p-5"
      >
        <h2 className="text-[15px] font-semibold text-[var(--ink)]">
          Schedule a follow-up
        </h2>
        <p className="mt-0.5 text-[13px] text-[var(--ink-3)]">
          For {application.applicant.fullName}
        </p>

        <div className="mt-4 flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-[var(--ink-2)]">
              Type
            </span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as FollowUpItem["type"])}
              className="h-9 rounded-lg border border-[var(--line)] bg-white px-2 text-[13px] text-[var(--ink)] focus:border-[var(--navy-100)] focus:outline-none"
            >
              {[
                "Call",
                "Store Visit",
                "Demo",
                "Franchise Presentation",
                "Document Collection",
                "Agreement Discussion",
                "Payment Follow-up",
              ].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-[var(--ink-2)]">
                Date
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-9 rounded-lg border border-[var(--line)] bg-white px-2 text-[13px] text-[var(--ink)] focus:border-[var(--navy-100)] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-[var(--ink-2)]">
                Time
              </span>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="h-9 rounded-lg border border-[var(--line)] bg-white px-2 text-[13px] text-[var(--ink)] focus:border-[var(--navy-100)] focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-[var(--ink-2)]">
              Notes
            </span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="What needs to happen on this call or visit?"
              className="resize-none rounded-lg border border-[var(--line)] bg-white px-2 py-1.5 text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-4)] focus:border-[var(--navy-100)] focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() =>
              onSchedule({
                id: `fu-${Date.now()}`,
                // Follow-ups are stored against the lead behind this application.
                applicationId: application.id,
                applicantName: application.applicant.fullName,
                businessName: application.business.businessName,
                type,
                scheduledDate: date,
                scheduledTime: time,
                salesperson: "",
                notes,
                completed: false,
              })
            }
          >
            Schedule
          </Button>
        </div>
      </div>
    </div>
  );
};
