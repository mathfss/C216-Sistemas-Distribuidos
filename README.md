# TaskFlow

Projeto Final da disciplina **C216 — Sistemas Distribuídos** (2026.2).

O **TaskFlow** é uma aplicação web full-stack para gestão de tarefas e demandas de times de tecnologia. A aplicação permite acompanhar o andamento do projeto por meio de um painel de métricas, filtrar demandas por diferentes critérios e realizar todo o ciclo CRUD com persistência em banco de dados relacional.

## Vídeo demonstrativo

- **Link do vídeo:** *[inserir link do YouTube não listado ou OneDrive antes da entrega no Teams]*

## Funcionalidades

- **CRUD completo pela interface:** criação, consulta, edição completa, mudança rápida de status e exclusão com modal de confirmação.
- **Dashboard de métricas:** total de tarefas, em progresso, concluídas, urgentes em aberto e barra de progresso geral (`completion_rate`).
- **Filtros combinados e busca:** busca textual em título e descrição (case-insensitive) combinada com filtros por categoria, prioridade e status.
- **Feedback visual:** estados de carregamento, lista vazia, destaque para tarefas atrasadas, validação local imediata e exibição de mensagens de erro da API mantendo os dados preenchidos no formulário.

### Regras de negócio no backend

- **Anti-duplicidade ativa (`409 Conflict`):** não permite duas tarefas ativas (`pending` ou `in_progress`) com o mesmo título na mesma categoria.
- **Prazo obrigatório para urgentes (`422`):** tarefas com prioridade `urgent` exigem `due_date` preenchida e não aceitam data no passado ao criar ou alterar urgência.
- **Transição de status (`422`):** tarefas canceladas (`canceled`) não podem ir direto para concluídas (`done`) sem serem reabertas antes.
- **Validações de schema (`422`):** título entre 3 e 120 caracteres, descrição até 1000 caracteres e horas estimadas entre 1 e 200.

## Tecnologias

| Camada | Ferramentas |
| --- | --- |
| Backend | Python 3.11, FastAPI, Pydantic v2, SQLAlchemy 2.0, Alembic, psycopg 3, Poetry |
| Banco de dados | PostgreSQL 16 |
| Frontend | React 19, JavaScript, Vite, Tailwind CSS v4, `fetch` nativo |
| Qualidade e testes | Ruff, Pytest, Biome, Vitest, Testing Library, Playwright |
| Infraestrutura e CI | Docker, Docker Compose, Makefile, GitHub Actions |

## Estrutura do projeto

```text
.
├── backend/
│   ├── alembic/                 # Migrations versionadas (001_create_tasks.py)
│   ├── app/
│   │   ├── api/routes/          # Endpoints HTTP (tasks.py, system.py)
│   │   ├── core/                # Configuracoes via variaveis de ambiente
│   │   ├── database/            # Engine, sessao SQLAlchemy e Base
│   │   ├── models/              # Model Task e enums (Status, Priority, Category)
│   │   ├── repositories/        # Consultas e agregacoes SQLAlchemy
│   │   ├── schemas/             # Contratos Pydantic de entrada e saida
│   │   ├── services/            # Regras de negocio (TaskService)
│   │   └── main.py              # Instancia FastAPI, CORS e rotas
│   ├── tests/                   # Testes unitarios e de integracao (Pytest)
│   ├── Dockerfile
│   └── pyproject.toml
├── frontend/
│   ├── src/
│   │   ├── components/          # TaskSummary, TaskFilters, TaskList, TaskCard, TaskModal, DeleteModal
│   │   ├── constants/           # Rotulos em portugues e estilos de badges
│   │   ├── services/            # Cliente HTTP com fetch (tasks.js)
│   │   ├── validation.js        # Validacoes client-side
│   │   └── App.jsx              # Orquestracao de estado e interface
│   ├── tests/                   # Vitest (unit/integration) e Playwright (e2e)
│   ├── Dockerfile
│   └── package.json
├── .github/workflows/           # Pipelines de CI (ci-backend.yml, ci-frontend.yml)
├── compose.yml                  # Orquestracao dos servicos db, api e frontend
├── .env.example                 # Modelo de variaveis de ambiente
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
| `API_PORT` | `8000` | Porta publicada da API FastAPI |
| `FRONTEND_PORT` | `5173` | Porta publicada do frontend Vite |
| `DB_PORT` | `5432` | Porta publicada do PostgreSQL |
| `VITE_API_URL` | `http://localhost:8000` | URL da API consumida pelo navegador |
| `CORS_ORIGINS` | `http://localhost:5173,...` | Origens autorizadas pelo `CORSMiddleware` |
| `DB_USER` / `DB_PASSWORD` / `DB_NAME` | `postgres` / `postgrespassword` / `taskflow` | Credenciais e nome do banco |
| `DATABASE_URL` | `postgresql+psycopg://...` | String de conexão do SQLAlchemy/Alembic |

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
make db-upgrade                    # aplica todas as migrations pendentes
make db-current                    # mostra a revisao atual aplicada no banco
make db-migration msg="descricao"  # gera nova migration a partir dos models
```

## Endpoints da API

| Método | Rota | Status | Descrição |
| --- | --- | --- | --- |
| `GET` | `/` | `200` | Informações básicas da aplicação |
| `GET` | `/health` | `200` | Healthcheck da API |
| `GET` | `/db-status` | `200` | Verifica conectividade com o PostgreSQL |
| `GET` | `/tasks/` | `200` | Lista tarefas com filtros (`status`, `priority`, `category`, `search`, `skip`, `limit`) |
| `GET` | `/tasks/summary` | `200` | Métricas agregadas para o dashboard |
| `GET` | `/tasks/{task_id}` | `200` / `404` | Consulta uma tarefa por ID |
| `POST` | `/tasks/` | `201` / `409` / `422` | Cria uma nova tarefa |
| `PUT` | `/tasks/{task_id}` | `200` / `404` / `409` / `422` | Atualiza todos os dados de uma tarefa |
| `PATCH` | `/tasks/{task_id}/status` | `200` / `404` / `422` | Altera rapidamente o status de uma tarefa |
| `DELETE` | `/tasks/{task_id}` | `204` / `404` | Remove uma tarefa |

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
