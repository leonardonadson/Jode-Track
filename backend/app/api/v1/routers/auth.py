from typing import Annotated

from fastapi import APIRouter, Depends, status, Response
from fastapi.security import OAuth2PasswordRequestForm

from app.core.security.security_context import CurrentUserDep
from app.schemas.token import Token
from app.schemas.usuario import UsuarioCreate, UsuarioResponse
from app.services.usuario_service import UsuarioServiceDep


router = APIRouter(prefix="/auth", tags=["Autenticação"])


@router.post(
    "/register",
    summary="Cadastra um novo usuário",
    response_model=UsuarioResponse,
    status_code=status.HTTP_201_CREATED,
)
async def registrar_usuario(
    novo_usuario: UsuarioCreate, usuario_service: UsuarioServiceDep
):
    """Rota para registrar e persistir o novo usuário na plataforma."""
    usuario_criado = await usuario_service.registrar_usuario(novo_usuario)
    return usuario_criado

@router.post(
    "/login",
    response_model=Token
)
async def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    usuario_service: UsuarioServiceDep,
    response: Response
):
    
    token = await usuario_service.autenticar_usuario(form_data.username, form_data.password)
    string_token = token.access_token
    response.set_cookie(key="access_token", value=string_token, httponly=True)
    return token

@router.get(
    "/me",
    summary="Retorna o usuário logado",
    response_model=UsuarioResponse,
)
async def me(usuario: CurrentUserDep):
    """Rota protegida — retorna os dados do usuário autenticado pelo token JWT."""
    return usuario