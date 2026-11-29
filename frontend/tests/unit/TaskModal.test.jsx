import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TaskModal } from "../../src/components/TaskModal";

describe("TaskModal", () => {
  it("valida título obrigatório e prazo para urgente sem chamar onSubmit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<TaskModal onSubmit={onSubmit} onClose={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Criar tarefa" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "O título é obrigatório.",
    );
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Título"), "Corrigir erro crítico");
    await user.selectOptions(screen.getByLabelText("Prioridade"), "urgent");
    await user.click(screen.getByRole("button", { name: "Criar tarefa" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Tarefas urgentes precisam de data limite.",
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("envia valores normalizados ao criar uma tarefa e fecha o modal", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({});
    const onClose = vi.fn();
    render(<TaskModal onSubmit={onSubmit} onClose={onClose} />);

    await user.type(screen.getByLabelText("Título"), "  Configurar Docker  ");
    await user.type(
      screen.getByLabelText("Descrição"),
      "Ajustar compose para produção",
    );
    await user.selectOptions(screen.getByLabelText("Categoria"), "devops");
    await user.selectOptions(screen.getByLabelText("Prioridade"), "high");
    await user.type(screen.getByLabelText("Horas estimadas"), "5");
    await user.click(screen.getByRole("button", { name: "Criar tarefa" }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: "Configurar Docker",
      description: "Ajustar compose para produção",
      category: "devops",
      priority: "high",
      due_date: null,
      estimated_hours: 5,
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("preenche campos e exibe select de status no modo de edição", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({});
    const existingTask = {
      id: 2,
      title: "Criar tela de filtros",
      description: "Filtros combinados",
      category: "frontend",
      priority: "high",
      status: "pending",
      due_date: "2026-12-15",
      estimated_hours: 4,
    };

    render(
      <TaskModal task={existingTask} onSubmit={onSubmit} onClose={vi.fn()} />,
    );

    expect(screen.getByLabelText("Título")).toHaveValue(
      "Criar tela de filtros",
    );
    expect(screen.getByLabelText("Status")).toHaveValue("pending");

    await user.selectOptions(screen.getByLabelText("Status"), "in_progress");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Criar tela de filtros",
        status: "in_progress",
        due_date: "2026-12-15",
      }),
    );
  });

  it("exibe erro da API e mantém campos preenchidos quando onSubmit falha", async () => {
    const user = userEvent.setup();
    const onSubmit = vi
      .fn()
      .mockRejectedValue(
        new Error("Já existe uma tarefa ativa com esse título nessa categoria"),
      );
    const onClose = vi.fn();

    render(<TaskModal onSubmit={onSubmit} onClose={onClose} />);

    const titleInput = screen.getByLabelText("Título");
    await user.type(titleInput, "Configurar pool de conexões");
    await user.click(screen.getByRole("button", { name: "Criar tarefa" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Já existe uma tarefa ativa com esse título nessa categoria",
    );
    expect(titleInput).toHaveValue("Configurar pool de conexões");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("fecha o modal ao clicar em Cancelar ou pressionar Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<TaskModal onSubmit={vi.fn()} onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    await user.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("exibe breadcrumb, tarefas relacionadas e permite adicionar comentário no drawer de detalhes", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    const task = {
      id: 7,
      title: "Refinar layout do painel",
      description: "Ajustar propriedades laterais",
      category: "frontend",
      priority: "medium",
      status: "in_progress",
      due_date: "2026-12-10",
      estimated_hours: 3,
    };
    const related = {
      id: 8,
      title: "Ajustar contraste dos botões",
      category: "frontend",
      priority: "low",
      status: "done",
    };

    render(
      <TaskModal
        task={task}
        allTasks={[task, related]}
        onSubmit={vi.fn().mockResolvedValue({})}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getAllByText("TF-7").length).toBeGreaterThan(0);
    expect(
      screen.getByText("Ajustar contraste dos botões"),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText("Adicionar comentário"),
      "Progresso validado no review",
    );
    await user.click(screen.getByRole("button", { name: "Comentar" }));

    expect(
      screen.getByText("Progresso validado no review"),
    ).toBeInTheDocument();
  });
});
