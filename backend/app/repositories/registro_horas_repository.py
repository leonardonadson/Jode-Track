from typing import Annotated
from datetime import datetime

from fastapi import Depends
from sqlalchemy import func, select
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

    async def list_by_activity(
        self,
        usuario_id: int,
        atividade_id: int,
    ) -> list[RegistroHoras]:
        try:
            query = (
                select(RegistroHoras)
                .where(
                    RegistroHoras.usuario_id == usuario_id,
                    RegistroHoras.atividade_id == atividade_id,
                    RegistroHoras.deletado_em.is_(None),
                    RegistroHoras.fim.is_not(None),
                )
                .order_by(RegistroHoras.inicio.desc())
            )
            result = await self._session.execute(query)
            return list(result.scalars().all())
        except SQLAlchemyError:
            raise

    async def get_total_minutes_by_activity_ids(
        self,
        usuario_id: int,
        atividade_ids: list[int],
    ) -> dict[int, int]:
        if not atividade_ids:
            return {}

        try:
            query = (
                select(
                    RegistroHoras.atividade_id,
                    func.coalesce(func.sum(RegistroHoras.duracao_minutos), 0),
                )
                .where(
                    RegistroHoras.usuario_id == usuario_id,
                    RegistroHoras.atividade_id.in_(atividade_ids),
                    RegistroHoras.deletado_em.is_(None),
                    RegistroHoras.fim.is_not(None),
                    RegistroHoras.duracao_minutos.is_not(None),
                )
                .group_by(RegistroHoras.atividade_id)
            )
            result = await self._session.execute(query)
            return {
                int(atividade_id): int(total_minutos or 0)
                for atividade_id, total_minutos in result.all()
                if atividade_id is not None
            }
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
