from datetime import date, datetime

from pydantic import BaseModel, Field


class RelatorioItemRegistro(BaseModel):
    id: int = Field(..., description="ID do registro de horas")
    inicio: datetime = Field(..., description="Data e hora de início do registro")
    fim: datetime = Field(..., description="Data e hora de fim do registro")
    duracao_minutos: int = Field(..., description="Total de minutos registrados em um Registro")
    descricao: str = Field(..., description="Descrição detalhada de um registro")


class RelatorioItemProjeto(BaseModel):
    projeto_id: int = Field(..., description="ID do projeto")
    projeto_nome: str = Field(..., description="Nome do projeto")
    cliente_id: int = Field(..., description="ID do cliente")
    cliente_nome: str = Field(..., description="Nome do cliente")
    total_minutos: int = Field(..., description="Total de minutos registrados no período")
    valor_estimado: float = Field(..., description="Valor estimado com base nos minutos e tipo de contrato")
    registros: list[RelatorioItemRegistro] = Field(..., description="Detalhamento por registro")


class RelatorioResponse(BaseModel):
    data_inicio: date = Field(..., description="Data de início do período filtrado")
    data_fim: date = Field(..., description="Data de fim do período filtrado")
    total_geral_minutos: int = Field(..., description="Soma de todos os minutos registrados no período")
    total_geral_valor_estimado: float = Field(..., description="Soma de todos os valores estimados no período")
    total_registros: int = Field(..., description="Total de registros no período")
    total_projetos: int = Field(..., description="Total de projetos com registros no período")
    projetos: list[RelatorioItemProjeto] = Field(..., description="Detalhamento por projeto")
