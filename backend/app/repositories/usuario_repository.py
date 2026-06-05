from typing import Annotated
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import SQLAlchemyError
from fastapi import Depends
from app.db.session import get_db
from app.models.Usuario import Usuario

SessionDep = Annotated[AsyncSession, Depends(get_db)]

class UsuarioRepository:
    def __init__(self, session: SessionDep):
        self.session = session

    async def obter_por_email(self, email: str) -> Usuario | None:
        try:
            query = select(Usuario).where(Usuario.email == email)
            result = await self.session.execute(query)
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            raise

    async def criar(self, db_usuario: Usuario) -> Usuario:
        try:
            self.session.add(db_usuario)
            await self.session.flush()
            return db_usuario
        except SQLAlchemyError:
            raise
