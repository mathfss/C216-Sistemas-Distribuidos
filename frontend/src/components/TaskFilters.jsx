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
      className="flex flex-wrap items-center gap-2"
    >
      <div className="relative flex-1 sm:min-w-[200px] sm:flex-initial">
        <label htmlFor="filter-search" className="sr-only">
          Buscar
        </label>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#66667E]"
        >
          <circle cx="7.25" cy="7.25" r="4.5" />
          <path d="m10.75 10.75 2.75 2.75" />
        </svg>
        <input
          ref={searchInputRef}
          id="filter-search"
          type="search"
          value={filters.search}
          onChange={handleFieldChange("search")}
          placeholder="Buscar tarefas..."
          className="w-full rounded-lg border border-[#242436] bg-[#12121C] py-1.5 pr-3 pl-8 text-xs text-zinc-100 placeholder:text-[#66667E] focus:border-[#7C6AF7]/60 focus:outline-none sm:w-52"
        />
      </div>

      <div>
        <label htmlFor="filter-category" className="sr-only">
          Categoria
        </label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={handleFieldChange("category")}
          className="rounded-lg border border-[#242436] bg-[#12121C] px-2.5 py-1.5 text-xs text-zinc-300 focus:border-[#7C6AF7]/60 focus:outline-none"
        >
          <option value="">Categoria: Todas</option>
          {TASK_CATEGORIES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-priority" className="sr-only">
          Prioridade
        </label>
        <select
          id="filter-priority"
          value={filters.priority}
          onChange={handleFieldChange("priority")}
          className="rounded-lg border border-[#242436] bg-[#12121C] px-2.5 py-1.5 text-xs text-zinc-300 focus:border-[#7C6AF7]/60 focus:outline-none"
        >
          <option value="">Prioridade: Todas</option>
          {TASK_PRIORITIES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-status" className="sr-only">
          Status
        </label>
        <select
          id="filter-status"
          value={filters.status}
          onChange={handleFieldChange("status")}
          className="rounded-lg border border-[#242436] bg-[#12121C] px-2.5 py-1.5 text-xs text-zinc-300 focus:border-[#7C6AF7]/60 focus:outline-none"
        >
          <option value="">Status: Todos</option>
          {TASK_STATUSES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg border border-[#2A2A3E] bg-[#161624] px-2.5 py-1.5 text-xs font-medium text-[#B4A8FF] transition-colors hover:bg-[#1E1E32]"
        >
          Limpar filtros
        </button>
      )}
    </section>
  );
}
