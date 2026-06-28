from typing import Annotated
from fastapi import Depends
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.Projeto import Projeto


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

    async def listar_por_usuario(self, usuario_id: int) -> list[Projeto]:
        """Retorna todos os projetos pertencentes ao usuário."""
        try:
            query = select(Projeto).where(Projeto.usuario_id == usuario_id)
            result = await self.session.execute(query)
            return list(result.scalars().all())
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
