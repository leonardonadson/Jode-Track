from typing import Annotated

from fastapi import Depends
from sqlalchemy import select, exists
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.Usuario import Usuario
class UsuarioRepository:
    def __init__(self, session: SessionDep):
        self._session = session

    async def obter_por_email(self, email: str) -> Usuario | None:
        try:
            query = select(Usuario).where(Usuario.email == email)
            result = await self._session.execute(query)
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            raise

    async def existe_por_email(self, email: str) -> bool:
        try:
            query = select(exists().where(Usuario.email == email))
            result = await self._session.execute(query)
            return bool(result.scalar())
        except SQLAlchemyError:
            raise

    async def criar(self, db_usuario: Usuario) -> Usuario:
        try:
            self._session.add(db_usuario)
            await self._session.flush()
            return db_usuario
        except SQLAlchemyError:
            raise

UsuarioRepositoryDep = Annotated[UsuarioRepository, Depends()]

