import React, { useEffect, useState } from "react";
import { ViewMode } from "../types";
import {
  LayoutDashboard,
  MapPin,
  Package,
  Settings2,
  SlidersHorizontal,
  Building2,
  Smartphone,
  Sun,
  ShoppingBag,
  Sparkles,
  Globe2,
  Zap,
  PanelLeftClose,
  PanelLeft,
  Search,
  LogOut,
  ExternalLink,
  ChevronRight,
  Shield,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useAuth, type BackendRole } from "../lib/authContext";
import { NotificationInbox } from "./NotificationInbox";
import { SecurityPanel } from "./SecurityPanel";
import {
  ADMIN_ROLES,
  ENERGY_ROLES,
  HQ_DASHBOARD_ROLES,
  NETWORK_ROLES,
  STAFF_ROLES,
} from "../lib/roles";

interface NavItem {
  id: ViewMode;
  label: string;
  icon: LucideIcon;
  /** Roles that may see this destination. Omit to show it to every signed-in user. */
  roles?: BackendRole[];
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

/**
 * Which roles see which destination.
 *
 * The API is the real gate — 29 endpoints are restricted server-side, and a tampered client
 * gains nothing. This list exists so people are not shown doors that will not open: before
 * it, a stock manager saw "Admin HQ" and got a wall of 403s on arrival.
 *
 * Omit `roles` to show a destination to every signed-in user.
 */

const STAFF: BackendRole[] = [...STAFF_ROLES] as BackendRole[];

const GROUPS: NavGroup[] = [
  {
    heading: "Pipeline",
    items: [
      {
        id: "crm",
        label: "Sales pipeline",
        icon: LayoutDashboard,
        roles: STAFF,
      },
      { id: "territories", label: "Territories", icon: MapPin, roles: STAFF },
    ],
  },
  {
    heading: "Catalogue",
    items: [
      { id: "products", label: "Products", icon: Package },
      // Commercial terms and territories live here — admins only. People & access
      // is its own destination so a delegated provisioner can open it without HQ.
      {
        id: "admin",
        label: "Admin HQ",
        icon: Settings2,
        roles: [...ADMIN_ROLES],
      },
      {
        id: "users",
        label: "People & access",
        icon: Users,
        roles: [...ADMIN_ROLES],
      },
    ],
  },
  {
    heading: "Modules",
    items: [
      {
        id: "enterprise",
        label: "Enterprise OS",
        icon: Building2,
        // Mirrors /api/solar/analytics/executive.
        roles: [...HQ_DASHBOARD_ROLES],
      },
      { id: "partner_app", label: "Partner app", icon: Smartphone },
      { id: "customer_app", label: "Customer portal", icon: Sun, roles: STAFF },
      { id: "ecosystem_marketplace", label: "Marketplace", icon: ShoppingBag },
      {
        id: "ai_engine",
        label: "AI tower",
        icon: Sparkles,
        // Mirrors /api/ai/overview.
        roles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER"],
      },
      {
        id: "national_network",
        label: "National network",
        icon: Globe2,
        roles: [...NETWORK_ROLES],
      },
      {
        id: "unite_energy",
        label: "Unite Energy",
        icon: Zap,
        roles: [...ENERGY_ROLES],
      },
    ],
  },
];

const VIEW_ROLES: Partial<Record<ViewMode, BackendRole[]>> = Object.fromEntries(
  GROUPS.flatMap((group) =>
    group.items
      .filter((item) => item.roles)
      .map((item) => [item.id, item.roles as BackendRole[]]),
  ),
);

/** Whether this role may open this hash view. Public marketing views are always allowed. */
export function canAccessView(
  view: ViewMode,
  role: BackendRole | undefined,
  extras?: { canProvisionPartners?: boolean },
): boolean {
  if (view === "unite_global") return canAccessView("national_network", role, extras);
  if (view === "users") {
    return role === "SUPER_ADMIN" || role === "ADMIN" || Boolean(extras?.canProvisionPartners);
  }
  const allowed = VIEW_ROLES[view];
  if (!allowed) return true;
  return Boolean(role && allowed.includes(role));
}

export function defaultViewForRole(role: BackendRole): ViewMode {
  if (role === "FRANCHISE_PARTNER") return "partner_app";
  return "crm";
}

/**
 * The signed-in application shell.
 *
 * A left rail replaces the old horizontal tab bar, which had fifteen destinations
 * competing in one row, no grouping, and enough items to overflow the viewport.
 */
export const AppShell: React.FC<{
  view: ViewMode;
  onNavigate: (view: ViewMode) => void;
  children: React.ReactNode;
}> = ({ view, onNavigate, children }) => {
  const { user, signOut } = useAuth();

  // Hide destinations this role cannot use. The API enforces the same boundaries; this
  // only stops people walking into a 403.
  const visibleGroups = React.useMemo(() => {
    const role = user?.role;
    const mayPeople =
      role === "SUPER_ADMIN" ||
      role === "ADMIN" ||
      Boolean(user?.canProvisionPartners);
    return GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.id === "users") return mayPeople;
        return !item.roles || (role && item.roles.includes(role));
      }),
    })).filter((group) => group.items.length > 0);
  }, [user?.role, user?.canProvisionPartners]);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const [securityOpen, setSecurityOpen] = useState(false);

  // Close the mobile drawer whenever the route changes, or it covers the new page.
  useEffect(() => setMobileOpen(false), [view]);

  const groups = visibleGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.label.toLowerCase().includes(filter.trim().toLowerCase()),
      ),
    }))
    .filter((group) => group.items.length > 0);

  const current = GROUPS.flatMap((g) => g.items).find((i) => i.id === view);

  const rail = (
    <nav
      aria-label="Main"
      className="flex h-full flex-col border-r border-[var(--line)] bg-[var(--surface)]"
      style={{ width: collapsed ? 64 : "var(--sidebar-w)" }}
    >
      {/* Brand */}
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-[var(--line)] px-3">
        {!collapsed && (
          <img
            src="/unitelogo.png"
            alt="Unite Solar"
            width={400}
            height={138}
            className="h-6 w-auto"
          />
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="ml-auto hidden rounded-md p-1.5 text-[var(--ink-4)] transition-colors hover:bg-[var(--surface-inset)] hover:text-[var(--ink-2)] lg:block"
        >
          {collapsed ? (
            <PanelLeft className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Filter */}
      {!collapsed && (
        <div className="px-3 pt-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-4)]"
              aria-hidden="true"
            />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Jump to…"
              aria-label="Filter navigation"
              className="h-8 w-full rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--surface-2)] pl-8 pr-2 text-[12.5px] text-[var(--ink)] placeholder:text-[var(--ink-4)] focus:border-[var(--navy-100)] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Groups */}
      <div className="scroll-slim flex-1 overflow-y-auto px-2 py-3">
        {groups.map((group) => (
          <div key={group.heading} className="mb-4 last:mb-0">
            {!collapsed && <p className="eyebrow mb-1 px-2">{group.heading}</p>}
            <ul className="flex flex-col gap-px">
              {group.items.map((item) => {
                const active = item.id === view;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => onNavigate(item.id)}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      className={`group relative flex w-full items-center gap-2.5 rounded-[var(--r-sm)] px-2 py-[7px] text-[13px] transition-colors ${
                        active
                          ? "bg-[var(--navy-50)] font-medium text-[var(--navy)]"
                          : "text-[var(--ink-2)] hover:bg-[var(--surface-inset)]"
                      } ${collapsed ? "justify-center" : ""}`}
                    >
                      {/* The single orange mark in the chrome: it marks where you are. */}
                      {active && (
                        <span
                          className="absolute left-0 top-1/2 h-4 w-[2.5px] -translate-y-1/2 rounded-r bg-[var(--accent)]"
                          aria-hidden="true"
                        />
                      )}
                      <item.icon
                        className={`h-[15px] w-[15px] shrink-0 ${
                          active ? "text-[var(--navy)]" : "text-[var(--ink-4)]"
                        }`}
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                      {!collapsed && (
                        <>
                          <span className="truncate">{item.label}</span>
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Account */}
      <div className="shrink-0 border-t border-[var(--line)] p-2">
        <button
          onClick={() => onNavigate("presentation")}
          className={`mb-1 flex w-full items-center gap-2.5 rounded-[var(--r-sm)] px-2 py-[7px] text-[13px] text-[var(--ink-2)] transition-colors hover:bg-[var(--surface-inset)] ${
            collapsed ? "justify-center" : ""
          }`}
          title={collapsed ? "Public site" : undefined}
        >
          <ExternalLink
            className="h-[15px] w-[15px] shrink-0 text-[var(--ink-4)]"
            strokeWidth={1.9}
            aria-hidden="true"
          />
          {!collapsed && <span>Public site</span>}
        </button>

        {user && (
          <div
            className={`flex items-center gap-2 rounded-[var(--r-sm)] px-2 py-1.5 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--navy)] text-[10.5px] font-semibold text-white">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-medium leading-tight text-[var(--ink)]">
                    {user.name}
                  </span>
                  <span className="block truncate text-[10.5px] leading-tight text-[var(--ink-3)]">
                    {user.role.replace(/_/g, " ").toLowerCase()}
                  </span>
                </span>
                <button
                  onClick={() => setSecurityOpen(true)}
                  aria-label="Account security"
                  className="rounded p-1 text-[var(--ink-3)] transition-colors hover:bg-[var(--surface-inset)] hover:text-[var(--navy)]"
                >
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  onClick={() => void signOut()}
                  aria-label="Sign out"
                  className="rounded p-1 text-[var(--ink-3)] transition-colors hover:bg-[var(--surface-inset)] hover:text-[var(--bad)]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--ground)]">
      {/* Desktop rail */}
      <div className="hidden shrink-0 lg:block">{rail}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[var(--ink)]/30"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative h-full w-[var(--sidebar-w)]">{rail}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar: breadcrumb only. Navigation lives in the rail, so this stays quiet. */}
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-[var(--line)] bg-[var(--surface)] px-4">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="rounded-md p-1.5 text-[var(--ink-3)] hover:bg-[var(--surface-inset)] lg:hidden"
          >
            <PanelLeft className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-1.5"
          >
            <span className="text-[12.5px] text-[var(--ink-4)]">
              Unite Solar
            </span>
            <ChevronRight
              className="h-3.5 w-3.5 shrink-0 text-[var(--ink-4)]"
              aria-hidden="true"
            />
            <span
              data-testid="shell-breadcrumb"
              className="truncate text-[13px] font-medium text-[var(--ink)]"
            >
              {current?.label ?? "Overview"}
            </span>
          </nav>

          <div className="ml-auto flex items-center gap-1">
            {user && !user.mfaEnrolled && (
              <button
                type="button"
                onClick={() => setSecurityOpen(true)}
                className="hidden rounded-md px-2 py-1 text-[12px] text-[var(--ink-3)] hover:bg-[var(--surface-inset)] hover:text-[var(--navy)] sm:inline"
              >
                Add authenticator
              </button>
            )}
            <NotificationInbox />
          </div>
        </header>

        <main
          className="scroll-slim min-w-0 flex-1 overflow-y-auto"
          data-view={view}
        >
          {children}
        </main>
      </div>
      {securityOpen && <SecurityPanel onClose={() => setSecurityOpen(false)} />}
    </div>
  );
};
