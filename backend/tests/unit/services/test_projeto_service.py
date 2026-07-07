"""Testes unitários do ProjetoService (repositório, sessão e cliente_service simulados)."""

from types import SimpleNamespace

import pytest
from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.models.Projeto import TipoContrato
from app.schemas.projeto import ProjetoCreate
from app.services.projeto_service import ProjetoService

USUARIO_ID = 42


def _novo_projeto(cliente_id: int = 1) -> ProjetoCreate:
    return ProjetoCreate(
        nome="Site institucional",
        descricao="Desenvolvimento do site",
        tipo_contrato=TipoContrato.fixo,
        valor=5000.0,
        cliente_id=cliente_id,
    )


@pytest.fixture
def service(mock_session, mock_repository, mock_cliente_service) -> ProjetoService:
    return ProjetoService(
        session=mock_session,
        repository=mock_repository,
        cliente_service=mock_cliente_service,
    )


class TestCadastrarProjeto:
    async def test_cadastra_projeto_valido(
        self, service, mock_session, mock_repository, mock_cliente_service
    ):
        criado = SimpleNamespace(id=1, nome="Site institucional")
        mock_repository.criar.return_value = criado

        resultado = await service.cadastrar_projeto(_novo_projeto(cliente_id=3), USUARIO_ID)

        assert resultado is criado
        mock_cliente_service.obter_cliente_por_id.assert_awaited_once_with(3, USUARIO_ID)
        mock_session.commit.assert_awaited_once()
        mock_session.refresh.assert_awaited_once_with(criado)

    async def test_cliente_inexistente_propaga_404(
        self, service, mock_repository, mock_cliente_service
    ):
        mock_cliente_service.obter_cliente_por_id.side_effect = HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Cliente não encontrado."
        )

        with pytest.raises(HTTPException) as exc:
            await service.cadastrar_projeto(_novo_projeto(), USUARIO_ID)

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND
        mock_repository.criar.assert_not_called()

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository
    ):
        mock_repository.criar.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.cadastrar_projeto(_novo_projeto(), USUARIO_ID)

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()


class TestListarProjetos:
    async def test_listar_por_cliente_valida_posse(
        self, service, mock_repository, mock_cliente_service
    ):
        projetos = [SimpleNamespace(id=1)]
        mock_repository.listar_por_cliente.return_value = projetos

        resultado = await service.listar_projetos_por_cliente(3, USUARIO_ID)

        assert resultado == projetos
        mock_cliente_service.obter_cliente_por_id.assert_awaited_once_with(3, USUARIO_ID)
        mock_repository.listar_por_cliente.assert_awaited_once_with(USUARIO_ID, 3)

    async def test_listar_todos_delega_para_o_repositorio(
        self, service, mock_repository
    ):
        projetos = [SimpleNamespace(id=1), SimpleNamespace(id=2)]
        mock_repository.listar_por_usuario.return_value = projetos

        resultado = await service.listar_projetos(USUARIO_ID)

        assert resultado == projetos
        mock_repository.listar_por_usuario.assert_awaited_once_with(USUARIO_ID, None, None)


class TestObterProjetoPorId:
    async def test_retorna_projeto_existente(self, service, mock_repository):
        projeto = SimpleNamespace(id=1)
        mock_repository.obter_por_id.return_value = projeto

        resultado = await service.obter_projeto_por_id(1, USUARIO_ID)

        assert resultado is projeto

    async def test_projeto_inexistente_lanca_404(self, service, mock_repository):
        mock_repository.obter_por_id.return_value = None

        with pytest.raises(HTTPException) as exc:
            await service.obter_projeto_por_id(999, USUARIO_ID)

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND


class TestAtualizarProjeto:
    @pytest.fixture
    def projeto_atual(self):
        return SimpleNamespace(id=1, cliente_id=5)

    async def test_atualiza_sem_trocar_cliente(
        self, service, mock_session, mock_repository, mock_cliente_service, projeto_atual
    ):
        mock_repository.obter_por_id.return_value = projeto_atual
        atualizado = SimpleNamespace(id=1, nome="Novo nome")
        mock_repository.atualizar.return_value = atualizado

        resultado = await service.atualizar_projeto(1, USUARIO_ID, {"nome": "Novo nome"})

        assert resultado is atualizado
        mock_cliente_service.obter_cliente_por_id.assert_not_called()
        mock_session.commit.assert_awaited_once()

    async def test_troca_de_cliente_valida_novo_cliente(
        self, service, mock_repository, mock_cliente_service, projeto_atual
    ):
        mock_repository.obter_por_id.return_value = projeto_atual
        mock_repository.atualizar.return_value = SimpleNamespace(id=1)

        await service.atualizar_projeto(1, USUARIO_ID, {"cliente_id": 9})

        mock_cliente_service.obter_cliente_por_id.assert_awaited_once_with(9, USUARIO_ID)

    async def test_novo_cliente_inexistente_propaga_404(
        self, service, mock_repository, mock_cliente_service, projeto_atual
    ):
        mock_repository.obter_por_id.return_value = projeto_atual
        mock_cliente_service.obter_cliente_por_id.side_effect = HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Cliente não encontrado."
        )

        with pytest.raises(HTTPException) as exc:
            await service.atualizar_projeto(1, USUARIO_ID, {"cliente_id": 9})

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND
        mock_repository.atualizar.assert_not_called()

    async def test_projeto_inexistente_lanca_404(self, service, mock_repository):
        mock_repository.obter_por_id.return_value = None

        with pytest.raises(HTTPException) as exc:
            await service.atualizar_projeto(999, USUARIO_ID, {"nome": "x"})

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository, projeto_atual
    ):
        mock_repository.obter_por_id.return_value = projeto_atual
        mock_repository.atualizar.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.atualizar_projeto(1, USUARIO_ID, {"nome": "x"})

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()


class TestDeletarProjeto:
    async def test_deleta_projeto_existente(
        self, service, mock_session, mock_repository
    ):
        projeto = SimpleNamespace(id=1)
        mock_repository.obter_por_id.return_value = projeto

        resultado = await service.deletar_projeto(1, USUARIO_ID)

        assert resultado is None
        mock_repository.deletar.assert_awaited_once_with(projeto)
        mock_session.commit.assert_awaited_once()

    async def test_projeto_inexistente_lanca_404(self, service, mock_repository):
        mock_repository.obter_por_id.return_value = None

        with pytest.raises(HTTPException) as exc:
            await service.deletar_projeto(999, USUARIO_ID)

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND
        mock_repository.deletar.assert_not_called()

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository
    ):
        mock_repository.obter_por_id.return_value = SimpleNamespace(id=1)
        mock_repository.deletar.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.deletar_projeto(1, USUARIO_ID)

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()
