import { useEffect, useState } from "react";
import { DeleteModal } from "./components/DeleteModal";
import { TaskFilters } from "./components/TaskFilters";
import { TaskList } from "./components/TaskList";
import { TaskModal } from "./components/TaskModal";
import { TaskSummary } from "./components/TaskSummary";
import {
  createTask,
  deleteTask,
  getTaskSummary,
  listTasks,
  updateTask,
  updateTaskStatus,
} from "./services/tasks";

const EMPTY_FILTERS = {
  search: "",
  category: "",
  priority: "",
  status: "",
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [busyTaskId, setBusyTaskId] = useState(null);

  const hasActiveFilters = Boolean(
    filters.search || filters.category || filters.priority || filters.status,
  );

  // reloadKey forca recarregamento de lista e resumo apos qualquer mutacao CRUD
  // biome-ignore lint/correctness/useExhaustiveDependencies: reloadKey dispara refresh intencional
  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");

    Promise.all([listTasks(filters), getTaskSummary()])
      .then(([taskData, summaryData]) => {
        if (!active) return;
        setTasks(taskData);
        setSummary(summaryData);
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(error.message);
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters, reloadKey]);

  function refreshData() {
    setReloadKey((current) => current + 1);
  }

  function handleOpenCreate() {
    setActionError("");
    setEditingTask(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(task) {
    setActionError("");
    setEditingTask(task);
    setIsFormOpen(true);
  }

  async function handleSaveTask(values) {
    if (editingTask) {
      await updateTask(editingTask.id, values);
    } else {
      await createTask(values);
    }
    refreshData();
  }

  async function handleStatusChange(taskId, nextStatus) {
    setActionError("");
    setBusyTaskId(taskId);
    try {
      await updateTaskStatus(taskId, nextStatus);
      refreshData();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusyTaskId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingTask) return;
    await deleteTask(deletingTask.id);
    refreshData();
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-900">TaskFlow</h1>
          <p className="text-slate-600">
            Gestão de tarefas e demandas do time de tecnologia.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          + Nova tarefa
        </button>
      </header>

      <TaskSummary summary={summary} />

      <TaskFilters
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(EMPTY_FILTERS)}
      />

      {actionError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {actionError}
        </p>
      )}

      <section aria-labelledby="tasks-heading" className="space-y-3">
        <h2 id="tasks-heading" className="text-xl font-semibold text-slate-900">
          Tarefas
        </h2>

        {loading && (
          <p className="text-sm text-slate-600">Carregando tarefas...</p>
        )}

        {loadError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {loadError}
          </p>
        )}

        {!loading && !loadError && (
          <TaskList
            tasks={tasks}
            hasActiveFilters={hasActiveFilters}
            onEdit={handleOpenEdit}
            onDelete={setDeletingTask}
            onStatusChange={handleStatusChange}
            busyTaskId={busyTaskId}
          />
        )}
      </section>

      {isFormOpen && (
        <TaskModal
          task={editingTask}
          onSubmit={handleSaveTask}
          onClose={() => {
            setIsFormOpen(false);
            setEditingTask(null);
          }}
        />
      )}

      {deletingTask && (
        <DeleteModal
          task={deletingTask}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeletingTask(null)}
        />
      )}
    </main>
  );
}
