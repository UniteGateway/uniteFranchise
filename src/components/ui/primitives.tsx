import React from "react";
import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react";

/**
 * Shared surface primitives for the internal tooling.
 *
 * House style: a soft neutral ground, white cards, 1px hairline borders instead of drop
 * shadows, restrained radii, and muted uppercase labels. Colour is spent on the brand
 * navy and a single orange accent; green and red are reserved for genuine
 * good/bad signalling and always ship with a text label, never colour alone.
 */

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  /** Removes the default padding, for cards whose body is a flush table. */
  flush?: boolean;
}> = ({ children, className = "", flush = false }) => (
  <section
    className={`rounded-[10px] border border-[var(--line)] bg-white ${
      flush ? "" : "p-5"
    } ${className}`}
  >
    {children}
  </section>
);

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, className = "" }) => (
  <div className={`flex items-start justify-between gap-4 ${className}`}>
    <div className="min-w-0">
      <h3 className="text-[15px] font-semibold leading-tight text-[var(--ink)]">{title}</h3>
      {subtitle && <p className="mt-0.5 text-[13px] text-[var(--ink-3)]">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

// ---------------------------------------------------------------------------
// Section heading
// ---------------------------------------------------------------------------

export const SectionHeading: React.FC<{
  children: React.ReactNode;
  action?: React.ReactNode;
}> = ({ children, action }) => (
  <div className="mb-3 flex items-center justify-between gap-4">
    <h2 className="text-[13px] font-semibold tracking-tight text-[var(--ink)]">{children}</h2>
    {action}
  </div>
);

// ---------------------------------------------------------------------------
// Icon tile — the small rounded glyph square used on stat cards
// ---------------------------------------------------------------------------

type Tone = "brand" | "accent" | "neutral" | "good" | "warning" | "critical";

const TILE_TONES: Record<Tone, string> = {
  brand: "bg-[var(--navy-100)] text-[var(--navy)]",
  accent: "bg-[var(--accent-weak)] text-[var(--warn)]",
  neutral: "bg-[var(--surface-inset)] text-[var(--ink-2)]",
  good: "bg-[var(--good-weak)] text-[var(--good)]",
  warning: "bg-[var(--warn-weak)] text-[var(--warn)]",
  critical: "bg-[var(--bad-weak)] text-[var(--bad)]"
};

export const IconTile: React.FC<{ icon: LucideIcon; tone?: Tone }> = ({
  icon: Icon,
  tone = "brand"
}) => (
  <span
    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${TILE_TONES[tone]}`}
  >
    <Icon className="h-[17px] w-[17px]" strokeWidth={2} aria-hidden="true" />
  </span>
);

// ---------------------------------------------------------------------------
// Stat tile — a hero number, which is the right form for a single value
// ---------------------------------------------------------------------------

export const StatTile: React.FC<{
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: Tone;
  /** Percentage change. Positive is not assumed to be good — see `invertDelta`. */
  delta?: number;
  deltaLabel?: string;
  /** For metrics where a rise is bad, such as time-to-decision. */
  invertDelta?: boolean;
  hint?: string;
}> = ({ label, value, icon, tone = "brand", delta, deltaLabel, invertDelta, hint }) => {
  const isUp = (delta ?? 0) >= 0;
  const isGood = invertDelta ? !isUp : isUp;
  const DeltaIcon = isUp ? ArrowUp : ArrowDown;

  return (
    <div className="rounded-[10px] border border-[var(--line)] bg-white p-4">
      <div className="flex items-center gap-2.5">
        <IconTile icon={icon} tone={tone} />
        <span className="truncate text-[13px] font-medium text-[var(--ink-2)]">{label}</span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <span className="numeral text-[32px] leading-none text-[var(--ink)]">
          {value}
        </span>

        {delta !== undefined && (
          <span
            className={`mb-0.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular ${
              isGood ? "bg-[var(--good-weak)] text-[var(--good)]" : "bg-[var(--bad-weak)] text-[var(--bad)]"
            }`}
          >
            <DeltaIcon className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
            {Math.abs(delta)}%
          </span>
        )}
      </div>

      {(hint || deltaLabel) && (
        <p className="mt-2 truncate text-[12px] text-[var(--ink-3)]">{hint ?? deltaLabel}</p>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Status pill — reserved colours, always with a text label
// ---------------------------------------------------------------------------

export type StatusTone = "good" | "warning" | "critical" | "neutral" | "info";

const STATUS_TONES: Record<StatusTone, string> = {
  good: "bg-[var(--good-weak)] text-[var(--good)] ring-[#bfe3d0]",
  warning: "bg-[var(--warn-weak)] text-[var(--warn)] ring-[#f5d9b4]",
  critical: "bg-[var(--bad-weak)] text-[var(--bad)] ring-[#f5c6c1]",
  neutral: "bg-[var(--surface-inset)] text-[var(--ink-2)] ring-[var(--line)]",
  info: "bg-[var(--navy-100)] text-[var(--navy-700)] ring-[#c3d6ea]"
};

export const StatusPill: React.FC<{ tone?: StatusTone; children: React.ReactNode }> = ({
  tone = "neutral",
  children
}) => (
  <span
    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-[11.5px] font-medium ring-1 ring-inset ${STATUS_TONES[tone]}`}
  >
    <span
      className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-70"
      aria-hidden="true"
    />
    {children}
  </span>
);

// ---------------------------------------------------------------------------
// Buttons
// ---------------------------------------------------------------------------

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "ghost";
    icon?: LucideIcon;
  }
