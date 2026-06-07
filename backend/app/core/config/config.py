from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Configurações da aplicação carregadas automaticamente do arquivo .env.
    O pydantic-settings faz o mapeamento e a validação dos tipos automaticamente.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=True,
        frozen=True,
    )

    # =========================
    # CONFIGURAÇÃO DATABASE
    # =========================
    DATABASE_URL: str = Field(
        default="postgresql+asyncpg://postgres:postgres@localhost:5432/jodetrack",
        description="URL de conexão com o banco de dados PostgreSQL usando asyncpg.",
    )

    # =========================
    # CONFIGURAÇÃO JWT
    # =========================

    SECRET_KEY: str = Field(
        description="Chave secreta usada para assinar e verificar tokens JWT"
    )
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(
        default=1440,
        description="Tempo de expiração do token em minutos (1440 = 24 horas)",
    )


settings = Settings()
