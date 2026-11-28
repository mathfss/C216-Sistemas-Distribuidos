from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.task import Task, TaskCategory, TaskPriority, TaskStatus
from app.schemas.task import TaskCreate

ACTIVE_STATUSES = (TaskStatus.PENDING, TaskStatus.IN_PROGRESS)


class TaskRepository:
    def __init__(self, db: Session):
        self.db = db

    def list(
        self,
        *,
        workspace_id: int | None = None,
        status: TaskStatus | None = None,
        priority: TaskPriority | None = None,
        category: TaskCategory | None = None,
        search: str | None = None,
        skip: int = 0,
        limit: int = 50,
    ) -> list[Task]:
        query = select(Task)
        if workspace_id is not None:
            query = query.where(Task.workspace_id == workspace_id)
        if status is not None:
            query = query.where(Task.status == status)
        if priority is not None:
            query = query.where(Task.priority == priority)
        if category is not None:
            query = query.where(Task.category == category)
        if search and search.strip():
            pattern = f"%{search.strip()}%"
            query = query.where(Task.title.ilike(pattern) | Task.description.ilike(pattern))

        # id desc como desempate quando duas tarefas tem o mesmo timestamp
        query = query.order_by(Task.created_at.desc(), Task.id.desc()).offset(skip).limit(limit)
        return list(self.db.scalars(query).all())

    def get_by_id(self, task_id: int, workspace_id: int | None = None) -> Task | None:
        query = select(Task).where(Task.id == task_id)
        if workspace_id is not None:
            query = query.where(Task.workspace_id == workspace_id)
        return self.db.scalars(query).first()

    def get_active_by_title(
        self,
        title: str,
        category: TaskCategory,
        *,
        workspace_id: int | None = None,
        exclude_id: int | None = None,
    ) -> Task | None:
        query = select(Task).where(
            func.lower(Task.title) == title.strip().lower(),
            Task.category == category,
            Task.status.in_(ACTIVE_STATUSES),
        )
        if workspace_id is not None:
            query = query.where(Task.workspace_id == workspace_id)
        if exclude_id is not None:
            query = query.where(Task.id != exclude_id)
        return self.db.scalars(query).first()

    def create(self, data: TaskCreate, workspace_id: int | None = None) -> Task:
        payload = data.model_dump()
        if workspace_id is not None:
            payload["workspace_id"] = workspace_id
        task = Task(**payload)
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return task

    def update(self, task: Task, data: dict[str, object]) -> Task:
        for key, value in data.items():
            setattr(task, key, value)
        self.db.commit()
        self.db.refresh(task)
        return task

    def delete(self, task: Task) -> None:
        self.db.delete(task)
        self.db.commit()

    def count_by_status(self, workspace_id: int | None = None) -> dict[TaskStatus, int]:
        counts = {item: 0 for item in TaskStatus}
        query = select(Task.status, func.count(Task.id)).group_by(Task.status)
        if workspace_id is not None:
            query = query.where(Task.workspace_id == workspace_id)
        for task_status, total in self.db.execute(query).all():
            counts[task_status] = total
        return counts

    def count_by_priority(
        self,
        *,
        workspace_id: int | None = None,
        only_open: bool = False,
    ) -> dict[TaskPriority, int]:
        counts = {item: 0 for item in TaskPriority}
        query = select(Task.priority, func.count(Task.id)).group_by(Task.priority)
        if workspace_id is not None:
            query = query.where(Task.workspace_id == workspace_id)
        if only_open:
            query = query.where(Task.status.in_(ACTIVE_STATUSES))
        for task_priority, total in self.db.execute(query).all():
            counts[task_priority] = total
        return counts
