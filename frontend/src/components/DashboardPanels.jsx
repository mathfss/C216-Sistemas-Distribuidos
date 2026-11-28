import { useEffect, useState } from "react";
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  TASK_CATEGORIES,
} from "../constants/tasks";

const CATEGORY_COLORS = {
  backend: {
    dot: "bg-[#8B7CFF]",
    bar: "bg-[#8B7CFF]",
    avatar: "bg-[#7C6AF7]/20 text-[#B4A8FF] border-[#7C6AF7]/30",
    code: "BE",
  },
  frontend: {
    dot: "bg-[#34E0AF]",
    bar: "bg-[#34E0AF]",
    avatar: "bg-[#2DD4A4]/20 text-[#6EE7C8] border-[#2DD4A4]/30",
    code: "FE",
  },
  devops: {
    dot: "bg-amber-400",
    bar: "bg-amber-400",
    avatar: "bg-amber-500/20 text-amber-300 border-amber-400/30",
    code: "DO",
  },
  database: {
    dot: "bg-pink-400",
    bar: "bg-pink-400",
    avatar: "bg-pink-500/20 text-pink-300 border-pink-400/30",
    code: "DB",
  },
  design: {
    dot: "bg-sky-400",
    bar: "bg-sky-400",
    avatar: "bg-sky-500/20 text-sky-300 border-sky-400/30",
    code: "DS",
  },
  docs: {
    dot: "bg-zinc-400",
    bar: "bg-zinc-400",
    avatar: "bg-zinc-500/20 text-zinc-300 border-zinc-400/30",
    code: "DC",
  },
};

const PRIORITY_LOAD_ITEMS = [
  {
    key: "urgent",
    code: "UR",
    role: "Crítico · prazo obrigatório",
    avatar: "bg-rose-500/20 text-rose-300 border-rose-400/30",
  },
  {
    key: "high",
    code: "AL",
    role: "Alta prioridade",
    avatar: "bg-amber-500/20 text-amber-300 border-amber-400/30",
  },
  {
    key: "medium",
    code: "ME",
    role: "Fluxo padrão",
    avatar: "bg-[#7C6AF7]/20 text-[#B4A8FF] border-[#7C6AF7]/30",
  },
  {
    key: "low",
    code: "BX",
    role: "Baixa criticidade",
    avatar: "bg-[#2DD4A4]/20 text-[#6EE7C8] border-[#2DD4A4]/30",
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
      className="rounded-2xl border border-[#202030] bg-[#101018] p-4"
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
            const theme = CATEGORY_COLORS[row.value] ?? CATEGORY_COLORS.backend;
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
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rounded-full ${theme.dot}`}
                  />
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
      className="rounded-2xl border border-[#202030] bg-[#101018] p-4"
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
        {PRIORITY_LOAD_ITEMS.map(({ key, code, role, avatar }) => {
          const count = summary?.by_priority?.[key] ?? 0;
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
                <span
                  aria-hidden="true"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${avatar}`}
                >
                  {code}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-zinc-100">
                    {PRIORITY_LABELS[key]}
                  </p>
                  <p className="truncate text-[11px] text-[#7C7C96]">{role}</p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm leading-tight font-semibold tabular-nums text-white">
                  {count}
                </p>
                <p className="text-[10px] text-[#7C7C96]">
                  {count === 1 ? "tarefa" : "tarefas"}
                </p>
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
      className="rounded-2xl border border-[#202030] bg-[#101018] p-4"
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
            const theme =
              CATEGORY_COLORS[task.category] ?? CATEGORY_COLORS.backend;
            const statusText = STATUS_LABELS[task.status] ?? task.status;
            const categoryText =
              CATEGORY_LABELS[task.category] ?? task.category;

            return (
              <div key={task.id} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${theme.avatar}`}
                >
                  {theme.code}
                </span>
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
      aria-label="Cronômetro de foco"
      className="relative overflow-hidden rounded-2xl border border-[#3B3380]/60 bg-gradient-to-b from-[#11111F] via-[#211E4F] to-[#6355D8] p-5 text-center"
    >
      <p className="text-xs font-medium tracking-wide text-zinc-200/90">
        Foco do Sprint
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
