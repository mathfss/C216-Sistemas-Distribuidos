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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="w-full max-w-lg rounded-lg border border-white/[0.1] bg-[#141518] p-5 text-zinc-100"
      >
        <div className="mb-4 flex items-center justify-between border-b border-white/[0.06] pb-3">
          <h2
            id="task-modal-title"
            className="text-base font-semibold text-zinc-100"
          >
            {isEditing ? "Editar tarefa" : "Nova tarefa"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Fechar"
            className="rounded-md px-2 py-1 text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100 disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          {submitError && (
            <p
              role="alert"
              className="rounded-md border border-red-400/25 bg-red-500/10 p-3 text-xs text-red-300"
            >
              {submitError}
            </p>
          )}

          <div className="space-y-1">
            <label
              htmlFor="task-title"
              className="block text-xs font-medium text-zinc-300"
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
              className="w-full rounded-md border border-white/[0.08] bg-[#0f1012] px-3 py-2 text-[13px] text-zinc-100 focus:border-white/20 focus:outline-none disabled:opacity-50"
            />
            {errors.title && (
              <p
                id="task-title-error"
                role="alert"
                className="text-xs text-red-400"
              >
                {errors.title}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="task-description"
              className="block text-xs font-medium text-zinc-300"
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
              className="w-full rounded-md border border-white/[0.08] bg-[#0f1012] px-3 py-2 text-[13px] text-zinc-100 focus:border-white/20 focus:outline-none disabled:opacity-50"
            />
            {errors.description && (
              <p
                id="task-description-error"
                role="alert"
                className="text-xs text-red-400"
              >
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="task-category"
                className="block text-xs font-medium text-zinc-300"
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
                className="w-full rounded-md border border-white/[0.08] bg-[#0f1012] px-3 py-2 text-[13px] text-zinc-100 focus:border-white/20 focus:outline-none disabled:opacity-50"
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
                className="block text-xs font-medium text-zinc-300"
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
                className="w-full rounded-md border border-white/[0.08] bg-[#0f1012] px-3 py-2 text-[13px] text-zinc-100 focus:border-white/20 focus:outline-none disabled:opacity-50"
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
                className="block text-xs font-medium text-zinc-300"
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
                className="w-full rounded-md border border-white/[0.08] bg-[#0f1012] px-3 py-2 text-[13px] text-zinc-100 focus:border-white/20 focus:outline-none disabled:opacity-50"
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
                className="block text-xs font-medium text-zinc-300"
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
                className="w-full rounded-md border border-white/[0.08] bg-[#0f1012] px-3 py-2 text-[13px] text-zinc-100 focus:border-white/20 focus:outline-none disabled:opacity-50"
              />
              {errors.due_date && (
                <p
                  id="task-due-date-error"
                  role="alert"
                  className="text-xs text-red-400"
                >
                  {errors.due_date}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="task-hours"
                className="block text-xs font-medium text-zinc-300"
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
                className="w-full rounded-md border border-white/[0.08] bg-[#0f1012] px-3 py-2 text-[13px] text-zinc-100 focus:border-white/20 focus:outline-none disabled:opacity-50"
              />
              {errors.estimated_hours && (
                <p
                  id="task-hours-error"
                  role="alert"
                  className="text-xs text-red-400"
                >
                  {errors.estimated_hours}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-white/[0.06] pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-md border border-white/[0.08] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-zinc-100 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-zinc-100 px-3.5 py-1.5 text-xs font-medium text-zinc-950 hover:bg-white disabled:opacity-50"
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
