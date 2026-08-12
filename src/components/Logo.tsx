import React, { useMemo } from "react";

interface LogoProps {
  className?: string;
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = "",
  variant = "light",
  size = "md",
  showTagline = true,
}) => {
  const sizeMap = {
    sm: "h-8",
    md: "h-11",
    lg: "h-16",
    xl: "h-24",
  };

  const textColor = variant === "dark" ? "text-white" : "text-slate-900";
  const subTextColor = variant === "dark" ? "text-slate-200" : "text-slate-900";

  // Pre-generate golden spiral (phyllotaxis) sunburst dots matching Unite Solar official logo
  const sunburstDots = useMemo(() => {
    const dots = [];
    const goldenAngle = 137.508 * (Math.PI / 180);
    const c = 5.2; // radius multiplier
    const minR = 16; // inner cutout
    const maxR = 58; // outer boundary

    let added = 0;
    for (let i = 1; added < 115 && i < 220; i++) {
      const r = c * Math.sqrt(i);
      if (r >= minR && r <= maxR) {
        const theta = i * goldenAngle;
        const cx = 70 + r * Math.cos(theta);
        const cy = 70 + r * Math.sin(theta);
        // Radius scales smoothly from inside to outside
        const dotR = 1.3 + ((r - minR) / (maxR - minR)) * 1.7;
        dots.push({ cx: cx.toFixed(2), cy: cy.toFixed(2), r: dotR.toFixed(2), id: i });
        added++;
      }
    }
    return dots;
  }, []);

  return (
    <div className={`inline-flex items-center gap-3 ${sizeMap[size]} ${className}`}>
      {/* Sunburst Phyllotaxis Dot Matrix Emblem */}
      <svg
        viewBox="0 0 140 140"
        className="h-full w-auto flex-shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g id="unite-sunburst">
          {sunburstDots.map((dot) => (
            <circle
              key={dot.id}
              cx={dot.cx}
              cy={dot.cy}
              r={dot.r}
              fill="#FF5D00"
            />
          ))}
        </g>
      </svg>

      {/* Brand Typography */}
      <div className="flex flex-col justify-center leading-none">
        <div className={`font-black tracking-tight text-2xl sm:text-3xl font-sans ${textColor} flex items-baseline`}>
          <span>un</span>
          <span className="relative inline-block mx-[0.5px]">
            <span className="opacity-0">i</span>
            {/* Custom orange dot i */}
            <span className="absolute inset-0 flex flex-col items-center justify-between">
              <span className="w-[6px] h-[6px] sm:w-[7px] sm:h-[7px] bg-[#FF5D00] rounded-full mt-[3px]"></span>
              <span className="w-[4px] h-[13px] sm:w-[4.5px] sm:h-[15px] bg-current rounded-xs mb-[1px]"></span>
            </span>
          </span>
          <span>te</span>
        </div>
        {showTagline && (
          <div className={`font-extrabold tracking-[0.38em] text-[10px] sm:text-xs uppercase font-sans ${subTextColor} mt-0.5 pl-0.5`}>
            SOLAR
          </div>
        )}
      </div>
    </div>
  );
};

