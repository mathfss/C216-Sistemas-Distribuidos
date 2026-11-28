import { useEffect, useRef, useState } from "react";
import { DeleteModal } from "./components/DeleteModal";
import { Sidebar } from "./components/Sidebar";
import { TaskFilters } from "./components/TaskFilters";
import { TaskList } from "./components/TaskList";
import { TaskModal } from "./components/TaskModal";
import { TaskSummary } from "./components/TaskSummary";
import { CATEGORY_LABELS, STATUS_LABELS } from "./constants/tasks";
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

function getCurrentViewTitle(filters) {
  if (filters.status) return STATUS_LABELS[filters.status] ?? filters.status;
  if (filters.category) {
    return CATEGORY_LABELS[filters.category] ?? filters.category;
  }
  if (filters.priority === "urgent") return "Urgentes";
  return "Todas as tarefas";
}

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchInputRef = useRef(null);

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
    <div className="flex min-h-screen bg-[#08090a] text-zinc-100">
      <Sidebar
        filters={filters}
        summary={summary}
        onSelectFilter={setFilters}
        onNewTask={handleOpenCreate}
        onFocusSearch={() => searchInputRef.current?.focus()}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main className="flex min-w-0 flex-1 flex-col bg-[#0f1012] md:my-2 md:mr-2 md:rounded-xl md:border md:border-white/[0.08]">
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-white/[0.06] px-4 sm:px-5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir navegação"
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100 md:hidden"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
                className="h-4 w-4"
              >
                <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
              </svg>
            </button>
            <h1 className="text-[13px] font-semibold tracking-tight text-zinc-100">
              TaskFlow
            </h1>
            <span aria-hidden="true" className="text-zinc-600">
              /
            </span>
            <span className="text-[13px] text-zinc-400">
              {getCurrentViewTitle(filters)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="rounded-md bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-950 transition-colors hover:bg-white"
          >
            + Nova tarefa
          </button>
        </header>

        <div className="mx-auto w-full max-w-5xl flex-1 space-y-5 p-4 sm:p-5">
          <TaskSummary summary={summary} />

          <TaskFilters
            filters={filters}
            onChange={setFilters}
            onClear={() => setFilters(EMPTY_FILTERS)}
            searchInputRef={searchInputRef}
          />

          {actionError && (
            <p
              role="alert"
              className="rounded-md border border-red-400/25 bg-red-500/10 p-3 text-xs text-red-300"
            >
              {actionError}
            </p>
          )}

          <section aria-labelledby="tasks-heading" className="space-y-3">
            <h2
              id="tasks-heading"
              className="text-xs font-medium uppercase tracking-wide text-zinc-500"
            >
              Tarefas
            </h2>

            {loading && (
              <p className="text-[13px] text-zinc-400">Carregando tarefas...</p>
            )}

            {loadError && (
              <p
                role="alert"
                className="rounded-md border border-red-400/25 bg-red-500/10 p-3 text-xs text-red-300"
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
        </div>
      </main>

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
    </div>
  );
}
