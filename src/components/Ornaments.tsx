import React from "react";

export const CrestEmblem: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="32" cy="32" r="28" stroke="url(#goldGrad)" strokeWidth="1.2" strokeOpacity="0.55" />
    <circle cx="32" cy="32" r="22" stroke="url(#goldGrad)" strokeWidth="0.75" strokeDasharray="2 3" strokeOpacity="0.45" />
    <path
      d="M32 7L36.5 27.5L57 32L36.5 36.5L32 57L27.5 36.5L7 32L27.5 27.5L32 7Z"
      fill="url(#goldGrad)"
      fillOpacity="0.14"
      stroke="url(#goldGrad)"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="32" r="4.5" fill="url(#goldGrad)" />
    <defs>
      <linearGradient id="goldGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F7E39C" />
        <stop offset="0.5" stopColor="#D4AF37" />
        <stop offset="1" stopColor="#9E7F28" />
      </linearGradient>
    </defs>
  </svg>
);

export const GoldDivider: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D4AF37]/40 to-[#D4AF37]/60" />
    <span className="text-[10px] text-[#D4AF37] tracking-widest">✦</span>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D4AF37]/40 to-[#D4AF37]/60" />
  </div>
);

export const CardCorners: React.FC<{ accent?: "gold" | "emerald" | "crimson" }> = ({
  accent = "gold",
}) => {
  const colorClass =
    accent === "emerald"
      ? "border-emerald-400/60"
      : accent === "crimson"
      ? "border-rose-400/60"
      : "border-[#D4AF37]/45";

  return (
    <>
      <span
        className={`pointer-events-none absolute top-3 left-3 w-3.5 h-3.5 border-t border-l transition-colors duration-300 ${colorClass}`}
      />
      <span
        className={`pointer-events-none absolute top-3 right-3 w-3.5 h-3.5 border-t border-r transition-colors duration-300 ${colorClass}`}
      />
      <span
        className={`pointer-events-none absolute bottom-3 left-3 w-3.5 h-3.5 border-b border-l transition-colors duration-300 ${colorClass}`}
      />
      <span
        className={`pointer-events-none absolute bottom-3 right-3 w-3.5 h-3.5 border-b border-r transition-colors duration-300 ${colorClass}`}
      />
    </>
  );
};
