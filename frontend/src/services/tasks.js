import { API_URL, apiRequest } from "./apiClient";

export { API_URL };

export function listTasks(filters = {}) {
  const params = new URLSearchParams();
  for (const key of ["status", "priority", "category", "search"]) {
    const value = filters[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params.set(key, String(value).trim());
    }
  }

  const queryString = params.toString();
  const path = queryString ? `/tasks/?${queryString}` : "/tasks/";
  return apiRequest(path, undefined, "Erro ao carregar as tarefas.");
}

export function getTaskSummary() {
  return apiRequest(
    "/tasks/summary",
    undefined,
    "Erro ao carregar o resumo das tarefas.",
  );
}

export function createTask(payload) {
  return apiRequest(
    "/tasks/",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Erro ao criar a tarefa.",
  );
}

export function updateTask(taskId, payload) {
  return apiRequest(
    `/tasks/${taskId}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Erro ao atualizar a tarefa.",
  );
}

export function updateTaskStatus(taskId, status) {
  return apiRequest(
    `/tasks/${taskId}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    },
    "Erro ao atualizar o status da tarefa.",
  );
}

export function deleteTask(taskId) {
  return apiRequest(
    `/tasks/${taskId}`,
    { method: "DELETE" },
    "Erro ao excluir a tarefa.",
  );
}
