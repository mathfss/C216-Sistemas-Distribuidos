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
  low: "bg-slate-100 text-slate-700",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-800",
  urgent: "bg-red-100 text-red-700",
};

export const STATUS_STYLES = {
  pending: "bg-slate-100 text-slate-700",
  in_progress: "bg-sky-100 text-sky-800",
  done: "bg-emerald-100 text-emerald-800",
  canceled: "bg-rose-100 text-rose-700",
};
