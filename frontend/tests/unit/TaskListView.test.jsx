import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TaskListView } from "../../src/components/TaskListView";

const SAMPLE_TASKS = [
  {
    id: 1,
    title: "Otimizar pool de conexões",
    description: "Ajustar limites do SQLAlchemy",
    category: "backend",
    priority: "urgent",
    status: "in_progress",
    due_date: "2026-12-01",
    estimated_hours: 6,
  },
  {
    id: 2,
    title: "Criar tela de filtros",
    description: "Filtros combinados",
    category: "frontend",
    priority: "high",
    status: "pending",
    due_date: "2026-12-15",
    estimated_hours: 4,
  },
];

const SAMPLE_SUMMARY = {
  total: 2,
  by_status: { pending: 1, in_progress: 1, done: 0, canceled: 0 },
  by_priority: { low: 0, medium: 0, high: 1, urgent: 1 },
  completion_rate: 0,
  urgent_open: 1,
};

describe("TaskListView", () => {
  it("renderiza linhas compactas agrupadas por status com códigos TF e datas discretas", () => {
    render(
      <TaskListView
        tasks={SAMPLE_TASKS}
        summary={SAMPLE_SUMMARY}
        loading={false}
        loadError=""
        hasActiveFilters={false}
        onNewTask={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onStatusChange={vi.fn()}
      />,
    );

    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText("TF-1")).toBeInTheDocument();
    expect(within(rows[0]).getByText("01 dez")).toBeInTheDocument();
    expect(within(rows[1]).getByText("TF-2")).toBeInTheDocument();
    expect(within(rows[1]).getByText("15 dez")).toBeInTheDocument();

    const inspector = screen.getByRole("complementary", {
      name: "Propriedades da tarefa",
    });
    expect(within(inspector).getByText("TF-1")).toBeInTheDocument();
  });

  it("permite alternar agrupamento e acionar ações contextuais na linha", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const onStatusChange = vi.fn();

    render(
      <TaskListView
        tasks={SAMPLE_TASKS}
        summary={SAMPLE_SUMMARY}
        loading={false}
        loadError=""
        hasActiveFilters={false}
        onNewTask={vi.fn()}
        onEdit={onEdit}
        onDelete={onDelete}
        onStatusChange={onStatusChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Prioridade" }));
    expect(screen.getByText("Agrupado por prioridade")).toBeInTheDocument();

    const row = screen.getByText("Criar tela de filtros").closest("li");
    await user.click(within(row).getByRole("button", { name: "Iniciar" }));
    expect(onStatusChange).toHaveBeenCalledWith(2, "in_progress");

    await user.click(within(row).getByRole("button", { name: "Editar" }));
    expect(onEdit).toHaveBeenCalledWith(SAMPLE_TASKS[1]);

    await user.click(within(row).getByRole("button", { name: "Excluir" }));
    expect(onDelete).toHaveBeenCalledWith(SAMPLE_TASKS[1]);
  });
});
