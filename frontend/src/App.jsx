import { useCallback, useEffect, useRef, useState } from "react";
import { AuthSpinner } from "./components/auth/AuthLayout";
import { ForgotPasswordView } from "./components/auth/ForgotPasswordView";
import { LoginView } from "./components/auth/LoginView";
import { OnboardingView } from "./components/auth/OnboardingView";
import { RegisterView } from "./components/auth/RegisterView";
import { ResetPasswordView } from "./components/auth/ResetPasswordView";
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
import { TaskFlowLogo, TaskFlowWordmark } from "./components/TaskFlowLogo";
import { TaskList } from "./components/TaskList";
import { TaskListView } from "./components/TaskListView";
import { TaskModal } from "./components/TaskModal";
import { TaskSummary } from "./components/TaskSummary";
import { CATEGORY_LABELS, STATUS_LABELS } from "./constants/tasks";
import {
  clearSessionStorage,
  getStoredWorkspaceId,
  saveStoredToken,
  saveStoredWorkspaceId,
  setUnauthorizedHandler,
} from "./services/apiClient";
import { getAuthProviders, getCurrentUser, logoutUser } from "./services/auth";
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

const PUBLIC_PATHS = new Set([
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
]);

function getCurrentLocation() {
  if (typeof window === "undefined") {
    return { pathname: "/", search: "" };
  }
  return {
    pathname: window.location.pathname || "/",
    search: window.location.search || "",
  };
}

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

function resolveInitialWorkspaceId(workspaces) {
  if (!workspaces || workspaces.length === 0) return null;
  const saved = Number(getStoredWorkspaceId());
  if (saved && workspaces.some((ws) => ws.id === saved)) {
    return saved;
  }
  return workspaces[0].id;
}

