from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class TimerStartRequest(BaseModel):
    """Payload para iniciar um timer. O `inicio` é inferido pelo backend (UTC now)."""

    projeto_id: int = Field(..., gt=0)


class TimerStopRequest(BaseModel):
    """Payload para parar um timer em andamento. O `fim` é inferido pelo backend (UTC now)."""

    descricao: str = Field(..., min_length=1, strip_whitespace=True)


class TimerManualRequest(BaseModel):
    """Payload para criação de um registro de horas manual."""

    projeto_id: int = Field(..., gt=0)
    inicio: datetime = Field(
        ..., description="Horário de início (deve incluir timezone)."
    )
    fim: datetime = Field(
        ..., description="Horário de término (deve incluir timezone)."
    )
    descricao: str = Field(..., min_length=1, strip_whitespace=True)

    @model_validator(mode="after")
    def fim_deve_ser_posterior_ao_inicio(self) -> "TimerManualRequest":
        if self.fim <= self.inicio:
            raise ValueError("O campo `fim` deve ser posterior ao campo `inicio`.")
        return self


class TimerUpdateRequest(TimerManualRequest):
    """Payload para edição de um registro de horas já finalizado."""


class TimerResponse(BaseModel):
    """Representação completa de um RegistroHoras retornado pela API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    usuario_id: int
    projeto_id: int
    inicio: datetime
    fim: datetime | None
    duracao_minutos: int | None
    descricao: str | None
    deletado_em: datetime | None
    criado_em: datetime
    atualizado_em: datetime
