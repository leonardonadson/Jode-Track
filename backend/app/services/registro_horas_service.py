from datetime import datetime, timezone
from typing import Annotated

from fastapi import Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.RegistroHoras import RegistroHoras
from app.repositories.registro_horas_repository import RegistroHorasRepositoryDep
from app.schemas.timer import TimerManualRequest


class RegistroHorasService:
    def __init__(self, session: SessionDep, repository: RegistroHorasRepositoryDep):
        self.session = session
        self.repository = repository

    async def iniciar_timer(self, usuario_id: int, projeto_id: int) -> RegistroHoras:
        """Inicia um novo timer para o usuário, rejeitando se já houver um em andamento."""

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
        duracao_minutos = int((fim - registro.inicio).total_seconds() // 60)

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


RegistroHorasServiceDep = Annotated[RegistroHorasService, Depends()]