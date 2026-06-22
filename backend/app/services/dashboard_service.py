from typing import Annotated
from datetime import date

from fastapi import Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import SessionDep
from app.repositories.dashboard_repository import DashboardRepositoryDep
from app.schemas.dashboard import DashboardResumoResponse
from app.models.Projeto import TipoContrato


class DashboardService:
    def __init__(self, session: SessionDep, dashboard_repository: DashboardRepositoryDep):
        self.session = session
        self._repository = dashboard_repository

    async def get_resumo(self, usuario_id: int, data_inicio: date, data_fim: date) -> DashboardResumoResponse:
        """Retorna o resumo consolidado do dashboard para o período informado."""
        try:
            total_minutos = await self._repository.get_total_minutos(usuario_id, data_inicio, data_fim)
            projetos_ativos = await self._repository.get_projetos_ativos(usuario_id, data_inicio, data_fim)
            clientes_atendidos = await self._repository.get_clientes_atendidos(usuario_id, data_inicio, data_fim)
            top_projetos = await self._repository.get_top_projetos(usuario_id, data_inicio, data_fim)
            ultimos_registros = await self._repository.get_ultimos_registros(usuario_id, data_inicio, data_fim)
            dados_valor = await self._repository.get_dados_para_calculo_valor(usuario_id, data_inicio, data_fim)

            total_valor_estimado = 0.0

            for dado in dados_valor:
                tipo = dado["tipo_contrato"]
                valor_projeto = dado["valor"] or 0.0
                minutos = dado["minutos_alocados_no_projeto"]

                if tipo == TipoContrato.por_hora:
                    total_valor_estimado += valor_projeto * (minutos / 60.0)
                elif tipo == TipoContrato.fixo:
                    total_valor_estimado += valor_projeto

            return DashboardResumoResponse(
                total_minutos=total_minutos,
                total_valor_estimado=total_valor_estimado,
                projetos_ativos=projetos_ativos,
                clientes_atendidos=clientes_atendidos,
                top_projetos=top_projetos,
                ultimos_registros=ultimos_registros
            )
        except SQLAlchemyError:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao processar o resumo do dashboard.",
            )


DashboardServiceDep = Annotated[DashboardService, Depends()]
