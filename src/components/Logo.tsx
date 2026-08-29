import React from "react";

interface LogoProps {
  className?: string;
  /** "dark" is for placing the logo on a dark ground. */
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
}

const SIZES = {
  sm: "h-7",
  md: "h-9",
  lg: "h-14",
  xl: "h-20"
} as const;

/**
 * The official Unite Solar mark.
 *
 * This replaces a hand-drawn SVG approximation of the logo — a phyllotaxis dot spiral
 * plus a text wordmark — which never matched the real artwork. The real file is a
 * transparent PNG served from /unitelogo.png.
 *
 * The wordmark is navy (#072C53) on transparent, so on a dark ground it is inverted to
 * white rather than swapped for a different asset; the orange sunburst survives the
 * filter as a lighter tint, which reads correctly against dark navy.
 */
export const Logo: React.FC<LogoProps> = ({
  className = "",
  variant = "light",
  size = "md",
  showTagline = true
}) => {
  const isDark = variant === "dark";

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img
        src="/unitelogo.png"
        alt="Unite Solar"
        width={400}
        height={138}
        // 400x138 intrinsic. Width auto keeps the aspect ratio at every size.
        className={`${SIZES[size]} w-auto ${isDark ? "brightness-0 invert" : ""}`}
        // The logo is above the fold on the landing page and the login screen.
        loading="eager"
        decoding="async"
      />

      {showTagline && (
        <span
          className={`hidden border-l pl-3 text-[11px] font-semibold leading-tight tracking-wide sm:block ${
            isDark ? "border-white/25 text-slate-300" : "border-slate-200 text-[var(--ink-3)]"
          }`}
        >
          Franchise
          <br />
          Network
        </span>
      )}
    </div>
  );
};
