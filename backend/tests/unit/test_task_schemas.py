from datetime import date

import pytest
from pydantic import ValidationError

from app.models.task import TaskCategory, TaskPriority, TaskStatus
from app.schemas.task import TaskCreate, TaskStatusUpdate, TaskUpdate


def test_task_create_valid_payload_applies_defaults():
    task = TaskCreate(title="Configurar CI", category=TaskCategory.DEVOPS)

    assert task.title == "Configurar CI"
    assert task.category == TaskCategory.DEVOPS
    assert task.priority == TaskPriority.MEDIUM
    assert task.description is None
    assert task.due_date is None
    assert task.estimated_hours is None


def test_task_create_strips_title_and_normalizes_empty_description():
    task = TaskCreate(
        title="   Criar endpoint de resumo   ",
        description="   ",
        category="backend",
        priority="high",
        due_date=date(2026, 12, 5),
        estimated_hours=4,
    )

    assert task.title == "Criar endpoint de resumo"
    assert task.description is None
    assert task.category == TaskCategory.BACKEND
    assert task.priority == TaskPriority.HIGH
    assert task.estimated_hours == 4


@pytest.mark.parametrize("invalid_title", ["", "   ", "ab", "a" * 121])
def test_task_create_rejects_invalid_title_length(invalid_title):
    with pytest.raises(ValidationError):
        TaskCreate(title=invalid_title, category=TaskCategory.BACKEND)


def test_task_create_rejects_description_above_max_length():
    with pytest.raises(ValidationError):
        TaskCreate(
            title="Tarefa valida",
            description="x" * 1001,
            category=TaskCategory.DOCS,
        )


@pytest.mark.parametrize("invalid_hours", [0, -3, 201])
def test_task_create_rejects_estimated_hours_out_of_range(invalid_hours):
    with pytest.raises(ValidationError):
        TaskCreate(
            title="Ajustar indice",
            category=TaskCategory.DATABASE,
            estimated_hours=invalid_hours,
        )


def test_task_create_rejects_unknown_priority_or_category():
    with pytest.raises(ValidationError):
        TaskCreate(title="Tarefa", category="backend", priority="critica")

    with pytest.raises(ValidationError):
        TaskCreate(title="Tarefa", category="marketing")


def test_task_update_requires_valid_status():
    updated = TaskUpdate(
        title="Atualizar layout",
        category=TaskCategory.FRONTEND,
        priority=TaskPriority.LOW,
        status=TaskStatus.IN_PROGRESS,
    )
    assert updated.status == TaskStatus.IN_PROGRESS

    with pytest.raises(ValidationError):
        TaskUpdate(
            title="Atualizar layout",
            category=TaskCategory.FRONTEND,
            status="arquivada",
        )


def test_task_status_update_accepts_only_valid_status():
    payload = TaskStatusUpdate(status="done")
    assert payload.status == TaskStatus.DONE

    with pytest.raises(ValidationError):
        TaskStatusUpdate(status="invalido")
