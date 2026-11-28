import { TaskCard } from "./TaskCard";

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
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
        {hasActiveFilters
          ? "Nenhuma tarefa encontrada com os filtros aplicados."
          : "Nenhuma tarefa cadastrada ainda."}
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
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
  );
}
