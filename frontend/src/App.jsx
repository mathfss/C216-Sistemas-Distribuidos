import { useEffect, useRef, useState } from "react";
import {
  CategoryProgressPanel,
  FocusTimerPanel,
  PriorityLoadPanel,
  RecentActivityPanel,
} from "./components/DashboardPanels";
import { DeleteModal } from "./components/DeleteModal";
import { ProjectsView } from "./components/ProjectsView";
import { Sidebar } from "./components/Sidebar";
import { TaskFilters } from "./components/TaskFilters";
import { TaskList } from "./components/TaskList";
import { TaskListView } from "./components/TaskListView";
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
import { UI_ALERT_ERROR, UI_ALERT_SUCCESS, UI_BTN_PRIMARY } from "./styles/ui";

const EMPTY_FILTERS = {
  search: "",
  category: "",
  priority: "",
  status: "",
};

const QUICK_BOARD_CATEGORIES = [
  { value: "", label: "Todas" },
  { value: "backend", label: "Backend" },
  { value: "frontend", label: "Frontend" },
  { value: "devops", label: "DevOps" },
];

function getCurrentViewTitle(filters, activePage) {
  if (filters.status) return STATUS_LABELS[filters.status] ?? filters.status;
  if (filters.category) {
    return CATEGORY_LABELS[filters.category] ?? filters.category;
  }
  if (filters.priority === "urgent") return "Urgentes";
  if (activePage === "projects") return "Projetos e frentes técnicas";
  if (activePage === "board") return "Kanban Board";
  return activePage === "tasks" ? "Lista de tarefas" : "Visão geral da equipe";
}

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");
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

  useEffect(() => {
    if (!feedbackMessage) return undefined;
    const timer = window.setTimeout(() => setFeedbackMessage(""), 3200);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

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
      setFeedbackMessage("Alterações salvas com sucesso.");
    } else {
      await createTask(values);
      setFeedbackMessage("Tarefa criada com sucesso.");
    }
    refreshData();
  }

  async function handleStatusChange(taskId, nextStatus) {
    setActionError("");
    setBusyTaskId(taskId);
    try {
      await updateTaskStatus(taskId, nextStatus);
      setFeedbackMessage("Status da tarefa atualizado.");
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
    setFeedbackMessage("Tarefa excluída.");
    refreshData();
  }

  return (
    <div className="flex min-h-screen bg-[#08090a] text-zinc-100">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        filters={filters}
        summary={summary}
        onSelectFilter={setFilters}
        onNewTask={handleOpenCreate}
        onFocusSearch={() => searchInputRef.current?.focus()}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main className="flex min-w-0 flex-1 flex-col bg-[#090910] md:my-2 md:mr-2 md:rounded-2xl md:border md:border-[#1E1E2E]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1A1A28] px-5 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir navegação"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#242436] text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100 md:hidden"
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

            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-display text-lg font-bold tracking-tight text-white">
                  TaskFlow
                </h1>

                <div
                  role="tablist"
                  aria-label="Visualização da página"
                  className="flex items-center gap-0.5 rounded-lg border border-white/[0.08] bg-[#12121C] p-0.5 text-xs"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activePage === "dashboard"}
                    onClick={() => setActivePage("dashboard")}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      activePage === "dashboard"
                        ? "bg-white/[0.1] text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activePage === "projects"}
                    onClick={() => setActivePage("projects")}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      activePage === "projects"
                        ? "bg-white/[0.1] text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Projetos
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activePage === "board"}
                    onClick={() => setActivePage("board")}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      activePage === "board"
                        ? "bg-white/[0.1] text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Kanban
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activePage === "tasks"}
                    onClick={() => setActivePage("tasks")}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      activePage === "tasks"
                        ? "bg-white/[0.1] text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Lista de Tarefas
                  </button>
                </div>
              </div>
              <p className="mt-0.5 text-xs text-[#7C7C96]">
                {getCurrentViewTitle(filters, activePage)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TaskFilters
              filters={filters}
              onChange={setFilters}
              onClear={() => setFilters(EMPTY_FILTERS)}
              searchInputRef={searchInputRef}
            />
            <button
              type="button"
              onClick={handleOpenCreate}
              className={`${UI_BTN_PRIMARY} h-8`}
            >
              + Nova tarefa
            </button>
          </div>
        </header>

        {actionError && (
          <div className="px-5 pt-4">
            <p role="alert" className={UI_ALERT_ERROR}>
              {actionError}
            </p>
          </div>
        )}

        {activePage === "projects" ? (
          <ProjectsView
            tasks={tasks}
            summary={summary}
            loading={loading}
            loadError={loadError}
            onNewTask={handleOpenCreate}
            onOpenProject={(category) => {
              setFilters({ ...EMPTY_FILTERS, category });
              setActivePage("tasks");
            }}
          />
        ) : activePage === "tasks" ? (
          <TaskListView
            tasks={tasks}
            summary={summary}
            loading={loading}
            loadError={loadError}
            hasActiveFilters={hasActiveFilters}
            onNewTask={handleOpenCreate}
            onEdit={handleOpenEdit}
            onDelete={setDeletingTask}
            onStatusChange={handleStatusChange}
            busyTaskId={busyTaskId}
          />
        ) : activePage === "board" ? (
          <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#7C7C96]">
                Arraste os cards entre as colunas para atualizar o status no
                PostgreSQL.
              </p>
              <div className="flex items-center gap-1">
                {QUICK_BOARD_CATEGORIES.map(({ value, label }) => {
                  const active = filters.category === value;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() =>
                        setFilters((current) => ({
                          ...current,
                          category: value,
                        }))
                      }
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? "border border-[#7C6AF7]/30 bg-[#7C6AF7]/18 text-[#C4BAFF]"
                          : "text-[#7C7C96] hover:bg-white/[0.04] hover:text-zinc-200"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {loading && (
              <p className="py-8 text-center text-xs text-[#7C7C96]">
                Carregando tarefas...
              </p>
            )}

            {loadError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-3 text-xs text-rose-300"
              >
                {loadError}
              </p>
            )}

            {!loading && !loadError && (
              <TaskList
                tasks={tasks}
                hasActiveFilters={hasActiveFilters}
                onNewTask={handleOpenCreate}
                onEdit={handleOpenEdit}
                onDelete={setDeletingTask}
                onStatusChange={handleStatusChange}
                busyTaskId={busyTaskId}
              />
            )}
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-4 p-4 sm:p-5">
            <TaskSummary summary={summary} tasks={tasks} />

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="space-y-4 xl:col-span-9">
                <section
                  aria-labelledby="tasks-heading"
                  className="rounded-2xl border border-[#202030] bg-[#101018] p-4"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <h2
                        id="tasks-heading"
                        className="font-display text-sm font-semibold text-white"
                      >
                        Sprint Board — Fluxo de Tarefas
                      </h2>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2DD4A4]/25 bg-[#2DD4A4]/12 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#34E0AF]">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#34E0AF]"
                        />
                        EM ANDAMENTO
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {QUICK_BOARD_CATEGORIES.map(({ value, label }) => {
                        const active = filters.category === value;
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() =>
                              setFilters((current) => ({
                                ...current,
                                category: value,
                              }))
                            }
                            className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              active
                                ? "border border-[#7C6AF7]/30 bg-[#7C6AF7]/18 text-[#C4BAFF]"
                                : "text-[#7C7C96] hover:bg-white/[0.04] hover:text-zinc-200"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => setActivePage("tasks")}
                        className="ml-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#8B7CFF] transition-colors hover:bg-white/[0.04] hover:text-[#B4A8FF]"
                      >
                        Lista completa →
                      </button>
                    </div>
                  </div>

                  {loading && (
                    <p className="py-6 text-center text-xs text-[#7C7C96]">
                      Carregando tarefas...
                    </p>
                  )}

                  {loadError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-3 text-xs text-rose-300"
                    >
                      {loadError}
                    </p>
                  )}

                  {!loading && !loadError && (
                    <TaskList
                      tasks={tasks}
                      hasActiveFilters={hasActiveFilters}
                      onNewTask={handleOpenCreate}
                      onEdit={handleOpenEdit}
                      onDelete={setDeletingTask}
                      onStatusChange={handleStatusChange}
                      busyTaskId={busyTaskId}
                    />
                  )}
                </section>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <CategoryProgressPanel
                      tasks={tasks}
                      summary={summary}
                      activeCategory={filters.category}
                      onSelectCategory={(nextCategory) =>
                        setFilters((current) => ({
                          ...current,
                          category: nextCategory,
                        }))
                      }
                    />
                  </div>
                  <div className="lg:col-span-5">
                    <PriorityLoadPanel
                      summary={summary}
                      tasks={tasks}
                      activePriority={filters.priority}
                      onSelectPriority={(nextPriority) =>
                        setFilters((current) => ({
                          ...current,
                          priority: nextPriority,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 xl:col-span-3">
                <RecentActivityPanel tasks={tasks} />
                <FocusTimerPanel tasks={tasks} />
              </div>
            </div>
          </div>
        )}
      </main>

      {isFormOpen && (
        <TaskModal
          key={editingTask?.id ?? "new"}
          task={editingTask}
          allTasks={tasks}
          onSubmit={handleSaveTask}
          onSelectTask={handleOpenEdit}
          onDelete={(taskToDelete) => {
            setIsFormOpen(false);
            setEditingTask(null);
            setDeletingTask(taskToDelete);
          }}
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

      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50"
        >
          <p className={UI_ALERT_SUCCESS}>{feedbackMessage}</p>
        </div>
      )}
    </div>
  );
}
