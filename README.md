# TaskFlow

Projeto Final da disciplina **C216 — Sistemas Distribuídos** (2026.2).

O **TaskFlow** é uma aplicação web full-stack para gestão de tarefas, projetos e fluxo de trabalho de times de tecnologia. A aplicação conta com autenticação real, onboarding guiado com isolamento por workspace, múltiplas visualizações (Overview, Projetos, Kanban com drag-and-drop e Lista compacta), painel lateral de detalhes, alternância entre tema escuro/claro e persistência real em PostgreSQL.

## Vídeo demonstrativo

- **Link do vídeo:** *[inserir link do YouTube não listado ou OneDrive antes da entrega no Teams]*

## Funcionalidades

### Autenticação, sessões e workspaces
- **Cadastro e login reais:** senhas armazenadas com hash `scrypt` + salt aleatório, tokens JWT HS256 vinculados a sessões persistidas em banco (`user_sessions`) e cookies `HttpOnly` com opção **Lembrar-me** (12h padrão / 30 dias com *Lembrar-me*).
- **Logout com revogação no servidor:** encerra a sessão no PostgreSQL (`revoked_at`), rejeitando qualquer reutilização de token com `401 Unauthorized`.
- **Proteção de rotas e isolamento multi-workspace:** redirecionamento automático de usuários não autenticados para `/login`, tratamento global de sessões expiradas e autorização por workspace via `X-Workspace-Id` (`403` para workspaces não autorizados; `404` para tarefas de outro workspace).
- **Recuperação de senha:** solicitação por e-mail com token opaco de uso único (`password_reset_tokens`, validade de 30 min), suporte opcional a envio via SMTP (com atalho de modo dev local quando SMTP não está configurado) e tratamento de tokens expirados ou já utilizados.
- **Login com Google (opcional):** habilitado automaticamente quando `GOOGLE_CLIENT_ID` é configurado nas variáveis de ambiente.
- **Onboarding guiado:** criação do workspace, definição do primeiro projeto técnico e convite opcional de membros por e-mail (com aceite automático quando o convidado se cadastra).

### Gestão de tarefas e interface
- **Overview (Dashboard):** 4 KPIs com mini-gráficos, Sprint Board integrado, painel de **Frentes ativas** (progresso por categoria), **Carga por prioridade**, **Atividade recente** e **Cronômetro de foco** funcional.
- **Projetos:** consolidação das frentes técnicas em 4 colunas de status (**Ativos**, **Pausados**, **Planejados**, **Concluídos**) com metas de conclusão e filtros por urgentes/atrasos.
- **Kanban Board:** colunas por status com drag-and-drop nativo (`PATCH /tasks/{id}/status`) e ordenação rápida por prioridade.
- **Lista de tarefas:** visualização compacta agrupável por status, prioridade ou categoria, ações contextuais no hover e inspetor lateral de propriedades e progresso.
- **Modal de criação e Drawer de detalhes:** criação rápida com metadados inline e drawer amplo para edição, visualização de tarefas relacionadas na mesma categoria e notas de atividade.
- **Tema escuro e tema claro:** alternância acessível na sidebar e nas telas de autenticação usando `color-scheme` + `light-dark()`, prevenção de FOUC, persistência em `localStorage` e sincronização entre abas.

### Regras de negócio no backend
- **Anti-duplicidade ativa (`409 Conflict`):** não permite duas tarefas ativas (`pending` ou `in_progress`) com o mesmo título na mesma categoria dentro do mesmo workspace.
- **Prazo obrigatório para urgentes (`422`):** tarefas com prioridade `urgent` exigem `due_date` preenchida e não aceitam data no passado ao criar ou alterar urgência.
- **Transição de status (`422`):** tarefas canceladas (`canceled`) não podem ir direto para concluídas (`done`) sem serem reabertas antes.
- **Validações de schema (`422`):** título entre 3 e 120 caracteres, descrição até 1000 caracteres, horas estimadas entre 1 e 200, e-mail válido, senha forte (mín. 8 caracteres, maiúscula, minúscula e número) e aceite de termos no cadastro.

## Tecnologias

| Camada | Ferramentas |
| --- | --- |
| Backend | Python 3.11, FastAPI, Pydantic v2, SQLAlchemy 2.0, Alembic, psycopg 3, Poetry |
| Banco de dados | PostgreSQL 16 |
| Frontend | React 19, JavaScript, Vite 8, Tailwind CSS v4, `fetch` nativo |
| Qualidade e testes | Ruff, Pytest, Biome, Vitest, Testing Library, Playwright |
| Infraestrutura e CI | Docker, Docker Compose, Makefile, GitHub Actions |

## Estrutura do projeto

