export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

const TOKEN_KEY = "taskflow:access_token";
const WORKSPACE_KEY = "taskflow:workspace_id";

let onUnauthorizedCallback = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorizedCallback = handler;
}

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  try {
    return (
      window.localStorage.getItem(TOKEN_KEY) ||
      window.sessionStorage.getItem(TOKEN_KEY)
    );
  } catch {
    return null;
  }
}

export function saveStoredToken(token, rememberMe = true) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.removeItem(TOKEN_KEY);
    if (!token) return;
    if (rememberMe) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.sessionStorage.setItem(TOKEN_KEY, token);
    }
  } catch {
    // Ignora falhas de storage em ambientes restritos
  }
}

export function getStoredWorkspaceId() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(WORKSPACE_KEY);
  } catch {
    return null;
  }
}

export function saveStoredWorkspaceId(workspaceId) {
  if (typeof window === "undefined") return;
  try {
    if (workspaceId === null || workspaceId === undefined) {
      window.localStorage.removeItem(WORKSPACE_KEY);
    } else {
      window.localStorage.setItem(WORKSPACE_KEY, String(workspaceId));
    }
  } catch {
    // Ignora falhas de storage
  }
}

export function clearSessionStorage() {
  saveStoredToken(null);
  saveStoredWorkspaceId(null);
}

export async function apiRequest(
  path,
  options = {},
  defaultErrorMessage = "Erro ao processar a requisição.",
) {
  const {
    skipAuth = false,
    skipUnauthorizedHandler = false,
    workspaceId,
    headers: customHeaders = {},
    ...fetchOptions
  } = options;

  const headers = { ...customHeaders };
  if (!skipAuth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const activeWorkspace = workspaceId ?? getStoredWorkspaceId();
    if (activeWorkspace) {
      headers["X-Workspace-Id"] = String(activeWorkspace);
    }
  }

  const url = path.startsWith("http") ? path : `${API_URL}${path}`;
  let response;
  try {
    response = await fetch(url, {
      credentials: "include",
      ...fetchOptions,
      headers,
    });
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
        const rawMsg = data.detail[0].msg || defaultErrorMessage;
        message = rawMsg.replace(/^Value error,\s*/i, "");
      }
    } catch (_parseError) {
      // Mantem mensagem padrao caso a resposta nao tenha corpo JSON
    }

    if (
      response.status === 401 &&
      !skipAuth &&
      !skipUnauthorizedHandler &&
      onUnauthorizedCallback
    ) {
      onUnauthorizedCallback(message);
    }

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}
