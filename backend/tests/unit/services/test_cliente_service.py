"""Testes unitários do ClienteService (repositório e sessão simulados)."""

from types import SimpleNamespace

import pytest
from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.schemas.cliente import ClienteCreate
from app.services.cliente_service import ClienteService

USUARIO_ID = 42


@pytest.fixture
def service(mock_session, mock_repository) -> ClienteService:
    return ClienteService(session=mock_session, repository=mock_repository)


class TestCadastrarCliente:
    async def test_cadastra_cliente_sem_cnpj(
        self, service, mock_session, mock_repository
    ):
        mock_repository.obter_por_nome_e_usuario.return_value = None
        criado = SimpleNamespace(id=1, nome="Empresa X")
        mock_repository.criar.return_value = criado

        resultado = await service.cadastrar_cliente(
            ClienteCreate(nome="Empresa X"), USUARIO_ID
        )

        assert resultado is criado
        mock_repository.obter_por_cnpj_e_usuario.assert_not_called()
        mock_session.commit.assert_awaited_once()
        mock_session.refresh.assert_awaited_once_with(criado)

    async def test_cadastra_cliente_com_cnpj(self, service, mock_repository):
        mock_repository.obter_por_nome_e_usuario.return_value = None
        mock_repository.obter_por_cnpj_e_usuario.return_value = None
        criado = SimpleNamespace(id=1)
        mock_repository.criar.return_value = criado

        resultado = await service.cadastrar_cliente(
            ClienteCreate(nome="Empresa X", cnpj="12345678000199"), USUARIO_ID
        )

        assert resultado is criado
        mock_repository.obter_por_cnpj_e_usuario.assert_awaited_once()

    async def test_nome_duplicado_lanca_409(self, service, mock_repository):
        mock_repository.obter_por_nome_e_usuario.return_value = SimpleNamespace(id=9)

        with pytest.raises(HTTPException) as exc:
            await service.cadastrar_cliente(ClienteCreate(nome="Empresa X"), USUARIO_ID)

        assert exc.value.status_code == status.HTTP_409_CONFLICT
        mock_repository.criar.assert_not_called()

    async def test_cnpj_duplicado_lanca_409(self, service, mock_repository):
        mock_repository.obter_por_nome_e_usuario.return_value = None
        mock_repository.obter_por_cnpj_e_usuario.return_value = SimpleNamespace(id=9)

        with pytest.raises(HTTPException) as exc:
            await service.cadastrar_cliente(
                ClienteCreate(nome="Empresa X", cnpj="12345678000199"), USUARIO_ID
            )

        assert exc.value.status_code == status.HTTP_409_CONFLICT
        mock_repository.criar.assert_not_called()

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository
    ):
        mock_repository.obter_por_nome_e_usuario.return_value = None
        mock_repository.criar.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.cadastrar_cliente(ClienteCreate(nome="Empresa X"), USUARIO_ID)

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()


class TestListarClientes:
    async def test_delega_para_o_repositorio(self, service, mock_repository):
        clientes = [SimpleNamespace(id=1), SimpleNamespace(id=2)]
        mock_repository.listar_por_usuario.return_value = clientes

        resultado = await service.listar_clientes(USUARIO_ID)

        assert resultado == clientes
        mock_repository.listar_por_usuario.assert_awaited_once_with(USUARIO_ID)


class TestObterClientePorId:
    async def test_retorna_cliente_existente(self, service, mock_repository):
        cliente = SimpleNamespace(id=1)
        mock_repository.obter_por_id.return_value = cliente

        resultado = await service.obter_cliente_por_id(1, USUARIO_ID)

        assert resultado is cliente

    async def test_cliente_inexistente_lanca_404(self, service, mock_repository):
        mock_repository.obter_por_id.return_value = None

        with pytest.raises(HTTPException) as exc:
            await service.obter_cliente_por_id(999, USUARIO_ID)

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND


class TestAtualizarCliente:
    @pytest.fixture
    def cliente_atual(self):
        return SimpleNamespace(id=1, nome="Antigo", cnpj="11111111000111")

    async def test_atualiza_campo_simples(
        self, service, mock_session, mock_repository, cliente_atual
    ):
        mock_repository.obter_por_id.return_value = cliente_atual
        atualizado = SimpleNamespace(id=1, contato="novo")
        mock_repository.atualizar.return_value = atualizado

        resultado = await service.atualizar_cliente(
            1, USUARIO_ID, {"contato": "novo"}
        )

        assert resultado is atualizado
        mock_session.commit.assert_awaited_once()
        mock_repository.obter_por_nome_e_usuario.assert_not_called()
        mock_repository.obter_por_cnpj_e_usuario.assert_not_called()

    async def test_novo_nome_duplicado_lanca_409(
        self, service, mock_repository, cliente_atual
    ):
        mock_repository.obter_por_id.return_value = cliente_atual
        mock_repository.obter_por_nome_e_usuario.return_value = SimpleNamespace(id=2)

        with pytest.raises(HTTPException) as exc:
            await service.atualizar_cliente(1, USUARIO_ID, {"nome": "Novo Nome"})

        assert exc.value.status_code == status.HTTP_409_CONFLICT
        mock_repository.atualizar.assert_not_called()

    async def test_novo_cnpj_duplicado_lanca_409(
        self, service, mock_repository, cliente_atual
    ):
        mock_repository.obter_por_id.return_value = cliente_atual
        mock_repository.obter_por_cnpj_e_usuario.return_value = SimpleNamespace(id=2)

        with pytest.raises(HTTPException) as exc:
            await service.atualizar_cliente(1, USUARIO_ID, {"cnpj": "99999999000199"})

        assert exc.value.status_code == status.HTTP_409_CONFLICT

    async def test_cliente_inexistente_lanca_404(self, service, mock_repository):
        mock_repository.obter_por_id.return_value = None

        with pytest.raises(HTTPException) as exc:
            await service.atualizar_cliente(999, USUARIO_ID, {"contato": "x"})

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository, cliente_atual
    ):
        mock_repository.obter_por_id.return_value = cliente_atual
        mock_repository.atualizar.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.atualizar_cliente(1, USUARIO_ID, {"contato": "x"})

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()


class TestDeletarCliente:
    async def test_deleta_cliente_existente(
        self, service, mock_session, mock_repository
    ):
        cliente = SimpleNamespace(id=1)
        mock_repository.obter_por_id.return_value = cliente

        resultado = await service.deletar_cliente(1, USUARIO_ID)

        assert resultado is None
        mock_repository.deletar.assert_awaited_once_with(cliente)
        mock_session.commit.assert_awaited_once()

    async def test_cliente_inexistente_lanca_404(self, service, mock_repository):
        mock_repository.obter_por_id.return_value = None

        with pytest.raises(HTTPException) as exc:
            await service.deletar_cliente(999, USUARIO_ID)

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND
        mock_repository.deletar.assert_not_called()

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository
    ):
        mock_repository.obter_por_id.return_value = SimpleNamespace(id=1)
        mock_repository.deletar.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.deletar_cliente(1, USUARIO_ID)

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()
