from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.system import router as system_router
from app.api.routes.tasks import router as tasks_router
from app.core.config import settings

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="API do TaskFlow para gestao de tarefas de times de tecnologia",
    version=settings.VERSION,
)

# Origens explicitas lidas de CORS_ORIGINS e metodos usados pelo CRUD
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)

app.include_router(system_router)
app.include_router(tasks_router)