> = ({ variant = "secondary", icon: Icon, children, className = "", ...rest }) => {
  const styles = {
    primary: "bg-[var(--navy)] text-white hover:bg-[var(--navy-700)] border-transparent",
    secondary: "bg-white text-[var(--ink)] hover:bg-[var(--surface-2)] border-[var(--line-strong)]",
    ghost: "bg-transparent text-[var(--ink-2)] hover:bg-[#eeeeec] border-transparent"
  }[variant];

  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${styles} ${className}`}
      {...rest}
    >
      {Icon && <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />}
      {children}
    </button>
  );
};

// ---------------------------------------------------------------------------
// Segmented control — the filter row above the content
// ---------------------------------------------------------------------------

export function Segmented<T extends string>({
  options,
  value,
  onChange
}: {
  options: Array<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="tablist"
      className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--line)] bg-white p-0.5"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-[13px] font-medium transition-colors ${
              active
                ? "bg-[var(--surface-inset)] text-[var(--ink)]"
                : "text-[var(--ink-3)] hover:text-[var(--ink)]"
            }`}
          >
            {option.label}
            {option.count !== undefined && (
              <span
                className={`tabular rounded px-1 text-[11px] ${
                  active ? "bg-white text-[var(--ink-2)]" : "text-[var(--ink-4)]"
                }`}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

/** Shared spinner for lazy modules and in-view fetches. `aria-busy` is the probe/wait hook. */
export const ModuleLoading: React.FC<{ label?: string }> = ({
  label = "Loading",
}) => (
  <div
    className="flex min-h-[60vh] items-center justify-center"
    role="status"
    aria-busy="true"
    aria-live="polite"
    aria-label={label}
  >
    <div
      className="h-8 w-8 animate-spin rounded-full border-[3px] border-[var(--line)] border-t-[var(--navy)]"
      aria-hidden="true"
    />
    <span className="sr-only">{label}</span>
  </div>
);

export const Pager: React.FC<{
  page: number;
  pages: number;
  total: number;
  onPage: (page: number) => void;
}> = ({ page, pages, total, onPage }) => (
  <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-[12.5px] text-[var(--ink-3)]">
    <span className="tabular">
      {total.toLocaleString("en-IN")} total
      {pages > 1 ? ` · page ${page} of ${pages}` : ""}
    </span>
    {pages > 1 && (
      <div className="flex gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1 text-[12px] font-medium text-[var(--ink)] disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1 text-[12px] font-medium text-[var(--ink)] disabled:opacity-40"
        >
          Next
        </button>
      </div>
    )}
  </div>
);

export const EmptyState: React.FC<{
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
    <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-inset)] text-[var(--ink-3)]">
      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
    </span>
    <p className="text-[14px] font-medium text-[var(--ink)]">{title}</p>
    <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-[var(--ink-3)]">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

// ---------------------------------------------------------------------------
// Ordered funnel bar — a sequential single-hue ramp, because pipeline stages are
// ordered rather than categorical. Every stage is directly labelled, so identity is
// never carried by colour alone.
// ---------------------------------------------------------------------------

// Darkest at the top of the funnel, lightening as volume falls away. Monotonic in
// lightness, which is the correctness condition for a sequential ramp.
const FUNNEL_RAMP = ["var(--navy)", "#164a7d", "#2f6497", "#5386b6", "var(--navy-100)", "#b8cee4"];

export const FunnelBars: React.FC<{
  stages: Array<{ label: string; value: number }>;
}> = ({ stages }) => {
  const max = Math.max(1, ...stages.map((s) => s.value));

  return (
    <ul className="flex flex-col gap-2.5">
      {stages.map((stage, index) => (
        <li key={stage.label} className="grid grid-cols-[130px_minmax(0,1fr)_44px] items-center gap-3">
          <span className="truncate text-[12.5px] text-[var(--ink-2)]">{stage.label}</span>
          <span className="h-[18px] w-full overflow-hidden rounded-[4px] bg-[var(--surface-inset)]">
            {/* A zero stage draws no bar at all. A minimum-width stub would read as a
                small non-zero quantity, which is exactly the wrong thing to say. */}
            {stage.value > 0 && (
              <span
                className="block h-full rounded-[4px] transition-[width] duration-500"
                style={{
                  width: `${Math.max(3, (stage.value / max) * 100)}%`,
                  background: FUNNEL_RAMP[Math.min(index, FUNNEL_RAMP.length - 1)]
                }}
              />
            )}
          </span>
          <span
            className={`tabular text-right text-[12.5px] font-semibold ${
              stage.value > 0 ? "text-[var(--ink)]" : "text-[var(--ink-4)]"
            }`}
          >
            {stage.value}
          </span>
        </li>
      ))}
    </ul>
  );
};

/**
 * In-app confirmation dialog.
 *
 * Replaces window.confirm(), which renders unstyled OS chrome, blocks the whole tab, and
 * cannot be themed or made accessible. This traps focus, closes on Escape and on a
 * backdrop click, and returns focus to whatever opened it.
 */
export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  onConfirm,
  onCancel
}) => {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const confirmRef = React.useRef<HTMLButtonElement>(null);
  // Whatever had focus before opening, so it can be restored on close.
  const opener = React.useRef<Element | null>(null);

  React.useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    confirmRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCancel();
        return;
      }
      if (e.key !== "Tab") return;

      // Focus must not escape the dialog while it is open.
      const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(10,26,43,0.42)] px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby={description ? "confirm-description" : undefined}
        className="w-full max-w-[420px] rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_16px_48px_rgba(10,26,43,0.18)]"
      >
        <h2 id="confirm-title" className="text-[15px] font-semibold text-[var(--ink)]">
          {title}
        </h2>
        {description && (
          <p id="confirm-description" className="mt-2 text-[13.5px] leading-relaxed text-[var(--ink-3)]">
            {description}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={onCancel}>{cancelLabel}</Button>
          <button
            ref={confirmRef}
            onClick={onConfirm}
            className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-transparent px-3 py-1.5 text-[13px] font-medium text-white transition-colors ${
              tone === "danger"
                ? "bg-[var(--bad)] hover:brightness-110"
                : "bg-[var(--navy)] hover:bg-[var(--navy-700)]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
