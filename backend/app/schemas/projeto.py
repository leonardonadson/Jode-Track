from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field

from app.models.Projeto import StatusProjeto, TipoContrato

class ProjetoBase(BaseModel):
    icone: Optional[str] = Field(None, max_length=255)
    nome: str = Field(..., max_length=100)
    descricao: str
    repositorio_url: Optional[str] = Field(None, max_length=255)
    status: StatusProjeto = Field(default=StatusProjeto.planejamento)
    tipo_contrato: TipoContrato
    valor: float
    link_contrato: Optional[str] = Field(None, max_length=255)
    data_inicio: Optional[date] = None
    data_prazo: Optional[date] = None
    data_entrega_real: Optional[date] = None

class ProjetoCreate(ProjetoBase):
    cliente_id: int = Field(..., description="ID do cliente relacionado")

class ProjetoUpdate(BaseModel):
    cliente_id: Optional[int] = None
    icone: Optional[str] = Field(None, max_length=255)
    nome: Optional[str] = Field(None, max_length=100)
    descricao: Optional[str] = None
    repositorio_url: Optional[str] = Field(None, max_length=255)
    status: Optional[StatusProjeto] = None
    tipo_contrato: Optional[TipoContrato] = None
    valor: Optional[float] = None
    link_contrato: Optional[str] = Field(None, max_length=255)
    data_inicio: Optional[date] = None
    data_prazo: Optional[date] = None
    data_entrega_real: Optional[date] = None

class ProjetoResponse(ProjetoBase):
    id: int
    cliente_id: int
    usuario_id: int
    total_minutos: int = 0
    criado_em: datetime
    atualizado_em: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
