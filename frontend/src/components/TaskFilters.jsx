import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "../constants/tasks";
import { UI_BTN_SECONDARY, UI_CHIP_INPUT } from "../styles/ui";

function FilterChevron() {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="tf-select-fallback-chevron pointer-events-none absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 text-zinc-500"
    >
      <path d="m3 4.5 3 3 3-3" />
    </svg>
  );
}

const FILTER_SELECT =
  "tf-select h-8 appearance-none rounded-lg border border-[#28293D] bg-[#141521] pr-7 pl-2.5 text-xs font-medium text-zinc-300 transition-colors hover:border-[#3A3C58] hover:text-zinc-100 focus:border-[#7C6AF7]/70 focus:ring-2 focus:ring-[#7C6AF7]/20 focus:outline-none";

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
      <div className="relative flex-1 sm:min-w-[190px] sm:flex-initial">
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
          className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#666680]"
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
          className={`${UI_CHIP_INPUT} w-full rounded-lg bg-[#141521] pl-8 sm:w-52`}
        />
      </div>

      <div className="relative">
        <label htmlFor="filter-category" className="sr-only">
          Categoria
        </label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={handleFieldChange("category")}
          className={FILTER_SELECT}
        >
          <option value="">Categoria: Todas</option>
          {TASK_CATEGORIES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <FilterChevron />
      </div>

      <div className="relative">
        <label htmlFor="filter-priority" className="sr-only">
          Prioridade
        </label>
        <select
          id="filter-priority"
          value={filters.priority}
          onChange={handleFieldChange("priority")}
          className={FILTER_SELECT}
        >
          <option value="">Prioridade: Todas</option>
          {TASK_PRIORITIES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <FilterChevron />
      </div>

      <div className="relative">
        <label htmlFor="filter-status" className="sr-only">
          Status
        </label>
        <select
          id="filter-status"
          value={filters.status}
          onChange={handleFieldChange("status")}
          className={FILTER_SELECT}
        >
          <option value="">Status: Todos</option>
          {TASK_STATUSES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <FilterChevron />
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClear}
          className={`${UI_BTN_SECONDARY} h-8 px-2.5 text-[#C4BAFF]`}
        >
          Limpar filtros
        </button>
      )}
    </section>
  );
}
