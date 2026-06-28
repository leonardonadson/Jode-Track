from typing import Annotated

from fastapi import APIRouter, Path, Query, status

from app.core.security.security_context import CurrentUserDep
from app.schemas.atividade import (
    AtividadeCreateRequest,
    AtividadeFinalizarRequest,
    AtividadeResponse,
    AtividadeUpdateRequest,
    AtividadeUpdateStatusRequest,
)
from app.services.atividade_service import AtividadeServiceDep

router = APIRouter(prefix="/atividades", tags=["Atividades"])

AtividadeIdPath = Annotated[int, Path(title="ID da atividade", gt=0)]


@router.get(
    "",
    summary="Lista atividades do usuário",
    response_model=list[AtividadeResponse],
)
async def listar_atividades(
    usuario_logado: CurrentUserDep,
    atividade_service: AtividadeServiceDep,
    projeto_id: int | None = Query(None, description="Filtrar por projeto_id"),
):
    """Retorna todas as atividades ativas do usuário, com filtro opcional por projeto."""
    return await atividade_service.listar_atividades(usuario_logado.id, projeto_id)


@router.post(
    "",
    summary="Cria uma nova atividade",
    response_model=AtividadeResponse,
    status_code=status.HTTP_201_CREATED,
)
async def criar_atividade(
    payload: AtividadeCreateRequest,
    usuario_logado: CurrentUserDep,
    atividade_service: AtividadeServiceDep,
):
    """Cria uma nova atividade no Kanban."""
    return await atividade_service.criar_atividade(usuario_logado.id, payload)


@router.put(
    "/{atividade_id}",
    summary="Atualiza uma atividade",
    response_model=AtividadeResponse,
)
async def atualizar_atividade(
    atividade_id: AtividadeIdPath,
    payload: AtividadeUpdateRequest,
    usuario_logado: CurrentUserDep,
    atividade_service: AtividadeServiceDep,
):
    """Atualiza completamente os campos de uma atividade existente."""
    return await atividade_service.atualizar_atividade(atividade_id, usuario_logado.id, payload)


@router.patch(
    "/{atividade_id}/status",
    summary="Atualiza apenas o status da atividade",
    response_model=AtividadeResponse,
)
async def atualizar_status(
    atividade_id: AtividadeIdPath,
    payload: AtividadeUpdateStatusRequest,
    usuario_logado: CurrentUserDep,
    atividade_service: AtividadeServiceDep,
):
    """Utilizado pelo drag & drop para atualizar rapidamente o status de uma atividade."""
    return await atividade_service.atualizar_status(atividade_id, usuario_logado.id, payload)


@router.patch(
    "/{atividade_id}/finalizar",
    summary="Finaliza a atividade e opcionalmente registra horas",
    response_model=AtividadeResponse,
)
async def finalizar_atividade(
    atividade_id: AtividadeIdPath,
    payload: AtividadeFinalizarRequest,
    usuario_logado: CurrentUserDep,
    atividade_service: AtividadeServiceDep,
):
    """
    Move a atividade para FEITO.
    Se informadas horas trabalhadas, cria um vínculo de registro de horas (requer atividade vinculada a um projeto).
    """
    return await atividade_service.finalizar_atividade(atividade_id, usuario_logado.id, payload)


@router.delete(
    "/{atividade_id}",
    summary="Remove uma atividade",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def deletar_atividade(
    atividade_id: AtividadeIdPath,
    usuario_logado: CurrentUserDep,
    atividade_service: AtividadeServiceDep,
):
    """Remove logicamente uma atividade do Kanban."""
    await atividade_service.excluir_atividade(atividade_id, usuario_logado.id)
