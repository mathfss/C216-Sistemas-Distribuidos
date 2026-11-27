export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const TASKS_URL = `${API_URL}/tasks/`;

async function request(url, options, defaultErrorMessage) {
  let response;
  try {
    response = await fetch(url, options);
  } catch (_error) {
    throw new Error("Não foi possível conectar à API.");
  }

  if (!response.ok) {
    let message = defaultErrorMessage;
    try {
      const data = await response.json();
      if (data && typeof data.detail === "string") {
        message = data.detail;
      } else if (data && Array.isArray(data.detail) && data.detail.length > 0) {
        message = data.detail[0].msg || defaultErrorMessage;
      }
    } catch (_parseError) {
      // Mantem mensagem padrao caso a resposta nao tenha corpo JSON
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function listTasks(filters = {}) {
  const params = new URLSearchParams();
  for (const key of ["status", "priority", "category", "search"]) {
    const value = filters[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params.set(key, String(value).trim());
    }
  }

  const queryString = params.toString();
  const url = queryString ? `${TASKS_URL}?${queryString}` : TASKS_URL;
  return request(url, undefined, "Erro ao carregar as tarefas.");
}

export function getTaskSummary() {
  return request(
    `${API_URL}/tasks/summary`,
    undefined,
    "Erro ao carregar o resumo das tarefas.",
  );
}

export function createTask(payload) {
  return request(
    TASKS_URL,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Erro ao criar a tarefa.",
  );
}

export function updateTask(taskId, payload) {
  return request(
    `${API_URL}/tasks/${taskId}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Erro ao atualizar a tarefa.",
  );
}

export function updateTaskStatus(taskId, status) {
  return request(
    `${API_URL}/tasks/${taskId}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    },
    "Erro ao atualizar o status da tarefa.",
  );
}

export function deleteTask(taskId) {
  return request(
    `${API_URL}/tasks/${taskId}`,
    { method: "DELETE" },
    "Erro ao excluir a tarefa.",
  );
}
