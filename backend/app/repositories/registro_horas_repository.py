from typing import Annotated
from datetime import datetime

from fastapi import Depends
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.RegistroHoras import RegistroHoras


class RegistroHorasRepository:
    def __init__(self, session: SessionDep):
        self._session = session

    async def get_by_id(self, timer_id: int) -> RegistroHoras | None:
        try:
            query = select(RegistroHoras).where(
                RegistroHoras.id == timer_id,
                RegistroHoras.deletado_em.is_(None),
            )
            result = await self._session.execute(query)
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            raise

    async def get_active_timer_by_user(self, usuario_id: int) -> RegistroHoras | None:
        try:
            query = select(RegistroHoras).where(
                RegistroHoras.usuario_id == usuario_id,
                RegistroHoras.fim.is_(None),
                RegistroHoras.deletado_em.is_(None),
            )
            result = await self._session.execute(query)
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            raise

    async def list_by_project(self, usuario_id: int, projeto_id: int) -> list[RegistroHoras]:
        try:
            query = (
                select(RegistroHoras)
                .where(
                    RegistroHoras.usuario_id == usuario_id,
                    RegistroHoras.projeto_id == projeto_id,
                    RegistroHoras.deletado_em.is_(None),
                    RegistroHoras.fim.is_not(None),
                )
                .order_by(RegistroHoras.inicio.desc())
            )
            result = await self._session.execute(query)
            return list(result.scalars().all())
        except SQLAlchemyError:
            raise

    async def create(
        self,
        usuario_id: int,
        projeto_id: int,
        inicio: datetime,
        **kwargs,
    ) -> RegistroHoras:
        try:
            registro = RegistroHoras(
                usuario_id=usuario_id,
                projeto_id=projeto_id,
                inicio=inicio,
                **kwargs,
            )
            self._session.add(registro)
            await self._session.flush()
            return registro
        except SQLAlchemyError:
            raise

    async def update(self, registro: RegistroHoras, **campos) -> RegistroHoras:
        try:
            for campo, valor in campos.items():
                if not hasattr(registro, campo):
                    raise AttributeError(f"RegistroHoras não possui o campo '{campo}'.")
                setattr(registro, campo, valor)
            await self._session.flush()
            return registro
        except SQLAlchemyError:
            raise

    async def soft_delete(self, registro: RegistroHoras, deletado_em: datetime) -> None:
        try:
            registro.deletado_em = deletado_em
            await self._session.flush()
        except SQLAlchemyError:
            raise


RegistroHorasRepositoryDep = Annotated[RegistroHorasRepository, Depends()]