```text
.
├── backend/
│   ├── alembic/
│   │   └── versions/            # 001_create_tasks.py e 002_add_auth_and_workspaces.py
│   ├── app/
│   │   ├── api/
│   │   │   ├── deps.py          # Dependencias de sessao (401) e workspace autorizado (403)
│   │   │   └── routes/          # auth.py, tasks.py, system.py
│   │   ├── core/                # config.py (env vars) e security.py (scrypt + JWT HS256)
│   │   ├── database/            # Engine, sessao SQLAlchemy e Base
│   │   ├── models/              # Task, User, Workspace, WorkspaceMember, Project, UserSession, etc.
│   │   ├── repositories/        # Consultas SQLAlchemy (task_repository.py, auth_repository.py)
│   │   ├── schemas/             # Contratos Pydantic (task.py, auth.py)
│   │   ├── services/            # Regras de negocio (task_service.py, auth_service.py)
│   │   └── main.py              # Instancia FastAPI, lifespan, CORS com credenciais e rotas
│   ├── tests/                   # Testes unitarios e de integracao (Pytest)
│   ├── Dockerfile
│   └── pyproject.toml
├── frontend/
│   ├── public/                  # logo.svg e favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/            # AuthLayout, LoginView, RegisterView, ForgotPasswordView, ResetPasswordView, OnboardingView
│   │   │   └── ...              # Sidebar, TaskSummary, DashboardPanels, ProjectsView, TaskList, TaskCard, TaskListView, TaskModal, DeleteModal, CategoryBadge, PriorityBadge, TaskFlowLogo, ThemeToggle
│   │   ├── constants/           # Rotulos em portugues e enums de UI
│   │   ├── hooks/               # useTheme.js
│   │   ├── services/            # apiClient.js, auth.js, tasks.js
│   │   ├── styles/              # ui.js (tokens compartilhados de modais/inputs/botoes)
│   │   ├── validation.js        # Validacoes client-side
│   │   └── App.jsx              # Roteamento, protecao de sessao e orquestracao principal
│   ├── tests/                   # Vitest (unit/integration) e Playwright (e2e)
│   ├── Dockerfile
│   └── package.json
├── .github/workflows/           # Pipelines de CI (ci-backend.yml, ci-frontend.yml)
├── compose.yml                  # Orquestracao dos servicos db, api e frontend
├── .env.example                 # Modelo de variaveis de ambiente (sem segredos reais)
└── Makefile                     # Comandos de execucao, migrations e testes
```

## Pré-requisitos

- **Via Docker (recomendado):** Docker e Docker Compose.
- **Execução local (opcional):** Python 3.11+, Poetry, Node.js 22+ e npm.

## Variáveis de ambiente

Copie o arquivo de exemplo antes de rodar (o `.env` não é versionado):

```bash
cp .env.example .env
```

Principais variáveis configuradas em `.env.example`:

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `API_PORT` / `FRONTEND_PORT` / `DB_PORT` | `8000` / `5173` / `5432` | Portas publicadas dos serviços |
| `VITE_API_URL` | `http://localhost:8000` | URL da API consumida pelo navegador |
| `FRONTEND_URL` | `http://localhost:5173` | URL base usada nos links de redefinição de senha |
| `CORS_ORIGINS` | `http://localhost:5173,...` | Origens autorizadas pelo `CORSMiddleware` |
| `DB_USER` / `DB_PASSWORD` / `DB_NAME` | `postgres` / `postgrespassword` / `taskflow` | Credenciais e nome do banco |
| `DATABASE_URL` | `postgresql+psycopg://...` | String de conexão do SQLAlchemy/Alembic |
| `SECRET_KEY` | *(trocar em produção)* | Chave HMAC usada na assinatura dos tokens JWT |
| `ACCESS_TOKEN_EXPIRE_HOURS` / `REMEMBER_ME_EXPIRE_DAYS` | `12` / `30` | Duração da sessão padrão e com *Lembrar-me* |
| `RESET_TOKEN_EXPIRE_MINUTES` | `30` | Expiração do link de recuperação de senha |
| `COOKIE_SECURE` | `false` | Habilitar `true` em ambientes HTTPS |
| `GOOGLE_CLIENT_ID` | *(vazio)* | Opcional — ativa o botão **Continuar com Google** |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` / `SMTP_FROM` | *(vazio)* | Opcional — envio real de e-mail para recuperação de senha |

## Como executar

### Com Docker Compose (recomendado)

```bash
make up-build
# ou diretamente: docker compose up -d --build
```

O Compose sobe os três serviços em ordem (`db` → `api` → `frontend`). O contêiner `api` executa `alembic upgrade head` automaticamente antes de iniciar o Uvicorn.

Comandos úteis:

```bash
make ps          # verifica status dos containers (db e api healthy, frontend up)
make logs-api    # acompanha os logs
make down        # derruba os containers (adicione -v no docker compose para limpar o volume)
```

### Acesso à aplicação

- **Interface Web (TaskFlow):** http://localhost:5173
- **Documentação Swagger da API:** http://localhost:8000/docs
- **Healthcheck da API:** http://localhost:8000/health
- **Status do banco:** http://localhost:8000/db-status

> Ao acessar pela primeira vez em um banco vazio, clique em **Criar conta** (`/signup`), conclua o cadastro e o onboarding rápido (workspace + primeiro projeto) para acessar o painel principal.

### Execução local (sem contêineres de API/Frontend)

```bash
# 1. Subir apenas o banco PostgreSQL
docker compose up -d db

