from typing import Annotated
from datetime import date

from fastapi import Depends
from sqlalchemy import select, func, desc
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.RegistroHoras import RegistroHoras
from app.models.Projeto import Projeto

class DashboardRepository:
    def __init__(self, session: SessionDep):
        self._session = session

    def _base_filter(self, usuario_id: int, data_inicio: date, data_fim: date):
        return [
            RegistroHoras.usuario_id == usuario_id,
            RegistroHoras.deletado_em.is_(None),
            RegistroHoras.fim.is_not(None),
            RegistroHoras.duracao_minutos.is_not(None),
            func.date(RegistroHoras.inicio) >= data_inicio,
            func.date(RegistroHoras.inicio) <= data_fim,
        ]

    async def get_total_minutos(self, usuario_id: int, data_inicio: date, data_fim: date) -> int:
        try:
            query = select(func.sum(RegistroHoras.duracao_minutos)).where(
                *self._base_filter(usuario_id, data_inicio, data_fim)
            )
            result = await self._session.execute(query)
            return result.scalar() or 0
        except SQLAlchemyError:
            raise

    async def get_projetos_ativos(self, usuario_id: int, data_inicio: date, data_fim: date) -> int:
        try:
            query = select(func.count(func.distinct(RegistroHoras.projeto_id))).where(
                *self._base_filter(usuario_id, data_inicio, data_fim)
            )
            result = await self._session.execute(query)
            return result.scalar() or 0
        except SQLAlchemyError:
            raise

    async def get_clientes_atendidos(self, usuario_id: int, data_inicio: date, data_fim: date) -> int:
        try:
            query = (
                select(func.count(func.distinct(Projeto.cliente_id)))
                .select_from(RegistroHoras)
                .join(Projeto, Projeto.id == RegistroHoras.projeto_id)
                .where(*self._base_filter(usuario_id, data_inicio, data_fim))
            )
            result = await self._session.execute(query)
            return result.scalar() or 0
        except SQLAlchemyError:
            raise

    async def get_top_projetos(self, usuario_id: int, data_inicio: date, data_fim: date) -> list[dict]:
        try:
            query = (
                select(
                    Projeto.nome,
                    func.sum(RegistroHoras.duracao_minutos).label('minutos')
                )
                .select_from(RegistroHoras)
                .join(Projeto, Projeto.id == RegistroHoras.projeto_id)
                .where(*self._base_filter(usuario_id, data_inicio, data_fim))
                .group_by(Projeto.id, Projeto.nome)
                .order_by(desc('minutos'), Projeto.nome.asc())
                .limit(5)
            )
            result = await self._session.execute(query)
            return [{"nome": row.nome, "minutos": row.minutos or 0} for row in result.all()]
        except SQLAlchemyError:
            raise

    async def get_ultimos_registros(self, usuario_id: int, data_inicio: date, data_fim: date) -> list[dict]:
        try:
            query = (
                select(
                    RegistroHoras.id,
                    RegistroHoras.descricao,
                    RegistroHoras.duracao_minutos.label('minutos'),
                    Projeto.nome.label('projeto'),
                    RegistroHoras.inicio.label('data')
                )
                .select_from(RegistroHoras)
                .join(Projeto, Projeto.id == RegistroHoras.projeto_id)
                .where(*self._base_filter(usuario_id, data_inicio, data_fim))
                .order_by(RegistroHoras.inicio.desc())
                .limit(5)
            )
            result = await self._session.execute(query)
            return [
                {
                    "id": row.id,
                    "descricao": row.descricao if row.descricao is not None else "",
                    "minutos": row.minutos or 0,
                    "projeto": row.projeto,
                    "data": row.data
                }
                for row in result.all()
            ]
        except SQLAlchemyError:
            raise

    async def get_dados_para_calculo_valor(self, usuario_id: int, data_inicio: date, data_fim: date) -> list[dict]:
        try:
            query = (
                select(
                    Projeto.id,
                    Projeto.tipo_contrato,
                    Projeto.valor,
                    func.sum(RegistroHoras.duracao_minutos).label('minutos_alocados_no_projeto')
                )
                .select_from(RegistroHoras)
                .join(Projeto, Projeto.id == RegistroHoras.projeto_id)
                .where(*self._base_filter(usuario_id, data_inicio, data_fim))
                .group_by(Projeto.id, Projeto.tipo_contrato, Projeto.valor)
            )
            result = await self._session.execute(query)
            return [
                {
                    "id": row.id,
                    "tipo_contrato": row.tipo_contrato,
                    "valor": row.valor,
                    "minutos_alocados_no_projeto": row.minutos_alocados_no_projeto or 0
                }
                for row in result.all()
            ]
        except SQLAlchemyError:
            raise

DashboardRepositoryDep = Annotated[DashboardRepository, Depends()]
