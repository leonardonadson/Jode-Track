from typing import Annotated
from pydantic import BaseModel, Field, ConfigDict, EmailStr

class UsuarioCreate(BaseModel):
    nome: Annotated[str, Field(...,min_length=3, description="Primeiro nome do usuário que irá se casdastrar")]
    sobrenome: Annotated[str, Field(...,min_length=3, description="Sobrenome do usuário que irá se cadastrar")]
    email: Annotated[EmailStr, Field(..., description="Email do usuário que será cadastrado")]
    senha: Annotated[str, Field(..., description="Senha que será usada na plataforma")]

class UsuarioLogin(BaseModel):
    email: Annotated[EmailStr, Field(..., description="Email já cadastrado na plataforma")]
    senha: Annotated[str, Field(..., description="Senha para login do usuáio")]

class UsuarioResponse(BaseModel):
    id: Annotated[int, Field(..., description="ID do usuário no sistema")]
    nome: Annotated[str, Field(..., description="Nome do usuário cadastrado")]
    sobrenome: Annotated[str, Field(..., description="Sobrenome do usuário cadastrado")]
    email: Annotated[EmailStr, Field(..., description="Email do usuário")]

    model_config = ConfigDict(
        from_attributes=True
    )

class UsuarioUpdate(BaseModel):
    nome: Annotated[str | None, Field(None, min_length=3, description="Primeiro nome do usuário")] = None
    sobrenome: Annotated[str | None, Field(None, min_length=3, description="Sobrenome do usuário")] = None
    email: Annotated[EmailStr | None, Field(None, description="Email do usuário")] = None