from typing import Annotated

from fastapi import Depends
from sqlalchemy import event
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker

from app.core.config.config import settings
from app.models.Base import Base
from app.models.Usuario import Usuario
from app.models.Cliente import Cliente


def quote_identifier(identifier: str) -> str:
    return '"' + identifier.replace('"', '""') + '"'

engine = create_async_engine(
    url=settings.DATABASE_URL,
    echo=True,
)

if settings.DB_SCHEMA != "public":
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
