from datetime import datetime, timezone
from typing import Annotated

from fastapi import Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.models.Atividade import Atividade, StatusAtividade
from app.repositories.atividade_repository import AtividadeRepositoryDep
from app.repositories.registro_horas_repository import RegistroHorasRepositoryDep
from app.schemas.atividade import (
    AtividadeCreateRequest,
    AtividadeFinalizarRequest,
    AtividadeUpdateRequest,
    AtividadeUpdateStatusRequest,
)
from app.services.projeto_service import ProjetoServiceDep


def garantir_datetime_utc(valor: datetime) -> datetime:
    if valor.tzinfo is None:
        return valor.replace(tzinfo=timezone.utc)
    return valor.astimezone(timezone.utc)


class AtividadeService:
    def __init__(
        self,
        session: SessionDep,
        repository: AtividadeRepositoryDep,
        registro_horas_repo: RegistroHorasRepositoryDep,
        projeto_service: ProjetoServiceDep,
    ):
        self.session = session
        self.repository = repository
        self.registro_horas_repo = registro_horas_repo
        self.projeto_service = projeto_service

    async def _anexar_horas_registradas(
        self,
        usuario_id: int,
        atividades: list[Atividade],
    ) -> list[Atividade]:
        totais = await self.registro_horas_repo.get_total_minutes_by_activity_ids(
            usuario_id,
            [atividade.id for atividade in atividades],
        )
        for atividade in atividades:
            setattr(
                atividade,
                "horas_registradas_minutos",
                totais.get(atividade.id, 0),
            )
        return atividades

    async def _anexar_horas_registradas_em_atividade(
        self,
        usuario_id: int,
        atividade: Atividade,
    ) -> Atividade:
        await self._anexar_horas_registradas(usuario_id, [atividade])
        return atividade

    async def _sincronizar_horas_registradas(
        self,
        usuario_id: int,
        atividade: Atividade,
        minutos: int | None,
    ) -> None:
        if minutos is None:
            return

        if atividade.status != StatusAtividade.feito:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Horas registradas só podem ser editadas em atividades concluídas.",
            )

        registros = await self.registro_horas_repo.list_by_activity(usuario_id, atividade.id)

        if minutos == 0:
            agora = datetime.now(timezone.utc)
            for registro in registros:
                await self.registro_horas_repo.soft_delete(registro, agora)
            return

        if atividade.projeto_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Para registrar horas, a atividade deve estar vinculada a um projeto.",
            )

        fim = datetime.now(timezone.utc)
        if registros:
            registro_principal, *registros_extras = registros
            fim = garantir_datetime_utc(registro_principal.fim or fim)
            inicio = datetime.fromtimestamp(
                fim.timestamp() - (minutos * 60),
                tz=timezone.utc,
            )
            await self.registro_horas_repo.update(
                registro_principal,
                projeto_id=atividade.projeto_id,
                inicio=inicio,
                fim=fim,
                duracao_minutos=minutos,
                descricao=atividade.nome,
            )
            agora = datetime.now(timezone.utc)
            for registro in registros_extras:
                await self.registro_horas_repo.soft_delete(registro, agora)
            return

        inicio = datetime.fromtimestamp(
            fim.timestamp() - (minutos * 60),
            tz=timezone.utc,
        )
        await self.registro_horas_repo.create(
            usuario_id=usuario_id,
            projeto_id=atividade.projeto_id,
            atividade_id=atividade.id,
            inicio=inicio,
            fim=fim,
            duracao_minutos=minutos,
            descricao=atividade.nome,
        )

    async def _garantir_atividade_pertence_ao_usuario(
        self, atividade_id: int, usuario_id: int
    ) -> Atividade:
        atividade = await self.repository.get_by_id(atividade_id)
        if not atividade or atividade.usuario_id != usuario_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Atividade não encontrada.",
            )
        return atividade

    async def listar_atividades(self, usuario_id: int, projeto_id: int | None = None) -> list[Atividade]:
        """Retorna as atividades ativas do usuário, opcionalmente filtradas por projeto."""
        if projeto_id is not None:
            await self.projeto_service.obter_projeto_por_id(projeto_id, usuario_id)
            atividades = await self.repository.list_by_project(usuario_id, projeto_id)
            return await self._anexar_horas_registradas(usuario_id, atividades)

        atividades = await self.repository.list_by_user(usuario_id)
        return await self._anexar_horas_registradas(usuario_id, atividades)

    async def criar_atividade(self, usuario_id: int, payload: AtividadeCreateRequest) -> Atividade:
        """Cria uma nova atividade no Kanban."""
        if payload.projeto_id is not None:
            await self.projeto_service.obter_projeto_por_id(payload.projeto_id, usuario_id)

        try:
            atividade = await self.repository.create(
                usuario_id=usuario_id,
                nome=payload.nome,
                descricao=payload.descricao,
                projeto_id=payload.projeto_id,
                status=payload.status,
                data_entrega=payload.data_entrega,
            )
            await self.session.commit()
            await self.session.refresh(atividade)
            return await self._anexar_horas_registradas_em_atividade(usuario_id, atividade)
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao criar a atividade.",
            )

    async def atualizar_atividade(
        self, atividade_id: int, usuario_id: int, payload: AtividadeUpdateRequest
    ) -> Atividade:
        """Atualiza os campos de uma atividade existente."""
        atividade = await self._garantir_atividade_pertence_ao_usuario(atividade_id, usuario_id)

        if payload.projeto_id is not None:
            await self.projeto_service.obter_projeto_por_id(payload.projeto_id, usuario_id)

        try:
            atividade = await self.repository.update(
                atividade,
                nome=payload.nome,
                descricao=payload.descricao,
                projeto_id=payload.projeto_id,
                data_entrega=payload.data_entrega,
            )
            await self._sincronizar_horas_registradas(
                usuario_id,
                atividade,
                payload.horas_registradas_minutos,
            )
            await self.session.commit()
            await self.session.refresh(atividade)
            return await self._anexar_horas_registradas_em_atividade(usuario_id, atividade)
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao atualizar a atividade.",
            )

    async def atualizar_status(
        self, atividade_id: int, usuario_id: int, payload: AtividadeUpdateStatusRequest
    ) -> Atividade:
        """Atualiza apenas o status de uma atividade (usado pelo drag & drop)."""
        atividade = await self._garantir_atividade_pertence_ao_usuario(atividade_id, usuario_id)

        try:
            atividade = await self.repository.update(atividade, status=payload.status)
            await self.session.commit()
            await self.session.refresh(atividade)
            return await self._anexar_horas_registradas_em_atividade(usuario_id, atividade)
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao atualizar o status.",
            )

    async def finalizar_atividade(
        self, atividade_id: int, usuario_id: int, payload: AtividadeFinalizarRequest
    ) -> Atividade:
        """
        Move a atividade para FEITO.
        Se horas forem informadas e houver projeto vinculado, cria um registro_horas.
        """
        atividade = await self._garantir_atividade_pertence_ao_usuario(atividade_id, usuario_id)

        deve_registrar_horas = (
            payload.horas_trabalhadas_minutos is not None
            and atividade.projeto_id is not None
        )

        try:
            # 1. Atualizar status
            atividade = await self.repository.update(atividade, status=StatusAtividade.feito)

            # 2. Registrar horas se informado
            if deve_registrar_horas:
                fim = datetime.now(timezone.utc)
                # O início é inferido subtraindo os minutos
                inicio = datetime.fromtimestamp(
                    fim.timestamp() - (payload.horas_trabalhadas_minutos * 60),
                    tz=timezone.utc,
                )

                await self.registro_horas_repo.create(
                    usuario_id=usuario_id,
                    projeto_id=atividade.projeto_id,  # tipo ignore: verificado acima
                    atividade_id=atividade.id,
                    inicio=inicio,
                    fim=fim,
                    duracao_minutos=payload.horas_trabalhadas_minutos,
                    descricao=atividade.nome,
                )

            await self.session.commit()
            await self.session.refresh(atividade)
            return await self._anexar_horas_registradas_em_atividade(usuario_id, atividade)
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao finalizar a atividade.",
            )

    async def excluir_atividade(self, atividade_id: int, usuario_id: int) -> None:
        """Remove logicamente uma atividade."""
        atividade = await self._garantir_atividade_pertence_ao_usuario(atividade_id, usuario_id)

        try:
            await self.repository.soft_delete(atividade, datetime.now(timezone.utc))
            await self.session.commit()
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao excluir a atividade.",
            )


AtividadeServiceDep = Annotated[AtividadeService, Depends()]
