import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Sparkles,
  ShieldCheck,
  BookOpen,
  RefreshCw,
  CircleAlert,
} from "lucide-react";
import { api, ApiError, type ApiEnvelope } from "../lib/api";
import {
  Card,
  CardHeader,
  StatTile,
  StatusPill,
  Button,
  Segmented,
  EmptyState,
  ModuleLoading,
} from "./ui/primitives";

interface Props {
  onNavigateView?: (view: any) => void;
}

interface Overview {
  totalDecisions: number;
  reviewed: number;
  awaitingReview: number;
  byFeature: Record<string, number>;
  averageConfidence: number | null;
  averageLatencyMs: number | null;
  modelConnected: boolean;
}

type Tab = "logs" | "knowledge";

/**
 * AI governance.
 *
 * The purpose here is accountability, not prediction: when a machine suggestion informs a
 * decision, this records what was suggested and whether a human agreed. No model is
 * connected, and this screen never invents a prediction to fill the space — it reports
 * that plainly instead.
 */
export const AIEngineControlTower: React.FC<Props> = () => {
  const [tab, setTab] = useState<Tab>("logs");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadGen = useRef(0);

  const load = useCallback(async () => {
    const id = ++loadGen.current;
    setLoading(true);
    setError(null);
    try {
      const [o, l, k] = await Promise.all([
        api.get<ApiEnvelope<Overview>>("/api/ai/overview"),
        api.get<ApiEnvelope<any[]>>("/api/ai/logs?limit=50").catch(() => null),
        api
          .get<ApiEnvelope<any[]>>("/api/ai/knowledge?limit=50")
          .catch(() => null),
      ]);
      if (id !== loadGen.current) return;
      setOverview(o.data);
      setLogs(l?.data ?? []);
      setArticles(k?.data ?? []);
    } catch (err) {
      if (id !== loadGen.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load governance data.",
      );
    } finally {
      if (id === loadGen.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const review = async (id: string) => {
    try {
      await api.post(`/api/ai/logs/${id}/review`);
      void load();
    } catch {
      /* surfaced on reload */
    }
  };

  if (loading) return <ModuleLoading label="Loading AI tower" />;
  if (error)
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-10">
        <Card flush>
          <EmptyState
            icon={Sparkles}
            title="Governance unavailable"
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

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Governance</p>
          <h1 className="font-display text-[30px] leading-none text-[var(--ink)]">
            AI oversight
          </h1>
          <p className="mt-2 text-[13.5px] text-[var(--ink-3)]">
            A record of machine suggestions and whether a person agreed with
            them.
          </p>
        </div>
        <Button icon={RefreshCw} onClick={() => void load()}>
          Refresh
        </Button>
      </header>

      {/* Stated plainly rather than filled with a fabricated model status. */}
      {!overview?.modelConnected && (
        <Card className="mb-6">
          <div className="flex items-start gap-3">
            <CircleAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warn)]"
              aria-hidden="true"
            />
            <div>
              <p className="text-[13.5px] font-medium text-[var(--ink)]">
                No model connected
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-3)]">
                This console records and reviews decisions; it does not make
                them. Once a model is wired to a feature, each call writes an
                entry here with its confidence and latency, and a reviewer can
                accept or reject it.
              </p>
            </div>
          </div>
        </Card>
      )}

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Decisions logged"
          value={overview?.totalDecisions ?? 0}
          icon={Sparkles}
          tone="brand"
        />
        <StatTile
          label="Human reviewed"
          value={overview?.reviewed ?? 0}
          icon={ShieldCheck}
          tone="good"
        />
        <StatTile
          label="Awaiting review"
          value={overview?.awaitingReview ?? 0}
          icon={CircleAlert}
          tone={overview?.awaitingReview ? "warning" : "neutral"}
        />
        <StatTile
          label="Avg confidence"
          value={
            overview?.averageConfidence !== null &&
            overview?.averageConfidence !== undefined
              ? `${overview.averageConfidence}%`
              : "—"
          }
          icon={Sparkles}
          tone="brand"
          hint={
            overview?.averageLatencyMs
              ? `${overview.averageLatencyMs} ms average`
              : overview?.totalDecisions
                ? "Latency not reported"
                : "No calls recorded"
          }
        />
      </div>

      <div className="mb-4">
        <Segmented<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: "logs", label: "Decision log", count: logs.length },
            {
              value: "knowledge",
              label: "Knowledge base",
              count: articles.length,
            },
          ]}
        />
      </div>

      {tab === "logs" ? (
        logs.length === 0 ? (
          <Card flush>
            <EmptyState
              icon={Sparkles}
              title="No decisions logged"
              description="Once a feature calls a model, every call is recorded here for review."
            />
          </Card>
        ) : (
          <Card flush>
            <div className="scroll-slim overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="border-b border-[var(--line)]">
                    {[
                      "Feature",
                      "Model",
                      "Decision",
                      "Confidence",
                      "Review",
                      "",
                    ].map((h, i) => (
                      <th
                        key={h || i}
                        className="px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.map((l) => (
                    <tr
                      key={l.id}
                      className="border-b border-[var(--line)] last:border-0"
                    >
                      <td className="px-5 py-2.5 text-[13px] font-medium text-[var(--ink)]">
                        {l.feature}
                      </td>
                      <td className="px-5 py-2.5 font-mono text-[12.5px] text-[var(--ink-2)]">
                        {l.model ?? "—"}
                      </td>
                      <td className="px-5 py-2.5 text-[13px] text-[var(--ink-2)]">
                        {l.decision ?? "—"}
                      </td>
                      <td className="tabular px-5 py-2.5 text-[13px]">
                        {l.confidence !== null ? `${l.confidence}%` : "—"}
                      </td>
                      <td className="px-5 py-2.5">
                        <StatusPill tone={l.humanReviewed ? "good" : "warning"}>
                          {l.humanReviewed ? "Reviewed" : "Pending"}
                        </StatusPill>
                      </td>
                      <td className="px-5 py-2.5 text-right">
                        {!l.humanReviewed && (
                          <button
                            onClick={() => void review(l.id)}
                            className="rounded-md px-2 py-1 text-[12.5px] font-medium text-[var(--navy)] hover:bg-[var(--navy-50)]"
                          >
                            Mark reviewed
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )
      ) : articles.length === 0 ? (
        <Card flush>
          <EmptyState
            icon={BookOpen}
            title="No articles"
            description="Operating guidance published for the network appears here."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {articles.map((a) => (
            <Card key={a.id}>
              <CardHeader title={a.title} subtitle={a.category ?? "General"} />
              {a.body && (
                <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  {a.body}
                </p>
              )}
              {(a.tags ?? []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {a.tags.map((t: string) => (
                    <StatusPill key={t} tone="neutral">
                      {t}
                    </StatusPill>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
