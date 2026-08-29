import React, { useCallback, useEffect, useRef, useState } from "react";
import { ShoppingBag, MessageSquare, RefreshCw, Store } from "lucide-react";
import { api, ApiError, type ApiEnvelope } from "../lib/api";
import {
  Card,
  StatTile,
  StatusPill,
  type StatusTone,
  Button,
  Segmented,
  EmptyState,
  ModuleLoading,
} from "./ui/primitives";

interface Props {
  onNavigateView?: (view: any) => void;
}
type Tab = "listings" | "enquiries";

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function tone(s: string): StatusTone {
  const v = (s || "").toUpperCase();
  if (v === "CLOSED" || v === "RESPONDED") return "good";
  if (v === "OPEN") return "warning";
  return "neutral";
}

/**
 * Ecosystem marketplace — equipment, EPC crews, financing and logistics that franchise
 * partners can find and enquire about. Reads /api/marketplace/*; enquiries a partner
 * raises are stored against the listing rather than discarded.
 */
export const EcosystemMarketplaceView: React.FC<Props> = () => {
  const [tab, setTab] = useState<Tab>("listings");
  const [listings, setListings] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [category, setCategory] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const loadGen = useRef(0);

  const load = useCallback(async () => {
    const id = ++loadGen.current;
    setLoading(true);
    setError(null);
    try {
      const [l, e] = await Promise.all([
        api.get<ApiEnvelope<any[]>>("/api/marketplace/listings?limit=100"),
        api
          .get<ApiEnvelope<any[]>>("/api/marketplace/enquiries?limit=100")
          .catch(() => null),
      ]);
      if (id !== loadGen.current) return;
      setListings(l.data ?? []);
      setEnquiries(e?.data ?? []);
    } catch (err) {
      if (id !== loadGen.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load the marketplace.",
      );
    } finally {
      if (id === loadGen.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const enquire = async (listingId: string, title: string) => {
    try {
      await api.post("/api/marketplace/enquiries", {
        listingId,
        message: `Interested in ${title}`,
      });
      setNotice(`Enquiry sent about "${title}".`);
      void load();
    } catch (err) {
      setNotice(
        err instanceof ApiError
          ? `Could not send: ${err.message}`
          : "Could not send the enquiry.",
      );
    }
  };

  if (loading) return <ModuleLoading label="Loading marketplace" />;
  if (error)
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-10">
        <Card flush>
          <EmptyState
            icon={ShoppingBag}
            title="Marketplace unavailable"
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

  // Built with an explicitly typed Set rather than Array.from(new Set(map(...))):
  // listings is any[], and that expression inferred as unknown[] under a clean install
  // even though it typechecked against the local node_modules.
  const categorySet = new Set<string>();
  for (const l of listings) {
    if (l?.category) categorySet.add(String(l.category));
  }
  const categories: string[] = ["ALL", ...categorySet];
  const visible =
    category === "ALL"
      ? listings
      : listings.filter((l) => l.category === category);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Partner ecosystem</p>
          <h1 className="font-display text-[30px] leading-none text-[var(--ink)]">
            Marketplace
          </h1>
          <p className="mt-2 text-[13.5px] text-[var(--ink-3)]">
            Equipment, installation crews, financing and logistics.
          </p>
        </div>
        <Button icon={RefreshCw} onClick={() => void load()}>
          Refresh
        </Button>
      </header>

      {notice && (
        <div
          role="status"
          className="mb-4 rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5"
        >
          <p className="text-[13px] text-[var(--ink-2)]">{notice}</p>
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatTile
          label="Live listings"
          value={listings.length}
          icon={ShoppingBag}
          tone="brand"
        />
        <StatTile
          label="Categories"
          value={Math.max(0, categories.length - 1)}
          icon={Store}
          tone="brand"
        />
        <StatTile
          label="Open enquiries"
          value={enquiries.filter((e) => e.status === "OPEN").length}
          icon={MessageSquare}
          tone="warning"
        />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: "listings", label: "Listings", count: listings.length },
            { value: "enquiries", label: "Enquiries", count: enquiries.length },
          ]}
        />
        {tab === "listings" && categories.length > 1 && (
          <div className="flex flex-wrap gap-1">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-[var(--r-sm)] px-2.5 py-1 text-[12.5px] font-medium ${category === c ? "bg-[var(--navy-50)] text-[var(--navy)]" : "text-[var(--ink-3)] hover:bg-[var(--surface-inset)]"}`}
              >
                {c.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === "listings" ? (
        visible.length === 0 ? (
          <Card flush>
            <EmptyState
              icon={ShoppingBag}
              title="No listings"
              description="Suppliers and service providers published by HQ appear here."
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((l) => (
              <Card key={l.id}>
                <div className="flex items-start justify-between gap-3">
                  <StatusPill tone="info">
                    {l.category.replace(/_/g, " ")}
                  </StatusPill>
                  {l.state && (
                    <span className="text-[12px] text-[var(--ink-3)]">
                      {l.state}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-[15px] font-semibold leading-snug text-[var(--ink)]">
                  {l.title}
                </h3>
                <p className="mt-1 text-[13px] text-[var(--ink-3)]">
                  {l.providerName}
                </p>
                {l.description && (
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
                    {l.description}
                  </p>
                )}
                {(l.priceFrom || l.priceTo) && (
                  <p className="numeral mt-3 text-[20px] leading-none text-[var(--navy)]">
                    {l.priceFrom ? inr(Number(l.priceFrom)) : ""}
                    {l.priceTo ? ` – ${inr(Number(l.priceTo))}` : ""}
                    {l.unit && (
                      <span className="ml-1 font-sans text-[12px] text-[var(--ink-3)]">
                        {l.unit}
                      </span>
                    )}
                  </p>
                )}
                <Button
                  className="mt-4 w-full"
                  icon={MessageSquare}
                  onClick={() => void enquire(l.id, l.title)}
                >
                  Enquire
                </Button>
              </Card>
            ))}
          </div>
        )
      ) : enquiries.length === 0 ? (
        <Card flush>
          <EmptyState
            icon={MessageSquare}
            title="No enquiries"
            description="Enquiries you raise against a listing appear here."
          />
        </Card>
      ) : (
        <Card flush>
          <div className="scroll-slim overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-[var(--line)]">
                  {["Listing", "Provider", "Message", "Status"].map((h) => (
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
                {enquiries.map((e) => (
                  <tr
                    key={e.id}
                    className="border-b border-[var(--line)] last:border-0"
                  >
                    <td className="px-5 py-2.5 text-[13px] font-medium text-[var(--ink)]">
                      {e.listing?.title ?? "—"}
                    </td>
                    <td className="px-5 py-2.5 text-[13px] text-[var(--ink-2)]">
                      {e.listing?.providerName ?? "—"}
                    </td>
                    <td className="px-5 py-2.5 text-[13px] text-[var(--ink-3)]">
                      {e.message ?? "—"}
                    </td>
                    <td className="px-5 py-2.5">
                      <StatusPill tone={tone(e.status)}>{e.status}</StatusPill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
