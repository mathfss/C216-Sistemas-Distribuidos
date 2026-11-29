import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearSessionStorage,
  saveStoredToken,
  saveStoredWorkspaceId,
} from "../../src/services/apiClient";
import {
  API_URL,
  createTask,
  deleteTask,
  getTaskSummary,
  listTasks,
  updateTask,
  updateTaskStatus,
} from "../../src/services/tasks";

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

describe("tasks service", () => {
  afterEach(() => {
    clearSessionStorage();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("lista tarefas sem filtros, com querystring e cabeçalhos de sessão/workspace", async () => {
    saveStoredToken("jwt-demo", true);
    saveStoredWorkspaceId(7);
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    await listTasks();
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/tasks/`,
      expect.objectContaining({
        credentials: "include",
        headers: expect.objectContaining({
          Authorization: "Bearer jwt-demo",
          "X-Workspace-Id": "7",
        }),
      }),
    );

    await listTasks({
      status: "pending",
      priority: "urgent",
      category: "",
      search: "  api ",
    });
    expect(fetchMock).toHaveBeenLastCalledWith(
      `${API_URL}/tasks/?status=pending&priority=urgent&search=api`,
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("busca resumo de métricas em /tasks/summary", async () => {
    const summary = { total: 4, completion_rate: 25.0, urgent_open: 1 };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(summary)));

    const result = await getTaskSummary();
    expect(result).toEqual(summary);
    expect(fetch).toHaveBeenCalledWith(
      `${API_URL}/tasks/summary`,
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("cria, atualiza e altera status repassando erros detail do backend", async () => {
    const created = { id: 5, title: "Nova tarefa", status: "pending" };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(created, 201))
      .mockResolvedValueOnce(
        jsonResponse(
          {
            detail:
              "Já existe uma tarefa ativa com esse título nessa categoria",
          },
          409,
        ),
      )
      .mockResolvedValueOnce(jsonResponse({ ...created, title: "Editada" }))
      .mockResolvedValueOnce(jsonResponse({ ...created, status: "done" }));

    vi.stubGlobal("fetch", fetchMock);

    expect(
      await createTask({ title: "Nova tarefa", category: "backend" }),
    ).toEqual(created);
    await expect(
      createTask({ title: "Nova tarefa", category: "backend" }),
    ).rejects.toThrow(
      "Já existe uma tarefa ativa com esse título nessa categoria",
    );

    const updated = await updateTask(5, { title: "Editada" });
    expect(updated.title).toBe("Editada");

    const patched = await updateTaskStatus(5, "done");
    expect(patched.status).toBe("done");
  });

  it("trata resposta 204 No Content na exclusão e erro de rede", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, status: 204, json: vi.fn() })
      .mockRejectedValueOnce(new Error("Failed to fetch"));
    vi.stubGlobal("fetch", fetchMock);

    expect(await deleteTask(4)).toBeNull();
    await expect(listTasks()).rejects.toThrow(
      "Não foi possível conectar à API.",
    );
  });
});
