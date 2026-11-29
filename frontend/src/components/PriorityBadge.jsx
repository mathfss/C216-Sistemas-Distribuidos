import { PRIORITY_LABELS } from "../constants/tasks";

export const PRIORITY_THEME = {
  urgent: {
    iconColor: "text-rose-400",
    mutedBar: "text-rose-400/25",
    surface: "border-rose-400/30 bg-rose-500/14 text-rose-400",
    pill: "border-rose-400/30 bg-rose-500/12 text-rose-300",
    bar: "bg-rose-400",
  },
  high: {
    iconColor: "text-amber-400",
    mutedBar: "text-amber-400/25",
    surface: "border-amber-400/30 bg-amber-500/14 text-amber-400",
    pill: "border-amber-400/25 bg-amber-500/12 text-amber-300",
    bar: "bg-amber-400",
  },
  medium: {
    iconColor: "text-[#A79BFF]",
    mutedBar: "text-[#8B7CFF]/25",
    surface: "border-[#7C6AF7]/30 bg-[#7C6AF7]/14 text-[#A79BFF]",
    pill: "border-[#7C6AF7]/25 bg-[#7C6AF7]/12 text-[#C4BAFF]",
    bar: "bg-[#8B7CFF]",
  },
  low: {
    iconColor: "text-[#34E0AF]",
    mutedBar: "text-[#34E0AF]/25",
    surface: "border-[#2DD4A4]/30 bg-[#2DD4A4]/14 text-[#34E0AF]",
    pill: "border-[#2DD4A4]/25 bg-[#2DD4A4]/10 text-[#6EE7C8]",
    bar: "bg-[#34E0AF]",
  },
};

export function getPriorityTheme(priority) {
  return PRIORITY_THEME[priority] ?? PRIORITY_THEME.medium;
}

export function PriorityIcon({ priority, className = "h-3.5 w-3.5 shrink-0" }) {
  const theme = getPriorityTheme(priority);

  if (priority === "urgent") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className={`${className} ${theme.iconColor}`}
      >
        <rect
          x="2"
          y="2"
          width="12"
          height="12"
          rx="2.75"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path
          d="M8 5v3.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="8" cy="11" r="0.9" fill="currentColor" />
      </svg>
    );
  }

  const litBars = priority === "high" ? 3 : priority === "medium" ? 2 : 1;

  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2.2"
        y="9.5"
        width="2.6"
        height="4"
        rx="0.7"
        className={litBars >= 1 ? theme.iconColor : theme.mutedBar}
      />
      <rect
        x="6.7"
        y="6.4"
        width="2.6"
        height="7.1"
        rx="0.7"
        className={litBars >= 2 ? theme.iconColor : theme.mutedBar}
      />
      <rect
        x="11.2"
        y="3.2"
        width="2.6"
        height="10.3"
        rx="0.7"
        className={litBars >= 3 ? theme.iconColor : theme.mutedBar}
      />
    </svg>
  );
}

const BOX_SIZES = {
  xs: { box: "h-5 w-5", icon: "h-3 w-3" },
  sm: { box: "h-7 w-7", icon: "h-3.5 w-3.5" },
  md: { box: "h-8 w-8", icon: "h-4 w-4" },
};

export function PriorityIconBox({ priority, size = "sm", className = "" }) {
  const theme = getPriorityTheme(priority);
  const dims = BOX_SIZES[size] ?? BOX_SIZES.sm;

  return (
    <span
      aria-hidden="true"
      title={PRIORITY_LABELS[priority] ?? priority}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg border ${dims.box} ${theme.surface} ${className}`}
    >
      <PriorityIcon priority={priority} className={dims.icon} />
    </span>
  );
}

export function PriorityPill({ priority, className = "" }) {
  const theme = getPriorityTheme(priority);
  const label = PRIORITY_LABELS[priority] ?? priority;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10.5px] font-medium whitespace-nowrap ${theme.pill} ${className}`}
    >
      <PriorityIcon priority={priority} className="h-3 w-3 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
