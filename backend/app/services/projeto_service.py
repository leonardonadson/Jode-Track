from typing import Annotated
from datetime import date
from fastapi import HTTPException, Depends, status
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.Projeto import Projeto
from app.repositories.projeto_repository import ProjetoRepositoryDep
from app.services.cliente_service import ClienteServiceDep
from app.schemas.projeto import ProjetoCreate

class ProjetoService:
    def __init__(
        self, 
        session: SessionDep, 
        repository: ProjetoRepositoryDep,
        cliente_service: ClienteServiceDep
    ):
        self.session = session
        self.repository = repository
        self.cliente_service = cliente_service

    async def cadastrar_projeto(self, novo_projeto: ProjetoCreate, usuario_id: int) -> Projeto:
        """Aplica regras de negócio e cadastra um novo projeto para o usuário."""
        
        # Regra de Negócio 1: O cliente informado DEVE pertencer ao usuário logado
        # (O cliente_service já lança 404 se não for dele ou não existir)
        await self.cliente_service.obter_cliente_por_id(novo_projeto.cliente_id, usuario_id)

        # Transforma o Schema em Dicionário e anexa o Dono (usuario_id) que vem da rota
        projeto_dict = novo_projeto.model_dump()
        db_projeto = Projeto(**projeto_dict, usuario_id=usuario_id)

        try:
            # Envia pro repository e commita a transação
            projeto_criado = await self.repository.criar(db_projeto)
            await self.session.commit()
            await self.session.refresh(projeto_criado)
            return projeto_criado
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Ocorreu um erro interno ao tentar salvar o projeto."
            )

    async def listar_projetos_por_cliente(self, cliente_id: int, usuario_id: int) -> list[Projeto]:
        """Devolve a lista de projetos validando se o cliente pertence ao usuário."""
        # Garante que o cliente é dele antes de listar
        await self.cliente_service.obter_cliente_por_id(cliente_id, usuario_id)
        
        return await self.repository.listar_por_cliente(usuario_id, cliente_id)

    async def listar_projetos(
        self,
        usuario_id: int,
        data_inicio: date | None = None,
        data_fim: date | None = None,
    ) -> list[Projeto]:
        """Devolve todos os projetos do usuário logado."""
        if data_inicio and data_fim and data_inicio > data_fim:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A data inicial não pode ser maior que a data final.",
            )
        return await self.repository.listar_por_usuario(usuario_id, data_inicio, data_fim)

    async def obter_projeto_por_id(self, projeto_id: int, usuario_id: int) -> Projeto:
        """Busca um projeto específico e lança Erro 404 se não achar ou não for do usuário."""
        projeto = await self.repository.obter_por_id(projeto_id, usuario_id)
        if not projeto:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Projeto não encontrado."
            )
        return projeto

    async def atualizar_projeto(self, projeto_id: int, usuario_id: int, update_data: dict) -> Projeto:
        """Atualiza um projeto existente com novas informações."""
        projeto_atual = await self.obter_projeto_por_id(projeto_id, usuario_id)

        # Regra de Negócio: Se estiver tentando mudar o projeto de cliente
        # precisamos checar se o novo cliente_id também pertence a esse usuário
        novo_cliente_id = update_data.get("cliente_id")
        if novo_cliente_id and novo_cliente_id != projeto_atual.cliente_id:
            await self.cliente_service.obter_cliente_por_id(novo_cliente_id, usuario_id)

        try:
            projeto_atualizado = await self.repository.atualizar(projeto_atual, update_data)
            await self.session.commit()
            await self.session.refresh(projeto_atualizado)
            return projeto_atualizado
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro ao atualizar o projeto."
            )

    async def deletar_projeto(self, projeto_id: int, usuario_id: int) -> None:
        """Deleta um projeto da base garantindo que pertence ao usuário."""
        projeto_atual = await self.obter_projeto_por_id(projeto_id, usuario_id)

        try:
            await self.repository.deletar(projeto_atual)
            await self.session.commit()
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro ao tentar deletar o projeto."
            )

# Facilitador para a injeção de dependência na Rota
ProjetoServiceDep = Annotated[ProjetoService, Depends()]