function WorkspaceApp({
  user,
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  onLogout,
}) {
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

  const workspaceId = activeWorkspace?.id ?? null;
  const hasActiveFilters = Boolean(
    filters.search || filters.category || filters.priority || filters.status,
  );

  // reloadKey e workspaceId forcam recarregamento de lista e resumo apos mutacoes ou troca de workspace
  // biome-ignore lint/correctness/useExhaustiveDependencies: reloadKey e workspaceId disparam refresh intencional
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
  }, [filters, reloadKey, workspaceId]);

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
    <div className="relative flex h-dvh overflow-hidden bg-[#08090a] text-zinc-100">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        filters={filters}
        summary={summary}
        onSelectFilter={setFilters}
        onNewTask={handleOpenCreate}
        onFocusSearch={() => searchInputRef.current?.focus()}
        user={user}
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={onSelectWorkspace}
        onLogout={onLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#090910] md:my-2 md:mr-2 md:rounded-2xl md:border md:border-[#1E1E2E]">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#1A1A28] px-5 py-3">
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
                <TaskFlowLogo size={24} className="md:hidden" />
                <h1>
                  <TaskFlowWordmark className="text-lg" />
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

        <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
          {actionError && (
            <div className="px-5 pt-4">
              <p role="alert" className={UI_ALERT_ERROR}>
                {actionError}
              </p>
            </div>
          )}

          <div key={activePage} className="tf-view-enter flex flex-1 flex-col">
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
          </div>
        </div>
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

export default function App() {
  const [location, setLocation] = useState(getCurrentLocation);
  const [authStatus, setAuthStatus] = useState("checking");
  const [user, setUser] = useState(null);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(null);
  const [providers, setProviders] = useState({ google_enabled: false });
  const [authNotice, setAuthNotice] = useState("");

  const navigate = useCallback((to, { replace = false } = {}) => {
    if (typeof window === "undefined") return;
    const url = new URL(to, window.location.origin);
    const nextPath = url.pathname || "/";
    const nextSearch = url.search || "";
    if (replace) {
      window.history.replaceState({}, "", `${nextPath}${nextSearch}`);
    } else {
      window.history.pushState({}, "", `${nextPath}${nextSearch}`);
    }
    setLocation({ pathname: nextPath, search: nextSearch });
  }, []);

  useEffect(() => {
    function handlePopState() {
      setLocation(getCurrentLocation());
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      clearSessionStorage();
      setUser(null);
      setWorkspaces([]);
      setActiveWorkspaceId(null);
      setAuthStatus("unauthenticated");
      setAuthNotice(message || "Sessão expirada. Faça login novamente.");
      navigate("/login", { replace: true });
    });
    return () => setUnauthorizedHandler(null);
  }, [navigate]);

  useEffect(() => {
    let active = true;

    getAuthProviders()
      .then((data) => {
        if (active && data) setProviders(data);
      })
      .catch(() => {
        // Mantem provedor padrao caso nao responda
      });

    getCurrentUser()
      .then((data) => {
        if (!active) return;
        const nextWorkspaces = data.workspaces ?? [];
        const wsId = resolveInitialWorkspaceId(nextWorkspaces);
        saveStoredWorkspaceId(wsId);
        setUser(data.user);
        setWorkspaces(nextWorkspaces);
        setActiveWorkspaceId(wsId);
        setAuthStatus("authenticated");
      })
      .catch(() => {
        if (!active) return;
        clearSessionStorage();
        setUser(null);
        setWorkspaces([]);
        setActiveWorkspaceId(null);
        setAuthStatus("unauthenticated");
      });

    return () => {
      active = false;
    };
  }, []);

  const needsOnboarding =
    authStatus === "authenticated" &&
    (!user?.onboarding_completed || workspaces.length === 0);

  // Protecao e redirecionamento de rotas conforme estado da sessao
  useEffect(() => {
    if (authStatus === "checking") return;

    if (authStatus === "unauthenticated") {
      if (!PUBLIC_PATHS.has(location.pathname)) {
        navigate("/login", { replace: true });
      }
      return;
    }

    if (needsOnboarding) {
      if (location.pathname !== "/onboarding") {
        navigate("/onboarding", { replace: true });
      }
      return;
    }

    if (
      PUBLIC_PATHS.has(location.pathname) ||
      location.pathname === "/onboarding"
    ) {
      navigate("/", { replace: true });
    }
  }, [authStatus, needsOnboarding, location.pathname, navigate]);

  function handleAuthSuccess(authData, rememberMe) {
    saveStoredToken(authData.access_token, rememberMe);
    const nextWorkspaces = authData.workspaces ?? [];
    const wsId = resolveInitialWorkspaceId(nextWorkspaces);
    saveStoredWorkspaceId(wsId);
    setAuthNotice("");
    setUser(authData.user);
    setWorkspaces(nextWorkspaces);
    setActiveWorkspaceId(wsId);
    setAuthStatus("authenticated");

    if (!authData.user.onboarding_completed || nextWorkspaces.length === 0) {
      navigate("/onboarding", { replace: true });
    } else {
      navigate("/", { replace: true });
    }
  }

  function handleOnboardingComplete(onboardingData) {
    const nextWorkspaces = onboardingData.workspaces ?? [
      onboardingData.workspace,
    ];
    const wsId = onboardingData.workspace?.id ?? nextWorkspaces[0]?.id ?? null;
    saveStoredWorkspaceId(wsId);
    setUser(onboardingData.user);
    setWorkspaces(nextWorkspaces);
    setActiveWorkspaceId(wsId);
    navigate("/", { replace: true });
  }

  function handleSelectWorkspace(workspaceId) {
    saveStoredWorkspaceId(workspaceId);
    setActiveWorkspaceId(workspaceId);
  }

  async function handleLogout() {
    try {
      await logoutUser();
    } catch {
      // Encerra localmente mesmo se a sessao ja estiver expirada no servidor
    } finally {
      clearSessionStorage();
      setUser(null);
      setWorkspaces([]);
      setActiveWorkspaceId(null);
      setAuthNotice("");
      setAuthStatus("unauthenticated");
      navigate("/login", { replace: true });
    }
  }

  if (authStatus === "checking") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#07070D] text-zinc-200">
        <TaskFlowLogo size={36} />
        <div className="flex items-center gap-2 text-xs text-[#8A8AA8]">
          <AuthSpinner />
          <span>Verificando sessão...</span>
        </div>
      </div>
    );
  }

  if (authStatus === "unauthenticated") {
    if (location.pathname === "/signup") {
      return (
        <RegisterView onSuccess={handleAuthSuccess} onNavigate={navigate} />
      );
    }
    if (location.pathname === "/forgot-password") {
      return <ForgotPasswordView onNavigate={navigate} />;
    }
    if (location.pathname === "/reset-password") {
      const token = new URLSearchParams(location.search).get("token") || "";
      return <ResetPasswordView token={token} onNavigate={navigate} />;
    }
    return (
      <LoginView
        providers={providers}
        notice={authNotice}
        onSuccess={handleAuthSuccess}
        onNavigate={navigate}
      />
    );
  }

  if (needsOnboarding) {
    return (
      <OnboardingView
        user={user}
        onComplete={handleOnboardingComplete}
        onLogout={handleLogout}
      />
    );
  }

  const activeWorkspace =
    workspaces.find((ws) => ws.id === activeWorkspaceId) ??
    workspaces[0] ??
    null;

  return (
    <WorkspaceApp
      user={user}
      workspaces={workspaces}
      activeWorkspace={activeWorkspace}
      onSelectWorkspace={handleSelectWorkspace}
      onLogout={handleLogout}
    />
  );
}
