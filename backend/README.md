# Backend - TaskFlow

API do TaskFlow em FastAPI, com persistência em PostgreSQL via SQLAlchemy e migrations com Alembic.

## Estrutura

- `app/main.py`: criação do FastAPI, CORS e registro das rotas.
- `app/api/routes/`: endpoints HTTP.
- `app/schemas/`: schemas Pydantic de entrada e saída.
- `app/services/`: regras de negócio.
- `app/repositories/`: acesso ao banco com SQLAlchemy.
- `app/models/`: tabelas do banco.
- `app/database/`: engine, sessão e `Base`.
- `app/core/`: configurações lidas de variáveis de ambiente.
- `alembic/`: migrations versionadas.
- `tests/`: testes com Pytest (`unit/` e `integration/`), usando SQLite em memória.

## Comandos

Executados a partir da raiz do repositório:

```bash
make install       # instala as dependencias com poetry
make run           # sobe a API localmente
make test          # roda os testes
make lint          # ruff check
make format        # ruff format
make db-upgrade    # aplica as migrations
make db-current    # mostra a revisao atual do banco
```
