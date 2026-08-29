import React, { useCallback, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { api, type ApiEnvelope } from "../lib/api";

interface InboxItem {
  id: string;
  title: string;
  body?: string | null;
  type?: string;
  readAt?: string | null;
  createdAt?: string;
}

/**
 * HQ / staff inbox. The table has existed for a while; this is the first place anyone
 * can actually read it.
 */
export const NotificationInbox: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<InboxItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await api.get<
        ApiEnvelope<InboxItem[]> & { unread?: number }
      >("/api/notifications?limit=20");
      setItems(response.data ?? []);
      setUnread(response.unread ?? (response.data ?? []).filter((n) => !n.readAt).length);
      setLoadError(false);
    } catch {
      // A failed poll must not surface as a banner; the open panel can retry.
      setLoadError(true);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const markAll = async () => {
    try {
      await api.post("/api/notifications/read-all");
      setItems((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString() })));
      setUnread(0);
    } catch {
      // Leave unread state as-is; the next poll will reconcile.
    }
  };

  const markOne = async (id: string) => {
    try {
      await api.patch(`/api/notifications/${id}/read`);
      setItems((current) =>
        current.map((item) =>
          item.id === id ? { ...item, readAt: item.readAt ?? new Date().toISOString() } : item
        )
      );
      setUnread((count) => Math.max(0, count - 1));
    } catch {
      // Ignore; click still opened the row.
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={unread ? `${unread} unread notifications` : "Notifications"}
        className="relative rounded-md p-1.5 text-[var(--ink-3)] transition-colors hover:bg-[var(--surface-inset)] hover:text-[var(--ink)]"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default"
            aria-label="Close notifications"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-label="Notifications"
            aria-busy={!loaded}
            data-inbox-state={!loaded ? "loading" : loadError ? "error" : items.length === 0 ? "empty" : "ready"}
            className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,22rem)] overflow-hidden rounded-[10px] border border-[var(--line)] bg-white shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] px-3 py-2">
              <p className="text-[13px] font-medium text-[var(--ink)]">Inbox</p>
              {unread > 0 && (
                <button
                  type="button"
                  onClick={() => void markAll()}
                  className="text-[12px] text-[var(--navy)] hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>
            <ul className="scroll-slim max-h-80 overflow-y-auto">
              {!loaded ? (
                <li className="px-3 py-8 text-center text-[13px] text-[var(--ink-3)]">
                  Loading inbox…
                </li>
              ) : loadError && items.length === 0 ? (
                <li className="px-3 py-8 text-center text-[13px] text-[var(--ink-3)]">
                  Could not load notifications.{" "}
                  <button
                    type="button"
                    onClick={() => void load()}
                    className="text-[var(--navy)] hover:underline"
                  >
                    Retry
                  </button>
                </li>
              ) : items.length === 0 ? (
                <li className="px-3 py-8 text-center text-[13px] text-[var(--ink-3)]">
                  Nothing yet. New applications, payments and documents land here.
                </li>
              ) : (
                items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!item.readAt) void markOne(item.id);
                      }}
                      className={`block w-full px-3 py-2.5 text-left hover:bg-[var(--surface-inset)] ${
                        item.readAt ? "" : "bg-[var(--navy-50)]"
                      }`}
                    >
                      <p className="truncate text-[13px] font-medium text-[var(--ink)]">
                        {item.title}
                      </p>
                      {item.body && (
                        <p className="mt-0.5 line-clamp-2 text-[12px] text-[var(--ink-3)]">
                          {item.body}
                        </p>
                      )}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </>
      )}
    </div>
  );
};
