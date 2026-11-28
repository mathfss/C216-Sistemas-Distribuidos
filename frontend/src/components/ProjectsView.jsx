import { useMemo, useState } from "react";
import { TASK_CATEGORIES } from "../constants/tasks";

const PROJECT_META = {
  backend: {
    name: "Backend API",
    description: "Serviços FastAPI, regras de negócio, CORS e performance.",
    code: "BE",
    accent: "bg-[#8B7CFF]",
    avatar: "bg-[#7C6AF7]/25 text-[#C4BAFF] border-[#7C6AF7]/40",
    bar: "bg-[#8B7CFF]",
  },
  frontend: {
    name: "Frontend Web",
    description: "Interface React, experiência de uso, filtros e componentes.",
    code: "FE",
    accent: "bg-sky-400",
    avatar: "bg-sky-500/25 text-sky-300 border-sky-400/40",
    bar: "bg-sky-400",
  },
  devops: {
    name: "Infra & DevOps",
    description: "Contêineres Docker, Compose, healthchecks e pipelines CI.",
    code: "DO",
    accent: "bg-[#34E0AF]",
    avatar: "bg-[#2DD4A4]/25 text-[#6EE7C8] border-[#2DD4A4]/40",
    bar: "bg-[#34E0AF]",
  },
  database: {
    name: "Banco de Dados",
    description: "PostgreSQL, modelagem SQLAlchemy, índices e migrations.",
    code: "DB",
    accent: "bg-amber-400",
    avatar: "bg-amber-500/25 text-amber-300 border-amber-400/40",
    bar: "bg-amber-400",
  },
  design: {
    name: "Design System",
    description: "Tokens visuais, tipografia, contraste e consistência de UI.",
    code: "DS",
    accent: "bg-pink-400",
    avatar: "bg-pink-500/25 text-pink-300 border-pink-400/40",
    bar: "bg-pink-400",
  },
  docs: {
    name: "Documentação",
    description: "README, arquitetura, endpoints e guias de execução.",
    code: "DC",
    accent: "bg-zinc-400",
    avatar: "bg-zinc-500/25 text-zinc-300 border-zinc-400/40",
    bar: "bg-zinc-400",
  },
};

const PROJECT_COLUMNS = [
  { key: "active", label: "Ativos" },
  { key: "paused", label: "Pausados" },
  { key: "planned", label: "Planejados" },
  { key: "completed", label: "Concluídos" },
];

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

function formatProjectDate(isoDate) {
  if (!isoDate) return "Sem prazo";
  const [year, month, day] = isoDate.split("-");
  const monthLabel = MONTHS_PT[Number(month) - 1] ?? month;
  return `${day} ${monthLabel}, ${year}`;
}

function deriveProjectStatus(items) {
  if (items.length === 0) return "paused";
  const inProgress = items.filter((t) => t.status === "in_progress").length;
  const pending = items.filter((t) => t.status === "pending").length;
  const done = items.filter((t) => t.status === "done").length;

  if (inProgress > 0) return "active";
  if (pending > 0) return "planned";
  if (done > 0) return "completed";
  return "paused";
}

function ProjectIcon({ category }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#28283C] bg-[#171824] font-mono text-[10px] font-semibold text-zinc-200"
    >
      {PROJECT_META[category]?.code ?? "TF"}
    </span>
  );
}

