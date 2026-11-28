import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "../constants/tasks";

export function TaskFilters({ filters, onChange, onClear, searchInputRef }) {
  const hasActiveFilters = Boolean(
    filters.search || filters.category || filters.priority || filters.status,
  );

  function handleFieldChange(field) {
    return (event) => {
      onChange({ ...filters, [field]: event.target.value });
    };
  }

  return (
    <section
      aria-label="Filtros de tarefas"
      className="rounded-lg border border-white/[0.07] bg-[#141518] p-3.5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1">
          <label
            htmlFor="filter-search"
            className="block text-[11px] font-medium uppercase tracking-wide text-zinc-500"
          >
            Buscar
          </label>
          <input
            ref={searchInputRef}
            id="filter-search"
            type="search"
            value={filters.search}
            onChange={handleFieldChange("search")}
            placeholder="Título ou descrição..."
            className="w-full rounded-md border border-white/[0.08] bg-[#0f1012] px-2.5 py-1.5 text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:border-white/20 focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="filter-category"
            className="block text-[11px] font-medium uppercase tracking-wide text-zinc-500"
          >
            Categoria
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={handleFieldChange("category")}
            className="w-full rounded-md border border-white/[0.08] bg-[#0f1012] px-2.5 py-1.5 text-[13px] text-zinc-100 focus:border-white/20 focus:outline-none"
          >
            <option value="">Todas</option>
            {TASK_CATEGORIES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="filter-priority"
            className="block text-[11px] font-medium uppercase tracking-wide text-zinc-500"
          >
            Prioridade
          </label>
          <select
            id="filter-priority"
            value={filters.priority}
            onChange={handleFieldChange("priority")}
            className="w-full rounded-md border border-white/[0.08] bg-[#0f1012] px-2.5 py-1.5 text-[13px] text-zinc-100 focus:border-white/20 focus:outline-none"
          >
            <option value="">Todas</option>
            {TASK_PRIORITIES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="filter-status"
            className="block text-[11px] font-medium uppercase tracking-wide text-zinc-500"
          >
            Status
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={handleFieldChange("status")}
            className="w-full rounded-md border border-white/[0.08] bg-[#0f1012] px-2.5 py-1.5 text-[13px] text-zinc-100 focus:border-white/20 focus:outline-none"
          >
            <option value="">Todos</option>
            {TASK_STATUSES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-2.5 flex justify-end">
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100"
          >
            Limpar filtros
          </button>
        </div>
      )}
    </section>
  );
}
