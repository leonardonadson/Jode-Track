"""Testes unitários para get_current_user (resolução do usuário a partir do JWT)."""

from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from fastapi import HTTPException, status

from app.core.security.jwt_utils import create_access_token
from app.core.security.security_context import get_current_user


@pytest.fixture
def usuario_service() -> AsyncMock:
    return AsyncMock()


class TestGetCurrentUser:
    async def test_token_valido_retorna_usuario(self, usuario_service):
        usuario = SimpleNamespace(id=1, email="ana@example.com")
        usuario_service.obter_por_email.return_value = usuario
        token = create_access_token({"sub": "ana@example.com"})

        resultado = await get_current_user(token=token, usuario_service=usuario_service)

        assert resultado is usuario
        usuario_service.obter_por_email.assert_awaited_once_with("ana@example.com")

    async def test_token_sem_sub_lanca_401(self, usuario_service):
        token = create_access_token({})

        with pytest.raises(HTTPException) as exc:
            await get_current_user(token=token, usuario_service=usuario_service)

        assert exc.value.status_code == status.HTTP_401_UNAUTHORIZED
        usuario_service.obter_por_email.assert_not_called()

    async def test_token_malformado_lanca_401(self, usuario_service):
        with pytest.raises(HTTPException) as exc:
            await get_current_user(
                token="token-invalido", usuario_service=usuario_service
            )

        assert exc.value.status_code == status.HTTP_401_UNAUTHORIZED

    async def test_usuario_inexistente_lanca_401(self, usuario_service):
        usuario_service.obter_por_email.return_value = None
        token = create_access_token({"sub": "fantasma@example.com"})

        with pytest.raises(HTTPException) as exc:
            await get_current_user(token=token, usuario_service=usuario_service)

        assert exc.value.status_code == status.HTTP_401_UNAUTHORIZED
