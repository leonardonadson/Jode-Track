from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker

from app.core.config.config import settings
from app.models.Base import Base
from app.models.Usuario import Usuario
from app.models.Cliente import Cliente

connect_args = {}
if settings.DB_SCHEMA != "public":
    connect_args["server_settings"] = {
        "search_path": f'"{settings.DB_SCHEMA}", public'
    }

engine = create_async_engine(
    url=settings.DATABASE_URL,
    echo=True,
    connect_args=connect_args,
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
