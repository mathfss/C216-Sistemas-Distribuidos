import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TaskList } from "../../src/components/TaskList";

const SAMPLE_TASKS = [
  {
    id: 1,
    title: "Ajustar pool de conexões",
    description: "Limites do SQLAlchemy",
    category: "backend",
    priority: "low",
    status: "pending",
    due_date: "2026-12-10",
    estimated_hours: 4,
  },
  {
    id: 2,
    title: "Corrigir vazamento de memória",
    description: "Worker em produção",
    category: "devops",
    priority: "urgent",
    status: "pending",
    due_date: "2026-12-01",
    estimated_hours: 6,
  },
];

describe("TaskList (Kanban Board)", () => {
  it("renderiza as 4 colunas do TaskFlow e ordena coluna por prioridade", async () => {
    const user = userEvent.setup();
    render(
      <TaskList
        tasks={SAMPLE_TASKS}
        hasActiveFilters={false}
        onNewTask={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onStatusChange={vi.fn()}
      />,
    );

    const pendingCol = screen.getByRole("region", { name: "Coluna Pendente" });
    expect(
      screen.getByRole("region", { name: "Coluna Em progresso" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Coluna Concluída" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Coluna Cancelada" }),
    ).toBeInTheDocument();

    let items = within(pendingCol).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Ajustar pool de conexões");

    await user.click(
      screen.getByRole("button", { name: "Ordenar Pendente por prioridade" }),
    );

    items = within(pendingCol).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Corrigir vazamento de memória");
  });

  it("permite mover tarefa entre colunas via drag-and-drop", () => {
    const onStatusChange = vi.fn();
    render(
      <TaskList
        tasks={SAMPLE_TASKS}
        hasActiveFilters={false}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onStatusChange={onStatusChange}
      />,
    );

    const card = screen.getByText("Ajustar pool de conexões").closest("li");
    const targetColumn = screen.getByRole("region", {
      name: "Coluna Em progresso",
    });

    const dataTransfer = {
      data: {},
      setData(type, val) {
        this.data[type] = val;
      },
      getData(type) {
        return this.data[type] ?? "";
      },
      effectAllowed: "move",
      dropEffect: "move",
    };

    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.dragOver(targetColumn, { dataTransfer });
    fireEvent.drop(targetColumn, { dataTransfer });

    expect(onStatusChange).toHaveBeenCalledWith(1, "in_progress");
  });
});
