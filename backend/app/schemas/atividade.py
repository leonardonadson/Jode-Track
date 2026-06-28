from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator
from app.models.Atividade import StatusAtividade


class AtividadeCreateRequest(BaseModel):
    """Payload para criação de uma nova atividade."""

    nome: str = Field(..., min_length=1, max_length=200, strip_whitespace=True)
    descricao: str = Field(..., min_length=1, strip_whitespace=True)
    projeto_id: int | None = None
    status: StatusAtividade = Field(default=StatusAtividade.a_fazer)
    data_entrega: date | None = None


class AtividadeUpdateRequest(BaseModel):
    """Payload para edição completa de uma atividade existente."""

    nome: str = Field(..., min_length=1, max_length=200, strip_whitespace=True)
    descricao: str = Field(..., min_length=1, strip_whitespace=True)
    projeto_id: int | None = None
    data_entrega: date | None = None
    horas_registradas_minutos: int | None = Field(default=None, ge=0)


class AtividadeUpdateStatusRequest(BaseModel):
    """Payload para alteração rápida de status (drag & drop)."""

    status: StatusAtividade


class AtividadeFinalizarRequest(BaseModel):
    """Payload para finalizar uma atividade (mover para FEITO), com registro opcional de horas."""

    horas_trabalhadas_minutos: int | None = Field(
        default=None, ge=1, description="Duração em minutos"
    )
    descricao_horas: str | None = Field(
        default=None, strip_whitespace=True, description="Descrição do trabalho realizado"
    )


class AtividadeResponse(BaseModel):
    """Representação completa de uma Atividade retornada pela API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    usuario_id: int
    projeto_id: int | None
    nome: str
    descricao: str
    status: StatusAtividade
    data_entrega: date | None
    horas_registradas_minutos: int = 0
    deletado_em: datetime | None
    criado_em: datetime
    atualizado_em: datetime
