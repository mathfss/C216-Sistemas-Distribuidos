from datetime import date

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.base import Base
from app.database.session import get_db
from app.main import app
from app.models.task import Task, TaskCategory, TaskPriority, TaskStatus

# Banco SQLite em memoria isolado para os testes
TEST_DATABASE_URL = "sqlite:///:memory:"

test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


@pytest.fixture(autouse=True)
def setup_database():
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    seed_tasks = [
        Task(
            id=1,
            title="Configurar pool de conexoes",
            description="Ajustar limites do SQLAlchemy",
            category=TaskCategory.BACKEND,
            priority=TaskPriority.URGENT,
            status=TaskStatus.IN_PROGRESS,
            due_date=date(2026, 12, 10),
            estimated_hours=6,
        ),
        Task(
            id=2,
            title="Criar tela de filtros",
            description="Filtros por status e prioridade",
            category=TaskCategory.FRONTEND,
            priority=TaskPriority.HIGH,
            status=TaskStatus.PENDING,
            due_date=date(2026, 12, 15),
            estimated_hours=4,
        ),
        Task(
            id=3,
            title="Configurar pipeline de CI",
            description="GitHub Actions para backend e frontend",
            category=TaskCategory.DEVOPS,
            priority=TaskPriority.MEDIUM,
            status=TaskStatus.DONE,
            due_date=date(2026, 11, 20),
            estimated_hours=3,
        ),
        Task(
            id=4,
            title="Revisar indice legado",
            description="Indice substituido pela migration nova",
            category=TaskCategory.DATABASE,
            priority=TaskPriority.LOW,
            status=TaskStatus.CANCELED,
            due_date=None,
            estimated_hours=2,
        ),
    ]
    db.add_all(seed_tasks)
    db.commit()
    db.close()
    yield
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def client():
    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
