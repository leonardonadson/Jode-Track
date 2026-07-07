from typing import Annotated
from datetime import date
from fastapi import Depends
from sqlalchemy import and_, func, select
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.Projeto import Projeto
from app.models.RegistroHoras import RegistroHoras


class ProjetoRepository:
    def __init__(self, session: SessionDep):
        self.session = session

    async def criar(self, db_projeto: Projeto) -> Projeto:
        """Adiciona o projeto ao banco de dados sem realizar o commit final."""
        try:
            self.session.add(db_projeto)
            await self.session.flush()
            return db_projeto
        except SQLAlchemyError:
            raise

    async def listar_por_cliente(self, usuario_id: int, cliente_id: int) -> list[Projeto]:
        """Retorna todos os projetos de um cliente específico que pertence ao usuário."""
        try:
            query = select(Projeto).where(
                Projeto.usuario_id == usuario_id,
                Projeto.cliente_id == cliente_id
            )
            result = await self.session.execute(query)
            return list(result.scalars().all())
        except SQLAlchemyError:
            raise

    async def listar_por_usuario(
        self,
        usuario_id: int,
        data_inicio: date | None = None,
        data_fim: date | None = None,
    ) -> list[Projeto]:
        """Retorna todos os projetos pertencentes ao usuário."""
        try:
            filtros_registro = [
                RegistroHoras.projeto_id == Projeto.id,
                RegistroHoras.usuario_id == usuario_id,
                RegistroHoras.deletado_em.is_(None),
                RegistroHoras.fim.is_not(None),
                RegistroHoras.duracao_minutos.is_not(None),
            ]
            if data_inicio is not None:
                filtros_registro.append(func.date(RegistroHoras.inicio) >= data_inicio)
            if data_fim is not None:
                filtros_registro.append(func.date(RegistroHoras.inicio) <= data_fim)

            query = (
                select(
                    Projeto,
                    func.coalesce(func.sum(RegistroHoras.duracao_minutos), 0).label("total_minutos"),
                )
                .outerjoin(RegistroHoras, and_(*filtros_registro))
                .where(Projeto.usuario_id == usuario_id)
                .group_by(Projeto.id)
                .order_by(Projeto.nome.asc())
            )
            result = await self.session.execute(query)
            projetos: list[Projeto] = []
            for projeto, total_minutos in result.all():
                setattr(projeto, "total_minutos", int(total_minutos or 0))
                projetos.append(projeto)
            return projetos
        except SQLAlchemyError:
            raise

    async def obter_por_id(self, projeto_id: int, usuario_id: int) -> Projeto | None:
        """Retorna um projeto específico, garantindo que ele pertence ao usuário que pediu."""
        try:
            query = select(Projeto).where(
                Projeto.id == projeto_id,
                Projeto.usuario_id == usuario_id
            )
            result = await self.session.execute(query)
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            raise

    async def atualizar(self, db_projeto: Projeto, update_data: dict) -> Projeto:
        """Atualiza dinamicamente os campos do projeto baseados no dicionário recebido. 
           (Isso inclui atualizar o 'cliente_id', se enviado no update_data)"""
        for key, value in update_data.items():
            if value is not None:
                setattr(db_projeto, key, value)
        try:
            await self.session.flush()
            return db_projeto
        except SQLAlchemyError:
            raise

    async def deletar(self, db_projeto: Projeto) -> None:
        """Remove o projeto do banco de dados."""
        try:
            await self.session.delete(db_projeto)
            await self.session.flush()
        except SQLAlchemyError:
            raise

# Facilitador para a injeção de dependência no Service
ProjetoRepositoryDep = Annotated[ProjetoRepository, Depends()]
