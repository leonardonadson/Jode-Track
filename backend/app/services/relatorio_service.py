from typing import Annotated
from datetime import date

from fastapi import Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.repositories.relatorio_repository import RelatorioRepositoryDep
from app.schemas.relatorio import RelatorioItemRegistro, RelatorioItemProjeto, RelatorioResponse
from app.models.Projeto import TipoContrato


class RelatorioService:
    def __init__(self, relatorio_repository: RelatorioRepositoryDep):
        self._repository = relatorio_repository

    def _calcular_valor_estimado(
        self,
        tipo: TipoContrato,
        valor: float,
        minutos: int,
        data_entrega_real: date | None,
        data_inicio: date,
        data_fim: date,
    ) -> float:
        if tipo == TipoContrato.por_hora:
            return valor * (minutos / 60.0)

        if tipo == TipoContrato.fixo:
            if data_entrega_real and data_inicio <= data_entrega_real <= data_fim:
                return valor
            return 0.0

        return 0.0

    async def get_relatorio(
        self,
        usuario_id: int,
        data_inicio: date,
        data_fim: date,
        cliente_id: int | None = None,
        projeto_id: int | None = None,
    ) -> RelatorioResponse:
        """Retorna o relatório consolidado de horas e valores para o período informado."""
        try:
            dados_agrupados = await self._repository.get_dados_agrupados(
                usuario_id, data_inicio, data_fim, cliente_id, projeto_id
            )

            itens: list[RelatorioItemProjeto] = []
            total_geral_minutos = 0
            total_geral_valor_estimado = 0.0
            total_registros = 0

            for dado in dados_agrupados:
                minutos = dado["total_minutos"]
                valor_estimado = self._calcular_valor_estimado(
                    tipo=dado["tipo_contrato"],
                    valor=dado["valor"] or 0.0,
                    minutos=minutos,
                    data_entrega_real=dado["data_entrega_real"],
                    data_inicio=data_inicio,
                    data_fim=data_fim,
                )

                if projeto_id is not None:
                    registros_raw = await self._repository.get_registros_detalhados(
                        usuario_id, dado["projeto_id"], data_inicio, data_fim
                    )
                    registros = [RelatorioItemRegistro(**r) for r in registros_raw]
                else:
                    registros = []

                itens.append(
                    RelatorioItemProjeto(
                        projeto_id=dado["projeto_id"],
                        projeto_nome=dado["projeto_nome"],
                        cliente_id=dado["cliente_id"],
                        cliente_nome=dado["cliente_nome"],
                        total_minutos=minutos,
                        valor_estimado=valor_estimado,
                        registros=registros,
                    )
                )

                total_geral_minutos += minutos
                total_geral_valor_estimado += valor_estimado
                total_registros += dado["count_registros"]

            return RelatorioResponse(
                data_inicio=data_inicio,
                data_fim=data_fim,
                total_geral_minutos=total_geral_minutos,
                total_geral_valor_estimado=total_geral_valor_estimado,
                total_registros=total_registros,
                total_projetos=len(itens),
                projetos=itens,
            )
        except SQLAlchemyError:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Erro interno ao processar o relatório.",
            )


RelatorioServiceDep = Annotated[RelatorioService, Depends()]