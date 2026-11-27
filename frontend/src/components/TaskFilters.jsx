import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "../constants/tasks";

export function TaskFilters({ filters, onChange, onClear }) {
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
      className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1">
          <label
            htmlFor="filter-search"
            className="block text-xs font-medium uppercase text-slate-600"
          >
            Buscar
          </label>
          <input
            id="filter-search"
            type="search"
            value={filters.search}
            onChange={handleFieldChange("search")}
            placeholder="Título ou descrição..."
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="filter-category"
            className="block text-xs font-medium uppercase text-slate-600"
          >
            Categoria
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={handleFieldChange("category")}
            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm"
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
            className="block text-xs font-medium uppercase text-slate-600"
          >
            Prioridade
          </label>
          <select
            id="filter-priority"
            value={filters.priority}
            onChange={handleFieldChange("priority")}
            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm"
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
            className="block text-xs font-medium uppercase text-slate-600"
          >
            Status
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={handleFieldChange("status")}
            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm"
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
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            Limpar filtros
          </button>
        </div>
      )}
    </section>
  );
}
