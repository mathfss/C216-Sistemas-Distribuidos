from datetime import date

from app.models.task import TaskCategory, TaskPriority, TaskStatus
from app.repositories.task_repository import TaskRepository
from app.schemas.task import TaskCreate


def test_list_returns_all_tasks_ordered_by_newest_first(db_session):
    repo = TaskRepository(db_session)
    tasks = repo.list()

    assert len(tasks) == 4
    assert [task.id for task in tasks] == [4, 3, 2, 1]


def test_list_filters_by_status_priority_and_category(db_session):
    repo = TaskRepository(db_session)

    pending = repo.list(status=TaskStatus.PENDING)
    assert [task.id for task in pending] == [2]

    urgent = repo.list(priority=TaskPriority.URGENT)
    assert [task.id for task in urgent] == [1]

    combined = repo.list(
        status=TaskStatus.DONE,
        category=TaskCategory.DEVOPS,
    )
    assert [task.id for task in combined] == [3]

    empty = repo.list(status=TaskStatus.DONE, category=TaskCategory.BACKEND)
    assert empty == []


def test_list_filters_by_search_case_insensitive_in_title_and_description(db_session):
    repo = TaskRepository(db_session)

    by_title = repo.list(search="PIPELINE")
    assert [task.id for task in by_title] == [3]

    by_description = repo.list(search="sqlalchemy")
    assert [task.id for task in by_description] == [1]


def test_list_applies_pagination(db_session):
    repo = TaskRepository(db_session)

    page = repo.list(skip=1, limit=2)
    assert [task.id for task in page] == [3, 2]


def test_get_by_id_found_and_not_found(db_session):
    repo = TaskRepository(db_session)

    task = repo.get_by_id(1)
    assert task is not None
    assert task.title == "Configurar pool de conexoes"
    assert repo.get_by_id(999) is None


def test_get_active_by_title_ignores_done_and_canceled(db_session):
    repo = TaskRepository(db_session)

    active = repo.get_active_by_title("CONFIGURAR POOL DE CONEXOES", TaskCategory.BACKEND)
    assert active is not None
    assert active.id == 1

    # Tarefa 3 esta concluida e tarefa 4 esta cancelada
    assert repo.get_active_by_title("Configurar pipeline de CI", TaskCategory.DEVOPS) is None
    assert repo.get_active_by_title("Revisar indice legado", TaskCategory.DATABASE) is None


def test_get_active_by_title_respects_exclude_id(db_session):
    repo = TaskRepository(db_session)

    same_excluded = repo.get_active_by_title(
        "Configurar pool de conexoes",
        TaskCategory.BACKEND,
        exclude_id=1,
    )
    assert same_excluded is None


def test_create_update_and_delete_task(db_session):
    repo = TaskRepository(db_session)

    created = repo.create(
        TaskCreate(
            title="Documentar endpoints",
            description="Atualizar exemplos no README",
            category=TaskCategory.DOCS,
            priority=TaskPriority.LOW,
            due_date=date(2026, 12, 20),
            estimated_hours=2,
        )
    )
    assert created.id == 5
    assert created.status == TaskStatus.PENDING

    updated = repo.update(created, {"status": TaskStatus.IN_PROGRESS, "estimated_hours": 3})
    assert updated.status == TaskStatus.IN_PROGRESS
    assert updated.estimated_hours == 3

    repo.delete(updated)
    assert repo.get_by_id(created.id) is None


def test_count_by_status_returns_all_statuses(db_session):
    repo = TaskRepository(db_session)

    counts = repo.count_by_status()
    assert counts == {
        TaskStatus.PENDING: 1,
        TaskStatus.IN_PROGRESS: 1,
        TaskStatus.DONE: 1,
        TaskStatus.CANCELED: 1,
    }


def test_count_by_priority_all_and_only_open(db_session):
    repo = TaskRepository(db_session)

    assert repo.count_by_priority() == {
        TaskPriority.LOW: 1,
        TaskPriority.MEDIUM: 1,
        TaskPriority.HIGH: 1,
        TaskPriority.URGENT: 1,
    }
    assert repo.count_by_priority(only_open=True) == {
        TaskPriority.LOW: 0,
        TaskPriority.MEDIUM: 0,
        TaskPriority.HIGH: 1,
        TaskPriority.URGENT: 1,
    }
