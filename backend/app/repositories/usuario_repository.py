from typing import Annotated

from fastapi import Depends
from sqlalchemy import select, exists
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.Usuario import Usuario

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

    async def existe_por_email(self, email: str) -> bool:
        try:
            query = select(exists().where(Usuario.email == email))
            result = await self.session.execute(query)
            return bool(result.scalar())
        except SQLAlchemyError:
            raise

    async def criar(self, db_usuario: Usuario) -> Usuario:
        try:
            self.session.add(db_usuario)
            await self.session.flush()
            return db_usuario
        except SQLAlchemyError:
            raise

    async def obter_todos(self) -> list[Usuario]:
        try:
            query = select(Usuario)
            result = await self.session.execute(query)
            return result.scalars().all()
        except SQLAlchemyError:
            raise
        

    async def obter_por_id(self, usuario_id: int) -> Usuario | None:
        try:
            query = select(Usuario).where(Usuario.id == usuario_id)
            result = await self.session.execute(query)
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            raise

    async def atualizar(self, db_usuario: Usuario, update_data: dict) -> Usuario:
        for key, value in update_data.items():
            if value is not None:
                setattr(db_usuario, key, value)
        try:
            await self.session.flush()
            return db_usuario
        except SQLAlchemyError:
            raise

    async def delete(self, db_usuario: Usuario) -> None:
        try:
            await self.session.delete(db_usuario)
            await self.session.flush()
        except SQLAlchemyError:
            raise

UsuarioRepositoryDep = Annotated[UsuarioRepository, Depends()]

