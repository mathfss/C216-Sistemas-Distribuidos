import { useEffect, useState } from "react";
import { TaskFilters } from "./components/TaskFilters";
import { TaskList } from "./components/TaskList";
import { TaskSummary } from "./components/TaskSummary";
import { getTaskSummary, listTasks } from "./services/tasks";

const EMPTY_FILTERS = {
  search: "",
  category: "",
  priority: "",
  status: "",
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const hasActiveFilters = Boolean(
    filters.search || filters.category || filters.priority || filters.status,
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");

    Promise.all([listTasks(filters), getTaskSummary()])
      .then(([taskData, summaryData]) => {
        if (!active) return;
        setTasks(taskData);
        setSummary(summaryData);
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(error.message);
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl space-y-6 p-4 sm:p-6">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-slate-900">TaskFlow</h1>
        <p className="text-slate-600">
          Gestão de tarefas e demandas do time de tecnologia.
        </p>
      </header>

      <TaskSummary summary={summary} />

      <TaskFilters
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(EMPTY_FILTERS)}
      />

      <section aria-labelledby="tasks-heading" className="space-y-3">
        <h2 id="tasks-heading" className="text-xl font-semibold text-slate-900">
          Tarefas
        </h2>

        {loading && (
          <p className="text-sm text-slate-600">Carregando tarefas...</p>
        )}

        {loadError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {loadError}
          </p>
        )}

        {!loading && !loadError && (
          <TaskList tasks={tasks} hasActiveFilters={hasActiveFilters} />
        )}
      </section>
    </main>
  );
}
