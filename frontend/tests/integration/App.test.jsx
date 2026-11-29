import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../src/App";
import { clearSessionStorage } from "../../src/services/apiClient";

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

const MOCK_ME = {
  user: {
    id: 1,
    full_name: "Ana Costa",
    email: "ana@taskflow.dev",
    auth_provider: "local",
    onboarding_completed: true,
    created_at: "2026-11-28T10:00:00Z",
  },
  workspaces: [
    {
      id: 1,
      name: "Engenharia",
      slug: "engenharia",
      description: "Time principal",
      role: "owner",
      projects: [],
    },
  ],
};

const MOCK_SUMMARY = {
  total: 4,
  by_status: { pending: 1, in_progress: 1, done: 1, canceled: 1 },
  by_priority: { low: 1, medium: 1, high: 1, urgent: 1 },
  completion_rate: 25,
  urgent_open: 1,
};

const MOCK_TASKS = [
  {
    id: 1,
    title: "Configurar pool de conexões",
    description: "Ajustar limites do SQLAlchemy",
    category: "backend",
    priority: "urgent",
    status: "in_progress",
    due_date: "2026-12-10",
    estimated_hours: 6,
  },
  {
    id: 2,
    title: "Criar tela de filtros",
    description: "Filtros por status e prioridade",
    category: "frontend",
    priority: "high",
    status: "pending",
    due_date: "2026-12-15",
    estimated_hours: 4,
  },
];

function createAuthedFetch(handler) {
  return vi.fn((url, options) => {
    const target = String(url);
    if (target.includes("/auth/providers")) {
      return Promise.resolve(jsonResponse({ google_enabled: false }));
    }
    if (target.includes("/auth/me")) {
      return Promise.resolve(jsonResponse(MOCK_ME));
    }
    return handler(target, options);
  });
}

