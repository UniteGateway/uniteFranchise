import React, { useEffect, useState } from "react";
import { ViewMode } from "../types";
import { Menu, X, ArrowRight, Phone } from "lucide-react";
import { useAuth } from "../lib/authContext";

/**
 * Public site header.
 *
 * The header this replaces put fifteen destinations in a single horizontal row, which
 * overflowed the viewport on any laptop — the right-hand items were simply cut off — and
 * mixed prospect-facing pages with internal tooling in the same strip. A prospect needs
 * five links and one call to action; everything internal now lives behind sign-in, in the
 * application shell.
 */

const LINKS: Array<{ id: ViewMode; label: string }> = [
  { id: "presentation", label: "Overview" },
  { id: "benefits", label: "Investment" },
  { id: "products", label: "Products" },
  { id: "territories", label: "Districts" },
  { id: "calculator", label: "Calculator" }
];

export const SiteHeader: React.FC<{
  view: ViewMode;
  onNavigate: (view: ViewMode) => void;
}> = ({ view, onNavigate }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [view]);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-[var(--surface)]/90 backdrop-blur-md transition-colors ${
        scrolled ? "border-[var(--line)]" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-6 px-4 sm:px-6">
        <button
          onClick={() => onNavigate("presentation")}
          aria-label="Unite Solar home"
          className="shrink-0"
        >
          <img
            src="/unitelogo.png"
            alt="Unite Solar"
            width={400}
            height={138}
            className="h-7 w-auto"
          />
        </button>

        {/* Five destinations, so nothing has to be truncated or scrolled. */}
        <nav aria-label="Site" className="hidden flex-1 items-center gap-1 md:flex">
          {LINKS.map((link) => {
            const active = link.id === view;
            return (
              <button
                key={link.id}
                onClick={() => onNavigate(link.id)}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-[var(--r-sm)] px-3 py-1.5 text-[13.5px] transition-colors ${
                  active
                    ? "text-[var(--navy)]"
                    : "text-[var(--ink-2)] hover:text-[var(--navy)]"
                }`}
              >
                {link.label}
                {active && (
                  <span
                    className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <a
            href="tel:+919667660773"
            className="hidden items-center gap-1.5 rounded-[var(--r-sm)] px-2.5 py-1.5 text-[13px] text-[var(--ink-2)] transition-colors hover:text-[var(--navy)] lg:inline-flex"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            96676 60773
          </a>

          <button
            onClick={() => onNavigate("crm")}
            className="hidden rounded-[var(--r-sm)] border border-[var(--line-strong)] px-3 py-1.5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-inset)] sm:block"
          >
            {user ? "Dashboard" : "Sign in"}
          </button>

          <button
            onClick={() => onNavigate("apply")}
            className="group inline-flex items-center gap-1.5 rounded-[var(--r-sm)] bg-[var(--cta)] px-3.5 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[var(--orange-600,#d96410)]"
          >
            Apply
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>

          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="rounded-md p-1.5 text-[var(--ink-2)] hover:bg-[var(--surface-inset)] md:hidden"
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Site"
          className="border-t border-[var(--line)] bg-[var(--surface)] px-4 py-2 md:hidden"
        >
          {LINKS.map((link) => (
            <button
              key={link.id}
              onClick={() => onNavigate(link.id)}
              className={`block w-full rounded-[var(--r-sm)] px-3 py-2 text-left text-[14px] ${
                link.id === view
                  ? "bg-[var(--navy-50)] font-medium text-[var(--navy)]"
                  : "text-[var(--ink-2)]"
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};
