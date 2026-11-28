import { useState } from "react";
import { TASK_CATEGORIES, TASK_STATUSES } from "../constants/tasks";

function IconBase({ children, className = "h-[15px] w-[15px] shrink-0" }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

function DashboardIcon() {
  return (
    <IconBase>
      <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1" />
      <rect x="9" y="2.5" width="4.5" height="4.5" rx="1" />
      <rect x="2.5" y="9" width="4.5" height="4.5" rx="1" />
      <rect x="9" y="9" width="4.5" height="4.5" rx="1" />
    </IconBase>
  );
}

function FolderIcon() {
  return (
    <IconBase>
      <path d="M2.25 4.25A1.25 1.25 0 0 1 3.5 3h3l1.25 1.5h4.75a1.25 1.25 0 0 1 1.25 1.25v6A1.25 1.25 0 0 1 12.5 13h-9a1.25 1.25 0 0 1-1.25-1.25v-7.5Z" />
    </IconBase>
  );
}

function SearchIcon() {
  return (
    <IconBase>
      <circle cx="7.25" cy="7.25" r="4.5" />
      <path d="m10.75 10.75 2.75 2.75" />
    </IconBase>
  );
}

function ComposeIcon() {
  return (
    <IconBase>
      <path d="M12.5 8.5v3.25a1.25 1.25 0 0 1-1.25 1.25h-7a1.25 1.25 0 0 1-1.25-1.25v-7A1.25 1.25 0 0 1 4.25 3.5H7.5" />
      <path d="M11.25 2.75 13.25 4.75 8 10H6V8l5.25-5.25Z" />
    </IconBase>
  );
}

function InboxIcon() {
  return (
    <IconBase>
      <rect x="2.25" y="3" width="11.5" height="10" rx="1.75" />
      <path d="M2.25 9h3.25l1.1 1.5h2.8L10.5 9h3.25" />
    </IconBase>
  );
}

function UrgentIcon() {
  return (
    <IconBase>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 5.25v3.25" />
      <circle cx="8" cy="10.75" r="0.5" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

function StatusIcon({ status }) {
  if (status === "done") {
    return (
      <IconBase className="h-[15px] w-[15px] shrink-0 text-emerald-400">
        <circle cx="8" cy="8" r="5.5" />
        <path d="m5.75 8.1 1.5 1.5 3-3.2" />
      </IconBase>
    );
  }
  if (status === "in_progress") {
    return (
      <IconBase className="h-[15px] w-[15px] shrink-0 text-amber-400">
        <circle cx="8" cy="8" r="5.5" />
        <path
          d="M8 2.5a5.5 5.5 0 0 1 0 11Z"
          fill="currentColor"
          stroke="none"
        />
      </IconBase>
    );
  }
  if (status === "canceled") {
    return (
      <IconBase className="h-[15px] w-[15px] shrink-0 text-zinc-500">
        <circle cx="8" cy="8" r="5.5" />
        <path d="m6 6 4 4m0-4-4 4" />
      </IconBase>
    );
  }
  return (
    <IconBase className="h-[15px] w-[15px] shrink-0 text-zinc-400">
      <circle cx="8" cy="8" r="5.5" strokeDasharray="2 2" />
    </IconBase>
  );
}

function CategoryIcon() {
  return (
    <IconBase>
      <path d="M2.75 5.25 8 2.75l5.25 2.5L8 7.75l-5.25-2.5Z" />
      <path d="M2.75 8.25 8 10.75l5.25-2.5" />
      <path d="M2.75 11.25 8 13.75l5.25-2.5" />
    </IconBase>
  );
}

function ChevronIcon({ open }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
      className={`h-2.5 w-2.5 transition-transform ${open ? "" : "-rotate-90"}`}
    >
      <path d="M3 4.5 6 7.5 9 4.5H3Z" />
    </svg>
  );
}

function NavButton({ active, icon, label, count, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${
        active
          ? "bg-white/[0.08] font-medium text-zinc-100"
          : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
      }`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span className={active ? "text-zinc-100" : "text-zinc-400"}>
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </span>
      {count !== undefined && count > 0 && (
        <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-zinc-300">
          {count}
        </span>
      )}
    </button>
  );
}

export function Sidebar({
  activePage = "dashboard",
  onSelectPage,
  filters,
  summary,
  onSelectFilter,
  onNewTask,
  onFocusSearch,
  mobileOpen = false,
  onCloseMobile,
}) {
  const [viewsOpen, setViewsOpen] = useState(true);
  const [categoriesOpen, setCategoriesOpen] = useState(true);

  const isDashboardActive = activePage === "dashboard";
  const isProjectsActive = activePage === "projects";
  const isAllTasksActive =
    activePage === "tasks" &&
    !filters.status &&
    !filters.priority &&
    !filters.category;
  const isUrgentActive =
    activePage === "tasks" &&
    filters.priority === "urgent" &&
    !filters.status &&
    !filters.category;

  function applyTaskNavigation(nextFilters) {
    onSelectPage?.("tasks");
    onSelectFilter(nextFilters);
    if (onCloseMobile) {
      onCloseMobile();
    }
  }

  const content = (
    <aside
      aria-label="Navegação principal"
      className="flex h-full w-60 shrink-0 flex-col bg-[#08090a] text-zinc-200 select-none"
    >
      <div className="flex h-12 items-center justify-between px-3">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex h-5 w-5 items-center justify-center rounded bg-zinc-100 text-[11px] font-bold text-zinc-950"
          >
            T
          </span>
          <span className="text-[13px] font-semibold tracking-tight text-zinc-100">
            TaskFlow
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              if (onFocusSearch) onFocusSearch();
              if (onCloseMobile) onCloseMobile();
            }}
            aria-label="Focar busca"
            title="Buscar tarefas"
            className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100"
          >
            <SearchIcon />
          </button>
          <button
            type="button"
            onClick={() => {
              onNewTask();
              if (onCloseMobile) onCloseMobile();
            }}
            aria-label="Criar nova tarefa"
            title="Nova tarefa"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.05] text-zinc-200 transition-colors hover:bg-white/[0.1] hover:text-white"
          >
            <ComposeIcon />
          </button>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-2 py-2">
        <div className="space-y-0.5">
          <NavButton
            active={isDashboardActive}
            icon={<DashboardIcon />}
            label="Dashboard"
            onClick={() => {
              onSelectPage?.("dashboard");
              if (onCloseMobile) onCloseMobile();
            }}
          />
          <NavButton
            active={isProjectsActive}
            icon={<FolderIcon />}
            label="Projetos"
            onClick={() => {
              onSelectPage?.("projects");
              if (onCloseMobile) onCloseMobile();
            }}
          />
          <NavButton
            active={isAllTasksActive}
            icon={<InboxIcon />}
            label="Todas as tarefas"
            onClick={() =>
              applyTaskNavigation({
                search: filters.search,
                category: "",
                priority: "",
                status: "",
              })
            }
          />
          <NavButton
            active={isUrgentActive}
            icon={<UrgentIcon />}
            label="Urgentes"
            count={summary?.urgent_open}
            onClick={() =>
              applyTaskNavigation({
                search: filters.search,
                category: "",
                priority: isUrgentActive ? "" : "urgent",
                status: "",
              })
            }
          />
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setViewsOpen((prev) => !prev)}
            className="flex w-full items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-zinc-500 transition-colors hover:text-zinc-300"
          >
            <span>Visualizações</span>
            <ChevronIcon open={viewsOpen} />
          </button>

          {viewsOpen && (
            <div className="space-y-0.5">
              {TASK_STATUSES.map(({ value, label }) => {
                const active =
                  activePage === "tasks" && filters.status === value;
                return (
                  <NavButton
                    key={value}
                    active={active}
                    icon={<StatusIcon status={value} />}
                    label={label}
                    onClick={() =>
                      applyTaskNavigation({
                        search: filters.search,
                        category: "",
                        priority: "",
                        status: active ? "" : value,
                      })
                    }
                  />
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setCategoriesOpen((prev) => !prev)}
            className="flex w-full items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-zinc-500 transition-colors hover:text-zinc-300"
          >
            <span>Categorias</span>
            <ChevronIcon open={categoriesOpen} />
          </button>

          {categoriesOpen && (
            <div className="space-y-0.5">
              {TASK_CATEGORIES.map(({ value, label }) => {
                const active =
                  activePage === "tasks" && filters.category === value;
                return (
                  <NavButton
                    key={value}
                    active={active}
                    icon={<CategoryIcon />}
                    label={label}
                    onClick={() =>
                      applyTaskNavigation({
                        search: filters.search,
                        category: active ? "" : value,
                        priority: "",
                        status: "",
                      })
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      </nav>

      <div className="border-t border-white/[0.06] px-3.5 py-2.5 text-[11px] text-zinc-500">
        Workspace · Engenharia
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden md:flex">{content}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60"
          />
          <div className="relative z-10 flex h-full border-r border-white/[0.08]">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
