from fastapi import APIRouter, Depends, Path, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_workspace
from app.database.session import get_db
from app.models.auth import Workspace
from app.models.task import TaskCategory, TaskPriority, TaskStatus
from app.schemas.task import TaskCreate, TaskRead, TaskStatusUpdate, TaskSummary, TaskUpdate
from app.services.task_service import TaskService

router = APIRouter(prefix="/tasks", tags=["Tarefas"])


@router.get("", response_model=list[TaskRead])
@router.get("/", response_model=list[TaskRead], include_in_schema=False)
def list_tasks(
    status_filter: TaskStatus | None = Query(None, alias="status"),
    priority: TaskPriority | None = Query(None),
    category: TaskCategory | None = Query(None),
    search: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
) -> list[TaskRead]:
    service = TaskService(db, workspace_id=workspace.id)
    return service.list_tasks(
        status_filter=status_filter,
        priority=priority,
        category=category,
        search=search,
        skip=skip,
        limit=limit,
    )


# Declarada antes de /{task_id} para nao colidir com o parametro inteiro
@router.get("/summary", response_model=TaskSummary)
def get_tasks_summary(
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
) -> TaskSummary:
    service = TaskService(db, workspace_id=workspace.id)
    return service.get_summary()


@router.get("/{task_id}", response_model=TaskRead)
def get_task(
    task_id: int = Path(..., gt=0),
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
) -> TaskRead:
    service = TaskService(db, workspace_id=workspace.id)
    return service.get_task(task_id)


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
@router.post(
    "/",
    response_model=TaskRead,
    status_code=status.HTTP_201_CREATED,
    include_in_schema=False,
)
def create_task(
    payload: TaskCreate,
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
) -> TaskRead:
    service = TaskService(db, workspace_id=workspace.id)
    return service.create_task(payload)


@router.put("/{task_id}", response_model=TaskRead)
def update_task(
    payload: TaskUpdate,
    task_id: int = Path(..., gt=0),
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
) -> TaskRead:
    service = TaskService(db, workspace_id=workspace.id)
    return service.update_task(task_id, payload)


@router.patch("/{task_id}/status", response_model=TaskRead)
def update_task_status(
    payload: TaskStatusUpdate,
    task_id: int = Path(..., gt=0),
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
) -> TaskRead:
    service = TaskService(db, workspace_id=workspace.id)
    return service.update_status(task_id, payload.status)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int = Path(..., gt=0),
    workspace: Workspace = Depends(get_current_workspace),
    db: Session = Depends(get_db),
) -> None:
    service = TaskService(db, workspace_id=workspace.id)
    service.delete_task(task_id)
