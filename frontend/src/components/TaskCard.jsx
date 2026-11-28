import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  PRIORITY_STYLES,
  STATUS_LABELS,
} from "../constants/tasks";

const CATEGORY_TEXT_COLORS = {
  backend: "text-[#9B8CFF]",
  frontend: "text-sky-400",
  devops: "text-pink-400",
  database: "text-amber-400",
  design: "text-violet-300",
  docs: "text-zinc-400",
};

function formatDueDate(isoDate) {
  if (!isoDate) return null;
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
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
  isBusy = false,
}) {
  const overdue = isOverdue(task);
  const formattedDate = formatDueDate(task.due_date);
  const quickAction = getQuickStatusAction(task.status);
  const categoryColor = CATEGORY_TEXT_COLORS[task.category] ?? "text-[#9B8CFF]";

  return (
    <li className="rounded-xl border border-[#242436] bg-[#151520] p-3 transition-colors hover:border-[#34344E]">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-[10px] font-semibold tracking-wider uppercase ${categoryColor}`}
        >
          {CATEGORY_LABELS[task.category] ?? task.category}
        </span>
        <span className="text-[10px] text-[#7C7C96]">
          {STATUS_LABELS[task.status] ?? task.status}
        </span>
      </div>

      <h3 className="mt-1.5 text-[13px] leading-snug font-medium text-zinc-100">
        {task.title}
      </h3>

      {task.description && (
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#7C7C96]">
          {task.description}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${
            PRIORITY_STYLES[task.priority] ??
            "border border-white/[0.08] bg-white/[0.04] text-zinc-400"
          }`}
        >
          {PRIORITY_LABELS[task.priority] ?? task.priority}
        </span>

        <div className="flex items-center gap-2 text-[11px] tabular-nums text-[#7C7C96]">
          {task.estimated_hours !== null &&
            task.estimated_hours !== undefined && (
              <span>{task.estimated_hours}h</span>
            )}
          {task.status === "done" ? (
            <span className="font-medium text-[#34E0AF]">✓ Concluída</span>
          ) : (
            formattedDate && (
              <span className={overdue ? "font-medium text-rose-400" : ""}>
                {formattedDate}
                {overdue ? " · Atrasada" : ""}
              </span>
            )
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap justify-end gap-1.5 border-t border-[#222234] pt-2.5">
        {onStatusChange && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onStatusChange(task.id, quickAction.nextStatus)}
            className="rounded-md border border-[#2DD4A4]/25 bg-[#2DD4A4]/10 px-2 py-1 text-[11px] font-medium text-[#34E0AF] transition-colors hover:bg-[#2DD4A4]/20 disabled:opacity-50"
          >
            {isBusy ? "Atualizando..." : quickAction.label}
          </button>
        )}
        {onEdit && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onEdit(task)}
            className="rounded-md border border-[#2A2A3E] bg-[#1A1A28] px-2 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:border-[#3E3E5A] hover:text-white disabled:opacity-50"
          >
            Editar
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onDelete(task)}
            className="rounded-md border border-rose-400/20 bg-rose-500/10 px-2 py-1 text-[11px] font-medium text-rose-300 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
          >
            Excluir
          </button>
        )}
      </div>
    </li>
  );
}
