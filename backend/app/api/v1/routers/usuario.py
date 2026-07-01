from typing import Annotated

from fastapi import APIRouter, Depends, Path, status

from app.core.security.security_context import CurrentUserDep
from app.schemas.usuario import UsuarioResponse, UsuarioUpdate
from app.services.usuario_service import UsuarioServiceDep

router = APIRouter(prefix="/usuarios", tags=["Usuários"])

router = APIRouter(prefix="/usuarios", tags=["Usuários"])

@router.get(
    "/",
    summary="Lista todos os usuários",
    response_model=list[UsuarioResponse],
    status_code=status.HTTP_200_OK,
)
async def listar_usuarios(
    usuario_logado: CurrentUserDep,
    usuario_service: UsuarioServiceDep,
):
    """Lista todos os usuários cadastrados."""
    return await usuario_service.obter_todos()

@router.get(
    "/me",
    summary="Obtém os detalhes do usuário logado",
    response_model=UsuarioResponse,
    status_code=status.HTTP_200_OK,
)
async def obter_usuario(
    usuario_logado: CurrentUserDep,
):
    """Retorna os detalhes do usuário logado."""
    return usuario_logado

@router.patch(
    "/me",
    summary="Atualiza os dados do usuário logado",
    response_model=UsuarioResponse,
    status_code=status.HTTP_200_OK,
)
async def atualizar_usuario(
    dados_atualizacao: UsuarioUpdate,
    usuario_logado: CurrentUserDep,
    usuario_service: UsuarioServiceDep,
):
    """Atualiza parcialmente os dados do usuário logado."""
    update_dict = dados_atualizacao.model_dump(exclude_unset=True)
    return await usuario_service.atualizar_usuario(usuario_logado.id, update_dict)

@router.delete(
    "/me",
    summary="Deleta a conta do usuário logado",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def deletar_usuario(
    usuario_logado: CurrentUserDep,
    usuario_service: UsuarioServiceDep,
):
    """Deleta a conta do usuário logado do sistema."""
    await usuario_service.deletar_usuario(usuario_logado.id)
    return None
