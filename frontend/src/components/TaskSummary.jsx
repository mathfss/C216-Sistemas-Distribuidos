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
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">Total</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {summary.total}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">
            Em progresso
          </p>
          <p className="mt-1 text-2xl font-bold text-sky-700">{inProgress}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">
            Concluídas
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{done}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">
            Urgentes em aberto
          </p>
          <p
            className={`mt-1 text-2xl font-bold ${
              urgentOpen > 0 ? "text-red-700" : "text-slate-900"
            }`}
          >
            {urgentOpen}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">Progresso geral</span>
          <span className="font-semibold text-slate-900">
            {completionRate}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Progresso geral"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
        >
          <div
            className="h-full rounded-full bg-emerald-600 transition-all"
            style={{ width: `${Math.min(100, Math.max(0, completionRate))}%` }}
          />
        </div>
      </div>
    </section>
  );
}
