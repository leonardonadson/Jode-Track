from typing import Annotated

from fastapi import APIRouter, Path, status

from app.core.security.security_context import CurrentUserDep
from app.schemas.timer import TimerManualRequest, TimerResponse, TimerStartRequest, TimerStopRequest
from app.services.registro_horas_service import RegistroHorasServiceDep

router = APIRouter(prefix="/horas", tags=["Timers"])

TimerIdPath = Annotated[int, Path(title="ID do timer", gt=0)]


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