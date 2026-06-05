from typing import Annotated
from fastapi import APIRouter, Depends, status
from app.schemas.usuario import UsuarioCreate, UsuarioResponse
from app.services.usuario_service import UsuarioService

UsuarioServiceDep = Annotated[UsuarioService, Depends()]

router = APIRouter(prefix="/auth", tags=["Autenticação"])

@router.post("/register", summary="Cadastra um novo usuário", response_model=UsuarioResponse, status_code=status.HTTP_201_CREATED)
async def registrar_usuario(novo_usuario: UsuarioCreate, usuario_service: UsuarioServiceDep):
    """Rota para registrar e persistir o novo usuário na plataforma."""
    usuario_criado = await usuario_service.registrar_usuario(novo_usuario)
    return usuario_criado
