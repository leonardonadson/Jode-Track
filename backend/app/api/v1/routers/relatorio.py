from datetime import date

from fastapi import APIRouter, Query, HTTPException, status

from app.core.security.security_context import CurrentUserDep
from app.schemas.relatorio import RelatorioResponse
from app.services.relatorio_service import RelatorioServiceDep

router = APIRouter(prefix="/relatorio", tags=["Relatório"])


@router.get(
    "", summary="Relatório de horas e ganhos por período", response_model=RelatorioResponse
)
async def get_relatorio(
    current_user: CurrentUserDep,
    service: RelatorioServiceDep,
    data_inicio: date = Query(
        ..., description="Data de início do período", alias="dataInicio"
    ),
    data_fim: date = Query(..., description="Data de fim do período", alias="dataFim"),
    cliente_id: int | None = Query(
        default=None, description="Filtrar por cliente", alias="clienteId"
    ),
    projeto_id: int | None = Query(
        default=None, description="Filtrar por projeto", alias="projetoId"
    ),
):
    if data_inicio > data_fim:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="dataInicio não pode ser posterior a dataFim.",
        )

    return await service.get_relatorio(
        usuario_id=current_user.id,
        data_inicio=data_inicio,
        data_fim=data_fim,
        cliente_id=cliente_id,
        projeto_id=projeto_id,
    )


@router.get("/exportar")
async def exportar_relatorio(
    current_user: CurrentUserDep,
):
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Exportação de relatório ainda não implementada.",
    )
