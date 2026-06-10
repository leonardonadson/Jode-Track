from typing import Annotated

from fastapi import APIRouter, Depends, Path, status

from app.core.security.security_context import CurrentUserDep
from app.schemas.cliente import ClienteCreate, ClienteUpdate, ClienteResponse
from app.services.cliente_service import ClienteServiceDep

router = APIRouter(prefix="/clientes", tags=["Clientes"])

ClienteIdPath = Annotated[int, Path(title="ID do cliente", gt=0)]


@router.post(
    "/",
    summary="Cadastra um novo cliente",
    response_model=ClienteResponse,
    status_code=status.HTTP_201_CREATED,
)
async def cadastrar_cliente(
    novo_cliente: ClienteCreate,
    usuario_logado: CurrentUserDep,
    cliente_service: ClienteServiceDep,
):
    """Rota para registrar e persistir um novo cliente na conta do freelancer logado."""
    cliente_criado = await cliente_service.cadastrar_cliente(novo_cliente, usuario_logado.id)
    return cliente_criado


@router.get(
    "/",
    summary="Lista os clientes do usuário logado",
    response_model=list[ClienteResponse],
)
async def listar_clientes(
    usuario_logado: CurrentUserDep,
    cliente_service: ClienteServiceDep,
):
    """Retorna todos os clientes cadastrados pelo usuário autenticado."""
    return await cliente_service.listar_clientes(usuario_logado.id)


@router.get(
    "/{cliente_id}",
    summary="Retorna os dados de um cliente específico",
    response_model=ClienteResponse,
)
async def obter_cliente(
    cliente_id: ClienteIdPath,
    usuario_logado: CurrentUserDep,
    cliente_service: ClienteServiceDep,
):
    """Busca um cliente pelo ID, garantindo que pertence ao usuário logado."""
    return await cliente_service.obter_cliente_por_id(cliente_id, usuario_logado.id)


@router.patch(
    "/{cliente_id}",
    summary="Atualiza os dados de um cliente",
    response_model=ClienteResponse,
)
async def atualizar_cliente(
    cliente_id: ClienteIdPath,
    dados_atualizacao: ClienteUpdate,
    usuario_logado: CurrentUserDep,
    cliente_service: ClienteServiceDep,
):
    """Atualiza parcialmente os dados de um cliente. Envie apenas os campos que deseja alterar."""
    update_dict = dados_atualizacao.model_dump(exclude_unset=True)
    return await cliente_service.atualizar_cliente(cliente_id, usuario_logado.id, update_dict)


@router.delete(
    "/{cliente_id}",
    summary="Remove um cliente",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def deletar_cliente(
    cliente_id: ClienteIdPath,
    usuario_logado: CurrentUserDep,
    cliente_service: ClienteServiceDep,
):
    """Remove permanentemente um cliente da base do usuário logado."""
    await cliente_service.deletar_cliente(cliente_id, usuario_logado.id)
