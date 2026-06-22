from datetime import date
from fastapi import APIRouter, Query, HTTPException, status

from app.core.security.security_context import CurrentUserDep
from app.services.dashboard_service import DashboardServiceDep
from app.schemas.dashboard import DashboardResumoResponse

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get(
    "/resumo",
    summary="Resumo do dashboard consolidado",
    response_model=DashboardResumoResponse,
)
async def obter_resumo_dashboard(
    usuario_logado: CurrentUserDep,
    dashboard_service: DashboardServiceDep,
    dataInicio: date = Query(..., description="Data inicial (inclusiva) no formato YYYY-MM-DD"),
    dataFim: date = Query(..., description="Data final (inclusiva) no formato YYYY-MM-DD")
):
    """
    Retorna os dados consolidados do Dashboard para um período específico.
    Exige autenticação e retorna apenas dados do usuário logado.
    """
    if dataInicio > dataFim:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A data inicial (dataInicio) não pode ser maior que a data final (dataFim)."
        )

    return await dashboard_service.get_resumo(usuario_logado.id, dataInicio, dataFim)
