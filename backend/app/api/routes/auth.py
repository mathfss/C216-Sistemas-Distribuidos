from fastapi import APIRouter, Depends, HTTPException, Path, Query, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_session, get_current_user
from app.core.config import settings
from app.database.session import get_db
from app.models.auth import User, UserSession, Workspace
from app.repositories.auth_repository import AuthRepository
from app.schemas.auth import (
    AuthProvidersResponse,
    AuthResponse,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    GoogleLoginRequest,
    InvitationCreateRequest,
    LoginRequest,
    MeResponse,
    MessageResponse,
    OnboardingRequest,
    OnboardingResponse,
    RegisterRequest,
    ResetPasswordRequest,
    ResetTokenValidationResponse,
    WorkspaceCreateRequest,
    WorkspaceRead,
)
from app.services.auth_service import AuthService

router = APIRouter(tags=["Autenticação e Workspaces"])


def _set_session_cookie(response: Response, token: str, *, remember_me: bool, max_age: int) -> None:
    response.set_cookie(
        key=settings.COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        max_age=max_age if remember_me else None,
        path="/",
    )


def _clear_session_cookie(response: Response) -> None:
    response.delete_cookie(
        key=settings.COOKIE_NAME,
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        path="/",
    )


@router.get("/auth/providers", response_model=AuthProvidersResponse)
def get_auth_providers() -> AuthProvidersResponse:
    return AuthProvidersResponse(
        google_enabled=bool(settings.GOOGLE_CLIENT_ID),
        google_client_id=settings.GOOGLE_CLIENT_ID or None,
    )


@router.post("/auth/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: RegisterRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    service = AuthService(db)
    auth_response, max_age = service.register(payload)
    _set_session_cookie(
        response,
        auth_response.access_token,
        remember_me=auth_response.remember_me,
        max_age=max_age,
    )
    return auth_response


@router.post("/auth/login", response_model=AuthResponse)
def login(
    payload: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    service = AuthService(db)
    auth_response, max_age = service.login(payload)
    _set_session_cookie(
        response,
        auth_response.access_token,
        remember_me=auth_response.remember_me,
        max_age=max_age,
    )
    return auth_response


@router.post("/auth/google", response_model=AuthResponse)
def login_google(
    payload: GoogleLoginRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    service = AuthService(db)
    auth_response, max_age = service.login_with_google(payload)
    _set_session_cookie(
        response,
        auth_response.access_token,
        remember_me=auth_response.remember_me,
        max_age=max_age,
    )
    return auth_response


@router.post("/auth/logout", response_model=MessageResponse)
def logout(
    response: Response,
    auth: tuple[User, UserSession] = Depends(get_current_session),
    db: Session = Depends(get_db),
) -> MessageResponse:
    _, session = auth
    service = AuthService(db)
    service.logout(session)
    _clear_session_cookie(response)
    return MessageResponse(message="Sessão encerrada com sucesso.")


@router.get("/auth/me", response_model=MeResponse)
def get_me(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MeResponse:
    service = AuthService(db)
    return service.get_me(user)


@router.post("/auth/forgot-password", response_model=ForgotPasswordResponse)
def forgot_password(
    payload: ForgotPasswordRequest,
    db: Session = Depends(get_db),
) -> ForgotPasswordResponse:
    service = AuthService(db)
    return service.request_password_reset(payload.email)


@router.get("/auth/reset-password/validate", response_model=ResetTokenValidationResponse)
def validate_reset_token(
    token: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
) -> ResetTokenValidationResponse:
    service = AuthService(db)
    return service.validate_reset_token(token)


@router.post("/auth/reset-password", response_model=MessageResponse)
def reset_password(
    payload: ResetPasswordRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> MessageResponse:
    service = AuthService(db)
    service.reset_password(payload)
    _clear_session_cookie(response)
    return MessageResponse(message="Senha redefinida com sucesso. Faça login com a nova senha.")


@router.post(
    "/auth/onboarding",
    response_model=OnboardingResponse,
    status_code=status.HTTP_201_CREATED,
)
def complete_onboarding(
    payload: OnboardingRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> OnboardingResponse:
    service = AuthService(db)
    return service.complete_onboarding(user, payload)


@router.get("/workspaces", response_model=list[WorkspaceRead])
def list_workspaces(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[WorkspaceRead]:
    service = AuthService(db)
    return service.get_me(user).workspaces


@router.post("/workspaces", response_model=WorkspaceRead, status_code=status.HTTP_201_CREATED)
def create_workspace(
    payload: WorkspaceCreateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WorkspaceRead:
    service = AuthService(db)
    return service.create_workspace(user, payload)


@router.post(
    "/workspaces/{workspace_id}/invitations",
    response_model=MessageResponse,
    status_code=status.HTTP_201_CREATED,
)
def invite_workspace_members(
    payload: InvitationCreateRequest,
    workspace_id: int = Path(..., gt=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MessageResponse:
    repo = AuthRepository(db)
    membership = repo.get_membership(workspace_id, user.id)
    if membership is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você não tem permissão para convidar membros neste workspace.",
        )
    workspace = db.get(Workspace, workspace_id)
    if workspace is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace não encontrado.",
        )
    service = AuthService(db)
    sent = service.invite_members(user, workspace, payload)
    return MessageResponse(message=f"{sent} convite(s) registrado(s) com sucesso.")
