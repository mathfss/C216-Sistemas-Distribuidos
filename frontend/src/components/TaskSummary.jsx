import { TASK_CATEGORIES } from "../constants/tasks";

function KpiIcon({ children, className }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-8 w-8 items-center justify-center rounded-lg border ${className}`}
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-4 w-4"
      >
        {children}
      </svg>
    </span>
  );
}

function MiniBarChart({ bars, mutedClass, highlightClass, labels }) {
  const max = Math.max(1, ...bars);

  return (
    <div className="mt-4 flex h-8 items-end gap-1.5" aria-hidden="true">
      {bars.map((value, index) => {
        const isLast = index === bars.length - 1;
        const heightPct = Math.max(18, Math.round((value / max) * 100));
        return (
          <span
            key={labels[index]}
            title={`${labels[index]}: ${value}`}
            className={`tf-bar-grow flex-1 rounded-[3px] transition-all duration-300 ${
              isLast ? highlightClass : mutedClass
            }`}
            style={{ height: `${heightPct}%`, "--bar-index": index }}
          />
        );
      })}
    </div>
  );
}

function countOverdueTasks(tasks) {
  const today = new Date().toISOString().slice(0, 10);
  return tasks.filter(
    (task) =>
      task.due_date &&
      task.status !== "done" &&
      task.status !== "canceled" &&
      task.due_date < today,
  ).length;
}

function buildCategorySeries(tasks, predicate, finalValue) {
  const counts = TASK_CATEGORIES.map(
    ({ value }) =>
      tasks.filter((task) => task.category === value && predicate(task)).length,
  );
  return [...counts, finalValue];
}

const BAR_LABELS = [
  ...TASK_CATEGORIES.map(({ label }) => label),
  "Total atual",
];

export function TaskSummary({ summary, tasks = [] }) {
  if (!summary) {
    return null;
  }

  const total = summary.total ?? 0;
  const pending = summary.by_status?.pending ?? 0;
  const inProgress = summary.by_status?.in_progress ?? 0;
  const done = summary.by_status?.done ?? 0;
  const activeCount = pending + inProgress;
  const urgentOpen = summary.urgent_open ?? 0;
  const overdueCount = countOverdueTasks(tasks);

  const totalSeries = buildCategorySeries(
    tasks,
    () => true,
    Math.max(total, 1),
  );
  const doneSeries = buildCategorySeries(
    tasks,
    (task) => task.status === "done",
    Math.max(done, 1),
  );
  const progressSeries = buildCategorySeries(
    tasks,
    (task) => task.status === "in_progress" || task.status === "pending",
    Math.max(inProgress, 1),
  );
  const urgentSeries = buildCategorySeries(
    tasks,
    (task) => task.priority === "urgent" || task.priority === "high",
    Math.max(urgentOpen, 1),
  );

  return (
    <section
      aria-label="Resumo das tarefas"
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
    >
      <div
        style={{ "--stagger": 0 }}
        className="tf-card-enter tf-card-lift rounded-2xl border border-[#202030] bg-[#101018] p-4 hover:border-[#2e2e44]"
      >
        <div className="flex items-center justify-between">
          <KpiIcon className="border-[#7C6AF7]/25 bg-[#7C6AF7]/12 text-[#9B8CFF]">
            <rect x="2.5" y="2.5" width="11" height="11" rx="2" />
            <path d="M5.5 6h5M5.5 8.5h5M5.5 11h3" />
          </KpiIcon>
          <span className="rounded-md border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium tabular-nums text-emerald-300">
            {activeCount} ativas
          </span>
        </div>
        <p className="mt-4 font-display text-[28px] leading-none font-bold tracking-tight tabular-nums text-white">
          {total}
        </p>
        <p className="mt-1.5 text-xs text-[#7C7C96]">Total de tarefas</p>
        <MiniBarChart
          bars={totalSeries}
          labels={BAR_LABELS}
          mutedClass="bg-[#7C6AF7]/30"
          highlightClass="bg-[#8B7CFF]"
        />
      </div>

      <div
        style={{ "--stagger": 1 }}
        className="tf-card-enter tf-card-lift rounded-2xl border border-[#202030] bg-[#101018] p-4 hover:border-[#2e2e44]"
      >
        <div className="flex items-center justify-between">
          <KpiIcon className="border-[#2DD4A4]/25 bg-[#2DD4A4]/12 text-[#34E0AF]">
            <circle cx="8" cy="8" r="5.5" />
            <path d="m5.75 8.1 1.5 1.5 3-3.2" />
          </KpiIcon>
          <span className="rounded-md border border-[#2DD4A4]/20 bg-[#2DD4A4]/10 px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#34E0AF]">
            {done}/{total}
          </span>
        </div>
        <p className="mt-4 font-display text-[28px] leading-none font-bold tracking-tight tabular-nums text-white">
          {done}
        </p>
        <p className="mt-1.5 text-xs text-[#7C7C96]">Concluídas</p>
        <MiniBarChart
          bars={doneSeries}
          labels={BAR_LABELS}
          mutedClass="bg-[#2DD4A4]/28"
          highlightClass="bg-[#34E0AF]"
        />
      </div>

      <div
        style={{ "--stagger": 2 }}
        className="tf-card-enter tf-card-lift rounded-2xl border border-[#202030] bg-[#101018] p-4 hover:border-[#2e2e44]"
      >
        <div className="flex items-center justify-between">
          <KpiIcon className="border-amber-400/25 bg-amber-500/12 text-amber-300">
            <circle cx="8" cy="8" r="5.5" />
            <path d="M8 5v3l2 1.5" />
          </KpiIcon>
          <span className="rounded-md border border-amber-400/20 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium tabular-nums text-amber-300">
            {pending} pendentes
          </span>
        </div>
        <p className="mt-4 font-display text-[28px] leading-none font-bold tracking-tight tabular-nums text-white">
          {inProgress}
        </p>
        <p className="mt-1.5 text-xs text-[#7C7C96]">Em progresso</p>
        <MiniBarChart
          bars={progressSeries}
          labels={BAR_LABELS}
          mutedClass="bg-amber-500/30"
          highlightClass="bg-amber-400"
        />
      </div>

      <div
        style={{ "--stagger": 3 }}
        className="tf-card-enter tf-card-lift rounded-2xl border border-[#202030] bg-[#101018] p-4 hover:border-[#2e2e44]"
      >
        <div className="flex items-center justify-between">
          <KpiIcon className="border-pink-400/25 bg-pink-500/12 text-pink-300">
            <circle cx="8" cy="8" r="5.5" />
            <path d="M8 5.25v3.25" />
            <circle
              cx="8"
              cy="10.75"
              r="0.5"
              fill="currentColor"
              stroke="none"
            />
          </KpiIcon>
          <span
            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium tabular-nums ${
              overdueCount > 0
                ? "border-rose-400/25 bg-rose-500/12 text-rose-300"
                : "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            {overdueCount === 1 ? "1 atrasada" : `${overdueCount} atrasadas`}
          </span>
        </div>
        <p className="mt-4 font-display text-[28px] leading-none font-bold tracking-tight tabular-nums text-white">
          {urgentOpen}
        </p>
        <p className="mt-1.5 text-xs text-[#7C7C96]">Urgentes em aberto</p>
        <MiniBarChart
          bars={urgentSeries}
          labels={BAR_LABELS}
          mutedClass="bg-pink-500/28"
          highlightClass="bg-pink-400"
        />
      </div>
    </section>
  );
}
