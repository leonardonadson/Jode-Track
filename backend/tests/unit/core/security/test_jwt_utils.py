"""Testes unitários para a criação de tokens JWT."""

from datetime import datetime, timezone

import jwt
import pytest

from app.core.config.config import settings
from app.core.security.jwt_utils import ALGORITHM, create_access_token


def _decodificar(token: str) -> dict:
    return jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])


class TestCreateAccessToken:
    def test_retorna_token_string(self):
        token = create_access_token({"sub": "user@example.com"})

        assert isinstance(token, str)
        assert token.count(".") == 2

    def test_payload_preserva_claims_originais(self):
        token = create_access_token({"sub": "user@example.com"})

        payload = _decodificar(token)

        assert payload["sub"] == "user@example.com"

    def test_injeta_claim_exp(self):
        token = create_access_token({"sub": "user@example.com"})

        payload = _decodificar(token)

        assert "exp" in payload

    def test_exp_respeita_minutos_de_expiracao_configurados(self):
        antes = datetime.now(timezone.utc)

        token = create_access_token({"sub": "user@example.com"})
        payload = _decodificar(token)

        exp = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
        minutos_restantes = (exp - antes).total_seconds() / 60

        assert settings.ACCESS_TOKEN_EXPIRE_MINUTES - 1 <= minutos_restantes
        assert minutos_restantes <= settings.ACCESS_TOKEN_EXPIRE_MINUTES + 1

    def test_nao_modifica_dicionario_original(self):
        dados = {"sub": "user@example.com"}

        create_access_token(dados)

        assert "exp" not in dados

    def test_token_invalido_com_chave_errada_lanca_erro(self):
        token = create_access_token({"sub": "user@example.com"})

        chave_errada = "chave-completamente-errada-com-mais-de-32-bytes"
        with pytest.raises(jwt.InvalidTokenError):
            jwt.decode(token, chave_errada, algorithms=[ALGORITHM])

    def test_token_expirado_lanca_expiredsignature(self, monkeypatch):
        import app.core.security.jwt_utils as jwt_utils
        from types import SimpleNamespace

        stub = SimpleNamespace(
            ACCESS_TOKEN_EXPIRE_MINUTES=-1,
            SECRET_KEY=settings.SECRET_KEY,
        )
        monkeypatch.setattr(jwt_utils, "settings", stub)

        token = jwt_utils.create_access_token({"sub": "user@example.com"})

        with pytest.raises(jwt.ExpiredSignatureError):
            _decodificar(token)
