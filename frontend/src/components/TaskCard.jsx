import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  PRIORITY_STYLES,
  STATUS_LABELS,
  STATUS_STYLES,
} from "../constants/tasks";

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

  return (
    <li className="rounded-lg border border-white/[0.07] bg-[#141518] p-4 transition-colors hover:border-white/[0.12]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                PRIORITY_STYLES[task.priority] ??
                "border border-white/[0.08] bg-white/[0.04] text-zinc-400"
              }`}
            >
              {PRIORITY_LABELS[task.priority] ?? task.priority}
            </span>
            <span className="rounded border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[11px] font-medium text-zinc-400">
              {CATEGORY_LABELS[task.category] ?? task.category}
            </span>
            <span
              className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                STATUS_STYLES[task.status] ??
                "border border-white/[0.08] bg-white/[0.04] text-zinc-300"
              }`}
            >
              {STATUS_LABELS[task.status] ?? task.status}
            </span>
          </div>
          <h3 className="text-[14px] font-medium text-zinc-100">
            {task.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums text-zinc-500">
          {task.estimated_hours !== null &&
            task.estimated_hours !== undefined && (
              <span>{task.estimated_hours}h estimadas</span>
            )}
          {formattedDate && (
            <span className={overdue ? "font-medium text-red-400" : ""}>
              Prazo: {formattedDate}
              {overdue ? " (Atrasada)" : ""}
            </span>
          )}
        </div>
      </div>

      {task.description && (
        <p className="mt-2 text-[13px] leading-relaxed text-zinc-400">
          {task.description}
        </p>
      )}

      <div className="mt-3.5 flex flex-wrap justify-end gap-2 border-t border-white/[0.06] pt-3">
        {onStatusChange && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onStatusChange(task.id, quickAction.nextStatus)}
            className="rounded-md border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-400/15 disabled:opacity-50"
          >
            {isBusy ? "Atualizando..." : quickAction.label}
          </button>
        )}
        {onEdit && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onEdit(task)}
            className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-zinc-100 disabled:opacity-50"
          >
            Editar
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onDelete(task)}
            className="rounded-md border border-red-400/20 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/15 disabled:opacity-50"
          >
            Excluir
          </button>
        )}
      </div>
    </li>
  );
}
