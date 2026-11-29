import { render, screen, waitFor } from "@testing-library/react";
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

const EMPTY_SUMMARY = {
  total: 0,
  by_status: { pending: 0, in_progress: 0, done: 0, canceled: 0 },
  by_priority: { low: 0, medium: 0, high: 0, urgent: 0 },
  completion_rate: 0,
  urgent_open: 0,
};

describe("Auth & Onboarding Integration", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
    clearSessionStorage();
  });

  afterEach(() => {
    clearSessionStorage();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("redireciona usuário não autenticado para login, valida credenciais e faz logout", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn((url, options) => {
        const target = String(url);
        if (target.includes("/auth/providers")) {
          return Promise.resolve(jsonResponse({ google_enabled: false }));
        }
        if (target.includes("/auth/me")) {
          return Promise.resolve(
            jsonResponse({ detail: "Autenticação necessária." }, 401),
          );
        }
        if (target.includes("/auth/login")) {
          const body = JSON.parse(options.body);
          if (body.password !== "TaskFlow@2026") {
            return Promise.resolve(
              jsonResponse({ detail: "E-mail ou senha inválidos" }, 401),
            );
          }
          return Promise.resolve(
            jsonResponse({
              access_token: "token-ok",
              remember_me: true,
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
                  description: null,
                  role: "owner",
                  projects: [],
                },
              ],
            }),
          );
        }
        if (target.includes("/auth/logout")) {
          return Promise.resolve(
            jsonResponse({ message: "Sessão encerrada." }),
          );
        }
        if (target.includes("/tasks/summary")) {
          return Promise.resolve(jsonResponse(EMPTY_SUMMARY));
        }
        return Promise.resolve(jsonResponse([]));
      }),
    );

    render(<App />);

    expect(
      await screen.findByRole("heading", { name: "Entrar no TaskFlow" }),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText("E-mail"), "ana@taskflow.dev");
    await user.type(screen.getByLabelText("Senha"), "SenhaErrada1");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "E-mail ou senha inválidos",
    );

    await user.clear(screen.getByLabelText("Senha"));
    await user.type(screen.getByLabelText("Senha"), "TaskFlow@2026");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(
      await screen.findByRole("heading", { name: "TaskFlow" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sair" }));

    expect(
      await screen.findByRole("heading", { name: "Entrar no TaskFlow" }),
    ).toBeInTheDocument();
  });

  it("permite cadastro completo seguido de onboarding até o dashboard", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn((url) => {
        const target = String(url);
        if (target.includes("/auth/providers")) {
          return Promise.resolve(jsonResponse({ google_enabled: false }));
        }
        if (target.includes("/auth/me")) {
          return Promise.resolve(jsonResponse({ detail: "401" }, 401));
        }
        if (target.includes("/auth/register")) {
          return Promise.resolve(
            jsonResponse(
              {
                access_token: "token-new",
                remember_me: true,
                user: {
                  id: 2,
                  full_name: "Lucas Rocha",
                  email: "lucas@empresa.com",
                  auth_provider: "local",
                  onboarding_completed: false,
                  created_at: "2026-11-28T10:00:00Z",
                },
                workspaces: [],
              },
              201,
            ),
          );
        }
        if (target.includes("/auth/onboarding")) {
          return Promise.resolve(
            jsonResponse(
              {
                user: {
                  id: 2,
                  full_name: "Lucas Rocha",
                  email: "lucas@empresa.com",
                  auth_provider: "local",
                  onboarding_completed: true,
                  created_at: "2026-11-28T10:00:00Z",
                },
                workspace: {
                  id: 9,
                  name: "Squad Produto",
                  slug: "squad-produto",
                  description: null,
                  role: "owner",
                  projects: [],
                },
                project: {
                  id: 3,
                  workspace_id: 9,
                  name: "API Core",
                  description: null,
                  category: "backend",
                  created_at: "2026-11-28T10:00:00Z",
                },
                invitations_sent: 0,
                workspaces: [
                  {
                    id: 9,
                    name: "Squad Produto",
                    slug: "squad-produto",
                    description: null,
                    role: "owner",
                    projects: [],
                  },
                ],
              },
              201,
            ),
          );
        }
        if (target.includes("/tasks/summary")) {
          return Promise.resolve(jsonResponse(EMPTY_SUMMARY));
        }
        return Promise.resolve(jsonResponse([]));
      }),
    );

    window.history.replaceState({}, "", "/signup");
    render(<App />);

    expect(
      await screen.findByRole("heading", { name: "Criar uma conta" }),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText("Nome completo"), "Lucas Rocha");
    await user.type(screen.getByLabelText("E-mail"), "lucas@empresa.com");
    await user.type(screen.getByLabelText("Senha"), "Password123");
    await user.type(
      screen.getByLabelText("Confirmação de senha"),
      "Password123",
    );
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(
      await screen.findByRole("heading", { name: "Configure seu workspace" }),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText("Nome do workspace"),
      "Squad Produto",
    );
    await user.click(screen.getByRole("button", { name: "Continuar" }));

    await user.type(
      screen.getByLabelText("Nome do primeiro projeto"),
      "API Core",
    );
    await user.click(screen.getByRole("button", { name: "Continuar" }));

    await user.click(
      screen.getByRole("button", { name: "Pular convites e entrar" }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "TaskFlow" }),
      ).toBeInTheDocument();
    });
  });

  it("trata fluxo de recuperação de senha e token expirado", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn((url) => {
        const target = String(url);
        if (target.includes("/auth/providers")) {
          return Promise.resolve(jsonResponse({ google_enabled: false }));
        }
        if (target.includes("/auth/me")) {
          return Promise.resolve(jsonResponse({ detail: "401" }, 401));
        }
        if (target.includes("/auth/forgot-password")) {
          return Promise.resolve(
            jsonResponse({
              message:
                "Se o e-mail estiver cadastrado, enviaremos um link para redefinir sua senha.",
              dev_reset_token: "expired-tok-123",
            }),
          );
        }
        if (target.includes("/auth/reset-password/validate")) {
          return Promise.resolve(
            jsonResponse({
              valid: false,
              reason: "Este link de recuperação expirou. Solicite um novo.",
            }),
          );
        }
        return Promise.resolve(jsonResponse({}));
      }),
    );

    window.history.replaceState({}, "", "/forgot-password");
    render(<App />);

    expect(
      await screen.findByRole("heading", { name: "Recuperar senha" }),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText("E-mail cadastrado"),
      "ana@taskflow.dev",
    );
    await user.click(
      screen.getByRole("button", { name: "Enviar link de redefinição" }),
    );

    expect(
      await screen.findByText(/Instruções enviadas para ana@taskflow.dev/i),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: /Abrir tela de redefinição de senha/i,
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Este link de recuperação expirou. Solicite um novo.",
    );
  });
});
