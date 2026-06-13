from typing import Annotated

from fastapi import APIRouter, Depends, Path, status

from app.core.security.security_context import CurrentUserDep
from app.schemas.usuario import UsuarioResponse, UsuarioUpdate
from app.services.usuario_service import UsuarioServiceDep

router = APIRouter(prefix="/usuarios", tags=["Usuários"])

UsuarioIdPath = Annotated[int, Path(title="ID do usuário", gt=0)]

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
    "/{usuario_id}",
    summary="Obtém os detalhes de um usuário",
    response_model=UsuarioResponse,
    status_code=status.HTTP_200_OK,
)
async def obter_usuario(
    usuario_id: UsuarioIdPath,
    usuario_logado: CurrentUserDep,
    usuario_service: UsuarioServiceDep,
):
    """Retorna os detalhes de um usuário específico pelo ID."""
    return await usuario_service.obter_por_id(usuario_id)

@router.patch(
    "/{usuario_id}",
    summary="Atualiza um usuário",
    response_model=UsuarioResponse,
    status_code=status.HTTP_200_OK,
)
async def atualizar_usuario(
    usuario_id: UsuarioIdPath,
    dados_atualizacao: UsuarioUpdate,
    usuario_logado: CurrentUserDep,
    usuario_service: UsuarioServiceDep,
):
    """Atualiza parcialmente os dados de um usuário existente."""
    update_dict = dados_atualizacao.model_dump(exclude_unset=True)
    return await usuario_service.atualizar_usuario(usuario_id, update_dict)

@router.delete(
    "/{usuario_id}",
    summary="Deleta um usuário",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def deletar_usuario(
    usuario_id: UsuarioIdPath,
    usuario_logado: CurrentUserDep,
    usuario_service: UsuarioServiceDep,
):
    """Deleta um usuário do sistema."""
    await usuario_service.deletar_usuario(usuario_id)
    return None
