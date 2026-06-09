from typing import Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class ClienteCreate(BaseModel):
    nome: str = Field(..., max_length=50, description="Nome do cliente")
    cnpj: Optional[str] = Field(None, max_length=13, description="CNPJ do cliente (somente números)")
    contato: Optional[str] = Field(None, max_length=12, description="Telefone ou contato do cliente")
    link_arquivos: Optional[str] = Field(None, max_length=512, description="Link para pasta na nuvem")


class ClienteUpdate(BaseModel):
    """Schema de atualização — todos os campos são opcionais."""
    nome: Optional[str] = Field(None, max_length=50)
    cnpj: Optional[str] = Field(None, max_length=13)
    contato: Optional[str] = Field(None, max_length=12)
    link_arquivos: Optional[str] = Field(None, max_length=512)


class ClienteResponse(ClienteCreate):
    id: int
    usuario_id: int
    criado_em: datetime
    atualizado_em: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)