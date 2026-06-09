from typing import Annotated
from fastapi import Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import get_db
from app.models.Cliente import Cliente

SessionDep = Annotated[AsyncSession, Depends(get_db)]

class ClienteRepository:
    def __init__(self, session: SessionDep):
        self.session = session

    async def criar(self, db_cliente: Cliente) -> Cliente:
        """Adiciona o cliente ao banco de dados sem realizar o commit final."""
        try:
            self.session.add(db_cliente)
            await self.session.flush()
            return db_cliente
        except SQLAlchemyError:
            raise

    async def obter_por_nome_e_usuario(self, usuario_id: int, nome: str) -> Cliente | None:
        """Verifica se o usuário já cadastrou um cliente com esse exato nome."""
        try:
            query = select(Cliente).where(
                Cliente.usuario_id == usuario_id,
                Cliente.nome == nome
            )
            result = await self.session.execute(query)
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            raise

    async def obter_por_cnpj_e_usuario(self, usuario_id: int, cnpj: str) -> Cliente | None:
        """Verifica se o usuário já cadastrou um cliente com esse exato CNPJ."""
        try:
            query = select(Cliente).where(
                Cliente.usuario_id == usuario_id,
                Cliente.cnpj == cnpj
            )
            result = await self.session.execute(query)
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            raise

    async def listar_por_usuario(self, usuario_id: int) -> list[Cliente]:
        """Retorna todos os clientes de um usuário específico."""
        try:
            query = select(Cliente).where(Cliente.usuario_id == usuario_id)
            result = await self.session.execute(query)
            return list(result.scalars().all())
        except SQLAlchemyError:
            raise

    async def obter_por_id(self, cliente_id: int, usuario_id: int) -> Cliente | None:
        """Retorna um cliente específico, garantindo que ele pertence ao usuário que pediu."""
        try:
            query = select(Cliente).where(
                Cliente.id == cliente_id,
                Cliente.usuario_id == usuario_id
            )
            result = await self.session.execute(query)
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            raise

    async def atualizar(self, db_cliente: Cliente, update_data: dict) -> Cliente:
        """Atualiza dinamicamente os campos do cliente baseados no dicionário recebido."""
        for key, value in update_data.items():
            if value is not None:
                setattr(db_cliente, key, value)
        try:
            await self.session.flush()
            return db_cliente
        except SQLAlchemyError:
            raise

    async def deletar(self, db_cliente: Cliente) -> None:
        """Remove o cliente do banco de dados."""
        try:
            await self.session.delete(db_cliente)
            await self.session.flush()
        except SQLAlchemyError:
            raise

# Facilitador para a injeção de dependência no Service
ClienteRepositoryDep = Annotated[ClienteRepository, Depends()]
