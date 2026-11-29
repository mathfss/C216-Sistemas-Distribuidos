export const TASK_CATEGORIES = [
  { value: "backend", label: "Backend" },
  { value: "frontend", label: "Frontend" },
  { value: "devops", label: "DevOps" },
  { value: "database", label: "Banco de Dados" },
  { value: "design", label: "Design" },
  { value: "docs", label: "Documentação" },
];

export const TASK_PRIORITIES = [
  { value: "low", label: "Baixa" },
  { value: "medium", label: "Média" },
  { value: "high", label: "Alta" },
  { value: "urgent", label: "Urgente" },
];

export const TASK_STATUSES = [
  { value: "pending", label: "Pendente" },
  { value: "in_progress", label: "Em progresso" },
  { value: "done", label: "Concluída" },
  { value: "canceled", label: "Cancelada" },
];

export const CATEGORY_LABELS = Object.fromEntries(
  TASK_CATEGORIES.map(({ value, label }) => [value, label]),
);

export const PRIORITY_LABELS = Object.fromEntries(
  TASK_PRIORITIES.map(({ value, label }) => [value, label]),
);

export const STATUS_LABELS = Object.fromEntries(
  TASK_STATUSES.map(({ value, label }) => [value, label]),
);

export const PRIORITY_STYLES = {
  low: "border border-white/[0.08] bg-white/[0.04] text-zinc-400",
  medium: "border border-sky-400/20 bg-sky-400/10 text-sky-300",
  high: "border border-amber-400/20 bg-amber-400/10 text-amber-300",
  urgent: "border border-red-400/25 bg-red-500/15 text-red-300",
};

export const STATUS_STYLES = {
  pending: "border border-white/[0.08] bg-white/[0.04] text-zinc-300",
  in_progress: "border border-amber-400/20 bg-amber-400/10 text-amber-300",
  done: "border border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  canceled: "border border-rose-400/20 bg-rose-400/10 text-rose-300",
};
