from datetime import UTC, datetime

from fastapi import Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import TokenExpiredError, TokenInvalidError, decode_access_token
from app.database.session import get_db
from app.models.auth import User, UserSession, Workspace
from app.repositories.auth_repository import AuthRepository


def _as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def _extract_token(request: Request) -> str | None:
    auth_header = request.headers.get("Authorization", "")
    if auth_header.lower().startswith("bearer "):
        token = auth_header[7:].strip()
        if token:
            return token

    cookie_token = request.cookies.get(settings.COOKIE_NAME)
    if cookie_token:
        return cookie_token.strip()
    return None


def get_current_session(
    request: Request,
    db: Session = Depends(get_db),
) -> tuple[User, UserSession]:
    token = _extract_token(request)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Autenticação necessária.",
        )

    try:
        payload = decode_access_token(token)
    except TokenExpiredError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sessão expirada. Faça login novamente.",
        ) from exc
    except TokenInvalidError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sessão inválida. Faça login novamente.",
        ) from exc

    try:
        user_id = int(str(payload.get("sub")))
        session_id = int(str(payload.get("sid")))
    except (TypeError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sessão inválida. Faça login novamente.",
        ) from exc

    repo = AuthRepository(db)
    session = repo.get_session(session_id)
    if session is None or session.user_id != user_id or session.revoked_at is not None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sessão encerrada. Faça login novamente.",
        )

    if datetime.now(UTC) >= _as_utc(session.expires_at):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sessão expirada. Faça login novamente.",
        )

    user = repo.get_user_by_id(user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuário não encontrado.",
        )

    return user, session


def get_current_user(
    auth: tuple[User, UserSession] = Depends(get_current_session),
) -> User:
    return auth[0]


def get_current_workspace(
    user: User = Depends(get_current_user),
    x_workspace_id: int | None = Header(default=None, alias="X-Workspace-Id"),
    db: Session = Depends(get_db),
) -> Workspace:
    repo = AuthRepository(db)
    if x_workspace_id is not None:
        membership = repo.get_membership(x_workspace_id, user.id)
        if membership is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Você não tem permissão para acessar este workspace.",
            )
        workspace = db.get(Workspace, x_workspace_id)
        if workspace is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Workspace não encontrado.",
            )
        return workspace

    memberships = repo.list_user_memberships(user.id)
    if not memberships:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Nenhum workspace configurado. Conclua o onboarding primeiro.",
        )
    return memberships[0].workspace
