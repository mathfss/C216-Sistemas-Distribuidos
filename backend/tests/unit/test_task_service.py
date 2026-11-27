from datetime import date, timedelta

import pytest
from fastapi import HTTPException

from app.models.task import TaskCategory, TaskPriority, TaskStatus
from app.schemas.task import TaskCreate, TaskUpdate
from app.services.task_service import TaskService


def test_list_tasks_and_get_task_success(db_session):
    service = TaskService(db_session)

    tasks = service.list_tasks()
    assert len(tasks) == 4

    task = service.get_task(1)
    assert task.title == "Configurar pool de conexoes"


def test_get_task_not_found_raises_404(db_session):
    service = TaskService(db_session)

    with pytest.raises(HTTPException) as exc_info:
        service.get_task(999)
    assert exc_info.value.status_code == 404


def test_create_task_success(db_session):
    service = TaskService(db_session)
    tomorrow = date.today() + timedelta(days=1)

    created = service.create_task(
        TaskCreate(
            title="Corrigir timeout no gateway",
            description="Aumentar timeout de leitura",
            category=TaskCategory.BACKEND,
            priority=TaskPriority.URGENT,
            due_date=tomorrow,
            estimated_hours=4,
        )
    )

    assert created.id == 5
    assert created.status == TaskStatus.PENDING
    assert created.due_date == tomorrow


def test_create_task_duplicate_active_title_raises_409(db_session):
    service = TaskService(db_session)

    with pytest.raises(HTTPException) as exc_info:
        service.create_task(
            TaskCreate(
                title="configurar pool de conexoes",
                category=TaskCategory.BACKEND,
                priority=TaskPriority.HIGH,
            )
        )
    assert exc_info.value.status_code == 409
    assert "Já existe uma tarefa ativa" in exc_info.value.detail


def test_create_task_allows_duplicate_when_existing_is_done_or_canceled(db_session):
    service = TaskService(db_session)

    # Tarefa 3 (DevOps) esta concluida; tarefa 4 (Database) esta cancelada
    recreated = service.create_task(
        TaskCreate(
            title="Configurar pipeline de CI",
            category=TaskCategory.DEVOPS,
            priority=TaskPriority.MEDIUM,
        )
    )
    assert recreated.id == 5


def test_create_urgent_task_without_due_date_raises_422(db_session):
    service = TaskService(db_session)

    with pytest.raises(HTTPException) as exc_info:
        service.create_task(
            TaskCreate(
                title="Incidente critico em producao",
                category=TaskCategory.BACKEND,
                priority=TaskPriority.URGENT,
                due_date=None,
            )
        )
    assert exc_info.value.status_code == 422
    assert "data limite" in exc_info.value.detail


def test_create_urgent_task_with_past_due_date_raises_422(db_session):
    service = TaskService(db_session)
    yesterday = date.today() - timedelta(days=1)

    with pytest.raises(HTTPException) as exc_info:
        service.create_task(
            TaskCreate(
                title="Corrigir vazamento de memoria",
                category=TaskCategory.BACKEND,
                priority=TaskPriority.URGENT,
                due_date=yesterday,
            )
        )
    assert exc_info.value.status_code == 422
    assert "passado" in exc_info.value.detail


def test_update_task_success_and_allows_keeping_own_title(db_session):
    service = TaskService(db_session)
    future = date.today() + timedelta(days=5)

    updated = service.update_task(
        1,
        TaskUpdate(
            title="Configurar pool de conexoes",
            description="Descricao revisada",
            category=TaskCategory.BACKEND,
            priority=TaskPriority.URGENT,
            status=TaskStatus.IN_PROGRESS,
            due_date=future,
            estimated_hours=8,
        ),
    )
    assert updated.description == "Descricao revisada"
    assert updated.estimated_hours == 8


def test_update_task_blocks_duplicate_active_title_from_another_task(db_session):
    service = TaskService(db_session)

    with pytest.raises(HTTPException) as exc_info:
        service.update_task(
            2,
            TaskUpdate(
                title="Configurar pool de conexoes",
                category=TaskCategory.BACKEND,
                priority=TaskPriority.HIGH,
                status=TaskStatus.PENDING,
            ),
        )
    assert exc_info.value.status_code == 409


def test_update_status_blocks_canceled_to_done_and_allows_reopen(db_session):
    service = TaskService(db_session)

    # Tarefa 4 esta cancelada
    with pytest.raises(HTTPException) as exc_info:
        service.update_status(4, TaskStatus.DONE)
    assert exc_info.value.status_code == 422
    assert "reabertas" in exc_info.value.detail

    reopened = service.update_status(4, TaskStatus.PENDING)
    assert reopened.status == TaskStatus.PENDING

    finished = service.update_status(4, TaskStatus.DONE)
    assert finished.status == TaskStatus.DONE


def test_delete_task_success_and_not_found_raises_404(db_session):
    service = TaskService(db_session)

    service.delete_task(4)
    with pytest.raises(HTTPException) as exc_info:
        service.get_task(4)
    assert exc_info.value.status_code == 404


def test_get_summary_calculates_metrics(db_session):
    service = TaskService(db_session)

    summary = service.get_summary()
    assert summary.total == 4
    assert summary.by_status[TaskStatus.DONE] == 1
    assert summary.by_status[TaskStatus.IN_PROGRESS] == 1
    assert summary.completion_rate == 25.0
    assert summary.urgent_open == 1
