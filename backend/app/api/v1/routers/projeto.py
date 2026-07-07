from typing import Annotated
from datetime import date

from fastapi import APIRouter, Depends, Path, Query, status

from app.core.security.security_context import CurrentUserDep
from app.schemas.projeto import ProjetoCreate, ProjetoUpdate, ProjetoResponse
from app.services.projeto_service import ProjetoServiceDep

router = APIRouter(prefix="/projetos", tags=["Projetos"])

ProjetoIdPath = Annotated[int, Path(title="ID do projeto", gt=0)]
ClienteIdPath = Annotated[int, Path(title="ID do cliente", gt=0)]


@router.post(
    "/",
    summary="Cadastra um novo projeto",
    response_model=ProjetoResponse,
    status_code=status.HTTP_201_CREATED,
)
async def cadastrar_projeto(
    novo_projeto: ProjetoCreate,
    usuario_logado: CurrentUserDep,
    projeto_service: ProjetoServiceDep,
):
    """Rota para registrar um novo projeto associado a um cliente."""
    return await projeto_service.cadastrar_projeto(novo_projeto, usuario_logado.id)


@router.get(
    "/",
    summary="Lista os projetos do usuário logado",
    response_model=list[ProjetoResponse],
)
async def listar_projetos(
    usuario_logado: CurrentUserDep,
    projeto_service: ProjetoServiceDep,
    dataInicio: date | None = Query(None, description="Data inicial para total de horas (YYYY-MM-DD)"),
    dataFim: date | None = Query(None, description="Data final para total de horas (YYYY-MM-DD)"),
):
    """Retorna todos os projetos cadastrados pelo usuário autenticado com total de horas agregado."""
    return await projeto_service.listar_projetos(usuario_logado.id, dataInicio, dataFim)


@router.get(
    "/cliente/{cliente_id}",
    summary="Lista os projetos de um cliente",
    response_model=list[ProjetoResponse],
)
async def listar_projetos_por_cliente(
    cliente_id: ClienteIdPath,
    usuario_logado: CurrentUserDep,
    projeto_service: ProjetoServiceDep,
):
    """Retorna todos os projetos pertencentes a um cliente específico do usuário."""
    return await projeto_service.listar_projetos_por_cliente(cliente_id, usuario_logado.id)


@router.get(
    "/{projeto_id}",
    summary="Retorna os dados de um projeto específico",
    response_model=ProjetoResponse,
)
async def obter_projeto(
    projeto_id: ProjetoIdPath,
    usuario_logado: CurrentUserDep,
    projeto_service: ProjetoServiceDep,
):
    """Busca um projeto pelo ID, garantindo que pertence ao usuário logado."""
    return await projeto_service.obter_projeto_por_id(projeto_id, usuario_logado.id)


@router.patch(
    "/{projeto_id}",
    summary="Atualiza os dados de um projeto",
    response_model=ProjetoResponse,
)
async def atualizar_projeto(
    projeto_id: ProjetoIdPath,
    dados_atualizacao: ProjetoUpdate,
    usuario_logado: CurrentUserDep,
    projeto_service: ProjetoServiceDep,
):
    """Atualiza parcialmente os dados de um projeto. Envie apenas os campos que deseja alterar."""
    update_dict = dados_atualizacao.model_dump(exclude_unset=True)
    return await projeto_service.atualizar_projeto(projeto_id, usuario_logado.id, update_dict)


@router.delete(
    "/{projeto_id}",
    summary="Remove um projeto",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def deletar_projeto(
    projeto_id: ProjetoIdPath,
    usuario_logado: CurrentUserDep,
    projeto_service: ProjetoServiceDep,
):
    """Remove permanentemente um projeto da base."""
    await projeto_service.deletar_projeto(projeto_id, usuario_logado.id)
