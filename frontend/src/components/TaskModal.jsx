import { useEffect, useState } from "react";
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "../constants/tasks";
import { validateTask } from "../validation";

export function TaskModal({ task = null, onSubmit, onClose }) {
  const isEditing = Boolean(task);

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [category, setCategory] = useState(task?.category ?? "backend");
  const [priority, setPriority] = useState(task?.priority ?? "medium");
  const [status, setStatus] = useState(task?.status ?? "pending");
  const [dueDate, setDueDate] = useState(task?.due_date ?? "");
  const [estimatedHours, setEstimatedHours] = useState(
    task?.estimated_hours !== null && task?.estimated_hours !== undefined
      ? String(task.estimated_hours)
      : "",
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onClose]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    const payload = {
      title,
      description,
      category,
      priority,
      due_date: dueDate,
      estimated_hours: estimatedHours,
      ...(isEditing ? { status } : {}),
    };

    const result = validateTask(payload);
    setErrors(result.errors);
    if (Object.keys(result.errors).length > 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit(result.values);
      onClose();
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="task-modal-title"
            className="text-xl font-semibold text-slate-900"
          >
            {isEditing ? "Editar tarefa" : "Nova tarefa"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Fechar"
            className="rounded px-2 py-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {submitError && (
            <p
              role="alert"
              className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {submitError}
            </p>
          )}

          <div className="space-y-1">
            <label
              htmlFor="task-title"
              className="block text-sm font-medium text-slate-700"
            >
              Título
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setSubmitError("");
              }}
              disabled={isSubmitting}
              aria-invalid={errors.title ? "true" : "false"}
              aria-describedby={errors.title ? "task-title-error" : undefined}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
            />
            {errors.title && (
              <p
                id="task-title-error"
                role="alert"
                className="text-xs text-red-700"
              >
                {errors.title}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="task-description"
              className="block text-sm font-medium text-slate-700"
            >
              Descrição
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setSubmitError("");
              }}
              disabled={isSubmitting}
              aria-invalid={errors.description ? "true" : "false"}
              aria-describedby={
                errors.description ? "task-description-error" : undefined
              }
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
            />
            {errors.description && (
              <p
                id="task-description-error"
                role="alert"
                className="text-xs text-red-700"
              >
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="task-category"
                className="block text-sm font-medium text-slate-700"
              >
                Categoria
              </label>
              <select
                id="task-category"
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setSubmitError("");
                }}
                disabled={isSubmitting}
                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
              >
                {TASK_CATEGORIES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="task-priority"
                className="block text-sm font-medium text-slate-700"
              >
                Prioridade
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(event) => {
                  setPriority(event.target.value);
                  setSubmitError("");
                }}
                disabled={isSubmitting}
                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
              >
                {TASK_PRIORITIES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isEditing && (
            <div className="space-y-1">
              <label
                htmlFor="task-status"
                className="block text-sm font-medium text-slate-700"
              >
                Status
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setSubmitError("");
                }}
                disabled={isSubmitting}
                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
              >
                {TASK_STATUSES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="task-due-date"
                className="block text-sm font-medium text-slate-700"
              >
                Data limite{priority === "urgent" ? " *" : ""}
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(event) => {
                  setDueDate(event.target.value);
                  setSubmitError("");
                }}
                disabled={isSubmitting}
                aria-invalid={errors.due_date ? "true" : "false"}
                aria-describedby={
                  errors.due_date ? "task-due-date-error" : undefined
                }
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
              />
              {errors.due_date && (
                <p
                  id="task-due-date-error"
                  role="alert"
                  className="text-xs text-red-700"
                >
                  {errors.due_date}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="task-hours"
                className="block text-sm font-medium text-slate-700"
              >
                Horas estimadas
              </label>
              <input
                id="task-hours"
                type="number"
                min={1}
                max={200}
                value={estimatedHours}
                onChange={(event) => {
                  setEstimatedHours(event.target.value);
                  setSubmitError("");
                }}
                disabled={isSubmitting}
                aria-invalid={errors.estimated_hours ? "true" : "false"}
                aria-describedby={
                  errors.estimated_hours ? "task-hours-error" : undefined
                }
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
              />
              {errors.estimated_hours && (
                <p
                  id="task-hours-error"
                  role="alert"
                  className="text-xs text-red-700"
                >
                  {errors.estimated_hours}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting
                ? "Salvando..."
                : isEditing
                  ? "Salvar alterações"
                  : "Criar tarefa"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
