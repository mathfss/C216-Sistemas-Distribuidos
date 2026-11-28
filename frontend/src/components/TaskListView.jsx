import { useMemo, useState } from "react";
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "../constants/tasks";
import { CategoryIcon, CategoryIconBox, CategoryPill } from "./CategoryBadge";
import { PriorityIcon } from "./PriorityBadge";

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

const STATUS_GROUPS = [
  { key: "in_progress", label: "Em progresso" },
  { key: "pending", label: "Pendente" },
  { key: "done", label: "Concluída" },
  { key: "canceled", label: "Cancelada" },
];

const PRIORITY_GROUPS = [
  { key: "urgent", label: "Urgente" },
  { key: "high", label: "Alta" },
  { key: "medium", label: "Média" },
  { key: "low", label: "Baixa" },
];

const CATEGORY_GROUPS = [
  { key: "backend", label: "Backend" },
  { key: "frontend", label: "Frontend" },
  { key: "devops", label: "DevOps" },
  { key: "database", label: "Banco de Dados" },
  { key: "design", label: "Design" },
  { key: "docs", label: "Documentação" },
];

function formatCompactDate(isoDate) {
  if (!isoDate) return "—";
  const [, month, day] = isoDate.split("-");
  const monthIndex = Number(month) - 1;
  const monthLabel = MONTHS_PT[monthIndex] ?? month;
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

function PriorityGlyph({ priority }) {
  return <PriorityIcon priority={priority} className="h-3.5 w-3.5 shrink-0" />;
}

function StatusGlyph({ status }) {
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
          stroke="#0f1012"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (status === "canceled") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="h-3.5 w-3.5 shrink-0 text-zinc-500"
      >
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="m6 6 4 4m0-4-4 4"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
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

function GroupHeaderIcon({ groupBy, groupKey }) {
  if (groupBy === "status") return <StatusGlyph status={groupKey} />;
  if (groupBy === "priority") return <PriorityGlyph priority={groupKey} />;
  return <CategoryIcon category={groupKey} className="h-3.5 w-3.5 shrink-0" />;
}

function ProgressCurve({ summary }) {
  const total = summary?.total ?? 0;
  const started = summary?.by_status?.in_progress ?? 0;
  const completed = summary?.by_status?.done ?? 0;
  const startedPct = total > 0 ? Math.round((started / total) * 100) : 0;
  const completedPct = Math.round(summary?.completion_rate ?? 0);

  const doneY = Math.max(14, 58 - Math.round((completedPct / 100) * 44));
  const startedY = Math.max(
    18,
    58 - Math.round(((started + completed) / Math.max(total, 1)) * 40),
  );

  return (
    <div className="space-y-3 border-t border-white/[0.06] pt-4">
      <p className="text-[11px] font-medium text-zinc-400">Progresso</p>

      <div className="grid grid-cols-3 gap-2 text-[11px]">
        <div>
          <span className="flex items-center gap-1.5 text-zinc-500">
            <span className="h-1.5 w-1.5 rounded-xs bg-zinc-500" />
            Escopo
          </span>
          <p className="mt-0.5 font-medium tabular-nums text-zinc-200">
            {total}
          </p>
        </div>
        <div>
          <span className="flex items-center gap-1.5 text-zinc-500">
            <span className="h-1.5 w-1.5 rounded-xs bg-amber-400" />
            Iniciadas
          </span>
          <p className="mt-0.5 font-medium tabular-nums text-zinc-200">
            {started} <span className="text-zinc-500">· {startedPct}%</span>
          </p>
        </div>
        <div>
          <span className="flex items-center gap-1.5 text-zinc-500">
            <span className="h-1.5 w-1.5 rounded-xs bg-[#6E7BF2]" />
            Feitas
          </span>
          <p className="mt-0.5 font-medium tabular-nums text-zinc-200">
            {completed} <span className="text-zinc-500">· {completedPct}%</span>
          </p>
        </div>
      </div>

      <svg
        viewBox="0 0 220 68"
        fill="none"
        aria-hidden="true"
        className="h-16 w-full"
      >
        <defs>
          <linearGradient id="linear-progress-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6E7BF2" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#6E7BF2" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M4 60 Q 110 12 216 14"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1.2"
        />
        <path
          d={`M4 60 L 216 ${doneY} L 216 64 L 4 64 Z`}
          fill="url(#linear-progress-fill)"
        />
        <path
          d={`M4 60 L 216 ${startedY}`}
          stroke="#F59E0B"
          strokeWidth="1.4"
        />
        <path d={`M4 60 L 216 ${doneY}`} stroke="#6E7BF2" strokeWidth="1.5" />
        <circle cx="216" cy={startedY} r="2.2" fill="#F59E0B" />
        <circle cx="216" cy={doneY} r="2.2" fill="#6E7BF2" />
      </svg>
    </div>
  );
}

export function TaskListView({
  tasks,
  summary,
  loading,
  loadError,
  hasActiveFilters,
  onNewTask,
  onEdit,
  onDelete,
  onStatusChange,
  busyTaskId = null,
}) {
  const [groupBy, setGroupBy] = useState("status");
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const selectedTask = useMemo(
    () => tasks.find((item) => item.id === selectedTaskId) ?? tasks[0] ?? null,
    [tasks, selectedTaskId],
  );

  const groups = useMemo(() => {
    const definitions =
      groupBy === "priority"
        ? PRIORITY_GROUPS
        : groupBy === "category"
          ? CATEGORY_GROUPS
          : STATUS_GROUPS;

    return definitions
      .map((def) => ({
        ...def,
        items: tasks.filter((task) => task[groupBy] === def.key),
      }))
      .filter((group) => {
        if (groupBy === "status" && group.key === "canceled") {
          return group.items.length > 0;
        }
        return group.items.length > 0;
      });
  }, [tasks, groupBy]);

  function toggleGroup(key) {
    setCollapsedGroups((current) => ({
      ...current,
      [key]: !current[key],
    }));
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#111216] px-4 py-2">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span className="font-medium text-zinc-200">
              {tasks.length} {tasks.length === 1 ? "tarefa" : "tarefas"}
            </span>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <span>
              Agrupado por{" "}
              {groupBy === "status"
                ? "status"
                : groupBy === "priority"
                  ? "prioridade"
                  : "categoria"}
            </span>
          </div>

          <fieldset
            aria-label="Agrupar tarefas por"
            className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#16171d] p-0.5 text-[11px]"
          >
            {[
              { value: "status", label: "Status" },
              { value: "priority", label: "Prioridade" },
              { value: "category", label: "Categoria" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setGroupBy(option.value)}
                className={`rounded px-2 py-1 font-medium transition-colors ${
                  groupBy === option.value
                    ? "bg-white/[0.1] text-zinc-100"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {option.label}
              </button>
            ))}
          </fieldset>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading && (
            <p className="px-5 py-8 text-xs text-zinc-400">
              Carregando tarefas...
            </p>
          )}

          {loadError && (
            <div className="p-4">
              <p
                role="alert"
                className="rounded-lg border border-rose-400/25 bg-rose-500/10 p-3 text-xs text-rose-300"
              >
                {loadError}
              </p>
            </div>
          )}

          {!loading && !loadError && tasks.length === 0 && (
            <div className="px-6 py-14 text-center text-xs text-zinc-400">
              {hasActiveFilters
                ? "Nenhuma tarefa encontrada com os filtros aplicados."
                : "Nenhuma tarefa cadastrada ainda."}
            </div>
          )}

          {!loading && !loadError && groups.length > 0 && (
            <div>
              {groups.map((group) => {
                const isCollapsed = Boolean(collapsedGroups[group.key]);

                return (
                  <section key={group.key} aria-label={group.label}>
                    <div className="flex h-9 items-center justify-between border-y border-white/[0.06] bg-[#15161b] px-4 first:border-t-0">
                      <button
                        type="button"
                        onClick={() => toggleGroup(group.key)}
                        className="flex items-center gap-2 text-xs font-medium text-zinc-200 hover:text-white"
                      >
                        <GroupHeaderIcon
                          groupBy={groupBy}
                          groupKey={group.key}
                        />
                        <span>{group.label}</span>
                        <span className="tabular-nums text-zinc-500">
                          {group.items.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={onNewTask}
                        aria-label={`Nova tarefa em ${group.label}`}
                        title="Nova tarefa"
                        className="flex h-6 w-6 items-center justify-center rounded text-sm text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
                      >
                        +
                      </button>
                    </div>

                    {!isCollapsed && (
                      <ul className="divide-y divide-white/[0.04]">
                        {group.items.map((task) => {
                          const quickAction = getQuickStatusAction(task.status);
                          const isBusy = busyTaskId === task.id;
                          const isSelected = selectedTask?.id === task.id;
                          const overdue = isOverdue(task);

                          return (
                            <li
                              key={task.id}
                              className={`group flex min-h-[42px] items-center justify-between gap-3 px-4 py-2 transition-colors ${
                                isSelected
                                  ? "bg-white/[0.045]"
                                  : "hover:bg-white/[0.03]"
                              }`}
                            >
                              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                <span
                                  title={`Prioridade: ${PRIORITY_LABELS[task.priority] ?? task.priority}`}
                                >
                                  <PriorityGlyph priority={task.priority} />
                                </span>

                                <span className="w-10 shrink-0 font-mono text-[11px] tabular-nums text-zinc-500">
                                  TF-{task.id}
                                </span>

                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    onStatusChange(
                                      task.id,
                                      quickAction.nextStatus,
                                    )
                                  }
                                  title={`${STATUS_LABELS[task.status]} · Clique para ${quickAction.label.toLowerCase()}`}
                                  aria-label={`Alterar status de ${task.title}`}
                                  className="rounded-full p-0.5 transition-transform hover:scale-110 disabled:opacity-50"
                                >
                                  <StatusGlyph status={task.status} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setSelectedTaskId(task.id)}
                                  className="min-w-0 flex-1 truncate text-left text-[13px] font-medium text-zinc-100 hover:text-white"
                                >
                                  {task.title}
                                </button>

                                {task.estimated_hours !== null &&
                                  task.estimated_hours !== undefined && (
                                    <span className="hidden shrink-0 text-[11px] tabular-nums text-zinc-500 md:inline">
                                      {task.estimated_hours}h
                                    </span>
                                  )}
                              </div>

                              <div className="flex shrink-0 items-center gap-2">
                                <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      onStatusChange(
                                        task.id,
                                        quickAction.nextStatus,
                                      )
                                    }
                                    className="rounded border border-white/[0.09] bg-[#181920] px-2 py-0.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-emerald-400/30 hover:text-emerald-300 disabled:opacity-50"
                                  >
                                    {isBusy ? "..." : quickAction.label}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => onEdit(task)}
                                    className="rounded border border-white/[0.09] bg-[#181920] px-2 py-0.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white disabled:opacity-50"
                                  >
                                    Editar
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => onDelete(task)}
                                    className="rounded border border-white/[0.09] bg-[#181920] px-2 py-0.5 text-[11px] font-medium text-zinc-400 transition-colors hover:border-rose-400/30 hover:text-rose-300 disabled:opacity-50"
                                  >
                                    Excluir
                                  </button>
                                </div>

                                <CategoryPill
                                  category={task.category}
                                  className="hidden sm:inline-flex"
                                />

                                <CategoryIconBox
                                  category={task.category}
                                  size="xs"
                                  rounded="full"
                                  className="hidden lg:inline-flex"
                                />

                                <span
                                  className={`w-12 text-right text-[11px] tabular-nums ${
                                    overdue
                                      ? "font-medium text-rose-400"
                                      : "text-zinc-500"
                                  }`}
                                >
                                  {formatCompactDate(task.due_date)}
                                </span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <aside
        aria-label="Propriedades da tarefa"
        className="hidden w-72 shrink-0 flex-col justify-between border-l border-white/[0.06] bg-[#111216] p-4 xl:flex"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-medium text-zinc-400">Propriedades</h2>
            {selectedTask && (
              <span className="font-mono text-[11px] text-zinc-500">
                TF-{selectedTask.id}
              </span>
            )}
          </div>

          {selectedTask ? (
            <div className="space-y-4">
              <div>
                <p className="text-[13px] leading-snug font-medium text-zinc-100">
                  {selectedTask.title}
                </p>
                {selectedTask.description && (
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    {selectedTask.description}
                  </p>
                )}
              </div>

              <dl className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-zinc-500">Status</dt>
                  <dd className="flex items-center gap-1.5 text-zinc-200">
                    <StatusGlyph status={selectedTask.status} />
                    <span>{STATUS_LABELS[selectedTask.status]}</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-zinc-500">Prioridade</dt>
                  <dd className="flex items-center gap-1.5 text-zinc-200">
                    <PriorityGlyph priority={selectedTask.priority} />
                    <span>{PRIORITY_LABELS[selectedTask.priority]}</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-zinc-500">Categoria</dt>
                  <dd className="flex items-center gap-1.5 text-zinc-200">
                    <CategoryIcon
                      category={selectedTask.category}
                      className="h-3.5 w-3.5 shrink-0"
                    />
                    <span>{CATEGORY_LABELS[selectedTask.category]}</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-zinc-500">Entrega</dt>
                  <dd
                    className={`tabular-nums ${
                      isOverdue(selectedTask)
                        ? "font-medium text-rose-400"
                        : "text-zinc-200"
                    }`}
                  >
                    {formatCompactDate(selectedTask.due_date)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-zinc-500">Estimativa</dt>
                  <dd className="tabular-nums text-zinc-200">
                    {selectedTask.estimated_hours
                      ? `${selectedTask.estimated_hours}h`
                      : "—"}
                  </dd>
                </div>
              </dl>

              <div className="flex gap-2 border-t border-white/[0.06] pt-3">
                <button
                  type="button"
                  onClick={() => onEdit(selectedTask)}
                  className="flex-1 rounded-md border border-white/[0.09] bg-white/[0.04] py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08]"
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(selectedTask)}
                  className="rounded-md border border-rose-400/20 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
                >
                  Excluir
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-zinc-500">
              Selecione uma tarefa na lista para ver os detalhes.
            </p>
          )}
        </div>

        <ProgressCurve summary={summary} />
      </aside>
    </div>
  );
}
