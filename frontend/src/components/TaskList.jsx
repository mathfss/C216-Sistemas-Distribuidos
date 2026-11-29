import { useState } from "react";
import { TaskCard } from "./TaskCard";

const PRIORITY_WEIGHT = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const KANBAN_COLUMNS = [
  {
    key: "pending",
    title: "Pendente",
    topAccent: "border-t-zinc-600/60",
    countClass: "text-[#7C7C96]",
  },
  {
    key: "in_progress",
    title: "Em progresso",
    topAccent: "border-t-amber-400/80",
    countClass: "text-amber-300",
  },
  {
    key: "done",
    title: "Concluída",
    topAccent: "border-t-[#34E0AF]/75",
    countClass: "text-[#34E0AF]",
  },
  {
    key: "canceled",
    title: "Cancelada",
    topAccent: "border-t-rose-400/60",
    countClass: "text-rose-300/80",
  },
];

function GripIcon() {
  return (
    <svg
      viewBox="0 0 12 16"
      fill="currentColor"
      aria-hidden="true"
      className="h-3.5 w-2.5 shrink-0 text-zinc-600"
    >
      <circle cx="3" cy="4" r="1" />
      <circle cx="3" cy="8" r="1" />
      <circle cx="3" cy="12" r="1" />
      <circle cx="8" cy="4" r="1" />
      <circle cx="8" cy="8" r="1" />
      <circle cx="8" cy="12" r="1" />
    </svg>
  );
}

function SortIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-3.5 w-3.5"
    >
      <path d="M5.5 3.5v9M3.25 10.25 5.5 12.5l2.25-2.25M10.5 12.5v-9M8.25 5.75 10.5 3.5l2.25 2.25" />
    </svg>
  );
}

export function TaskList({
  tasks,
  hasActiveFilters,
  onNewTask,
  onEdit,
  onDelete,
  onStatusChange,
  busyTaskId = null,
}) {
  const [draggingTaskId, setDraggingTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [sortedByPriority, setSortedByPriority] = useState({});

  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#26263A] bg-[#0D0D15] p-8 text-center text-xs text-[#7C7C96]">
        {hasActiveFilters
          ? "Nenhuma tarefa encontrada com os filtros aplicados."
          : "Nenhuma tarefa cadastrada ainda."}
      </div>
    );
  }

  function handleDrop(event, targetStatus) {
    event.preventDefault();
    const rawId = event.dataTransfer.getData("text/plain");
    const taskId = Number(rawId) || draggingTaskId;
    setDragOverColumn(null);
    setDraggingTaskId(null);

    if (!taskId || !onStatusChange) return;
    const draggedTask = tasks.find((item) => item.id === taskId);
    if (!draggedTask || draggedTask.status === targetStatus) return;

    onStatusChange(taskId, targetStatus);
  }

  function toggleColumnSort(columnKey) {
    setSortedByPriority((current) => ({
      ...current,
      [columnKey]: !current[columnKey],
    }));
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
      {KANBAN_COLUMNS.map(({ key, title, topAccent, countClass }) => {
        const rawItems = tasks.filter((task) => task.status === key);
        const columnTasks = sortedByPriority[key]
          ? [...rawItems].sort(
              (a, b) =>
                (PRIORITY_WEIGHT[a.priority] ?? 9) -
                (PRIORITY_WEIGHT[b.priority] ?? 9),
            )
          : rawItems;
        const isDropTarget = dragOverColumn === key;

        return (
          <section
            key={key}
            aria-label={`Coluna ${title}`}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
              if (dragOverColumn !== key) {
                setDragOverColumn(key);
              }
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setDragOverColumn((current) =>
                  current === key ? null : current,
                );
              }
            }}
            onDrop={(event) => handleDrop(event, key)}
            className={`flex min-h-[260px] flex-col rounded-xl border border-t-2 bg-[#0D0D15] transition-colors ${topAccent} ${
              isDropTarget
                ? "border-[#7C6AF7]/70 bg-[#141328]/80"
                : "border-[#1E1E2E]"
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#191926] px-3 py-2.5">
              <div className="flex items-center gap-2">
                <GripIcon />
                <span className="text-[13px] font-medium text-zinc-100">
                  {title}
                </span>
                <span
                  className={`text-xs font-medium tabular-nums ${countClass}`}
                >
                  {columnTasks.length}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => toggleColumnSort(key)}
                  aria-label={`Ordenar ${title} por prioridade`}
                  title={
                    sortedByPriority[key]
                      ? "Ordenação por prioridade ativa"
                      : "Ordenar por prioridade"
                  }
                  className={`flex h-6 w-6 items-center justify-center rounded transition-colors ${
                    sortedByPriority[key]
                      ? "bg-[#7C6AF7]/20 text-[#B4A8FF]"
                      : "text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200"
                  }`}
                >
                  <SortIcon />
                </button>
                {onNewTask && (
                  <button
                    type="button"
                    onClick={onNewTask}
                    aria-label={`Nova tarefa em ${title}`}
                    title="Nova tarefa"
                    className="flex h-6 w-6 items-center justify-center rounded text-sm text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
                  >
                    +
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 p-2.5">
              {columnTasks.length === 0 ? (
                <div
                  className={`flex h-24 items-center justify-center rounded-lg border border-dashed text-[11px] transition-colors ${
                    isDropTarget
                      ? "border-[#7C6AF7]/60 text-[#B4A8FF]"
                      : "border-[#222234] text-[#66667E]"
                  }`}
                >
                  {isDropTarget
                    ? "Solte para mover aqui"
                    : "Arraste uma tarefa para cá"}
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onStatusChange={onStatusChange}
                      onDragStart={setDraggingTaskId}
                      onDragEnd={() => {
                        setDraggingTaskId(null);
                        setDragOverColumn(null);
                      }}
                      isDragging={draggingTaskId === task.id}
                      isBusy={busyTaskId === task.id}
                    />
                  ))}
                </ul>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
