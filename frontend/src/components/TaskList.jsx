import { TaskCard } from "./TaskCard";

const BOARD_COLUMNS = [
  { key: "pending", title: "PENDENTES", dot: "bg-zinc-400" },
  { key: "in_progress", title: "EM PROGRESSO", dot: "bg-amber-400" },
  { key: "done", title: "CONCLUÍDAS", dot: "bg-[#34E0AF]" },
];

export function TaskList({
  tasks,
  hasActiveFilters,
  onEdit,
  onDelete,
  onStatusChange,
  busyTaskId = null,
}) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#26263A] bg-[#13131E] p-8 text-center text-xs text-[#7C7C96]">
        {hasActiveFilters
          ? "Nenhuma tarefa encontrada com os filtros aplicados."
          : "Nenhuma tarefa cadastrada ainda."}
      </div>
    );
  }

  const canceledTasks = tasks.filter((task) => task.status === "canceled");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {BOARD_COLUMNS.map(({ key, title, dot }) => {
          const columnTasks = tasks.filter((task) => task.status === key);

          return (
            <div key={key} className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${dot}`}
                  />
                  <span className="text-[11px] font-semibold tracking-wider text-[#9B9BB5]">
                    {title}
                  </span>
                </div>
                <span className="rounded-md border border-[#242436] bg-[#151520] px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-[#9B9BB5]">
                  {columnTasks.length}
                </span>
              </div>

              {columnTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#222234] bg-[#12121B] px-3 py-6 text-center text-[11px] text-[#66667E]">
                  Sem tarefas nesta coluna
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
                      isBusy={busyTaskId === task.id}
                    />
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {canceledTasks.length > 0 && (
        <div className="border-t border-[#1E1E2E] pt-3.5">
          <div className="mb-2.5 flex items-center justify-between px-0.5">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-rose-400"
              />
              <span className="text-[11px] font-semibold tracking-wider text-[#9B9BB5]">
                CANCELADAS
              </span>
            </div>
            <span className="rounded-md border border-[#242436] bg-[#151520] px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-[#9B9BB5]">
              {canceledTasks.length}
            </span>
          </div>

          <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {canceledTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEdit}
                onDelete={onDelete}
                onStatusChange={onStatusChange}
                isBusy={busyTaskId === task.id}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