export function ProjectsView({
  tasks,
  summary,
  loading,
  loadError,
  onOpenProject,
  onNewTask,
}) {
  const [scopeFilter, setScopeFilter] = useState("all");
  const today = new Date().toISOString().slice(0, 10);

  const projects = useMemo(() => {
    return TASK_CATEGORIES.map(({ value, label }) => {
      const items = tasks.filter((task) => task.category === value);
      const done = items.filter((task) => task.status === "done").length;
      const inProgress = items.filter(
        (task) => task.status === "in_progress",
      ).length;
      const pending = items.filter((task) => task.status === "pending").length;
      const open = inProgress + pending;
      const urgentOpen = items.filter(
        (task) =>
          task.priority === "urgent" &&
          (task.status === "pending" || task.status === "in_progress"),
      ).length;
      const overdue = items.filter(
        (task) =>
          task.due_date &&
          task.status !== "done" &&
          task.status !== "canceled" &&
          task.due_date < today,
      ).length;
      const totalHours = items.reduce(
        (acc, task) => acc + (Number(task.estimated_hours) || 0),
        0,
      );
      const completion =
        items.length > 0 ? Math.round((done / items.length) * 100) : 0;

      const dates = items
        .map((task) => task.due_date)
        .filter(Boolean)
        .sort();
      const targetDate = dates.length > 0 ? dates[dates.length - 1] : null;

      return {
        key: value,
        label,
        meta: PROJECT_META[value] ?? PROJECT_META.backend,
        status: deriveProjectStatus(items),
        total: items.length,
        done,
        open,
        inProgress,
        urgentOpen,
        overdue,
        totalHours,
        completion,
        targetDate,
      };
    });
  }, [tasks, today]);

  const filteredProjects = useMemo(() => {
    if (scopeFilter === "overdue") {
      return projects.filter((project) => project.overdue > 0);
    }
    if (scopeFilter === "urgent") {
      return projects.filter((project) => project.urgentOpen > 0);
    }
    return projects;
  }, [projects, scopeFilter]);

  const activeProjectsCount = projects.filter(
    (project) => project.status === "active",
  ).length;
  const tasksInProgress = summary?.by_status?.in_progress ?? 0;
  const overdueTotal = projects.reduce(
    (acc, project) => acc + project.overdue,
    0,
  );
  const avgCompletion = summary?.completion_rate ?? 0;

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            Projetos
          </h2>
          <p className="mt-0.5 text-xs text-[#7C7C96]">
            Visão consolidada das frentes técnicas e metas de entrega do
            TaskFlow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="hidden items-center -space-x-2 sm:flex">
            {TASK_CATEGORIES.slice(0, 4).map(({ value, label }) => {
              const meta = PROJECT_META[value];
              return (
                <span
                  key={value}
                  title={label}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-semibold ring-2 ring-[#090910] ${meta.avatar}`}
                >
                  {meta.code}
                </span>
              );
            })}
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#2DD4A4]/30 bg-[#2DD4A4]/15 text-[10px] font-semibold text-[#34E0AF] ring-2 ring-[#090910]">
              +2
            </span>
          </div>

          <select
            aria-label="Filtrar projetos"
            value={scopeFilter}
            onChange={(event) => setScopeFilter(event.target.value)}
            className="rounded-lg border border-[#242436] bg-[#12121C] px-3 py-1.5 text-xs text-zinc-200 focus:border-[#7C6AF7]/60 focus:outline-none"
          >
            <option value="all">Todas as frentes</option>
            <option value="urgent">Com urgentes</option>
            <option value="overdue">Com atrasos</option>
          </select>

          <button
            type="button"
            onClick={onNewTask}
            className="rounded-lg border border-[#2DD4A4]/30 bg-[#1B4A41] px-3.5 py-1.5 text-xs font-medium text-[#6EE7C8] transition-colors hover:bg-[#225C51]"
          >
            + Nova demanda
          </button>
        </div>
      </div>

      <section
        aria-label="Indicadores de projetos"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-xl border border-[#202030] bg-[#101018] p-4">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4 text-zinc-400"
          >
            <path d="M2.25 4.25A1.25 1.25 0 0 1 3.5 3h3l1.25 1.5h4.75a1.25 1.25 0 0 1 1.25 1.25v6A1.25 1.25 0 0 1 12.5 13h-9a1.25 1.25 0 0 1-1.25-1.25v-7.5Z" />
          </svg>
          <p className="mt-2 text-xs text-[#7C7C96]">Projetos ativos</p>
          <div className="mt-2.5 flex items-baseline justify-between">
            <p className="font-display text-2xl font-bold tabular-nums text-white">
              {activeProjectsCount}
            </p>
            <span className="text-[11px] font-medium tabular-nums text-[#34E0AF]">
              de {projects.length} frentes
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#202030] bg-[#101018] p-4">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4 text-zinc-400"
          >
            <path d="M13 8a5 5 0 0 1-8.5 3.5M3 8a5 5 0 0 1 8.5-3.5" />
            <path d="M11.5 2.5v2h-2M4.5 13.5v-2h2" />
          </svg>
          <p className="mt-2 text-xs text-[#7C7C96]">Tarefas em progresso</p>
          <div className="mt-2.5 flex items-baseline justify-between">
            <p className="font-display text-2xl font-bold tabular-nums text-white">
              {tasksInProgress}
            </p>
            <span className="text-[11px] font-medium tabular-nums text-[#34E0AF]">
              {summary?.total ?? tasks.length} totais
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#202030] bg-[#101018] p-4">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4 text-zinc-400"
          >
            <circle cx="8" cy="8" r="5.5" />
            <path d="M8 5v3.25l2 1.25" />
          </svg>
          <p className="mt-2 text-xs text-[#7C7C96]">Tarefas atrasadas</p>
          <div className="mt-2.5 flex items-baseline justify-between">
            <p className="font-display text-2xl font-bold tabular-nums text-white">
              {overdueTotal}
            </p>
            <span
              className={`text-[11px] font-medium ${
                overdueTotal > 0 ? "text-rose-400" : "text-[#34E0AF]"
              }`}
            >
              {overdueTotal > 0 ? "atenção" : "em dia"}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#202030] bg-[#101018] p-4">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4 text-zinc-400"
          >
            <circle cx="8" cy="8" r="5.5" />
            <path d="M8 2.5V8h5.5" />
          </svg>
          <p className="mt-2 text-xs text-[#7C7C96]">Conclusão média</p>
          <div className="mt-2.5 flex items-baseline justify-between">
            <p className="font-display text-2xl font-bold tabular-nums text-white">
              {avgCompletion}%
            </p>
            <span className="text-[11px] font-medium tabular-nums text-[#34E0AF]">
              {summary?.by_status?.done ?? 0} feitas
            </span>
          </div>
        </div>
      </section>

      {loading && (
        <p className="py-8 text-center text-xs text-[#7C7C96]">
          Carregando projetos...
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {PROJECT_COLUMNS.map(({ key, label }) => {
            const items = filteredProjects.filter(
              (project) => project.status === key,
            );

            return (
              <section
                key={key}
                aria-label={`Projetos ${label}`}
                className="space-y-3"
              >
                <div className="flex items-center justify-between px-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[13px] font-semibold text-zinc-100">
                      {label}
                    </h3>
                    <span className="rounded border border-[#26263A] bg-[#161722] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-zinc-400">
                      {items.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onNewTask}
                    aria-label={`Adicionar demanda em ${label}`}
                    title="Nova tarefa"
                    className="flex h-6 w-6 items-center justify-center rounded text-sm text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
                  >
                    +
                  </button>
                </div>

                {items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#222234] bg-[#0D0D15] px-4 py-8 text-center text-[11px] text-[#66667E]">
                    Nenhum projeto nesta etapa
                  </div>
                ) : (
                  <div className="space-y-3">
                    {items.map((project) => (
                      <article
                        key={project.key}
                        className="group rounded-xl border border-[#202030] bg-[#101018] p-4 transition-colors hover:border-[#34344E] hover:bg-[#13131E]"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <ProjectIcon category={project.key} />
                            {project.urgentOpen > 0 && (
                              <span className="rounded-md border border-rose-400/25 bg-rose-500/12 px-1.5 py-0.5 text-[10px] font-medium text-rose-300">
                                {project.urgentOpen} urgente
                                {project.urgentOpen > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenProject(project.key)}
                            aria-label={`Abrir tarefas de ${project.meta.name}`}
                            className="rounded px-1.5 py-0.5 text-xs text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
                          >
                            ••
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenProject(project.key)}
                          className="mt-3 block w-full text-left"
                        >
                          <h4 className="text-sm font-semibold text-zinc-100 transition-colors group-hover:text-white">
                            {project.meta.name}
                          </h4>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#7C7C96]">
                            {project.meta.description}
                          </p>
                        </button>

                        <div className="mt-4 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-zinc-400">
                              Conclusão da meta
                            </span>
                            <span className="font-medium tabular-nums text-zinc-200">
                              {project.completion}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${project.meta.bar}`}
                              style={{ width: `${project.completion}%` }}
                            />
                          </div>
                        </div>

                        <dl className="mt-4 space-y-1.5 border-t border-[#1C1C2B] pt-3 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[#6B6B85]">Frente:</dt>
                            <dd className="truncate font-medium text-zinc-300">
                              {project.label} ({project.done}/{project.total})
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[#6B6B85]">Esforço:</dt>
                            <dd className="tabular-nums text-zinc-300">
                              {project.totalHours > 0
                                ? `${project.totalHours}h estimadas`
                                : "Sem estimativa"}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[#6B6B85]">Prazo:</dt>
                            <dd
                              className={`tabular-nums ${
                                project.overdue > 0
                                  ? "font-medium text-rose-400"
                                  : "text-zinc-300"
                              }`}
                            >
                              {formatProjectDate(project.targetDate)}
                            </dd>
                          </div>
                        </dl>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
