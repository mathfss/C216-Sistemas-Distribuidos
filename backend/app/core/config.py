import os


class Settings:
    PROJECT_NAME: str = "TaskFlow API"
    VERSION: str = "0.2.0"

    # Configuracoes de Banco de Dados
    DB_USER: str = os.getenv("DB_USER", "postgres")
    DB_PASSWORD: str = os.getenv("DB_PASSWORD", "postgrespassword")
    DB_HOST: str = os.getenv("DB_HOST", "localhost")
    DB_PORT: str = os.getenv("DB_PORT", "5432")
    DB_NAME: str = os.getenv("DB_NAME", "taskflow")

    # Configuracoes de Autenticacao e Sessao
    SECRET_KEY: str = os.getenv("SECRET_KEY", "taskflow-dev-secret-change-in-production")
    ACCESS_TOKEN_EXPIRE_HOURS: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_HOURS", "12"))
    REMEMBER_ME_EXPIRE_DAYS: int = int(os.getenv("REMEMBER_ME_EXPIRE_DAYS", "30"))
    RESET_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("RESET_TOKEN_EXPIRE_MINUTES", "30"))
    COOKIE_NAME: str = "taskflow_session"
    COOKIE_SECURE: bool = os.getenv("COOKIE_SECURE", "false").lower() == "true"

    # Integracoes externas opcionais (OAuth e SMTP)
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:5173").rstrip("/")
    GOOGLE_CLIENT_ID: str = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    SMTP_HOST: str = os.getenv("SMTP_HOST", "").strip()
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER: str = os.getenv("SMTP_USER", "").strip()
    SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "").strip()
    SMTP_FROM: str = os.getenv("SMTP_FROM", "no-reply@taskflow.local").strip()

    @property
    def EXPOSE_DEV_RESET_LINK(self) -> bool:
        raw = os.getenv("AUTH_DEV_EXPOSE_RESET_LINK")
        if raw is not None:
            return raw.lower() == "true"
        # Em ambiente local sem SMTP configurado, expoe o link para testes
        return not bool(self.SMTP_HOST)

    @property
    def DATABASE_URL(self) -> str:
        url = os.getenv(
            "DATABASE_URL",
            f"postgresql+psycopg://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}",
        )
        # Garante compatibilidade do dialeto psycopg 3
        if url.startswith("postgresql://"):
            url = url.replace("postgresql://", "postgresql+psycopg://", 1)
        return url

    @property
    def CORS_ORIGINS(self) -> list[str]:
        raw = os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174",
        )
        return [origin.strip() for origin in raw.split(",") if origin.strip()]


settings = Settings()
