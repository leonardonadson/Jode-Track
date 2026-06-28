from typing import Annotated

from fastapi import Depends
from sqlalchemy import event
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker

from app.core.config.config import settings
from app.models.Base import Base
from app.models.Usuario import Usuario
from app.models.Cliente import Cliente
from app.models.Projeto import Projeto
from app.models.RegistroHoras import RegistroHoras
from app.models.Atividade import Atividade  # noqa: F401 — garante detecção pelo Alembic


def quote_identifier(identifier: str) -> str:
    return '"' + identifier.replace('"', '""') + '"'

is_sqlite = settings.DATABASE_URL.startswith("sqlite")

engine = create_async_engine(
    url=settings.DATABASE_URL,
    echo=True,
)

if is_sqlite:
    @event.listens_for(engine.sync_engine, "connect")
    def enable_sqlite_foreign_keys(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

if not is_sqlite and settings.DB_SCHEMA != "public":
    @event.listens_for(engine.sync_engine, "connect")
    def set_search_path(dbapi_connection, connection_record):
        schema = quote_identifier(settings.DB_SCHEMA)
        dbapi_connection.run_async(
            lambda connection: connection.execute(f"SET search_path TO {schema}, public")
        )

async_session_maker = async_sessionmaker(
    bind=engine, class_=AsyncSession, expire_on_commit=False
)


async def get_db():
    async with async_session_maker() as session:
        try:
            yield session
        finally:
            await session.close()

SessionDep = Annotated[AsyncSession, Depends(get_db)]
