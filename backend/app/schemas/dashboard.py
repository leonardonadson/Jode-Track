from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class TopProjeto(BaseModel):
    nome: str
    minutos: int

class UltimoRegistro(BaseModel):
    id: int
    descricao: str
    minutos: int
    projeto: str
    data: datetime

class DashboardResumoResponse(BaseModel):
    total_minutos: int
    total_valor_estimado: float
    projetos_ativos: int
    clientes_atendidos: int
    top_projetos: list[TopProjeto]
    ultimos_registros: list[UltimoRegistro]

    model_config = ConfigDict(from_attributes=True)
