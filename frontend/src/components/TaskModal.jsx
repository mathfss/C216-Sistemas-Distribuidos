import { useEffect, useState } from "react";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "../constants/tasks";
import {
  UI_ALERT_ERROR,
  UI_BACKDROP,
  UI_BTN_PRIMARY,
  UI_BTN_SECONDARY,
  UI_CHIP_INPUT,
  UI_CHIP_SELECT,
  UI_FIELD_ERROR,
  UI_INPUT,
  UI_LABEL,
  UI_MODAL_SURFACE,
} from "../styles/ui";
import { DESCRIPTION_MAX_LENGTH, validateTask } from "../validation";

const PRIORITY_FLAG_COLOR = {
  urgent: "text-rose-400",
  high: "text-amber-400",
  medium: "text-sky-400",
  low: "text-emerald-400",
};

function Spinner() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="h-3.5 w-3.5 animate-spin"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
      <path
        d="M14 8a6 6 0 0 0-6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SelectChevron() {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 text-zinc-500"
    >
      <path d="m3 4.5 3 3 3-3" />
    </svg>
  );
}

function formatDateTime(isoString) {
  if (!isoString) return null;
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function loadNotes(taskId) {
  if (!taskId || typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`taskflow:notes:${taskId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveNotes(taskId, notes) {
  if (!taskId || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `taskflow:notes:${taskId}`,
      JSON.stringify(notes),
    );
  } catch {
    // Ignora erro de quota ou ambiente sem localStorage
  }
}

function StatusMiniIcon({ status }) {
  if (status === "done") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="h-3.5 w-3.5 shrink-0 text-[#6E7BF2]"
      >
        <circle cx="8" cy="8" r="6" fill="currentColor" />
        <path
          d="m5.4 8.2 1.7 1.7 3.5-3.7"
          stroke="#12131a"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (status === "in_progress") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="h-3.5 w-3.5 shrink-0 text-amber-400"
      >
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M8 2.5a5.5 5.5 0 0 1 0 11Z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="h-3.5 w-3.5 shrink-0 text-zinc-400"
    >
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function TaskModal({
  task = null,
  allTasks = [],
  onSubmit,
  onSelectTask,
  onDelete,
  onClose,
}) {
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

  const [relatedOpen, setRelatedOpen] = useState(true);
  const [notes, setNotes] = useState(() => loadNotes(task?.id));
  const [noteDraft, setNoteDraft] = useState("");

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

  function handleAddNote() {
    const trimmed = noteDraft.trim();
    if (!trimmed || !task?.id) return;
    const nextNotes = [
      ...notes,
      {
        id: Date.now(),
        text: trimmed,
        createdAt: new Date().toISOString(),
      },
    ];
    setNotes(nextNotes);
    saveNotes(task.id, nextNotes);
    setNoteDraft("");
  }

  if (!isEditing) {
    const flagColor = PRIORITY_FLAG_COLOR[priority] ?? "text-zinc-400";

    return (
      <div className={`${UI_BACKDROP} flex items-center justify-center p-4`}>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
          className={`${UI_MODAL_SURFACE} w-full max-w-2xl overflow-hidden`}
        >
          <div className="flex items-center justify-between border-b border-[#242536] px-5 py-3">
            <div className="flex items-center gap-2 text-xs">
              <h2
                id="task-modal-title"
                className="rounded-md bg-[#222334] px-2 py-0.5 font-medium text-zinc-100"
              >
                Nova tarefa
              </h2>
              <span className="text-[#7C7C96]">na coluna Pendente</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Fechar"
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 disabled:opacity-50"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-3.5 px-5 py-4">
              {submitError && (
                <p role="alert" className={UI_ALERT_ERROR}>
                  {submitError}
                </p>
              )}

              <div className="space-y-1">
                <label htmlFor="task-title" className="sr-only">
                  Título
                </label>
                <input
                  id="task-title"
                  type="text"
                  placeholder="Título da tarefa..."
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    setSubmitError("");
                  }}
                  disabled={isSubmitting}
                  aria-invalid={errors.title ? "true" : "false"}
                  aria-describedby={
                    errors.title ? "task-title-error" : undefined
                  }
                  className="w-full rounded-lg border border-[#28293D] bg-[#10111A] px-3.5 py-2.5 text-base font-medium text-white placeholder:text-[#5E5E78] transition-colors hover:border-[#363752] focus:border-[#7C6AF7]/70 focus:ring-2 focus:ring-[#7C6AF7]/20 focus:outline-none disabled:opacity-50"
                />
                {errors.title && (
                  <p
                    id="task-title-error"
                    role="alert"
                    className={UI_FIELD_ERROR}
                  >
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <label htmlFor="task-priority" className="sr-only">
                    Prioridade
                  </label>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 ${flagColor}`}
                  >
                    <path d="M3.5 2.5v11M3.5 3h8l-1.5 2.75L11.5 8.5h-8" />
                  </svg>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(event) => {
                      setPriority(event.target.value);
                      setSubmitError("");
                    }}
                    disabled={isSubmitting}
                    className={UI_CHIP_SELECT}
                  >
                    {TASK_PRIORITIES.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <SelectChevron />
                </div>

                <div className="relative">
                  <label htmlFor="task-category" className="sr-only">
                    Categoria
                  </label>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                  >
                    <path d="M2.5 8.2V3.5a1 1 0 0 1 1-1h4.7l5.3 5.3a1 1 0 0 1 0 1.4l-4.3 4.3a1 1 0 0 1-1.4 0L2.5 8.2Z" />
                    <circle
                      cx="5.5"
                      cy="5.5"
                      r="0.7"
                      fill="currentColor"
                      stroke="none"
                    />
                  </svg>
                  <select
                    id="task-category"
                    value={category}
                    onChange={(event) => {
                      setCategory(event.target.value);
                      setSubmitError("");
                    }}
                    disabled={isSubmitting}
                    className={UI_CHIP_SELECT}
                  >
                    {TASK_CATEGORIES.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <SelectChevron />
                </div>

                <div className="flex items-center gap-1">
                  <label htmlFor="task-due-date" className="sr-only">
                    Data limite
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
                    className={`${UI_CHIP_INPUT} ${
                      priority === "urgent" && !dueDate
                        ? "border-rose-400/40"
                        : ""
                    }`}
                  />
                  {dueDate && (
                    <button
                      type="button"
                      onClick={() => setDueDate("")}
                      disabled={isSubmitting}
                      aria-label="Limpar data limite"
                      title="Limpar data"
                      className="flex h-8 w-7 items-center justify-center rounded-md border border-[#2B2C42] bg-[#1D1E2C] text-xs text-zinc-400 transition-colors hover:text-rose-300 disabled:opacity-50"
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className="relative">
                  <label htmlFor="task-hours" className="sr-only">
                    Horas estimadas
                  </label>
                  <input
                    id="task-hours"
                    type="number"
                    min={1}
                    max={200}
                    placeholder="Horas"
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
                    className={`${UI_CHIP_INPUT} w-24`}
                  />
                </div>
              </div>

              {(errors.due_date || errors.estimated_hours) && (
                <div className="space-y-1">
                  {errors.due_date && (
                    <p
                      id="task-due-date-error"
                      role="alert"
                      className={UI_FIELD_ERROR}
                    >
                      {errors.due_date}
                    </p>
                  )}
                  {errors.estimated_hours && (
                    <p
                      id="task-hours-error"
                      role="alert"
                      className={UI_FIELD_ERROR}
                    >
                      {errors.estimated_hours}
                    </p>
                  )}
                </div>
              )}

              <div className="overflow-hidden rounded-lg border border-[#28293D] bg-[#10111A] focus-within:border-[#7C6AF7]/70 focus-within:ring-2 focus-within:ring-[#7C6AF7]/20">
                <div className="flex items-center justify-between border-b border-[#202133] bg-[#141521] px-3 py-1.5 text-[11px] text-[#7C7C96]">
                  <label
                    htmlFor="task-description"
                    className="font-medium text-zinc-300"
                  >
                    Descrição
                  </label>
                  <span className="tabular-nums text-[#666680]">
                    {description.length}/{DESCRIPTION_MAX_LENGTH}
                  </span>
                </div>
                <textarea
                  id="task-description"
                  rows={4}
                  placeholder="Digite os detalhes ou critérios de aceite..."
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
                  className="w-full resize-none bg-transparent px-3.5 py-2.5 text-[13px] leading-relaxed text-zinc-200 placeholder:text-[#5E5E78] focus:outline-none disabled:opacity-50"
                />
              </div>
              {errors.description && (
                <p
                  id="task-description-error"
                  role="alert"
                  className={UI_FIELD_ERROR}
                >
                  {errors.description}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#242536] bg-[#12131C] px-5 py-3">
              <span className="text-[11px] text-[#666680]">
                {priority === "urgent"
                  ? "Prazo obrigatório para prioridade urgente"
                  : "Pressione Esc para cancelar"}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className={UI_BTN_SECONDARY}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={UI_BTN_PRIMARY}
                >
                  {isSubmitting && <Spinner />}
                  <span>{isSubmitting ? "Salvando..." : "Criar tarefa"}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const relatedTasks = allTasks.filter(
    (item) => item.id !== task.id && item.category === category,
  );
  const createdLabel = formatDateTime(task.created_at);
  const updatedLabel = formatDateTime(task.updated_at);

  return (
    <div className={`${UI_BACKDROP} flex justify-end`}>
      <button
        type="button"
        aria-label="Fechar painel ao clicar fora"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
        className="flex-1 cursor-default"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="flex h-full w-full max-w-4xl flex-col border-l border-[#292A3D] bg-[#14151F] text-zinc-100 shadow-2xl"
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#242536] px-5">
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded bg-[#222334] px-2 py-0.5 font-medium text-zinc-200">
              {CATEGORY_LABELS[category] ?? category}
            </span>
            <span aria-hidden="true" className="text-zinc-600">
              ›
            </span>
            <span className="font-mono font-medium text-zinc-100">
              TF-{task.id}
            </span>
            <h2 id="task-modal-title" className="sr-only">
              Editar tarefa TF-{task.id}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(task)}
                disabled={isSubmitting}
                className="rounded-md px-2.5 py-1 text-xs font-medium text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
              >
                Excluir
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Fechar"
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 disabled:opacity-50"
            >
              ×
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row">
            <div className="flex-1 space-y-6 p-6 sm:p-8 lg:overflow-y-auto">
              {submitError && (
                <p role="alert" className={UI_ALERT_ERROR}>
                  {submitError}
                </p>
              )}

              <div className="space-y-2">
                <label htmlFor="task-title" className="sr-only">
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
                  aria-describedby={
                    errors.title ? "task-title-error" : undefined
                  }
                  className="w-full rounded-lg border border-transparent bg-transparent px-1 py-1 font-display text-2xl font-semibold tracking-tight text-white transition-colors hover:border-[#28293D] focus:border-[#7C6AF7]/70 focus:bg-[#10111A] focus:px-2.5 focus:ring-2 focus:ring-[#7C6AF7]/20 focus:outline-none disabled:opacity-50"
                />
                {errors.title && (
                  <p
                    id="task-title-error"
                    role="alert"
                    className={UI_FIELD_ERROR}
                  >
                    {errors.title}
                  </p>
                )}

                <label htmlFor="task-description" className="sr-only">
                  Descrição
                </label>
                <textarea
                  id="task-description"
                  rows={4}
                  placeholder="Adicione uma descrição detalhada ou critérios de aceite..."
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
                  className="w-full resize-y rounded-lg border border-transparent bg-transparent px-1 py-1.5 text-sm leading-relaxed text-zinc-300 placeholder:text-[#5E5E78] transition-colors hover:border-[#28293D] focus:border-[#7C6AF7]/70 focus:bg-[#10111A] focus:px-3 focus:ring-2 focus:ring-[#7C6AF7]/20 focus:outline-none disabled:opacity-50"
                />
                {errors.description && (
                  <p
                    id="task-description-error"
                    role="alert"
                    className={UI_FIELD_ERROR}
                  >
                    {errors.description}
                  </p>
                )}
              </div>

              <section
                aria-label="Tarefas relacionadas"
                className="border-t border-[#242536] pt-5"
              >
                <button
                  type="button"
                  onClick={() => setRelatedOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200"
                >
                  <span aria-hidden="true">{relatedOpen ? "▾" : "▸"}</span>
                  <span>
                    Relacionadas em {CATEGORY_LABELS[category] ?? category} (
                    {relatedTasks.length})
                  </span>
                </button>

                {relatedOpen && (
                  <div className="mt-3">
                    {relatedTasks.length === 0 ? (
                      <p className="text-xs text-[#7C7C96]">
                        Nenhuma outra tarefa nesta categoria no momento.
                      </p>
                    ) : (
                      <div className="divide-y divide-white/[0.05] overflow-hidden rounded-lg border border-[#242536] bg-[#181926]">
                        {relatedTasks.slice(0, 4).map((related) => (
                          <button
                            key={related.id}
                            type="button"
                            onClick={() => onSelectTask?.(related)}
                            className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs transition-colors hover:bg-white/[0.04]"
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <StatusMiniIcon status={related.status} />
                              <span className="truncate font-medium text-zinc-200">
                                {related.title}
                              </span>
                            </span>
                            <span className="shrink-0 font-mono text-[11px] text-zinc-500">
                              TF-{related.id}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>

              <section
                aria-label="Atividade e comentários"
                className="space-y-4 border-t border-[#242536] pt-5"
              >
                <h3 className="text-xs font-semibold tracking-wide text-zinc-300">
                  Atividade
                </h3>

                <div className="space-y-3 text-xs text-zinc-400">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#7C6AF7]/30 bg-[#7C6AF7]/15 text-[10px] font-semibold text-[#C4BAFF]"
                    >
                      TF
                    </span>
                    <p>
                      <span className="font-medium text-zinc-200">
                        TaskFlow
                      </span>{" "}
                      registrou a tarefa{" "}
                      <span className="font-mono text-zinc-300">
                        TF-{task.id}
                      </span>
                      {createdLabel ? ` · ${createdLabel}` : ""}
                    </p>
                  </div>

                  {updatedLabel && updatedLabel !== createdLabel && (
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] text-[10px] font-semibold text-zinc-300"
                      >
                        ↻
                      </span>
                      <p>
                        Status atual{" "}
                        <span className="font-medium text-zinc-200">
                          {STATUS_LABELS[task.status] ?? task.status}
                        </span>{" "}
                        · atualizado em {updatedLabel}
                      </p>
                    </div>
                  )}

                  {notes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-lg border border-[#242536] bg-[#181926] p-3"
                    >
                      <div className="flex items-center justify-between text-[11px] text-zinc-500">
                        <span className="font-medium text-zinc-300">
                          Nota da equipe
                        </span>
                        <span>{formatDateTime(note.createdAt)}</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                        {note.text}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border border-[#28293D] bg-[#10111A] p-2.5 focus-within:border-[#7C6AF7]/70 focus-within:ring-2 focus-within:ring-[#7C6AF7]/20">
                  <label htmlFor="task-note-input" className="sr-only">
                    Adicionar comentário
                  </label>
                  <textarea
                    id="task-note-input"
                    rows={2}
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    placeholder="Escreva um comentário ou atualização de progresso..."
                    className="w-full resize-none bg-transparent text-xs text-zinc-200 placeholder:text-[#5E5E78] focus:outline-none"
                  />
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleAddNote}
                      disabled={!noteDraft.trim()}
                      className={UI_BTN_SECONDARY}
                    >
                      Comentar
                    </button>
                  </div>
                </div>
              </section>
            </div>

            <aside
              aria-label="Propriedades editáveis"
              className="w-full shrink-0 space-y-4 border-t border-[#242536] bg-[#10111A] p-5 lg:w-72 lg:overflow-y-auto lg:border-t-0 lg:border-l"
            >
              <p className="text-[11px] font-semibold tracking-wider text-[#6B6B85] uppercase">
                Propriedades
              </p>

              <div className="space-y-1.5">
                <label htmlFor="task-status" className={UI_LABEL}>
                  Status
                </label>
                <div className="relative">
                  <select
                    id="task-status"
                    value={status}
                    onChange={(event) => {
                      setStatus(event.target.value);
                      setSubmitError("");
                    }}
                    disabled={isSubmitting}
                    className={`${UI_INPUT} appearance-none pr-7`}
                  >
                    {TASK_STATUSES.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <SelectChevron />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="task-priority" className={UI_LABEL}>
                  Prioridade
                </label>
                <div className="relative">
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(event) => {
                      setPriority(event.target.value);
                      setSubmitError("");
                    }}
                    disabled={isSubmitting}
                    className={`${UI_INPUT} appearance-none pr-7`}
                  >
                    {TASK_PRIORITIES.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <SelectChevron />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="task-category" className={UI_LABEL}>
                  Categoria
                </label>
                <div className="relative">
                  <select
                    id="task-category"
                    value={category}
                    onChange={(event) => {
                      setCategory(event.target.value);
                      setSubmitError("");
                    }}
                    disabled={isSubmitting}
                    className={`${UI_INPUT} appearance-none pr-7`}
                  >
                    {TASK_CATEGORIES.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <SelectChevron />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="task-due-date" className={UI_LABEL}>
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
                  className={UI_INPUT}
                />
                {errors.due_date && (
                  <p
                    id="task-due-date-error"
                    role="alert"
                    className={UI_FIELD_ERROR}
                  >
                    {errors.due_date}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="task-hours" className={UI_LABEL}>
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
                  className={UI_INPUT}
                />
                {errors.estimated_hours && (
                  <p
                    id="task-hours-error"
                    role="alert"
                    className={UI_FIELD_ERROR}
                  >
                    {errors.estimated_hours}
                  </p>
                )}
              </div>
            </aside>
          </div>

          <div className="flex shrink-0 items-center justify-between border-t border-[#242536] bg-[#12131C] px-6 py-3">
            <span className="text-[11px] text-[#666680]">
              Pressione Esc para fechar
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className={UI_BTN_SECONDARY}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={UI_BTN_PRIMARY}
              >
                {isSubmitting && <Spinner />}
                <span>
                  {isSubmitting ? "Salvando..." : "Salvar alterações"}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
