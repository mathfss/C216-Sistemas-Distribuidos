import { useEffect, useState } from "react";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "../constants/tasks";
import { validateTask } from "../validation";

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
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
          className="w-full max-w-lg rounded-xl border border-[#27273A] bg-[#14151D] p-6 text-zinc-100 shadow-2xl"
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C6AF7] to-[#4F46E5] text-xs font-bold text-white"
              >
                T
              </span>
              <h2
                id="task-modal-title"
                className="font-display text-lg font-semibold text-white"
              >
                Nova tarefa
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Fechar"
              className="rounded-md px-2 py-1 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 disabled:opacity-50"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {submitError && (
              <p
                role="alert"
                className="rounded-lg border border-rose-400/25 bg-rose-500/10 p-3 text-xs text-rose-300"
              >
                {submitError}
              </p>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="task-category"
                className="block text-xs font-medium text-zinc-200"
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
                className="w-full rounded-lg border border-[#2A2A3E] bg-[#0F1016] px-3 py-2 text-[13px] text-zinc-100 focus:border-[#7C6AF7]/70 focus:outline-none disabled:opacity-50"
              >
                {TASK_CATEGORIES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="task-title"
                className="block text-xs font-medium text-zinc-200"
              >
                Título
              </label>
              <input
                id="task-title"
                type="text"
                placeholder="Ex.: Otimizar consultas do dashboard"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setSubmitError("");
                }}
                disabled={isSubmitting}
                aria-invalid={errors.title ? "true" : "false"}
                aria-describedby={errors.title ? "task-title-error" : undefined}
                className="w-full rounded-lg border border-[#2A2A3E] bg-[#0F1016] px-3 py-2 text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:border-[#7C6AF7]/70 focus:outline-none disabled:opacity-50"
              />
              {errors.title && (
                <p
                  id="task-title-error"
                  role="alert"
                  className="text-xs text-rose-400"
                >
                  {errors.title}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="task-description"
                  className="block text-xs font-medium text-zinc-200"
                >
                  Descrição
                </label>
                <span className="text-[11px] text-zinc-500">opcional</span>
              </div>
              <textarea
                id="task-description"
                rows={3}
                placeholder="Adicione detalhes ou critérios de aceite..."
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
                className="w-full rounded-lg border border-[#2A2A3E] bg-[#0F1016] px-3 py-2 text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:border-[#7C6AF7]/70 focus:outline-none disabled:opacity-50"
              />
              {errors.description && (
                <p
                  id="task-description-error"
                  role="alert"
                  className="text-xs text-rose-400"
                >
                  {errors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="task-priority"
                  className="block text-xs font-medium text-zinc-200"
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
                  className="w-full rounded-lg border border-[#2A2A3E] bg-[#0F1016] px-3 py-2 text-[13px] text-zinc-100 focus:border-[#7C6AF7]/70 focus:outline-none disabled:opacity-50"
                >
                  {TASK_PRIORITIES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="task-due-date"
                  className="block text-xs font-medium text-zinc-200"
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
                  className="w-full rounded-lg border border-[#2A2A3E] bg-[#0F1016] px-2.5 py-2 text-[13px] text-zinc-100 focus:border-[#7C6AF7]/70 focus:outline-none disabled:opacity-50"
                />
                {errors.due_date && (
                  <p
                    id="task-due-date-error"
                    role="alert"
                    className="text-xs text-rose-400"
                  >
                    {errors.due_date}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="task-hours"
                  className="block text-xs font-medium text-zinc-200"
                >
                  Horas estimadas
                </label>
                <input
                  id="task-hours"
                  type="number"
                  min={1}
                  max={200}
                  placeholder="Ex.: 4"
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
                  className="w-full rounded-lg border border-[#2A2A3E] bg-[#0F1016] px-3 py-2 text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:border-[#7C6AF7]/70 focus:outline-none disabled:opacity-50"
                />
                {errors.estimated_hours && (
                  <p
                    id="task-hours-error"
                    role="alert"
                    className="text-xs text-rose-400"
                  >
                    {errors.estimated_hours}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-white/[0.06] pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-lg border border-[#2A2A3E] bg-[#191A24] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-[#222332] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-[#2E9E6B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#34B37A] disabled:opacity-50"
              >
                {isSubmitting ? "Salvando..." : "Criar tarefa"}
              </button>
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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]">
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
        className="flex h-full w-full max-w-4xl flex-col border-l border-[#26263A] bg-[#12131A] text-zinc-100 shadow-2xl"
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/[0.06] px-5">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium text-zinc-300">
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
                <p
                  role="alert"
                  className="rounded-lg border border-rose-400/25 bg-rose-500/10 p-3 text-xs text-rose-300"
                >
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
                  className="w-full rounded-lg border border-transparent bg-transparent px-1 py-1 font-display text-2xl font-semibold tracking-tight text-white transition-colors hover:border-white/[0.08] focus:border-[#7C6AF7]/60 focus:bg-[#0F1016] focus:px-2.5 focus:outline-none disabled:opacity-50"
                />
                {errors.title && (
                  <p
                    id="task-title-error"
                    role="alert"
                    className="text-xs text-rose-400"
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
                  className="w-full resize-y rounded-lg border border-transparent bg-transparent px-1 py-1.5 text-sm leading-relaxed text-zinc-300 placeholder:text-zinc-600 transition-colors hover:border-white/[0.08] focus:border-[#7C6AF7]/60 focus:bg-[#0F1016] focus:px-3 focus:outline-none disabled:opacity-50"
                />
                {errors.description && (
                  <p
                    id="task-description-error"
                    role="alert"
                    className="text-xs text-rose-400"
                  >
                    {errors.description}
                  </p>
                )}
              </div>

              <section
                aria-label="Tarefas relacionadas"
                className="border-t border-white/[0.06] pt-5"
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
                      <p className="text-xs text-zinc-500">
                        Nenhuma outra tarefa nesta categoria no momento.
                      </p>
                    ) : (
                      <div className="divide-y divide-white/[0.05] overflow-hidden rounded-lg border border-white/[0.06] bg-[#161720]">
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
                className="space-y-4 border-t border-white/[0.06] pt-5"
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
                      className="rounded-lg border border-white/[0.07] bg-[#161720] p-3"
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

                <div className="rounded-lg border border-[#242436] bg-[#161720] p-2.5">
                  <label htmlFor="task-note-input" className="sr-only">
                    Adicionar comentário
                  </label>
                  <textarea
                    id="task-note-input"
                    rows={2}
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    placeholder="Escreva um comentário ou atualização de progresso..."
                    className="w-full resize-none bg-transparent text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none"
                  />
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleAddNote}
                      disabled={!noteDraft.trim()}
                      className="rounded-md border border-white/[0.1] bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:bg-white/[0.12] disabled:opacity-40"
                    >
                      Comentar
                    </button>
                  </div>
                </div>
              </section>
            </div>

            <aside
              aria-label="Propriedades editáveis"
              className="w-full shrink-0 space-y-4 border-t border-white/[0.06] bg-[#0F1016] p-5 lg:w-72 lg:overflow-y-auto lg:border-t-0 lg:border-l"
            >
              <p className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                Propriedades
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="task-status"
                  className="block text-xs font-medium text-zinc-400"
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
                  className="w-full rounded-lg border border-[#252538] bg-[#14151E] px-2.5 py-2 text-xs text-zinc-100 focus:border-[#7C6AF7]/70 focus:outline-none disabled:opacity-50"
                >
                  {TASK_STATUSES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="task-priority"
                  className="block text-xs font-medium text-zinc-400"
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
                  className="w-full rounded-lg border border-[#252538] bg-[#14151E] px-2.5 py-2 text-xs text-zinc-100 focus:border-[#7C6AF7]/70 focus:outline-none disabled:opacity-50"
                >
                  {TASK_PRIORITIES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="task-category"
                  className="block text-xs font-medium text-zinc-400"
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
                  className="w-full rounded-lg border border-[#252538] bg-[#14151E] px-2.5 py-2 text-xs text-zinc-100 focus:border-[#7C6AF7]/70 focus:outline-none disabled:opacity-50"
                >
                  {TASK_CATEGORIES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="task-due-date"
                  className="block text-xs font-medium text-zinc-400"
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
                  className="w-full rounded-lg border border-[#252538] bg-[#14151E] px-2.5 py-2 text-xs text-zinc-100 focus:border-[#7C6AF7]/70 focus:outline-none disabled:opacity-50"
                />
                {errors.due_date && (
                  <p
                    id="task-due-date-error"
                    role="alert"
                    className="text-xs text-rose-400"
                  >
                    {errors.due_date}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="task-hours"
                  className="block text-xs font-medium text-zinc-400"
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
                  className="w-full rounded-lg border border-[#252538] bg-[#14151E] px-2.5 py-2 text-xs text-zinc-100 focus:border-[#7C6AF7]/70 focus:outline-none disabled:opacity-50"
                />
                {errors.estimated_hours && (
                  <p
                    id="task-hours-error"
                    role="alert"
                    className="text-xs text-rose-400"
                  >
                    {errors.estimated_hours}
                  </p>
                )}
              </div>
            </aside>
          </div>

          <div className="flex shrink-0 items-center justify-between border-t border-white/[0.06] bg-[#101118] px-6 py-3">
            <span className="text-[11px] text-zinc-500">
              Pressione Esc para fechar
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-lg border border-[#2A2A3E] bg-[#191A24] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-[#222332] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-[#2E9E6B] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#34B37A] disabled:opacity-50"
              >
                {isSubmitting ? "Salvando..." : "Salvar alterações"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
