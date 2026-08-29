import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, KeyRound, Plus, RefreshCw, Shield } from "lucide-react";
import { api, ApiError, type ApiEnvelope } from "../lib/api";
import { useAuth, type BackendRole } from "../lib/authContext";
import { ROLE_CATALOG } from "../lib/roles";
import {
  Button,
  Card,
  ConfirmDialog,
  Pager,
  StatusPill,
} from "./ui/primitives";

interface DirectoryUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: BackendRole;
  status: string;
  canProvisionPartners?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

const FIELD =
  "h-10 w-full rounded-[var(--r)] border border-[var(--line-strong)] bg-white px-3 text-[13.5px] text-[var(--ink)] placeholder:text-[var(--ink-4)] focus:border-[var(--navy)] focus:outline-none focus:ring-4 focus:ring-[var(--navy-50)]";

const STAFF_ROLES_FOR_CREATE: BackendRole[] = [
  "ADMIN",
  "SALES_MANAGER",
  "SALES_EXECUTIVE",
  "FRANCHISE_REVIEWER",
  "FINANCE",
  "TECHNICAL_TEAM",
  "CUSTOMER_CARE",
  "STOCK_MANAGER",
  "FRANCHISE_PARTNER",
];

function roleLabel(role: string): string {
  return ROLE_CATALOG.find((entry) => entry.role === role)?.label ?? role;
}

