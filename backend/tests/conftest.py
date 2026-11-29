from datetime import UTC, date, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.security import create_access_token, hash_password
from app.database.base import Base
from app.database.session import get_db
from app.main import app
from app.models.auth import User, UserSession, Workspace, WorkspaceMember, WorkspaceRole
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
    demo_user = User(
        id=1,
        full_name="Usuário Teste",
        email="teste@taskflow.dev",
        password_hash=hash_password("TaskFlow@2026"),
        auth_provider="local",
        terms_accepted_at=datetime.now(UTC),
        onboarding_completed=True,
    )
    db.add(demo_user)
    db.flush()

    workspace = Workspace(
        id=1,
        name="Engenharia",
        slug="engenharia",
        description="Workspace padrao dos testes",
        owner_id=demo_user.id,
    )
    db.add(workspace)
    db.flush()

    db.add(
        WorkspaceMember(
            workspace_id=workspace.id,
            user_id=demo_user.id,
            role=WorkspaceRole.OWNER,
        )
    )
    db.flush()

    seed_tasks = [
        Task(
            id=1,
            workspace_id=workspace.id,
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
            workspace_id=workspace.id,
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
            workspace_id=workspace.id,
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
            workspace_id=workspace.id,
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
def anonymous_client():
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


@pytest.fixture
def client(anonymous_client):
    db = TestingSessionLocal()
    try:
        session = UserSession(
            user_id=1,
            remember_me=True,
            expires_at=datetime.now(UTC) + timedelta(hours=12),
        )
        db.add(session)
        db.commit()
        db.refresh(session)
        token = create_access_token(
            user_id=1,
            session_id=session.id,
            expires_delta=timedelta(hours=12),
        )
    finally:
        db.close()

    anonymous_client.headers.update(
        {
            "Authorization": f"Bearer {token}",
            "X-Workspace-Id": "1",
        }
    )
    return anonymous_client
