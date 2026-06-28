from datetime import datetime, timezone
from typing import Annotated

from fastapi import Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.RegistroHoras import RegistroHoras
from app.repositories.registro_horas_repository import RegistroHorasRepositoryDep
from app.schemas.timer import TimerManualRequest, TimerUpdateRequest
from app.services.projeto_service import ProjetoServiceDep


def garantir_datetime_utc(valor: datetime) -> datetime:
    if valor.tzinfo is None:
        return valor.replace(tzinfo=timezone.utc)
    return valor.astimezone(timezone.utc)


class RegistroHorasService:
    def __init__(
        self,
        session: SessionDep,
        repository: RegistroHorasRepositoryDep,
        projeto_service: ProjetoServiceDep,
    ):
        self.session = session
        self.repository = repository
        self.projeto_service = projeto_service

    async def iniciar_timer(self, usuario_id: int, projeto_id: int) -> RegistroHoras:
        """Inicia um novo timer para o usuário, rejeitando se já houver um em andamento."""

        await self.projeto_service.obter_projeto_por_id(projeto_id, usuario_id)

        timer_ativo = await self.repository.get_active_timer_by_user(usuario_id)
        if timer_ativo:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Você já possui um timer em andamento. Pare-o antes de iniciar um novo.",
            )

        try:
            registro = await self.repository.create(
                usuario_id=usuario_id,
                projeto_id=projeto_id,
                inicio=datetime.now(timezone.utc),
            )
            await self.session.commit()
            await self.session.refresh(registro)
            return registro
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao tentar iniciar o timer.",
            )

    async def obter_timer_ativo(self, usuario_id: int) -> RegistroHoras | None:
        """Retorna o timer ativo do usuário, se existir."""
        return await self.repository.get_active_timer_by_user(usuario_id)

    async def listar_registros_por_projeto(
        self, usuario_id: int, projeto_id: int
    ) -> list[RegistroHoras]:
        """Lista registros finalizados de um projeto do usuário."""
        await self.projeto_service.obter_projeto_por_id(projeto_id, usuario_id)
        return await self.repository.list_by_project(usuario_id, projeto_id)

    async def parar_timer(
        self, timer_id: int, usuario_id: int, descricao: str
    ) -> RegistroHoras:
        """Para um timer em andamento, calcula a duração e salva a descrição."""

        registro = await self.repository.get_by_id(timer_id)

        if not registro or registro.usuario_id != usuario_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Timer não encontrado.",
            )

        if registro.fim is not None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Este timer já foi parado.",
            )

        fim = datetime.now(timezone.utc)
        inicio = garantir_datetime_utc(registro.inicio)
        duracao_minutos = int((fim - inicio).total_seconds() // 60)

        try:
            registro = await self.repository.update(
                registro,
                fim=fim,
                duracao_minutos=duracao_minutos,
                descricao=descricao,
            )
            await self.session.commit()
            await self.session.refresh(registro)
            return registro
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao tentar parar o timer.",
            )

    async def criar_registro_manual(
        self, usuario_id: int, payload: TimerManualRequest
    ) -> RegistroHoras:
        """Cria um registro de horas manual."""

        await self.projeto_service.obter_projeto_por_id(payload.projeto_id, usuario_id)

        duracao_minutos = int(
            (payload.fim - payload.inicio).total_seconds() // 60
        )

        try:
            registro = await self.repository.create(
                usuario_id=usuario_id,
                projeto_id=payload.projeto_id,
                inicio=payload.inicio,
                fim=payload.fim,
                duracao_minutos=duracao_minutos,
                descricao=payload.descricao,
            )
            await self.session.commit()
            await self.session.refresh(registro)
            return registro
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao tentar salvar o registro manual.",
            )

    async def atualizar_registro_manual(
        self, registro_id: int, usuario_id: int, payload: TimerUpdateRequest
    ) -> RegistroHoras:
        """Atualiza um registro de horas já finalizado."""

        registro = await self.repository.get_by_id(registro_id)
        if not registro or registro.usuario_id != usuario_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Registro de horas não encontrado.",
            )

        if registro.fim is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Pare o timer antes de editar o registro.",
            )

        await self.projeto_service.obter_projeto_por_id(payload.projeto_id, usuario_id)
        duracao_minutos = int(
            (payload.fim - payload.inicio).total_seconds() // 60
        )

        try:
            registro = await self.repository.update(
                registro,
                projeto_id=payload.projeto_id,
                inicio=payload.inicio,
                fim=payload.fim,
                duracao_minutos=duracao_minutos,
                descricao=payload.descricao,
            )
            await self.session.commit()
            await self.session.refresh(registro)
            return registro
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao tentar atualizar o registro.",
            )

    async def deletar_registro(self, registro_id: int, usuario_id: int) -> None:
        """Remove logicamente um registro de horas."""

        registro = await self.repository.get_by_id(registro_id)
        if not registro or registro.usuario_id != usuario_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Registro de horas não encontrado.",
            )

        try:
            await self.repository.soft_delete(registro, datetime.now(timezone.utc))
            await self.session.commit()
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao tentar excluir o registro.",
            )


RegistroHorasServiceDep = Annotated[RegistroHorasService, Depends()]
