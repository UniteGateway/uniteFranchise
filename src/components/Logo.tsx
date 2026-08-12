import React from "react";

interface LogoProps {
  className?: string;
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg" | "xl";
}

export const Logo: React.FC<LogoProps> = ({
  className = "",
  variant = "light",
  size = "md",
}) => {
  const sizeMap = {
    sm: "h-8",
    md: "h-11",
    lg: "h-16",
    xl: "h-24",
  };

  const textColor = variant === "dark" ? "text-white" : "text-slate-900";
  const subTextColor = variant === "dark" ? "text-slate-200" : "text-slate-900";

  return (
    <div className={`inline-flex items-center gap-3 ${sizeMap[size]} ${className}`}>
      {/* Sun Cluster Emblem matching Unite Solar original brand logo */}
      <svg
        viewBox="0 0 160 160"
        className="h-full w-auto flex-shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g id="unite-sun-cluster">
          {/* 10 Orange Dots in 5 Radial Pairs */}
          {/* Pair 1 - Top Right */}
          <circle cx="112" cy="52" r="13" fill="#FF5D00" />
          <circle cx="92" cy="40" r="13" fill="#FF5D00" />

          {/* Pair 2 - Right Mid */}
          <circle cx="128" cy="92" r="13" fill="#FF5D00" />
          <circle cx="106" cy="104" r="13" fill="#FF5D00" />

          {/* Pair 3 - Bottom Left */}
          <circle cx="80" cy="138" r="13" fill="#FF5D00" />
          <circle cx="58" cy="120" r="13" fill="#FF5D00" />

          {/* Pair 4 - Left Mid */}
          <circle cx="34" cy="84" r="13" fill="#FF5D00" />
          <circle cx="56" cy="72" r="13" fill="#FF5D00" />

          {/* Pair 5 - Top Left */}
          <circle cx="68" cy="30" r="13" fill="#FF5D00" />
          <circle cx="86" cy="18" r="13" fill="#FF5D00" />
        </g>
      </svg>

      {/* Brand Typography */}
      <div className="flex flex-col justify-center leading-none">
        <div className={`font-black tracking-tight text-2xl sm:text-3xl font-sans ${textColor} flex items-baseline`}>
          <span>un</span>
          <span className="relative inline-block">
            i
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-[#FF5D00] rounded-full"></span>
          </span>
          <span>te</span>
        </div>
        <div className={`font-bold tracking-[0.25em] text-xs sm:text-sm uppercase font-sans ${subTextColor} mt-0.5`}>
          SOLAR
        </div>
      </div>
    </div>
  );
};
