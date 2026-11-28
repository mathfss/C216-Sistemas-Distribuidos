from datetime import date

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.task import Task, TaskCategory, TaskPriority, TaskStatus
from app.repositories.task_repository import ACTIVE_STATUSES, TaskRepository
from app.schemas.task import TaskCreate, TaskSummary, TaskUpdate


class TaskService:
    def __init__(self, db: Session, workspace_id: int | None = None):
        self.repo = TaskRepository(db)
        self.workspace_id = workspace_id

    def list_tasks(
        self,
        *,
        status_filter: TaskStatus | None = None,
        priority: TaskPriority | None = None,
        category: TaskCategory | None = None,
        search: str | None = None,
        skip: int = 0,
        limit: int = 50,
    ) -> list[Task]:
        return self.repo.list(
            workspace_id=self.workspace_id,
            status=status_filter,
            priority=priority,
            category=category,
            search=search,
            skip=skip,
            limit=limit,
        )

    def get_task(self, task_id: int) -> Task:
        task = self.repo.get_by_id(task_id, workspace_id=self.workspace_id)
        if task is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Tarefa {task_id} não encontrada",
            )
        return task

    def create_task(self, data: TaskCreate) -> Task:
        self._validate_urgent_due_date(data.priority, data.due_date, check_past=True)
        self._ensure_unique_active_title(data.title, data.category)
        return self.repo.create(data, workspace_id=self.workspace_id)

    def update_task(self, task_id: int, data: TaskUpdate) -> Task:
        task = self.get_task(task_id)
        self._validate_status_transition(task.status, data.status)

        # Valida data no passado apenas se o prazo ou a prioridade estiverem mudando em tarefa ativa
        changed_urgency = data.priority != task.priority or data.due_date != task.due_date
        if data.status in ACTIVE_STATUSES:
            self._validate_urgent_due_date(
                data.priority,
                data.due_date,
                check_past=changed_urgency,
            )
            self._ensure_unique_active_title(data.title, data.category, exclude_id=task.id)

        return self.repo.update(task, data.model_dump())

    def update_status(self, task_id: int, new_status: TaskStatus) -> Task:
        task = self.get_task(task_id)
        self._validate_status_transition(task.status, new_status)
        if new_status in ACTIVE_STATUSES:
            self._ensure_unique_active_title(task.title, task.category, exclude_id=task.id)
        return self.repo.update(task, {"status": new_status})

    def delete_task(self, task_id: int) -> None:
        task = self.get_task(task_id)
        self.repo.delete(task)

    def get_summary(self) -> TaskSummary:
        by_status = self.repo.count_by_status(workspace_id=self.workspace_id)
        by_priority = self.repo.count_by_priority(workspace_id=self.workspace_id)
        open_by_priority = self.repo.count_by_priority(
            workspace_id=self.workspace_id,
            only_open=True,
        )

        total = sum(by_status.values())
        done = by_status[TaskStatus.DONE]
        completion_rate = round((done / total) * 100, 1) if total > 0 else 0.0

        return TaskSummary(
            total=total,
            by_status=by_status,
            by_priority=by_priority,
            completion_rate=completion_rate,
            urgent_open=open_by_priority[TaskPriority.URGENT],
        )

    def _validate_urgent_due_date(
        self,
        priority: TaskPriority,
        due_date: date | None,
        *,
        check_past: bool,
    ) -> None:
        if priority != TaskPriority.URGENT:
            return
        if due_date is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Tarefas urgentes precisam de data limite",
            )
        if check_past and due_date < date.today():
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="A data limite de tarefas urgentes não pode estar no passado",
            )

    def _ensure_unique_active_title(
        self,
        title: str,
        category: TaskCategory,
        *,
        exclude_id: int | None = None,
    ) -> None:
        existing = self.repo.get_active_by_title(
            title,
            category,
            workspace_id=self.workspace_id,
            exclude_id=exclude_id,
        )
        if existing is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Já existe uma tarefa ativa com esse título nessa categoria",
            )

    def _validate_status_transition(self, current: TaskStatus, target: TaskStatus) -> None:
        if current == TaskStatus.CANCELED and target == TaskStatus.DONE:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Tarefas canceladas precisam ser reabertas antes de serem concluídas",
            )
