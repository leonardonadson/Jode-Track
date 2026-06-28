"""Testes unitários do UsuarioService (repositório e sessão simulados)."""

from types import SimpleNamespace

import pytest
from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.schemas.token import Token
from app.schemas.usuario import UsuarioCreate
from app.services import usuario_service as usuario_service_module
from app.services.usuario_service import UsuarioService


def _novo_usuario() -> UsuarioCreate:
    return UsuarioCreate(
        nome="Ana",
        sobrenome="Silva",
        email="ana@example.com",
        senha="SenhaForte123",
    )


@pytest.fixture
def service(mock_session, mock_repository) -> UsuarioService:
    return UsuarioService(session=mock_session, repository=mock_repository)


class TestRegistrarUsuario:
    async def test_cria_usuario_com_senha_hasheada(
        self, service, mock_session, mock_repository, monkeypatch
    ):
        monkeypatch.setattr(
            usuario_service_module, "get_password_hash", lambda _: "hash-fake"
        )
        mock_repository.existe_por_email.return_value = False
        criado = SimpleNamespace(id=1, email="ana@example.com")
        mock_repository.criar.return_value = criado

        resultado = await service.registrar_usuario(_novo_usuario())

        assert resultado is criado
        usuario_persistido = mock_repository.criar.call_args.args[0]
        assert usuario_persistido.senha_hash == "hash-fake"
        assert not hasattr(usuario_persistido, "senha")
        mock_session.commit.assert_awaited_once()
        mock_session.refresh.assert_awaited_once_with(criado)

    async def test_email_duplicado_lanca_409(
        self, service, mock_session, mock_repository
    ):
        mock_repository.existe_por_email.return_value = True

        with pytest.raises(HTTPException) as exc:
            await service.registrar_usuario(_novo_usuario())

        assert exc.value.status_code == status.HTTP_409_CONFLICT
        mock_repository.criar.assert_not_called()
        mock_session.commit.assert_not_awaited()

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository, monkeypatch
    ):
        monkeypatch.setattr(
            usuario_service_module, "get_password_hash", lambda _: "hash-fake"
        )
        mock_repository.existe_por_email.return_value = False
        mock_repository.criar.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.registrar_usuario(_novo_usuario())

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()
        mock_session.commit.assert_not_awaited()


class TestAutenticarUsuario:
    async def test_credenciais_validas_retornam_token(
        self, service, mock_repository, monkeypatch
    ):
        usuario = SimpleNamespace(email="ana@example.com", senha_hash="hash")
        mock_repository.obter_por_email.return_value = usuario
        monkeypatch.setattr(
            usuario_service_module, "verify_password", lambda *_: True
        )
        monkeypatch.setattr(
            usuario_service_module, "create_access_token", lambda data: "token-fake"
        )

        token = await service.autenticar_usuario("ana@example.com", "SenhaForte123")

        assert isinstance(token, Token)
        assert token.access_token == "token-fake"
        assert token.token_type == "bearer"

    async def test_usuario_inexistente_lanca_401(self, service, mock_repository):
        mock_repository.obter_por_email.return_value = None

        with pytest.raises(HTTPException) as exc:
            await service.autenticar_usuario("nao@existe.com", "qualquer")

        assert exc.value.status_code == status.HTTP_401_UNAUTHORIZED

    async def test_senha_incorreta_lanca_401(
        self, service, mock_repository, monkeypatch
    ):
        usuario = SimpleNamespace(email="ana@example.com", senha_hash="hash")
        mock_repository.obter_por_email.return_value = usuario
        monkeypatch.setattr(
            usuario_service_module, "verify_password", lambda *_: False
        )

        with pytest.raises(HTTPException) as exc:
            await service.autenticar_usuario("ana@example.com", "errada")

        assert exc.value.status_code == status.HTTP_401_UNAUTHORIZED


class TestObterPorEmail:
    async def test_delega_para_o_repositorio(self, service, mock_repository):
        usuario = SimpleNamespace(email="ana@example.com")
        mock_repository.obter_por_email.return_value = usuario

        resultado = await service.obter_por_email("ana@example.com")

        assert resultado is usuario
        mock_repository.obter_por_email.assert_awaited_once_with("ana@example.com")
