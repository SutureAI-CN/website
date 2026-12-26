import React from "react";

export function ScoreRing({ score = 74, max = 100, size = 76, strokeWidth = 6 }) {
  const rawMax = Number(max);
  const safeMax = Number.isFinite(rawMax) && rawMax > 0 ? rawMax : 100;
  const rawScore = Number(score);
  const safeScore = Number.isFinite(rawScore) ? rawScore : 0;
  const clamped = Math.max(0, Math.min(safeMax, safeScore));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / safeMax);

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={`${clamped} / ${safeMax}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e8e3d8"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#4f69c2"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-xl font-semibold tracking-tight text-ink">{clamped}</span>
        <span className="mt-0.5 font-mono text-[10px] text-ink-muted">/{safeMax}</span>
      </div>
    </div>
  );
}

export function SutureRule({ className = "" }) {
  return (
    <svg
      viewBox="0 0 180 18"
      fill="none"
      className={`h-4 w-36 text-brand/45 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M4 9 C 48 6, 132 12, 176 9"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {[28, 56, 84, 112, 140].map((x) => (
        <line
          key={x}
          x1={x - 3}
          y1="4"
          x2={x + 3}
          y2="14"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

export function DomainIcon({ name, className = "h-5 w-5" }) {
  const shared = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.75",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };

  switch (name) {
    case "timeline":
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.2 2" />
        </svg>
      );
    case "rubric":
      return (
        <svg {...shared}>
          <path d="M4 19h16" />
          <path d="M7 15V9" />
          <path d="M12 15V5" />
          <path d="M17 15v-4" />
        </svg>
      );
    case "review":
      return (
        <svg {...shared}>
          <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
          <path d="M9.2 12.2l2 2 3.8-4.2" />
        </svg>
      );
    case "capture":
      return (
        <svg {...shared}>
          <rect x="3" y="6" width="14" height="12" rx="2.5" />
          <path d="M17 10l4-2.5v9L17 14" />
        </svg>
      );
    case "scoring":
      return (
        <svg {...shared}>
          <path d="M4 14l4-4 4 3 4-6 4 4" />
          <path d="M4 19h16" />
        </svg>
      );
    case "loop":
    default:
      return (
        <svg {...shared}>
          <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" />
          <path d="M4 4v4h4" />
          <path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" />
          <path d="M20 20v-4h-4" />
        </svg>
      );
  }
}
