from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.auth import (
    InvitationStatus,
    PasswordResetToken,
    Project,
    User,
    UserSession,
    Workspace,
    WorkspaceInvitation,
    WorkspaceMember,
    WorkspaceRole,
)
from app.models.task import TaskCategory


class AuthRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_user_by_id(self, user_id: int) -> User | None:
        return self.db.get(User, user_id)

    def get_user_by_email(self, email: str) -> User | None:
        return self.db.scalars(select(User).where(User.email == email.strip().lower())).first()

    def create_user(
        self,
        *,
        full_name: str,
        email: str,
        password_hash: str | None,
        auth_provider: str = "local",
        terms_accepted_at: datetime | None = None,
        onboarding_completed: bool = False,
    ) -> User:
        user = User(
            full_name=full_name,
            email=email.strip().lower(),
            password_hash=password_hash,
            auth_provider=auth_provider,
            terms_accepted_at=terms_accepted_at,
            onboarding_completed=onboarding_completed,
        )
        self.db.add(user)
        self.db.flush()
        return user

    def create_session(
        self,
        *,
        user_id: int,
        remember_me: bool,
        expires_at: datetime,
    ) -> UserSession:
        session = UserSession(
            user_id=user_id,
            remember_me=remember_me,
            expires_at=expires_at,
        )
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)
        return session

    def get_session(self, session_id: int) -> UserSession | None:
        return self.db.get(UserSession, session_id)

    def revoke_session(self, session: UserSession) -> None:
        session.revoked_at = datetime.now(UTC)
        self.db.commit()

    def revoke_all_user_sessions(self, user_id: int) -> None:
        sessions = self.db.scalars(
            select(UserSession).where(
                UserSession.user_id == user_id,
                UserSession.revoked_at.is_(None),
            )
        ).all()
        now = datetime.now(UTC)
        for item in sessions:
            item.revoked_at = now
        self.db.flush()

    def create_reset_token(
        self,
        *,
        user_id: int,
        token_hash: str,
        expires_at: datetime,
    ) -> PasswordResetToken:
        record = PasswordResetToken(
            user_id=user_id,
            token_hash=token_hash,
            expires_at=expires_at,
        )
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)
        return record

    def get_reset_token_by_hash(self, token_hash: str) -> PasswordResetToken | None:
        return self.db.scalars(
            select(PasswordResetToken).where(PasswordResetToken.token_hash == token_hash)
        ).first()

    def get_workspace_by_slug(self, slug: str) -> Workspace | None:
        return self.db.scalars(select(Workspace).where(Workspace.slug == slug)).first()

    def create_workspace(
        self,
        *,
        name: str,
        slug: str,
        description: str | None,
        owner_id: int,
    ) -> Workspace:
        workspace = Workspace(
            name=name,
            slug=slug,
            description=description,
            owner_id=owner_id,
        )
        self.db.add(workspace)
        self.db.flush()

        membership = WorkspaceMember(
            workspace_id=workspace.id,
            user_id=owner_id,
            role=WorkspaceRole.OWNER,
        )
        self.db.add(membership)
        self.db.flush()
        return workspace

    def add_workspace_member(
        self,
        *,
        workspace_id: int,
        user_id: int,
        role: WorkspaceRole = WorkspaceRole.MEMBER,
    ) -> WorkspaceMember:
        existing = self.get_membership(workspace_id, user_id)
        if existing is not None:
            return existing
        membership = WorkspaceMember(
            workspace_id=workspace_id,
            user_id=user_id,
            role=role,
        )
        self.db.add(membership)
        self.db.flush()
        return membership

    def get_membership(self, workspace_id: int, user_id: int) -> WorkspaceMember | None:
        return self.db.scalars(
            select(WorkspaceMember).where(
                WorkspaceMember.workspace_id == workspace_id,
                WorkspaceMember.user_id == user_id,
            )
        ).first()

    def list_user_memberships(self, user_id: int) -> list[WorkspaceMember]:
        query = (
            select(WorkspaceMember)
            .where(WorkspaceMember.user_id == user_id)
            .options(selectinload(WorkspaceMember.workspace).selectinload(Workspace.projects))
            .order_by(WorkspaceMember.created_at.asc(), WorkspaceMember.id.asc())
        )
        return list(self.db.scalars(query).all())

    def create_project(
        self,
        *,
        workspace_id: int,
        name: str,
        description: str | None,
        category: TaskCategory,
    ) -> Project:
        project = Project(
            workspace_id=workspace_id,
            name=name,
            description=description,
            category=category,
        )
        self.db.add(project)
        self.db.flush()
        return project

    def create_invitation(
        self,
        *,
        workspace_id: int,
        email: str,
        invited_by_id: int,
        role: WorkspaceRole = WorkspaceRole.MEMBER,
    ) -> WorkspaceInvitation:
        invitation = WorkspaceInvitation(
            workspace_id=workspace_id,
            email=email.strip().lower(),
            invited_by_id=invited_by_id,
            role=role,
            status=InvitationStatus.PENDING,
        )
        self.db.add(invitation)
        self.db.flush()
        return invitation

    def accept_pending_invitations_for_user(self, user: User) -> int:
        invitations = self.db.scalars(
            select(WorkspaceInvitation).where(
                WorkspaceInvitation.email == user.email.lower(),
                WorkspaceInvitation.status == InvitationStatus.PENDING,
            )
        ).all()
        accepted_count = 0
        for inv in invitations:
            self.add_workspace_member(
                workspace_id=inv.workspace_id,
                user_id=user.id,
                role=inv.role,
            )
            inv.status = InvitationStatus.ACCEPTED
            accepted_count += 1
        if accepted_count > 0:
            user.onboarding_completed = True
            self.db.flush()
        return accepted_count
