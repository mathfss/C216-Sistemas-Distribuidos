import { apiRequest } from "./apiClient";

export function getAuthProviders() {
  return apiRequest(
    "/auth/providers",
    { skipAuth: true },
    "Erro ao consultar provedores de autenticação.",
  );
}

export function registerUser(payload) {
  return apiRequest(
    "/auth/register",
    {
      method: "POST",
      skipAuth: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Não foi possível criar sua conta.",
  );
}

export function loginUser(payload) {
  return apiRequest(
    "/auth/login",
    {
      method: "POST",
      skipAuth: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Não foi possível fazer login.",
  );
}

export function loginWithGoogle(idToken, rememberMe = true) {
  return apiRequest(
    "/auth/google",
    {
      method: "POST",
      skipAuth: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_token: idToken, remember_me: rememberMe }),
    },
    "Não foi possível autenticar com o Google.",
  );
}

export function logoutUser() {
  return apiRequest(
    "/auth/logout",
    {
      method: "POST",
      skipUnauthorizedHandler: true,
    },
    "Erro ao encerrar a sessão.",
  );
}

export function getCurrentUser() {
  return apiRequest(
    "/auth/me",
    {
      skipUnauthorizedHandler: true,
    },
    "Não foi possível validar sua sessão.",
  );
}

export function requestPasswordReset(email) {
  return apiRequest(
    "/auth/forgot-password",
    {
      method: "POST",
      skipAuth: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    },
    "Erro ao solicitar recuperação de senha.",
  );
}

export function validateResetToken(token) {
  const params = new URLSearchParams({ token });
  return apiRequest(
    `/auth/reset-password/validate?${params.toString()}`,
    { skipAuth: true },
    "Não foi possível validar o link de recuperação.",
  );
}

export function resetPassword(payload) {
  return apiRequest(
    "/auth/reset-password",
    {
      method: "POST",
      skipAuth: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Não foi possível redefinir sua senha.",
  );
}

export function completeOnboarding(payload) {
  return apiRequest(
    "/auth/onboarding",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Não foi possível concluir a configuração do workspace.",
  );
}

export function createWorkspace(payload) {
  return apiRequest(
    "/workspaces",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Não foi possível criar o workspace.",
  );
}
