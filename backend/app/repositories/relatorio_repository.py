from typing import Annotated
from datetime import date

from fastapi import Depends
from sqlalchemy import select, func
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.RegistroHoras import RegistroHoras
from app.models.Projeto import Projeto
from app.models.Cliente import Cliente


class RelatorioRepository:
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

    async def get_dados_agrupados(
        self,
        usuario_id: int,
        data_inicio: date,
        data_fim: date,
        cliente_id: int | None = None,
        projeto_id: int | None = None,
    ) -> list[dict]:
        try:
            filters = self._base_filter(usuario_id, data_inicio, data_fim)

            if cliente_id is not None:
                filters.append(Projeto.cliente_id == cliente_id)

            if projeto_id is not None:
                filters.append(RegistroHoras.projeto_id == projeto_id)

            query = (
                select(
                    Projeto.id.label("projeto_id"),
                    Projeto.nome.label("projeto_nome"),
                    Projeto.tipo_contrato,
                    Projeto.valor,
                    Projeto.data_entrega_real,
                    Cliente.id.label("cliente_id"),
                    Cliente.nome.label("cliente_nome"),
                    func.sum(RegistroHoras.duracao_minutos).label("total_minutos"),
                    func.count(RegistroHoras.id).label("count_registros"),
                )
                .select_from(RegistroHoras)
                .join(Projeto, Projeto.id == RegistroHoras.projeto_id)
                .join(Cliente, Cliente.id == Projeto.cliente_id)
                .where(*filters)
                .group_by(
                    Projeto.id,
                    Projeto.nome,
                    Projeto.tipo_contrato,
                    Projeto.valor,
                    Projeto.data_entrega_real,
                    Cliente.id,
                    Cliente.nome,
                )
                .order_by(Projeto.nome.asc())
            )
            result = await self._session.execute(query)
            return [
                {
                    "projeto_id": row.projeto_id,
                    "projeto_nome": row.projeto_nome,
                    "tipo_contrato": row.tipo_contrato,
                    "valor": row.valor,
                    "data_entrega_real": row.data_entrega_real,
                    "cliente_id": row.cliente_id,
                    "cliente_nome": row.cliente_nome,
                    "total_minutos": row.total_minutos or 0,
                    "count_registros": row.count_registros,
                }
                for row in result.all()
            ]
        except SQLAlchemyError:
            raise

    async def get_registros_detalhados(
        self, usuario_id: int, projeto_id: int, data_inicio: date, data_fim: date
    ) -> list[dict]:
        try:
            query = (
                select(
                    RegistroHoras.id,
                    RegistroHoras.inicio,
                    RegistroHoras.fim,
                    RegistroHoras.duracao_minutos,
                    RegistroHoras.descricao,
                )
                .where(
                    *self._base_filter(usuario_id, data_inicio, data_fim),
                    RegistroHoras.projeto_id == projeto_id,
                )
                .order_by(RegistroHoras.inicio.asc())
            )
            result = await self._session.execute(query)
            return [
                {
                    "id": row.id,
                    "inicio": row.inicio,
                    "fim": row.fim,
                    "duracao_minutos": row.duracao_minutos,
                    "descricao": row.descricao,
                }
                for row in result.all()
            ]
        except SQLAlchemyError:
            raise


RelatorioRepositoryDep = Annotated[RelatorioRepository, Depends()]