function generatePassword(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export const UsersPanel: React.FC = () => {
  const { user, hasRole, canProvisionPartners } = useAuth();
  const isHqAdmin = hasRole("SUPER_ADMIN", "ADMIN");
  const isSuper = hasRole("SUPER_ADMIN");

  const [people, setPeople] = useState<DirectoryUser[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: (isHqAdmin ? "SALES_EXECUTIVE" : "FRANCHISE_PARTNER") as BackendRole,
    password: "",
    canProvisionPartners: false,
  });
  const [creating, setCreating] = useState(false);

  const [passwordTarget, setPasswordTarget] = useState<DirectoryUser | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [pendingStatus, setPendingStatus] = useState<DirectoryUser | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(search.trim()), 280);
    return () => window.clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (debounced) params.set("search", debounced);
      if (roleFilter && isHqAdmin) params.set("role", roleFilter);
      const res = await api.get<ApiEnvelope<DirectoryUser[]>>(`/api/users?${params.toString()}`);
      setPeople(res.data ?? []);
      setMeta({
        total: res.meta?.total ?? (res.data ?? []).length,
        page: res.meta?.page ?? 1,
        pages: res.meta?.pages ?? 1,
      });
    } catch (err) {
      setNotice({
        tone: "err",
        text: err instanceof ApiError ? err.message : "Could not load people.",
      });
    } finally {
      setLoading(false);
    }
  }, [page, debounced, roleFilter, isHqAdmin]);

  useEffect(() => {
    void load();
  }, [load]);

  const createRoles = useMemo(() => {
    const list = isHqAdmin ? [...STAFF_ROLES_FOR_CREATE] : (["FRANCHISE_PARTNER"] as BackendRole[]);
    if (isSuper) list.unshift("SUPER_ADMIN");
    return list;
  }, [isHqAdmin, isSuper]);

  const fillPassword = () => {
    const next = generatePassword();
    setForm((current) => ({ ...current, password: next }));
  };

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* clipboard can be denied; the field is still visible */
    }
  };

  const createUser = async (event: React.FormEvent) => {
    event.preventDefault();
    setCreating(true);
    setNotice(null);
    try {
      const body: Record<string, unknown> = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: isHqAdmin ? form.role : "FRANCHISE_PARTNER",
      };
      if (form.phone.trim()) body.phone = form.phone.trim();
      if (isHqAdmin && form.role !== "FRANCHISE_PARTNER") {
        body.canProvisionPartners = form.canProvisionPartners;
      }
      const res = await api.post<ApiEnvelope<DirectoryUser>>("/api/users", body);
      setNotice({
        tone: "ok",
        text:
          res.message ??
          `Login created for ${form.email}. Give them this email and the password you set — it is not stored.`,
      });
      setForm({
        name: "",
        email: "",
        phone: "",
        role: isHqAdmin ? "SALES_EXECUTIVE" : "FRANCHISE_PARTNER",
        password: "",
        canProvisionPartners: false,
      });
      await load();
    } catch (err) {
      setNotice({
        tone: "err",
        text: err instanceof ApiError ? err.message : "Could not create the login.",
      });
    } finally {
      setCreating(false);
    }
  };

  const savePassword = async () => {
    if (!passwordTarget) return;
    setSavingPassword(true);
    try {
      const res = await api.post<ApiEnvelope<{ email: string }>>(
        `/api/users/${passwordTarget.id}/password`,
        { password: newPassword },
      );
      setNotice({
        tone: "ok",
        text: res.message ?? `Password set for ${passwordTarget.email}.`,
      });
      setPasswordTarget(null);
      setNewPassword("");
    } catch (err) {
      setNotice({
        tone: "err",
        text: err instanceof ApiError ? err.message : "Could not set the password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const toggleProvision = async (person: DirectoryUser, next: boolean) => {
    try {
      await api.patch(`/api/users/${person.id}`, { canProvisionPartners: next });
      setPeople((rows) =>
        rows.map((row) => (row.id === person.id ? { ...row, canProvisionPartners: next } : row)),
      );
    } catch (err) {
      setNotice({
        tone: "err",
        text: err instanceof ApiError ? err.message : "Could not update permission.",
      });
    }
  };

  const applyStatus = async () => {
    if (!pendingStatus) return;
    const next = pendingStatus.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      await api.patch(`/api/users/${pendingStatus.id}`, { status: next });
      setPeople((rows) =>
        rows.map((row) => (row.id === pendingStatus.id ? { ...row, status: next } : row)),
      );
      setPendingStatus(null);
    } catch (err) {
      setNotice({
        tone: "err",
        text: err instanceof ApiError ? err.message : "Could not change status.",
      });
      setPendingStatus(null);
    }
  };

  const mayEdit = (person: DirectoryUser) => {
    if (person.id === user?.id) return { password: true, provision: false, status: false };
    if (person.role === "SUPER_ADMIN" && !isSuper) {
      return { password: false, provision: false, status: false };
    }
    if (!isHqAdmin) {
      return {
        password: person.role === "FRANCHISE_PARTNER",
        provision: false,
        status: false,
      };
    }
    return { password: true, provision: person.role !== "FRANCHISE_PARTNER", status: true };
  };

  if (!canProvisionPartners && !isHqAdmin) {
    return (
      <div className="px-6 py-12">
        <p className="text-[14px] text-[var(--ink-3)]">You do not have access to people and logins.</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--ground)] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <p className="eyebrow mb-2">Access</p>
          <h1 className="font-display text-[30px] leading-none text-[var(--ink)]">
            People &amp; logins
          </h1>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-[var(--ink-3)]">
            Everyone signs in on the same Sign in page with the email and password you set
            here. Applicants do not have an account. A franchise partner login is created
            on this page — then Activate on the application links that email to the store.
          </p>
        </div>

        {notice && (
          <div
            role="status"
            className={`rounded-[var(--r)] border px-4 py-3 text-[13.5px] ${
              notice.tone === "ok"
                ? "border-[#bfe3d0] bg-[var(--good-weak)] text-[var(--good)]"
                : "border-[#f5c6c1] bg-[var(--bad-weak)] text-[var(--bad)]"
            }`}
          >
            {notice.text}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">
          <Card flush>
            <div className="border-b border-[var(--line)] px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-semibold text-[var(--ink)]">Directory</h2>
                  <p className="mt-0.5 text-[12.5px] text-[var(--ink-3)]">
                    {isHqAdmin
                      ? "Staff and partner logins. Suspend instead of deleting."
                      : "Partner logins you are allowed to create."}
                  </p>
                </div>
                <Button type="button" icon={RefreshCw} onClick={() => void load()}>
                  Refresh
                </Button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {isHqAdmin && (
                  <select
                    value={roleFilter}
                    onChange={(e) => {
                      setPage(1);
                      setRoleFilter(e.target.value);
                    }}
                    className={`${FIELD} w-auto min-w-[11rem]`}
                    aria-label="Filter by role"
                  >
                    <option value="">All roles</option>
                    {ROLE_CATALOG.map((entry) => (
                      <option key={entry.role} value={entry.role}>
                        {entry.label}
                      </option>
                    ))}
                  </select>
                )}
                <input
                  value={search}
                  onChange={(e) => {
                    setPage(1);
                    setSearch(e.target.value);
                  }}
                  placeholder="Search name or email"
                  className={`${FIELD} min-w-[12rem] flex-1`}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-[13px]">
                <thead className="border-b border-[var(--line)] bg-[var(--surface-inset)] text-[11.5px] font-medium uppercase tracking-wide text-[var(--ink-3)]">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Person</th>
                    <th className="px-3 py-2.5 font-medium">Role</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    {isHqAdmin && <th className="px-3 py-2.5 font-medium">Partner logins</th>}
                    <th className="px-5 py-2.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && people.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-[var(--ink-3)]">
                        Loading…
                      </td>
                    </tr>
                  ) : people.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-[var(--ink-3)]">
                        No logins yet. Create the first one on the right.
                      </td>
                    </tr>
                  ) : (
                    people.map((person) => {
                      const actions = mayEdit(person);
                      return (
                        <tr key={person.id} className="border-b border-[var(--line)] last:border-0">
                          <td className="px-5 py-3">
                            <div className="font-medium text-[var(--ink)]">{person.name}</div>
                            <div className="text-[12.5px] text-[var(--ink-3)]">{person.email}</div>
                          </td>
                          <td className="px-3 py-3 text-[var(--ink-2)]">{roleLabel(person.role)}</td>
                          <td className="px-3 py-3">
                            <StatusPill tone={person.status === "ACTIVE" ? "good" : "critical"}>
                              {person.status === "ACTIVE" ? "Active" : person.status}
                            </StatusPill>
                          </td>
                          {isHqAdmin && (
                            <td className="px-3 py-3">
                              {person.role === "SUPER_ADMIN" || person.role === "ADMIN" ? (
                                <span className="text-[12.5px] text-[var(--ink-3)]">Always</span>
                              ) : actions.provision ? (
                                <label className="inline-flex items-center gap-2 text-[12.5px] text-[var(--ink-2)]">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(person.canProvisionPartners)}
                                    onChange={(e) => void toggleProvision(person, e.target.checked)}
                                  />
                                  May create
                                </label>
                              ) : (
                                <span className="text-[12.5px] text-[var(--ink-4)]">—</span>
                              )}
                            </td>
                          )}
                          <td className="px-5 py-3 text-right">
                            <div className="flex justify-end gap-1.5">
                              {actions.password && (
                                <Button
                                  type="button"
                                  icon={KeyRound}
                                  onClick={() => {
                                    setPasswordTarget(person);
                                    setNewPassword(generatePassword());
                                  }}
                                >
                                  Password
                                </Button>
                              )}
                              {actions.status && (
                                <Button
                                  type="button"
                                  onClick={() => setPendingStatus(person)}
                                >
                                  {person.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <Pager page={meta.page} pages={meta.pages} total={meta.total} onPage={setPage} />
          </Card>

          <div className="space-y-6">
            <Card>
              <h2 className="text-[15px] font-semibold text-[var(--ink)]">
                {isHqAdmin ? "Create a login" : "Create a partner login"}
              </h2>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--ink-3)]">
                You choose the password and give it to them. The app never emails it.
              </p>
              <form className="mt-4 space-y-3" onSubmit={(e) => void createUser(e)}>
                <label className="block">
                  <span className="mb-1 block text-[12px] font-medium text-[var(--ink-2)]">Name</span>
                  <input
                    required
                    minLength={2}
                    value={form.name}
                    onChange={(e) => setForm((c) => ({ ...c, name: e.target.value }))}
                    className={FIELD}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[12px] font-medium text-[var(--ink-2)]">Email</span>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((c) => ({ ...c, email: e.target.value }))}
                    className={FIELD}
                    placeholder="name@unitesolar.in"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[12px] font-medium text-[var(--ink-2)]">
                    Mobile (optional)
                  </span>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm((c) => ({ ...c, phone: e.target.value }))}
                    className={FIELD}
                    inputMode="numeric"
                  />
                </label>
                {isHqAdmin && (
                  <label className="block">
                    <span className="mb-1 block text-[12px] font-medium text-[var(--ink-2)]">Role</span>
                    <select
                      value={form.role}
                      onChange={(e) =>
                        setForm((c) => ({
                          ...c,
                          role: e.target.value as BackendRole,
                          canProvisionPartners:
                            e.target.value === "FRANCHISE_PARTNER" ? false : c.canProvisionPartners,
                        }))
                      }
                      className={FIELD}
                    >
                      {createRoles.map((role) => (
                        <option key={role} value={role}>
                          {roleLabel(role)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="block">
                  <span className="mb-1 block text-[12px] font-medium text-[var(--ink-2)]">
                    Password (12+ characters)
                  </span>
                  <div className="flex gap-2">
                    <input
                      required
                      minLength={12}
                      value={form.password}
                      onChange={(e) => setForm((c) => ({ ...c, password: e.target.value }))}
                      className={FIELD}
                      autoComplete="new-password"
                    />
                    <Button type="button" onClick={fillPassword}>
                      Generate
                    </Button>
                    <Button
                      type="button"
                      icon={Copy}
                      aria-label="Copy password"
                      onClick={() => void copy(form.password)}
                    />
                  </div>
                </label>
                {isHqAdmin && form.role !== "FRANCHISE_PARTNER" && form.role !== "SUPER_ADMIN" && (
                  <label className="flex items-start gap-2 text-[12.5px] leading-snug text-[var(--ink-2)]">
                    <input
                      type="checkbox"
                      className="mt-0.5"
                      checked={form.canProvisionPartners}
                      onChange={(e) =>
                        setForm((c) => ({ ...c, canProvisionPartners: e.target.checked }))
                      }
                    />
                    May create franchise partner logins
                  </label>
                )}
                <Button type="submit" variant="primary" icon={Plus} disabled={creating}>
                  {creating ? "Creating…" : "Create login"}
                </Button>
              </form>
            </Card>

            <Card>
              <div className="mb-3 flex items-center gap-2">
                <Shield className="h-4 w-4 text-[var(--navy)]" aria-hidden="true" />
                <h2 className="text-[15px] font-semibold text-[var(--ink)]">Who can do what</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="text-[11px] font-medium uppercase tracking-wide text-[var(--ink-3)]">
                    <tr>
                      <th className="pb-2 pr-3 font-medium">Role</th>
                      <th className="pb-2 font-medium">This login</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROLE_CATALOG.map((entry) => (
                      <tr key={entry.role} className="border-t border-[var(--line)] align-top">
                        <td className="py-2.5 pr-3">
                          <div className="font-medium text-[var(--ink)]">{entry.label}</div>
                          <div className="text-[11.5px] text-[var(--ink-3)]">{entry.login}</div>
                        </td>
                        <td className="py-2.5 text-[var(--ink-2)]">
                          <div>{entry.summary}</div>
                          <ul className="mt-1 list-disc pl-4 text-[11.5px] text-[var(--ink-3)]">
                            {entry.can.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {passwordTarget && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(7,44,83,0.35)] p-4">
          <div
            role="dialog"
            aria-labelledby="set-password-title"
            className="w-full max-w-md rounded-[10px] border border-[var(--line)] bg-white p-5 shadow-lg"
          >
            <h3 id="set-password-title" className="text-[16px] font-semibold text-[var(--ink)]">
              Set password for {passwordTarget.name}
            </h3>
            <p className="mt-1 text-[13px] text-[var(--ink-3)]">{passwordTarget.email}</p>
            <div className="mt-4 flex gap-2">
              <input
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={12}
                className={FIELD}
                autoComplete="new-password"
              />
              <Button type="button" onClick={() => setNewPassword(generatePassword())}>
                Generate
              </Button>
              <Button
                type="button"
                icon={Copy}
                aria-label="Copy password"
                onClick={() => void copy(newPassword)}
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                onClick={() => {
                  setPasswordTarget(null);
                  setNewPassword("");
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                disabled={savingPassword || newPassword.length < 12}
                onClick={() => void savePassword()}
              >
                {savingPassword ? "Saving…" : "Save password"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingStatus !== null}
        title={
          pendingStatus?.status === "ACTIVE"
            ? `Suspend ${pendingStatus?.name}?`
            : `Reactivate ${pendingStatus?.name}?`
        }
        description={
          pendingStatus?.status === "ACTIVE"
            ? "They will not be able to sign in until you reactivate them."
            : "They will be able to sign in again with their existing password."
        }
        confirmLabel={pendingStatus?.status === "ACTIVE" ? "Suspend" : "Reactivate"}
        tone={pendingStatus?.status === "ACTIVE" ? "danger" : "default"}
        onConfirm={() => void applyStatus()}
        onCancel={() => setPendingStatus(null)}
      />
    </div>
  );
};
