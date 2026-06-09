from typing import Annotated
from fastapi import HTTPException, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import get_db
from app.models.Cliente import Cliente
from app.repositories.cliente_repository import ClienteRepositoryDep
from app.schemas.cliente import ClienteCreate

SessionDep = Annotated[AsyncSession, Depends(get_db)]

class ClienteService:
    def __init__(self, session: SessionDep, repository: ClienteRepositoryDep):
        self.session = session
        self.repository = repository

    async def cadastrar_cliente(self, novo_cliente: ClienteCreate, usuario_id: int) -> Cliente:
        """Aplica regras de negócio e cadastra um novo cliente para o usuário."""
        
        # Regra de Negócio 1: Nome duplicado
        nome_existente = await self.repository.obter_por_nome_e_usuario(usuario_id, novo_cliente.nome)
        if nome_existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Você já possui um cliente cadastrado com o nome '{novo_cliente.nome}'."
            )
        
        # Regra de Negócio 2: CNPJ duplicado (Apenas se o front enviou algum CNPJ)
        if novo_cliente.cnpj:
            cnpj_existente = await self.repository.obter_por_cnpj_e_usuario(usuario_id, novo_cliente.cnpj)
            if cnpj_existente:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Você já possui um cliente cadastrado com o CNPJ '{novo_cliente.cnpj}'."
                )

        # Transforma o Schema em Dicionário e anexa o Dono (usuario_id) que vem da rota
        cliente_dict = novo_cliente.model_dump()
        db_cliente = Cliente(**cliente_dict, usuario_id=usuario_id)

        try:
            # Envia pro repository e commita a transação
            cliente_criado = await self.repository.criar(db_cliente)
            await self.session.commit()
            await self.session.refresh(cliente_criado)
            return cliente_criado
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Ocorreu um erro interno ao tentar salvar o cliente."
            )

    async def listar_clientes(self, usuario_id: int) -> list[Cliente]:
        """Devolve a lista de clientes usando o repositório"""
        return await self.repository.listar_por_usuario(usuario_id)

    async def obter_cliente_por_id(self, cliente_id: int, usuario_id: int) -> Cliente:
        """Busca um cliente específico e lança Erro 404 se não achar"""
        cliente = await self.repository.obter_por_id(cliente_id, usuario_id)
        if not cliente:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Cliente não encontrado."
            )
        return cliente

    async def atualizar_cliente(self, cliente_id: int, usuario_id: int, update_data: dict) -> Cliente:
        """Atualiza um cliente existente com novas informações."""
        cliente_atual = await self.obter_cliente_por_id(cliente_id, usuario_id)

        # Regra de Negócio: Se estiver tentando mudar o nome, checa se já existe
        novo_nome = update_data.get("nome")
        if novo_nome and novo_nome != cliente_atual.nome:
            nome_existente = await self.repository.obter_por_nome_e_usuario(usuario_id, novo_nome)
            if nome_existente:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Você já possui outro cliente chamado '{novo_nome}'."
                )

        # Regra de Negócio: Se estiver tentando mudar o CNPJ, checa se já existe
        novo_cnpj = update_data.get("cnpj")
        if novo_cnpj and novo_cnpj != cliente_atual.cnpj:
            cnpj_existente = await self.repository.obter_por_cnpj_e_usuario(usuario_id, novo_cnpj)
            if cnpj_existente:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Você já possui outro cliente com o CNPJ '{novo_cnpj}'."
                )

        try:
            cliente_atualizado = await self.repository.atualizar(cliente_atual, update_data)
            await self.session.commit()
            await self.session.refresh(cliente_atualizado)
            return cliente_atualizado
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro ao atualizar o cliente."
            )

    async def deletar_cliente(self, cliente_id: int, usuario_id: int) -> None:
        """Deleta um cliente da base garantindo que pertence ao usuário."""
        cliente_atual = await self.obter_cliente_por_id(cliente_id, usuario_id)

        try:
            await self.repository.deletar(cliente_atual)
            await self.session.commit()
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro ao tentar deletar o cliente."
            )

# Facilitador para a injeção de dependência na Rota
ClienteServiceDep = Annotated[ClienteService, Depends()]
