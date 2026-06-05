import os
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from app.models.Base import Base
import app.models.Usuario

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+asyncpg://postgres:postgres@localhost:5432/jodetrack")

engine = create_async_engine(url=DATABASE_URL, echo=True)

async_session_maker = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)

async def get_db():
    async with async_session_maker() as session:
        try:
            yield session
        finally:
            await session.close()
            
async def create_db_and_tables():
    async with engine.begin() as conn:
        # Isso criará as tabelas se não existirem
        await conn.run_sync(Base.metadata.create_all)
