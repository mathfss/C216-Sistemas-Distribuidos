import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../../src/App";

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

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

describe("App Integration", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("exibe estado de carregamento enquanto aguarda a API", () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));
    render(<App />);

    expect(screen.getByText("Carregando tarefas...")).toBeInTheDocument();
  });

  it("renderiza resumo de métricas e lista de tarefas vindas da API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url) => {
        if (String(url).includes("/tasks/summary")) {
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
      vi.fn((url) => {
        if (String(url).includes("/tasks/summary")) {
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
    const fetchMock = vi.fn((url) => {
      if (String(url).includes("/tasks/summary")) {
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
        undefined,
      );
    });

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));

    await waitFor(() => {
      expect(screen.getByLabelText("Status")).toHaveValue("");
    });
  });

  it("exibe alerta quando não consegue conectar à API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Failed to fetch")),
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Não foi possível conectar à API.",
      );
    });
  });
});
