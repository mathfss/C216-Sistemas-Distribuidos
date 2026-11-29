from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError

from app.api.routes.auth import router as auth_router
from app.api.routes.system import router as system_router
from app.api.routes.tasks import router as tasks_router
from app.core.config import settings
from app.database.session import SessionLocal
from app.services.auth_service import ensure_demo_workspace_for_orphan_tasks


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    db = SessionLocal()
    try:
        ensure_demo_workspace_for_orphan_tasks(db)
    except SQLAlchemyError:
        db.rollback()
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="API do TaskFlow para gestao de tarefas de times de tecnologia",
    version=settings.VERSION,
    lifespan=lifespan,
)

# Origens explicitas lidas de CORS_ORIGINS com credenciais e cabecalhos de autenticacao
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type", "Authorization", "X-Workspace-Id"],
)

app.include_router(system_router)
app.include_router(auth_router)
app.include_router(tasks_router)
