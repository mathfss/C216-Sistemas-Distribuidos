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

export function TaskCard({ task }) {
  const overdue = isOverdue(task);
  const formattedDate = formatDueDate(task.due_date);

  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                PRIORITY_STYLES[task.priority] ?? "bg-slate-100 text-slate-700"
              }`}
            >
              {PRIORITY_LABELS[task.priority] ?? task.priority}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {CATEGORY_LABELS[task.category] ?? task.category}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                STATUS_STYLES[task.status] ?? "bg-slate-100 text-slate-700"
              }`}
            >
              {STATUS_LABELS[task.status] ?? task.status}
            </span>
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            {task.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          {task.estimated_hours !== null &&
            task.estimated_hours !== undefined && (
              <span>{task.estimated_hours}h estimadas</span>
            )}
          {formattedDate && (
            <span className={overdue ? "font-semibold text-red-700" : ""}>
              Prazo: {formattedDate}
              {overdue ? " (Atrasada)" : ""}
            </span>
          )}
        </div>
      </div>

      {task.description && (
        <p className="mt-2 text-sm text-slate-600">{task.description}</p>
      )}
    </li>
  );
}
