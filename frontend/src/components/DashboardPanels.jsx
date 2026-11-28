import { useEffect, useState } from "react";
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  TASK_CATEGORIES,
} from "../constants/tasks";
import { CategoryIconBox, getCategoryTheme } from "./CategoryBadge";
import { getPriorityTheme, PriorityIconBox } from "./PriorityBadge";

const PRIORITY_LOAD_ITEMS = [
  {
    key: "urgent",
    role: "Crítico · prazo obrigatório",
  },
  {
    key: "high",
    role: "Alta prioridade",
  },
  {
    key: "medium",
    role: "Fluxo padrão",
  },
  {
    key: "low",
    role: "Baixa criticidade",
  },
];

function getCategoryStatusTag(doneCount, totalCount, activeCount) {
  if (totalCount > 0 && doneCount === totalCount) {
    return {
      label: "CONCLUÍDO",
      cls: "border-[#2DD4A4]/25 bg-[#2DD4A4]/12 text-[#34E0AF]",
    };
  }
  if (activeCount > 0) {
    return {
      label: "ATIVO",
      cls: "border-[#7C6AF7]/25 bg-[#7C6AF7]/15 text-[#B4A8FF]",
    };
  }
  return {
    label: "PAUSADO",
    cls: "border-white/[0.08] bg-white/[0.04] text-zinc-400",
  };
}

