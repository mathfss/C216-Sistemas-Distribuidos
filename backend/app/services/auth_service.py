import json
import logging
import re
import smtplib
import urllib.error
import urllib.parse
import urllib.request
from datetime import UTC, datetime, timedelta
from email.message import EmailMessage

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    create_access_token,
    generate_opaque_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.models.auth import User, UserSession, Workspace, WorkspaceRole
from app.models.task import Task, TaskCategory, TaskPriority, TaskStatus
from app.repositories.auth_repository import AuthRepository
from app.schemas.auth import (
    AuthResponse,
    ForgotPasswordResponse,
    GoogleLoginRequest,
    InvitationCreateRequest,
    LoginRequest,
    MeResponse,
    OnboardingRequest,
    OnboardingResponse,
    ProjectRead,
    RegisterRequest,
    ResetPasswordRequest,
    ResetTokenValidationResponse,
    UserRead,
    WorkspaceCreateRequest,
    WorkspaceRead,
)

logger = logging.getLogger("taskflow.auth")


def _as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def _slugify(name: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "-", name.strip().lower()).strip("-")
    return cleaned[:100] or "workspace"


def _mask_email(email: str) -> str:
    local, _, domain = email.partition("@")
    if len(local) <= 2:
        masked = f"{local[0]}***" if local else "***"
    else:
        masked = f"{local[:2]}***{local[-1]}"
    return f"{masked}@{domain}" if domain else masked


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = AuthRepository(db)

    def _serialize_workspaces(self, user_id: int) -> list[WorkspaceRead]:
        memberships = self.repo.list_user_memberships(user_id)
        return [
            WorkspaceRead(
                id=member.workspace.id,
                name=member.workspace.name,
                slug=member.workspace.slug,
                description=member.workspace.description,
                role=member.role,
                projects=[ProjectRead.model_validate(proj) for proj in member.workspace.projects],
            )
            for member in memberships
        ]

    def _generate_unique_slug(self, name: str) -> str:
        base = _slugify(name)
        candidate = base
        suffix = 1
        while self.repo.get_workspace_by_slug(candidate) is not None:
            suffix += 1
            candidate = f"{base}-{suffix}"
        return candidate

    def _issue_session(self, user: User, *, remember_me: bool) -> tuple[AuthResponse, int]:
        ttl = (
            timedelta(days=settings.REMEMBER_ME_EXPIRE_DAYS)
            if remember_me
            else timedelta(hours=settings.ACCESS_TOKEN_EXPIRE_HOURS)
        )
        expires_at = datetime.now(UTC) + ttl
        session = self.repo.create_session(
            user_id=user.id,
            remember_me=remember_me,
            expires_at=expires_at,
        )
        token = create_access_token(
            user_id=user.id,
            session_id=session.id,
            expires_delta=ttl,
        )
        response = AuthResponse(
            access_token=token,
            remember_me=remember_me,
            user=UserRead.model_validate(user),
            workspaces=self._serialize_workspaces(user.id),
        )
        return response, int(ttl.total_seconds())

    def register(self, payload: RegisterRequest) -> tuple[AuthResponse, int]:
        existing = self.repo.get_user_by_email(payload.email)
        if existing is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Já existe uma conta cadastrada com este e-mail",
            )

        user = self.repo.create_user(
            full_name=payload.full_name,
            email=payload.email,
            password_hash=hash_password(payload.password),
            auth_provider="local",
            terms_accepted_at=datetime.now(UTC),
            onboarding_completed=False,
        )
        # Aceita automaticamente convites pendentes enviados para o mesmo e-mail
        self.repo.accept_pending_invitations_for_user(user)
        self.db.commit()
        self.db.refresh(user)
        return self._issue_session(user, remember_me=True)

    def login(self, payload: LoginRequest) -> tuple[AuthResponse, int]:
        user = self.repo.get_user_by_email(payload.email)
        if user is None or not verify_password(payload.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="E-mail ou senha inválidos",
            )
        return self._issue_session(user, remember_me=payload.remember_me)

    def login_with_google(self, payload: GoogleLoginRequest) -> tuple[AuthResponse, int]:
        if not settings.GOOGLE_CLIENT_ID:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Login com Google não está configurado neste servidor",
            )

        token_info = self._verify_google_id_token(payload.id_token)
        email = str(token_info.get("email", "")).strip().lower()
        email_verified = str(token_info.get("email_verified", "")).lower() == "true"
        full_name = str(token_info.get("name") or email.split("@")[0]).strip()

        if not email or not email_verified:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Conta Google sem e-mail verificado",
            )

        user = self.repo.get_user_by_email(email)
        if user is None:
            user = self.repo.create_user(
                full_name=full_name[:120],
                email=email,
                password_hash=None,
                auth_provider="google",
                terms_accepted_at=datetime.now(UTC),
                onboarding_completed=False,
            )
            self.repo.accept_pending_invitations_for_user(user)
            self.db.commit()
            self.db.refresh(user)

        return self._issue_session(user, remember_me=payload.remember_me)

    def _verify_google_id_token(self, id_token: str) -> dict[str, object]:
        encoded = urllib.parse.urlencode({"id_token": id_token})
        url = f"https://oauth2.googleapis.com/tokeninfo?{encoded}"
        try:
            with urllib.request.urlopen(url, timeout=6) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except (urllib.error.URLError, TimeoutError, ValueError) as exc:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token do Google inválido ou expirado",
            ) from exc

        if data.get("aud") != settings.GOOGLE_CLIENT_ID:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token do Google não pertence a esta aplicação",
            )
        return data

    def logout(self, session: UserSession) -> None:
        self.repo.revoke_session(session)

    def get_me(self, user: User) -> MeResponse:
        return MeResponse(
            user=UserRead.model_validate(user),
            workspaces=self._serialize_workspaces(user.id),
        )

    def request_password_reset(self, email: str) -> ForgotPasswordResponse:
        generic_message = (
            "Se o e-mail estiver cadastrado, enviaremos um link para redefinir sua senha."
        )
        user = self.repo.get_user_by_email(email)
        if user is None:
            return ForgotPasswordResponse(message=generic_message)

        raw_token = generate_opaque_token()
        expires_at = datetime.now(UTC) + timedelta(minutes=settings.RESET_TOKEN_EXPIRE_MINUTES)
        self.repo.create_reset_token(
            user_id=user.id,
            token_hash=hash_token(raw_token),
            expires_at=expires_at,
        )
        reset_url = f"{settings.FRONTEND_URL}/reset-password?token={raw_token}"

        if settings.SMTP_HOST:
            self._send_reset_email(user.email, user.full_name, reset_url)
        else:
            logger.info("Link de redefinicao de senha para %s: %s", user.email, reset_url)

        if settings.EXPOSE_DEV_RESET_LINK:
            return ForgotPasswordResponse(
                message=generic_message,
                dev_reset_url=reset_url,
                dev_reset_token=raw_token,
            )
        return ForgotPasswordResponse(message=generic_message)

    def _send_reset_email(self, recipient: str, full_name: str, reset_url: str) -> None:
        msg = EmailMessage()
        msg["Subject"] = "TaskFlow — Redefinição de senha"
        msg["From"] = settings.SMTP_FROM
        msg["To"] = recipient
        msg.set_content(
            f"Olá, {full_name}.\n\n"
            f"Recebemos uma solicitação para redefinir sua senha no TaskFlow.\n"
            f"Acesse o link abaixo (válido por {settings.RESET_TOKEN_EXPIRE_MINUTES} minutos):\n\n"
            f"{reset_url}\n\n"
            "Se você não solicitou essa alteração, ignore este e-mail."
        )
        try:
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                server.starttls()
                if settings.SMTP_USER and settings.SMTP_PASSWORD:
                    server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(msg)
        except Exception as exc:
            logger.warning("Falha ao enviar e-mail SMTP para %s: %s", recipient, exc)

    def validate_reset_token(self, raw_token: str) -> ResetTokenValidationResponse:
        if not raw_token or len(raw_token) < 10:
            return ResetTokenValidationResponse(
                valid=False,
                reason="Link de recuperação inválido.",
            )
        record = self.repo.get_reset_token_by_hash(hash_token(raw_token))
        if record is None:
            return ResetTokenValidationResponse(
                valid=False,
                reason="Link de recuperação inválido ou inexistente.",
            )
        if record.used_at is not None:
            return ResetTokenValidationResponse(
                valid=False,
                reason="Este link de recuperação já foi utilizado.",
            )
        if datetime.now(UTC) >= _as_utc(record.expires_at):
            return ResetTokenValidationResponse(
                valid=False,
                reason="Este link de recuperação expirou. Solicite um novo.",
            )

        user = self.repo.get_user_by_id(record.user_id)
        return ResetTokenValidationResponse(
            valid=True,
            email_hint=_mask_email(user.email) if user else None,
        )

    def reset_password(self, payload: ResetPasswordRequest) -> None:
        record = self.repo.get_reset_token_by_hash(hash_token(payload.token))
        if record is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Token de recuperação inválido.",
            )
        if record.used_at is not None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Este link de recuperação já foi utilizado.",
            )
        if datetime.now(UTC) >= _as_utc(record.expires_at):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Este link de recuperação expirou. Solicite um novo.",
            )

        user = self.repo.get_user_by_id(record.user_id)
        if user is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuário não encontrado.",
            )

        user.password_hash = hash_password(payload.new_password)
        record.used_at = datetime.now(UTC)
        # Revoga sessoes antigas por seguranca apos troca de senha
        self.repo.revoke_all_user_sessions(user.id)
        self.db.commit()

    def complete_onboarding(
        self,
        user: User,
        payload: OnboardingRequest,
    ) -> OnboardingResponse:
        slug = self._generate_unique_slug(payload.workspace_name)
        workspace = self.repo.create_workspace(
            name=payload.workspace_name,
            slug=slug,
            description=payload.workspace_description,
            owner_id=user.id,
        )
        project = self.repo.create_project(
            workspace_id=workspace.id,
            name=payload.project_name,
            description=payload.project_description,
            category=payload.project_category,
        )

        # Cria uma primeira tarefa de boas-vindas vinculada ao projeto escolhido
        default_desc = (
            f"Tarefa inicial criada durante o onboarding do workspace {payload.workspace_name}."
        )
        welcome_task = Task(
            workspace_id=workspace.id,
            title=f"Estruturar backlog de {payload.project_name}"[:120],
            description=payload.project_description or default_desc,
            category=payload.project_category,
            priority=TaskPriority.MEDIUM,
            status=TaskStatus.PENDING,
            estimated_hours=2,
        )
        self.db.add(welcome_task)

        invitations_sent = 0
        for invite_email in payload.invite_emails:
            if invite_email == user.email.lower():
                continue
            existing_user = self.repo.get_user_by_email(invite_email)
            if existing_user is not None:
                self.repo.add_workspace_member(
                    workspace_id=workspace.id,
                    user_id=existing_user.id,
                    role=WorkspaceRole.MEMBER,
                )
            else:
                self.repo.create_invitation(
                    workspace_id=workspace.id,
                    email=invite_email,
                    invited_by_id=user.id,
                )
            invitations_sent += 1

        user.onboarding_completed = True
        self.db.commit()
        self.db.refresh(user)
        self.db.refresh(project)

        workspaces = self._serialize_workspaces(user.id)
        workspace_read = next(ws for ws in workspaces if ws.id == workspace.id)

        return OnboardingResponse(
            user=UserRead.model_validate(user),
            workspace=workspace_read,
            project=ProjectRead.model_validate(project),
            invitations_sent=invitations_sent,
            workspaces=workspaces,
        )

    def create_workspace(self, user: User, payload: WorkspaceCreateRequest) -> WorkspaceRead:
        slug = self._generate_unique_slug(payload.name)
        workspace = self.repo.create_workspace(
            name=payload.name,
            slug=slug,
            description=payload.description,
            owner_id=user.id,
        )
        user.onboarding_completed = True
        self.db.commit()
        workspaces = self._serialize_workspaces(user.id)
        return next(ws for ws in workspaces if ws.id == workspace.id)

    def invite_members(
        self,
        user: User,
        workspace: Workspace,
        payload: InvitationCreateRequest,
    ) -> int:
        sent = 0
        for email in payload.emails:
            if email == user.email.lower():
                continue
            existing = self.repo.get_user_by_email(email)
            if existing is not None:
                self.repo.add_workspace_member(
                    workspace_id=workspace.id,
                    user_id=existing.id,
                    role=WorkspaceRole.MEMBER,
                )
            else:
                self.repo.create_invitation(
                    workspace_id=workspace.id,
                    email=email,
                    invited_by_id=user.id,
                )
            sent += 1
        self.db.commit()
        return sent


