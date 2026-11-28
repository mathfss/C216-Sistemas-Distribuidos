import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "../constants/tasks";

const CATEGORY_TAG_STYLES = {
  backend: {
    pill: "bg-[#7C6AF7]/15 text-[#B4A8FF]",
    avatar: "bg-[#7C6AF7]/20 text-[#C4BAFF] border-[#7C6AF7]/30",
    code: "BE",
  },
  frontend: {
    pill: "bg-sky-500/15 text-sky-300",
    avatar: "bg-sky-500/20 text-sky-300 border-sky-400/30",
    code: "FE",
  },
  devops: {
    pill: "bg-emerald-500/15 text-emerald-300",
    avatar: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30",
    code: "DO",
  },
  database: {
    pill: "bg-amber-500/15 text-amber-300",
    avatar: "bg-amber-500/20 text-amber-300 border-amber-400/30",
    code: "DB",
  },
  design: {
    pill: "bg-violet-500/15 text-violet-300",
    avatar: "bg-violet-500/20 text-violet-300 border-violet-400/30",
    code: "DS",
  },
  docs: {
    pill: "bg-zinc-500/15 text-zinc-300",
    avatar: "bg-zinc-500/20 text-zinc-300 border-zinc-400/30",
    code: "DC",
  },
};

const PRIORITY_BADGE_STYLES = {
  urgent: "border-rose-400/30 bg-rose-500/12 text-rose-300",
  high: "border-amber-400/25 bg-amber-500/10 text-amber-300",
  medium: "border-white/[0.1] bg-white/[0.04] text-zinc-300",
  low: "border-white/[0.08] bg-white/[0.02] text-zinc-400",
};

const MONTHS_PT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

function formatCompactDate(isoDate) {
  if (!isoDate) return null;
  const [, month, day] = isoDate.split("-");
  const monthLabel = MONTHS_PT[Number(month) - 1] ?? month;
  return `${day} ${monthLabel}`;
}

function isOverdue(task) {
  if (!task.due_date) return false;
  if (task.status === "done" || task.status === "canceled") return false;
  const today = new Date().toISOString().slice(0, 10);
  return task.due_date < today;
}

function getQuickStatusAction(status) {
  if (status === "pending") {
    return { label: "Iniciar", nextStatus: "in_progress" };
  }
  if (status === "in_progress") {
    return { label: "Concluir", nextStatus: "done" };
  }
  return { label: "Reabrir", nextStatus: "pending" };
}

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onDragStart,
  onDragEnd,
  isDragging = false,
  isBusy = false,
}) {
  const overdue = isOverdue(task);
  const formattedDate = formatCompactDate(task.due_date);
  const quickAction = getQuickStatusAction(task.status);
  const cat = CATEGORY_TAG_STYLES[task.category] ?? CATEGORY_TAG_STYLES.backend;
  const priorityStyle =
    PRIORITY_BADGE_STYLES[task.priority] ?? PRIORITY_BADGE_STYLES.medium;

  return (
    <li
      draggable={!isBusy && Boolean(onStatusChange)}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", String(task.id));
        event.dataTransfer.effectAllowed = "move";
        onDragStart?.(task.id);
      }}
      onDragEnd={() => onDragEnd?.()}
      className={`group rounded-lg border border-[#232336] bg-[#141420] p-3 transition-all hover:border-[#363654] hover:bg-[#171726] ${
        onStatusChange ? "cursor-grab active:cursor-grabbing" : ""
      } ${isDragging ? "scale-[0.98] border-[#7C6AF7]/60 opacity-45" : ""}`}
    >
      <span className="sr-only">
        {STATUS_LABELS[task.status] ?? task.status}
      </span>

      <h3 className="text-[13px] leading-snug font-medium text-zinc-100">
        {onEdit ? (
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="text-left transition-colors hover:text-[#B4A8FF]"
          >
            {task.title}
          </button>
        ) : (
          task.title
        )}
      </h3>

      {task.description && (
        <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-[#7C7C96]">
          {task.description}
        </p>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span
          className={`rounded px-1.5 py-0.5 text-[10.5px] font-medium ${cat.pill}`}
        >
          {(CATEGORY_LABELS[task.category] ?? task.category).toLowerCase()}
        </span>
        {formattedDate && (
          <span
            className={`text-[10.5px] tabular-nums ${
              overdue ? "font-medium text-rose-400" : "text-[#6B6B85]"
            }`}
          >
            {formattedDate}
            {overdue ? " · atrasada" : ""}
          </span>
        )}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] tabular-nums text-[#6B6B85]">
            TF-{task.id}
          </span>
          <span
            className={`rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${priorityStyle}`}
          >
            {PRIORITY_LABELS[task.priority] ?? task.priority}
          </span>
          {task.estimated_hours !== null &&
            task.estimated_hours !== undefined && (
              <span className="inline-flex items-center gap-1 text-[10.5px] tabular-nums text-[#6B6B85]">
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-3 w-3"
                >
                  <circle cx="8" cy="8" r="5.5" />
                  <path d="M8 5v3l2 1.2" />
                </svg>
                {task.estimated_hours}h
              </span>
            )}
        </div>

        <span
          aria-hidden="true"
          title={CATEGORY_LABELS[task.category] ?? task.category}
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[9px] font-semibold ${cat.avatar}`}
        >
          {cat.code}
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-1.5 border-t border-[#1E1E2E] pt-2 opacity-80 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
        {onStatusChange && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onStatusChange(task.id, quickAction.nextStatus)}
            className="rounded border border-[#2DD4A4]/25 bg-[#2DD4A4]/10 px-2 py-0.5 text-[10.5px] font-medium text-[#34E0AF] transition-colors hover:bg-[#2DD4A4]/20 disabled:opacity-50"
          >
            {isBusy ? "..." : quickAction.label}
          </button>
        )}
        {onEdit && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onEdit(task)}
            className="rounded border border-[#2A2A3E] bg-[#191927] px-2 py-0.5 text-[10.5px] font-medium text-zinc-300 transition-colors hover:border-[#3E3E5A] hover:text-white disabled:opacity-50"
          >
            Editar
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onDelete(task)}
            className="rounded border border-rose-400/20 bg-rose-500/10 px-2 py-0.5 text-[10.5px] font-medium text-rose-300 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
          >
            Excluir
          </button>
        )}
      </div>
    </li>
  );
}
