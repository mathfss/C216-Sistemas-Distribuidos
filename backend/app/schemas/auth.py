import re
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.models.auth import WorkspaceRole
from app.models.task import TaskCategory

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _normalize_email(value: object) -> object:
    if isinstance(value, str):
        return value.strip().lower()
    return value


def _validate_email_format(value: str) -> str:
    if not EMAIL_REGEX.match(value):
        raise ValueError("Informe um e-mail válido")
    return value


def _validate_strong_password(value: str) -> str:
    if len(value) < 8:
        raise ValueError("A senha deve ter pelo menos 8 caracteres")
    if not any(ch.isupper() for ch in value):
        raise ValueError("A senha deve conter pelo menos uma letra maiúscula")
    if not any(ch.islower() for ch in value):
        raise ValueError("A senha deve conter pelo menos uma letra minúscula")
    if not any(ch.isdigit() for ch in value):
        raise ValueError("A senha deve conter pelo menos um número")
    return value


class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., max_length=255)
    password: str = Field(..., min_length=8, max_length=128)
    confirm_password: str = Field(..., min_length=8, max_length=128)
    accept_terms: bool

    @field_validator("full_name", mode="before")
    @classmethod
    def strip_name(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value

    @field_validator("email", mode="before")
    @classmethod
    def norm_email(cls, value: object) -> object:
        return _normalize_email(value)

    @field_validator("email")
    @classmethod
    def check_email(cls, value: str) -> str:
        return _validate_email_format(value)

    @field_validator("password")
    @classmethod
    def check_password(cls, value: str) -> str:
        return _validate_strong_password(value)

    @model_validator(mode="after")
    def check_confirmation_and_terms(self) -> "RegisterRequest":
        if self.password != self.confirm_password:
            raise ValueError("As senhas não coincidem")
        if not self.accept_terms:
            raise ValueError("Você precisa aceitar os Termos de Uso e a Política de Privacidade")
        return self


class LoginRequest(BaseModel):
    email: str = Field(..., max_length=255)
    password: str = Field(..., min_length=1, max_length=128)
    remember_me: bool = False

    @field_validator("email", mode="before")
    @classmethod
    def norm_email(cls, value: object) -> object:
        return _normalize_email(value)

    @field_validator("email")
    @classmethod
    def check_email(cls, value: str) -> str:
        return _validate_email_format(value)


class GoogleLoginRequest(BaseModel):
    id_token: str = Field(..., min_length=10)
    remember_me: bool = True


class ForgotPasswordRequest(BaseModel):
    email: str = Field(..., max_length=255)

    @field_validator("email", mode="before")
    @classmethod
    def norm_email(cls, value: object) -> object:
        return _normalize_email(value)

    @field_validator("email")
    @classmethod
    def check_email(cls, value: str) -> str:
        return _validate_email_format(value)


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., min_length=10)
    new_password: str = Field(..., min_length=8, max_length=128)
    confirm_password: str = Field(..., min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def check_password(cls, value: str) -> str:
        return _validate_strong_password(value)

    @model_validator(mode="after")
    def check_confirmation(self) -> "ResetPasswordRequest":
        if self.new_password != self.confirm_password:
            raise ValueError("As senhas não coincidem")
        return self


class OnboardingRequest(BaseModel):
    workspace_name: str = Field(..., min_length=2, max_length=120)
    workspace_description: str | None = Field(default=None, max_length=500)
    project_name: str = Field(..., min_length=2, max_length=120)
    project_category: TaskCategory = TaskCategory.BACKEND
    project_description: str | None = Field(default=None, max_length=500)
    invite_emails: list[str] = Field(default_factory=list, max_length=20)

    @field_validator("workspace_name", "project_name", mode="before")
    @classmethod
    def strip_required(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value

    @field_validator("workspace_description", "project_description", mode="before")
    @classmethod
    def normalize_optional(cls, value: object) -> object:
        if isinstance(value, str):
            cleaned = value.strip()
            return cleaned or None
        return value

    @field_validator("invite_emails", mode="before")
    @classmethod
    def clean_invites(cls, value: object) -> object:
        if not isinstance(value, list):
            return value
        cleaned = []
        seen = set()
        for item in value:
            if not isinstance(item, str):
                continue
            email = item.strip().lower()
            if email and email not in seen:
                _validate_email_format(email)
                seen.add(email)
                cleaned.append(email)
        return cleaned


class WorkspaceCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=500)

    @field_validator("name", mode="before")
    @classmethod
    def strip_name(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value

    @field_validator("description", mode="before")
    @classmethod
    def normalize_description(cls, value: object) -> object:
        if isinstance(value, str):
            cleaned = value.strip()
            return cleaned or None
        return value


class InvitationCreateRequest(BaseModel):
    emails: list[str] = Field(..., min_length=1, max_length=20)

    @field_validator("emails", mode="before")
    @classmethod
    def clean_emails(cls, value: object) -> object:
        if not isinstance(value, list):
            return value
        cleaned = []
        seen = set()
        for item in value:
            if not isinstance(item, str):
                continue
            email = item.strip().lower()
            if email and email not in seen:
                _validate_email_format(email)
                seen.add(email)
                cleaned.append(email)
        return cleaned


class ProjectRead(BaseModel):
    id: int
    workspace_id: int
    name: str
    description: str | None
    category: TaskCategory
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class WorkspaceRead(BaseModel):
    id: int
    name: str
    slug: str
    description: str | None
    role: WorkspaceRole
    projects: list[ProjectRead] = Field(default_factory=list)


class UserRead(BaseModel):
    id: int
    full_name: str
    email: str
    auth_provider: str
    onboarding_completed: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    remember_me: bool = False
    user: UserRead
    workspaces: list[WorkspaceRead] = Field(default_factory=list)


class MeResponse(BaseModel):
    user: UserRead
    workspaces: list[WorkspaceRead] = Field(default_factory=list)


class AuthProvidersResponse(BaseModel):
    google_enabled: bool
    google_client_id: str | None = None


class ForgotPasswordResponse(BaseModel):
    message: str
    dev_reset_url: str | None = None
    dev_reset_token: str | None = None


class ResetTokenValidationResponse(BaseModel):
    valid: bool
    reason: str | None = None
    email_hint: str | None = None


class OnboardingResponse(BaseModel):
    user: UserRead
    workspace: WorkspaceRead
    project: ProjectRead
    invitations_sent: int
    workspaces: list[WorkspaceRead] = Field(default_factory=list)


class MessageResponse(BaseModel):
    message: str