def ensure_demo_workspace_for_orphan_tasks(db: Session) -> None:
    """Vincula tarefas antigas sem workspace a uma conta demo para nao perder dados existentes."""
    orphan_tasks = db.scalars(select(Task).where(Task.workspace_id.is_(None))).all()
    if not orphan_tasks:
        return

    repo = AuthRepository(db)
    demo_email = "demo@taskflow.dev"
    demo_user = repo.get_user_by_email(demo_email)
    if demo_user is None:
        demo_user = repo.create_user(
            full_name="Equipe Engenharia",
            email=demo_email,
            password_hash=hash_password("TaskFlow@2026"),
            auth_provider="local",
            terms_accepted_at=datetime.now(UTC),
            onboarding_completed=True,
        )

    memberships = repo.list_user_memberships(demo_user.id)
    if memberships:
        workspace = memberships[0].workspace
    else:
        workspace = repo.create_workspace(
            name="Engenharia",
            slug="engenharia",
            description="Workspace principal de engenharia do TaskFlow",
            owner_id=demo_user.id,
        )
        repo.create_project(
            workspace_id=workspace.id,
            name="Core Platform",
            description="API, frontend e infraestrutura do TaskFlow",
            category=TaskCategory.BACKEND,
        )

    for task in orphan_tasks:
        task.workspace_id = workspace.id

    db.commit()