# 2. Instalar dependencias, aplicar migrations e iniciar a API
make install
make db-upgrade
make run

# 3. Em outro terminal, instalar dependencias e iniciar o frontend
make frontend-install
make frontend-dev
```

## Migrations (Alembic)

```bash
make db-upgrade                    # aplica todas as migrations pendentes (001 e 002)
make db-current                    # mostra a revisao atual aplicada no banco
make db-migration msg="descricao"  # gera nova migration a partir dos models
```

## Endpoints da API

### Sistema
| Método | Rota | Status | Descrição |
| --- | --- | --- | --- |
| `GET` | `/` | `200` | Informações básicas da aplicação |
| `GET` | `/health` | `200` | Healthcheck da API |
| `GET` | `/db-status` | `200` | Verifica conectividade com o PostgreSQL |

### Autenticação, Recuperação de Senha e Workspaces
| Método | Rota | Status | Descrição |
| --- | --- | --- | --- |
| `GET` | `/auth/providers` | `200` | Informa se o login com Google está habilitado |
| `POST` | `/auth/register` | `201` / `409` / `422` | Cria conta local e inicia sessão |
| `POST` | `/auth/login` | `200` / `401` | Autentica com e-mail/senha (`remember_me`) |
| `POST` | `/auth/google` | `200` / `401` / `503` | Autentica via Google ID Token (se configurado) |
| `POST` | `/auth/logout` | `200` / `401` | Revoga a sessão ativa no banco e limpa o cookie |
| `GET` | `/auth/me` | `200` / `401` | Retorna usuário autenticado e seus workspaces |
| `POST` | `/auth/forgot-password` | `200` | Gera token de redefinição e envia por SMTP (ou log/atalho dev) |
| `GET` | `/auth/reset-password/validate` | `200` | Valida se o token de redefinição está ativo |
| `POST` | `/auth/reset-password` | `200` / `400` / `422` | Redefine a senha e revoga sessões anteriores |
| `POST` | `/auth/onboarding` | `201` / `401` / `422` | Cria workspace, primeiro projeto e convites iniciais |
| `GET` | `/workspaces` | `200` / `401` | Lista workspaces do usuário autenticado |
| `POST` | `/workspaces` | `201` / `401` | Cria novo workspace |
| `POST` | `/workspaces/{workspace_id}/invitations` | `201` / `403` | Convida membros por e-mail para o workspace |

### Tarefas (rotas protegidas — exigem sessão válida e workspace autorizado)
| Método | Rota | Status | Descrição |
| --- | --- | --- | --- |
| `GET` | `/tasks/` | `200` / `401` / `403` | Lista tarefas do workspace com filtros (`status`, `priority`, `category`, `search`, `skip`, `limit`) |
| `GET` | `/tasks/summary` | `200` / `401` / `403` | Métricas agregadas para o dashboard |
| `GET` | `/tasks/{task_id}` | `200` / `401` / `404` | Consulta uma tarefa por ID dentro do workspace |
| `POST` | `/tasks/` | `201` / `401` / `409` / `422` | Cria uma nova tarefa no workspace |
| `PUT` | `/tasks/{task_id}` | `200` / `401` / `404` / `409` / `422` | Atualiza todos os dados de uma tarefa |
| `PATCH` | `/tasks/{task_id}/status` | `200` / `401` / `404` / `422` | Altera rapidamente o status de uma tarefa |
| `DELETE` | `/tasks/{task_id}` | `204` / `401` / `404` | Remove uma tarefa |

## Testes e qualidade

Os testes unitários e de integração do backend usam SQLite em memória (não exigem PostgreSQL rodando). Os testes E2E sobem uma stack Docker Compose isolada (`lab-e2e`, portas `8001` e `5174`) e derrubam tudo com `down -v` ao final.

```bash
# Backend
make lint               # ruff check
make format             # ruff format
make test               # pytest (unitarios + integracao)

# Frontend
make frontend-check     # biome check (lint + formatacao)
make frontend-test      # vitest + testing library
make frontend-build     # build de producao com vite

# E2E full-stack (exige Docker rodando)
make e2e                # sobe stack isolada, roda Playwright e limpa containers/volumes
make check-all          # executa todas as verificacoes acima
```

## Integração contínua (GitHub Actions)

O repositório possui dois workflows executados em push e Pull Request:
- **`CI Backend` (`.github/workflows/ci-backend.yml`):** instala dependências com Poetry, roda `ruff check` e executa a suíte Pytest.
- **`CI - Frontend` (`.github/workflows/ci-frontend.yml`):** roda Biome (`lint` e `format:check`), Vitest, `vite build` e executa os testes ponta a ponta com `make e2e` em Docker Compose.
