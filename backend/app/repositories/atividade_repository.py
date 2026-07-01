from typing import Annotated
from datetime import datetime

from fastapi import Depends
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.Atividade import Atividade


class AtividadeRepository:
    def __init__(self, session: SessionDep):
        self._session = session

    async def get_by_id(self, atividade_id: int) -> Atividade | None:
        try:
            query = select(Atividade).where(
                Atividade.id == atividade_id,
                Atividade.deletado_em.is_(None),
            )
            result = await self._session.execute(query)
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            raise

    async def list_by_user(self, usuario_id: int) -> list[Atividade]:
        try:
            query = (
                select(Atividade)
                .where(
                    Atividade.usuario_id == usuario_id,
                    Atividade.deletado_em.is_(None),
                )
                .order_by(Atividade.criado_em.asc())
            )
            result = await self._session.execute(query)
            return list(result.scalars().all())
        except SQLAlchemyError:
            raise

    async def list_by_project(self, usuario_id: int, projeto_id: int) -> list[Atividade]:
        try:
            query = (
                select(Atividade)
                .where(
                    Atividade.usuario_id == usuario_id,
                    Atividade.projeto_id == projeto_id,
                    Atividade.deletado_em.is_(None),
                )
                .order_by(Atividade.criado_em.asc())
            )
            result = await self._session.execute(query)
            return list(result.scalars().all())
        except SQLAlchemyError:
            raise

    async def create(self, usuario_id: int, **kwargs) -> Atividade:
        try:
            atividade = Atividade(
                usuario_id=usuario_id,
                **kwargs,
            )
            self._session.add(atividade)
            await self._session.flush()
            return atividade
        except SQLAlchemyError:
            raise

    async def update(self, atividade: Atividade, **campos) -> Atividade:
        try:
            for campo, valor in campos.items():
                if not hasattr(atividade, campo):
                    raise AttributeError(f"Atividade não possui o campo '{campo}'.")
                setattr(atividade, campo, valor)
            await self._session.flush()
            return atividade
        except SQLAlchemyError:
            raise

    async def soft_delete(self, atividade: Atividade, deletado_em: datetime) -> None:
        try:
            atividade.deletado_em = deletado_em
            await self._session.flush()
        except SQLAlchemyError:
            raise


AtividadeRepositoryDep = Annotated[AtividadeRepository, Depends()]
