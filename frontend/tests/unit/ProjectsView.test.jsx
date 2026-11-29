import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProjectsView } from "../../src/components/ProjectsView";

const SAMPLE_TASKS = [
  {
    id: 1,
    title: "Otimizar pool de conexões",
    category: "backend",
    priority: "urgent",
    status: "in_progress",
    due_date: "2026-12-01",
    estimated_hours: 6,
  },
  {
    id: 2,
    title: "Criar índice composto",
    category: "database",
    priority: "high",
    status: "pending",
    due_date: "2026-11-20",
    estimated_hours: 4,
  },
  {
    id: 3,
    title: "Refinar tokens visuais",
    category: "design",
    priority: "low",
    status: "done",
    due_date: "2026-11-28",
    estimated_hours: 3,
  },
  {
    id: 4,
    title: "Doc legada",
    category: "docs",
    priority: "low",
    status: "canceled",
    due_date: null,
    estimated_hours: 2,
  },
];

const SAMPLE_SUMMARY = {
  total: 4,
  by_status: { pending: 1, in_progress: 1, done: 1, canceled: 1 },
  by_priority: { low: 2, medium: 0, high: 1, urgent: 1 },
  completion_rate: 25,
  urgent_open: 1,
};

describe("ProjectsView", () => {
  it("agrupa projetos reais nas 4 colunas (Ativos, Pausados, Planejados, Concluídos)", () => {
    render(
      <ProjectsView
        tasks={SAMPLE_TASKS}
        summary={SAMPLE_SUMMARY}
        loading={false}
        loadError=""
        onOpenProject={vi.fn()}
        onNewTask={vi.fn()}
      />,
    );

    const activeCol = screen.getByRole("region", { name: "Projetos Ativos" });
    const plannedCol = screen.getByRole("region", {
      name: "Projetos Planejados",
    });
    const completedCol = screen.getByRole("region", {
      name: "Projetos Concluídos",
    });
    const pausedCol = screen.getByRole("region", { name: "Projetos Pausados" });

    expect(within(activeCol).getByText("Backend API")).toBeInTheDocument();
    expect(within(plannedCol).getByText("Banco de Dados")).toBeInTheDocument();
    expect(within(completedCol).getByText("Design System")).toBeInTheDocument();
    expect(within(pausedCol).getByText("Documentação")).toBeInTheDocument();
  });

  it("filtra projetos com urgentes e abre as tarefas da frente ao clicar", async () => {
    const user = userEvent.setup();
    const onOpenProject = vi.fn();

    render(
      <ProjectsView
        tasks={SAMPLE_TASKS}
        summary={SAMPLE_SUMMARY}
        loading={false}
        loadError=""
        onOpenProject={onOpenProject}
        onNewTask={vi.fn()}
      />,
    );

    await user.selectOptions(
      screen.getByLabelText("Filtrar projetos"),
      "urgent",
    );
    expect(screen.getByText("Backend API")).toBeInTheDocument();
    expect(screen.queryByText("Design System")).not.toBeInTheDocument();

    await user.click(screen.getByText("Backend API"));
    expect(onOpenProject).toHaveBeenCalledWith("backend");
  });
});
