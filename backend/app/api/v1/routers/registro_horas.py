from typing import Annotated

from fastapi import APIRouter, Path, status

from app.core.security.security_context import CurrentUserDep
from app.schemas.timer import (
    TimerManualRequest,
    TimerResponse,
    TimerStartRequest,
    TimerStopRequest,
    TimerUpdateRequest,
)
from app.services.registro_horas_service import RegistroHorasServiceDep

router = APIRouter(prefix="/horas", tags=["Timers"])

TimerIdPath = Annotated[int, Path(title="ID do timer", gt=0)]
ProjetoIdPath = Annotated[int, Path(title="ID do projeto", gt=0)]


@router.get(
    "/timer/ativo",
    summary="Retorna o timer ativo do usuário",
    response_model=TimerResponse | None,
)
async def obter_timer_ativo(
    usuario_logado: CurrentUserDep,
    timer_service: RegistroHorasServiceDep,
):
    """Retorna o timer em andamento do usuário autenticado, se existir."""
    return await timer_service.obter_timer_ativo(usuario_logado.id)


@router.get(
    "/projeto/{projeto_id}",
    summary="Lista registros de horas de um projeto",
    response_model=list[TimerResponse],
)
async def listar_registros_por_projeto(
    projeto_id: ProjetoIdPath,
    usuario_logado: CurrentUserDep,
    timer_service: RegistroHorasServiceDep,
):
    """Retorna registros finalizados de um projeto pertencente ao usuário."""
    return await timer_service.listar_registros_por_projeto(usuario_logado.id, projeto_id)


@router.post(
    "/timer/iniciar",
    summary="Inicia um novo timer",
    response_model=TimerResponse,
    status_code=status.HTTP_201_CREATED,
)
async def iniciar_timer(
    payload: TimerStartRequest,
    usuario_logado: CurrentUserDep,
    timer_service: RegistroHorasServiceDep,
):
    """Inicia um timer para o projeto informado. Retorna erro 400 se já houver um timer em andamento."""
    return await timer_service.iniciar_timer(usuario_logado.id, payload.projeto_id)


@router.post(
    "/timer/{timer_id}/parar",
    summary="Para um timer em andamento",
    response_model=TimerResponse,
)
async def parar_timer(
    timer_id: TimerIdPath,
    payload: TimerStopRequest,
    usuario_logado: CurrentUserDep,
    timer_service: RegistroHorasServiceDep,
):
    """Para o timer informado, calcula a duração e salva a descrição."""
    return await timer_service.parar_timer(timer_id, usuario_logado.id, payload.descricao)


@router.post(
    "/manual",
    summary="Cria um registro de horas manual",
    response_model=TimerResponse,
    status_code=status.HTTP_201_CREATED,
)
async def criar_registro_manual(
    payload: TimerManualRequest,
    usuario_logado: CurrentUserDep,
    timer_service: RegistroHorasServiceDep,
):
    """Registra um bloco de horas manualmente com início, fim e descrição definidos pelo usuário."""
    return await timer_service.criar_registro_manual(usuario_logado.id, payload)


@router.patch(
    "/{timer_id}",
    summary="Atualiza um registro de horas",
    response_model=TimerResponse,
)
async def atualizar_registro_manual(
    timer_id: TimerIdPath,
    payload: TimerUpdateRequest,
    usuario_logado: CurrentUserDep,
    timer_service: RegistroHorasServiceDep,
):
    """Atualiza um registro de horas finalizado."""
    return await timer_service.atualizar_registro_manual(timer_id, usuario_logado.id, payload)


@router.delete(
    "/{timer_id}",
    summary="Remove um registro de horas",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def deletar_registro(
    timer_id: TimerIdPath,
    usuario_logado: CurrentUserDep,
    timer_service: RegistroHorasServiceDep,
):
    """Remove logicamente um registro de horas."""
    await timer_service.deletar_registro(timer_id, usuario_logado.id)
