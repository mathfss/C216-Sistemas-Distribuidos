export function TaskSummary({ summary }) {
  if (!summary) {
    return null;
  }

  const inProgress = summary.by_status?.in_progress ?? 0;
  const done = summary.by_status?.done ?? 0;
  const urgentOpen = summary.urgent_open ?? 0;
  const completionRate = summary.completion_rate ?? 0;

  return (
    <section aria-label="Resumo das tarefas" className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-white/[0.07] bg-[#141518] p-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            Total
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-zinc-100">
            {summary.total}
          </p>
        </div>
        <div className="rounded-lg border border-white/[0.07] bg-[#141518] p-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            Em progresso
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-amber-300">
            {inProgress}
          </p>
        </div>
        <div className="rounded-lg border border-white/[0.07] bg-[#141518] p-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            Concluídas
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-emerald-400">
            {done}
          </p>
        </div>
        <div className="rounded-lg border border-white/[0.07] bg-[#141518] p-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            Urgentes em aberto
          </p>
          <p
            className={`mt-1 text-xl font-semibold tabular-nums ${
              urgentOpen > 0 ? "text-red-400" : "text-zinc-100"
            }`}
          >
            {urgentOpen}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-white/[0.07] bg-[#141518] px-4 py-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-zinc-400">Progresso geral</span>
          <span className="font-medium tabular-nums text-zinc-200">
            {completionRate}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Progresso geral"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
        >
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${Math.min(100, Math.max(0, completionRate))}%` }}
          />
        </div>
      </div>
    </section>
  );
}