describe("App Integration", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
    clearSessionStorage();
  });

  afterEach(() => {
    clearSessionStorage();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("exibe estado de carregamento enquanto aguarda as tarefas da API", async () => {
    vi.stubGlobal(
      "fetch",
      createAuthedFetch(() => new Promise(() => {})),
    );
    render(<App />);

    expect(
      await screen.findByText("Carregando tarefas..."),
    ).toBeInTheDocument();
  });

  it("renderiza resumo de métricas e lista de tarefas vindas da API", async () => {
    vi.stubGlobal(
      "fetch",
      createAuthedFetch((target) => {
        if (target.includes("/tasks/summary")) {
          return Promise.resolve(jsonResponse(MOCK_SUMMARY));
        }
        return Promise.resolve(jsonResponse(MOCK_TASKS));
      }),
    );

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText("Configurar pool de conexões"),
      ).toBeInTheDocument();
    });

    expect(screen.getByText("Criar tela de filtros")).toBeInTheDocument();
    expect(screen.getByText("25%")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("exibe estado vazio quando não há tarefas cadastradas", async () => {
    vi.stubGlobal(
      "fetch",
      createAuthedFetch((target) => {
        if (target.includes("/tasks/summary")) {
          return Promise.resolve(
            jsonResponse({ ...MOCK_SUMMARY, total: 0, completion_rate: 0 }),
          );
        }
        return Promise.resolve(jsonResponse([]));
      }),
    );

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText("Nenhuma tarefa cadastrada ainda."),
      ).toBeInTheDocument();
    });
  });

  it("aplica filtros e envia querystring atualizada para a API", async () => {
    const user = userEvent.setup();
    const fetchMock = createAuthedFetch((target) => {
      if (target.includes("/tasks/summary")) {
        return Promise.resolve(jsonResponse(MOCK_SUMMARY));
      }
      return Promise.resolve(jsonResponse(MOCK_TASKS));
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText("Configurar pool de conexões"),
      ).toBeInTheDocument();
    });

    await user.selectOptions(screen.getByLabelText("Status"), "pending");

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("/tasks/?status=pending"),
        expect.objectContaining({ credentials: "include" }),
      );
    });

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));

    await waitFor(() => {
      expect(screen.getByLabelText("Status")).toHaveValue("");
    });
  });

  it("exibe alerta quando não consegue conectar à API de tarefas", async () => {
    vi.stubGlobal(
      "fetch",
      createAuthedFetch(() => Promise.reject(new Error("Failed to fetch"))),
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Não foi possível conectar à API.",
      );
    });
  });

  it("cria uma nova tarefa pelo modal e recarrega a lista", async () => {
    const user = userEvent.setup();
    const tasksState = [...MOCK_TASKS];
    const fetchMock = createAuthedFetch((target, options) => {
      if (target.includes("/tasks/summary")) {
        return Promise.resolve(
          jsonResponse({ ...MOCK_SUMMARY, total: tasksState.length }),
        );
      }
      if (options?.method === "POST") {
        const body = JSON.parse(options.body);
        const created = { id: 3, status: "pending", ...body };
        tasksState.unshift(created);
        return Promise.resolve(jsonResponse(created, 201));
      }
      return Promise.resolve(jsonResponse([...tasksState]));
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    await screen.findByText("Configurar pool de conexões");

    await user.click(screen.getByRole("button", { name: "+ Nova tarefa" }));
    const dialog = screen.getByRole("dialog");
    await user.type(
      within(dialog).getByLabelText("Título"),
      "Criar testes E2E",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Criar tarefa" }),
    );

    await waitFor(() => {
      expect(screen.getByText("Criar testes E2E")).toBeInTheDocument();
    });
  });

  it("edita uma tarefa existente pelo modal", async () => {
    const user = userEvent.setup();
    const tasksState = [...MOCK_TASKS];
    vi.stubGlobal(
      "fetch",
      createAuthedFetch((target, options) => {
        if (target.includes("/tasks/summary")) {
          return Promise.resolve(jsonResponse(MOCK_SUMMARY));
        }
        if (options?.method === "PUT") {
          const body = JSON.parse(options.body);
          tasksState[1] = { ...tasksState[1], ...body };
          return Promise.resolve(jsonResponse(tasksState[1]));
        }
        return Promise.resolve(jsonResponse([...tasksState]));
      }),
    );

    render(<App />);
    const titleNode = await screen.findByText("Criar tela de filtros");
    const card = titleNode.closest("li");
    await user.click(within(card).getByRole("button", { name: "Editar" }));

    const dialog = screen.getByRole("dialog");
    const titleInput = within(dialog).getByLabelText("Título");
    await user.clear(titleInput);
    await user.type(titleInput, "Tela de filtros revisada");
    await user.click(
      within(dialog).getByRole("button", { name: "Salvar alterações" }),
    );

    await waitFor(() => {
      expect(screen.getByText("Tela de filtros revisada")).toBeInTheDocument();
    });
  });

  it("altera o status da tarefa com o botão rápido", async () => {
    const user = userEvent.setup();
    const tasksState = [...MOCK_TASKS];
    const fetchMock = createAuthedFetch((target, options) => {
      if (target.includes("/tasks/summary")) {
        return Promise.resolve(jsonResponse(MOCK_SUMMARY));
      }
      if (options?.method === "PATCH") {
        tasksState[0] = { ...tasksState[0], status: "done" };
        return Promise.resolve(jsonResponse(tasksState[0]));
      }
      return Promise.resolve(jsonResponse([...tasksState]));
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    await screen.findByText("Configurar pool de conexões");

    await user.click(screen.getByRole("button", { name: "Concluir" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("/tasks/1/status"),
        expect.objectContaining({ method: "PATCH" }),
      );
    });
  });

  it("exclui uma tarefa após confirmação no modal", async () => {
    const user = userEvent.setup();
    let tasksState = [...MOCK_TASKS];
    vi.stubGlobal(
      "fetch",
      createAuthedFetch((target, options) => {
        if (target.includes("/tasks/summary")) {
          return Promise.resolve(jsonResponse(MOCK_SUMMARY));
        }
        if (options?.method === "DELETE") {
          tasksState = tasksState.filter((item) => item.id !== 2);
          return Promise.resolve({ ok: true, status: 204, json: vi.fn() });
        }
        return Promise.resolve(jsonResponse([...tasksState]));
      }),
    );

    render(<App />);
    const titleNode = await screen.findByText("Criar tela de filtros");
    const card = titleNode.closest("li");
    await user.click(within(card).getByRole("button", { name: "Excluir" }));

    const dialog = screen.getByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Confirmar exclusão" }),
    );

    await waitFor(() => {
      expect(
        screen.queryByText("Criar tela de filtros"),
      ).not.toBeInTheDocument();
    });
  });
});
