import { CATEGORY_LABELS } from "../constants/tasks";

export const CATEGORY_THEME = {
  backend: {
    code: "BE",
    iconColor: "text-[#A79BFF]",
    dot: "bg-[#8B7CFF]",
    bar: "bg-[#8B7CFF]",
    pill: "border-[#7C6AF7]/28 bg-[#7C6AF7]/14 text-[#C4BAFF]",
    surface: "border-[#7C6AF7]/30 bg-[#7C6AF7]/14 text-[#B4A8FF]",
  },
  frontend: {
    code: "FE",
    iconColor: "text-sky-400",
    dot: "bg-sky-400",
    bar: "bg-sky-400",
    pill: "border-sky-400/25 bg-sky-500/12 text-sky-300",
    surface: "border-sky-400/30 bg-sky-500/14 text-sky-300",
  },
  devops: {
    code: "DO",
    iconColor: "text-[#34E0AF]",
    dot: "bg-[#34E0AF]",
    bar: "bg-[#34E0AF]",
    pill: "border-[#2DD4A4]/25 bg-[#2DD4A4]/12 text-[#6EE7C8]",
    surface: "border-[#2DD4A4]/30 bg-[#2DD4A4]/14 text-[#34E0AF]",
  },
  database: {
    code: "DB",
    iconColor: "text-amber-400",
    dot: "bg-amber-400",
    bar: "bg-amber-400",
    pill: "border-amber-400/25 bg-amber-500/12 text-amber-300",
    surface: "border-amber-400/30 bg-amber-500/14 text-amber-300",
  },
  design: {
    code: "DS",
    iconColor: "text-pink-400",
    dot: "bg-pink-400",
    bar: "bg-pink-400",
    pill: "border-pink-400/25 bg-pink-500/12 text-pink-300",
    surface: "border-pink-400/30 bg-pink-500/14 text-pink-300",
  },
  docs: {
    code: "DC",
    iconColor: "text-slate-300",
    dot: "bg-slate-400",
    bar: "bg-slate-400",
    pill: "border-slate-400/25 bg-slate-500/14 text-slate-200",
    surface: "border-slate-400/30 bg-slate-500/16 text-slate-200",
  },
};

export function getCategoryTheme(category) {
  return CATEGORY_THEME[category] ?? CATEGORY_THEME.backend;
}

export function CategoryIcon({
  category,
  className = "h-3.5 w-3.5 shrink-0",
  colored = true,
}) {
  const theme = getCategoryTheme(category);
  const colorCls = colored ? theme.iconColor : "";

  if (category === "backend") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`${className} ${colorCls}`}
      >
        <rect x="2.25" y="2.75" width="11.5" height="4.25" rx="1.25" />
        <rect x="2.25" y="9" width="11.5" height="4.25" rx="1.25" />
        <circle
          cx="4.75"
          cy="4.88"
          r="0.65"
          fill="currentColor"
          stroke="none"
        />
        <circle
          cx="4.75"
          cy="11.12"
          r="0.65"
          fill="currentColor"
          stroke="none"
        />
        <path d="M8.5 4.88h3M8.5 11.12h3" />
      </svg>
    );
  }

  if (category === "frontend") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`${className} ${colorCls}`}
      >
        <rect x="2" y="2.75" width="12" height="10.5" rx="1.75" />
        <path d="M2 5.75h12" />
        <path d="M6 5.75v7.5" />
      </svg>
    );
  }

  if (category === "devops") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`${className} ${colorCls}`}
      >
        <path d="M8 2.1 13.1 5v6L8 13.9 2.9 11V5L8 2.1Z" />
        <path d="M2.9 5 8 7.9 13.1 5" />
        <path d="M8 7.9v6" />
      </svg>
    );
  }

  if (category === "database") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`${className} ${colorCls}`}
      >
        <ellipse cx="8" cy="4.25" rx="5" ry="2" />
        <path d="M3 4.25v7.5c0 1.1 2.24 2 5 2s5-.9 5-2v-7.5" />
        <path d="M3 8c0 1.1 2.24 2 5 2s5-.9 5-2" />
      </svg>
    );
  }

  if (category === "design") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`${className} ${colorCls}`}
      >
        <path d="M9.5 2.5 13.5 6.5 7 13l-4.5 1 1-4.5 6-7Z" />
        <path d="M8 4l4 4" />
        <circle cx="7.4" cy="8.6" r="0.7" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`${className} ${colorCls}`}
    >
      <path d="M4 2.25h5.25L12.75 5.75v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10.5a1 1 0 0 1 1-1Z" />
      <path d="M9 2.25v3.75h3.75" />
      <path d="M5.5 9h5M5.5 11.5h3.5" />
    </svg>
  );
}

const BOX_SIZES = {
  xs: { box: "h-5 w-5", icon: "h-3 w-3" },
  sm: { box: "h-7 w-7", icon: "h-3.5 w-3.5" },
  md: { box: "h-8 w-8", icon: "h-4 w-4" },
};

export function CategoryIconBox({
  category,
  size = "sm",
  rounded = "lg",
  className = "",
}) {
  const theme = getCategoryTheme(category);
  const dims = BOX_SIZES[size] ?? BOX_SIZES.sm;
  const radiusCls = rounded === "full" ? "rounded-full" : "rounded-lg";

  return (
    <span
      aria-hidden="true"
      title={CATEGORY_LABELS[category] ?? category}
      className={`inline-flex shrink-0 items-center justify-center border ${radiusCls} ${dims.box} ${theme.surface} ${className}`}
    >
      <CategoryIcon category={category} className={dims.icon} colored={false} />
    </span>
  );
}

export function CategoryPill({ category, lowercase = false, className = "" }) {
  const theme = getCategoryTheme(category);
  const label = CATEGORY_LABELS[category] ?? category;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[10.5px] font-medium whitespace-nowrap ${theme.pill} ${className}`}
    >
      <CategoryIcon
        category={category}
        className="h-3 w-3 shrink-0"
        colored={false}
      />
      <span>{lowercase ? label.toLowerCase() : label}</span>
    </span>
  );
}