function formatClock(totalSeconds) {
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(
    2,
    "0",
  );
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

function formatShortDate(isoDate) {
  if (!isoDate) return "Sem prazo";
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

export function CategoryProgressPanel({
  tasks,
  summary,
  activeCategory,
  onSelectCategory,
}) {
  const completionRate = summary?.completion_rate ?? 0;

  const rows = TASK_CATEGORIES.map(({ value, label }) => {
    const items = tasks.filter((task) => task.category === value);
    const done = items.filter((task) => task.status === "done").length;
    const active = items.filter(
      (task) => task.status === "pending" || task.status === "in_progress",
    ).length;
    const hours = items.reduce(
      (acc, task) => acc + (Number(task.estimated_hours) || 0),
      0,
    );
    const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
    return {
      value,
      label,
      total: items.length,
      done,
      active,
      hours,
      pct,
    };
  }).filter((row) => row.total > 0);

  return (
    <section
      aria-label="Progresso por categoria"
      style={{ "--stagger": 1 }}
      className="tf-card-enter rounded-2xl border border-[#202030] bg-[#101018] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-semibold text-white">
            Frentes ativas
          </h2>
          <p className="text-[11px] text-[#7C7C96]">
            Progresso geral da equipe nas categorias
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            role="progressbar"
            aria-label="Progresso geral"
            aria-valuenow={completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-white/[0.08] sm:block"
          >
            <div
              className="h-full rounded-full bg-[#34E0AF] transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.max(0, completionRate))}%`,
              }}
            />
          </div>
          <span className="rounded-md border border-[#2DD4A4]/25 bg-[#2DD4A4]/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-[#34E0AF]">
            {completionRate}%
          </span>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="mt-6 text-center text-xs text-[#7C7C96]">
          Cadastre tarefas para acompanhar o progresso por frente.
        </p>
      ) : (
        <div className="mt-4 divide-y divide-[#1D1D2C]">
          {rows.map((row) => {
            const theme = getCategoryTheme(row.value);
            const statusTag = getCategoryStatusTag(
              row.done,
              row.total,
              row.active,
            );
            const selected = activeCategory === row.value;

            return (
              <button
                key={row.value}
                type="button"
                onClick={() => onSelectCategory?.(selected ? "" : row.value)}
                className={`flex w-full items-center justify-between gap-3 py-3 text-left transition-colors first:pt-1 last:pb-0 ${
                  selected ? "opacity-100" : "hover:bg-white/[0.02]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <CategoryIconBox category={row.value} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-zinc-100">
                      {row.label}
                    </p>
                    <p className="text-[11px] tabular-nums text-[#7C7C96]">
                      {row.total === 1 ? "1 tarefa" : `${row.total} tarefas`} ·{" "}
                      {row.hours}h estimadas
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`hidden rounded border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide sm:inline-block ${statusTag.cls}`}
                  >
                    {statusTag.label}
                  </span>
                  <span className="h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.07]">
                    <span
                      className={`block h-full rounded-full ${theme.bar}`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </span>
                  <span className="w-10 text-right text-[11px] font-medium tabular-nums text-[#9B9BB5]">
                    {row.done}/{row.total}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function PriorityLoadPanel({
  summary,
  tasks,
  activePriority,
  onSelectPriority,
}) {
  const totalHours = tasks.reduce(
    (acc, task) => acc + (Number(task.estimated_hours) || 0),
    0,
  );

  return (
    <section
      aria-label="Carga por prioridade"
      style={{ "--stagger": 2 }}
      className="tf-card-enter rounded-2xl border border-[#202030] bg-[#101018] p-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold text-white">
          Carga por prioridade
        </h2>
        <span className="text-[11px] font-medium tabular-nums text-[#8B7CFF]">
          {totalHours}h totais
        </span>
      </div>

      <div className="mt-4 divide-y divide-[#1D1D2C]">
        {PRIORITY_LOAD_ITEMS.map(({ key, role }) => {
          const count = summary?.by_priority?.[key] ?? 0;
          const totalTasks = summary?.total ?? tasks.length;
          const sharePct =
            totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
          const theme = getPriorityTheme(key);
          const selected = activePriority === key;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectPriority?.(selected ? "" : key)}
              className={`flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors first:pt-1 last:pb-0 ${
                selected ? "text-white" : "text-zinc-200 hover:bg-white/[0.02]"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <PriorityIconBox priority={key} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-zinc-100">
                    {PRIORITY_LABELS[key]}
                  </p>
                  <p className="truncate text-[11px] text-[#7C7C96]">{role}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <span className="hidden h-1.5 w-10 overflow-hidden rounded-full bg-white/[0.07] sm:block">
                  <span
                    className={`block h-full rounded-full ${theme.bar}`}
                    style={{ width: `${sharePct}%` }}
                  />
                </span>
                <div className="w-11 text-right">
                  <p className="text-sm leading-tight font-semibold tabular-nums text-white">
                    {count}
                  </p>
                  <p className="text-[10px] text-[#7C7C96]">
                    {count === 1 ? "tarefa" : "tarefas"}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function RecentActivityPanel({ tasks }) {
  const recent = tasks.slice(0, 6);

  return (
    <section
      aria-label="Atividade recente"
      style={{ "--stagger": 2 }}
      className="tf-card-enter rounded-2xl border border-[#202030] bg-[#101018] p-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold text-white">
          Atividade recente
        </h2>
        <span className="text-[11px] tabular-nums text-[#8B7CFF]">
          {tasks.length} {tasks.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      {recent.length === 0 ? (
        <p className="mt-5 text-xs text-[#7C7C96]">
          Nenhuma movimentação recente.
        </p>
      ) : (
        <div className="mt-4 space-y-3.5">
          {recent.map((task) => {
            const statusText = STATUS_LABELS[task.status] ?? task.status;
            const categoryText =
              CATEGORY_LABELS[task.category] ?? task.category;

            return (
              <div key={task.id} className="flex items-start gap-2.5">
                <CategoryIconBox
                  category={task.category}
                  size="sm"
                  rounded="full"
                  className="mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs leading-snug text-[#9B9BB5]">
                    <span className="font-medium text-zinc-200">
                      {statusText}
                    </span>
                    {`: "${task.title}" em `}
                    <span className="text-zinc-300">{categoryText}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] tabular-nums text-[#66667E]">
                    {formatShortDate(task.due_date)}
                    {task.estimated_hours ? ` · ${task.estimated_hours}h` : ""}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function FocusTimerPanel({ tasks }) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  const openHours = tasks
    .filter(
      (task) => task.status === "pending" || task.status === "in_progress",
    )
    .reduce((acc, task) => acc + (Number(task.estimated_hours) || 0), 0);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      setSeconds((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  return (
    <section
      data-theme-surface="dark"
      aria-label="Cronômetro de foco"
      style={{ "--stagger": 3 }}
      className="tf-card-enter relative overflow-hidden rounded-2xl border border-[#3B3380]/60 bg-gradient-to-b from-[#11111F] via-[#211E4F] to-[#6355D8] p-5 text-center"
    >
      <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium tracking-wide text-zinc-200/90">
        {running && (
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#34E0AF]"
          />
        )}
        <span>Foco do Sprint</span>
      </p>
      <p className="mt-2 font-mono text-[30px] leading-none font-bold tracking-tight tabular-nums text-white">
        {formatClock(seconds)}
      </p>
      <p className="mt-1.5 text-[11px] tabular-nums text-indigo-100/75">
        {openHours}h pendentes no backlog
      </p>

      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setRunning((current) => !current)}
          aria-label={running ? "Pausar foco" : "Iniciar foco"}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#8B7CFF] text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#9C8FFF]"
        >
          {running ? (
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <rect x="4" y="3" width="3" height="10" rx="0.75" />
              <rect x="9" y="3" width="3" height="10" rx="0.75" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
              className="h-4 w-4 translate-x-0.5"
            >
              <path d="M4.5 3.25 12.5 8l-8 4.75V3.25Z" />
            </svg>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSeconds(0);
          }}
          aria-label="Zerar cronômetro"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F43F5E] text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#FB7185]"
        >
          <svg
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
            className="h-3.5 w-3.5"
          >
            <rect x="4" y="4" width="8" height="8" rx="1.25" />
          </svg>
        </button>
      </div>
    </section>
  );
}
