"""Testes unitários para os schemas de usuário (validação Pydantic)."""

import pytest
from pydantic import ValidationError

from app.schemas.usuario import UsuarioCreate, UsuarioLogin, UsuarioResponse


class TestUsuarioCreate:
    def test_cria_usuario_valido(self):
        usuario = UsuarioCreate(
            nome="Ana",
            sobrenome="Silva",
            email="ana@example.com",
            senha="SenhaForte123",
        )

        assert usuario.nome == "Ana"
        assert usuario.email == "ana@example.com"

    def test_nome_abaixo_do_minimo_falha(self):
        with pytest.raises(ValidationError):
            UsuarioCreate(
                nome="An",
                sobrenome="Silva",
                email="ana@example.com",
                senha="SenhaForte123",
            )

    def test_sobrenome_abaixo_do_minimo_falha(self):
        with pytest.raises(ValidationError):
            UsuarioCreate(
                nome="Ana",
                sobrenome="Si",
                email="ana@example.com",
                senha="SenhaForte123",
            )

    def test_email_invalido_falha(self):
        with pytest.raises(ValidationError):
            UsuarioCreate(
                nome="Ana",
                sobrenome="Silva",
                email="email-invalido",
                senha="SenhaForte123",
            )

    @pytest.mark.parametrize("campo", ["nome", "sobrenome", "email", "senha"])
    def test_campos_obrigatorios(self, campo):
        dados = {
            "nome": "Ana",
            "sobrenome": "Silva",
            "email": "ana@example.com",
            "senha": "SenhaForte123",
        }
        dados.pop(campo)

        with pytest.raises(ValidationError):
            UsuarioCreate(**dados)


class TestUsuarioLogin:
    def test_login_valido(self):
        login = UsuarioLogin(email="ana@example.com", senha="SenhaForte123")

        assert login.email == "ana@example.com"

    def test_email_invalido_falha(self):
        with pytest.raises(ValidationError):
            UsuarioLogin(email="sem-arroba", senha="SenhaForte123")


class TestUsuarioResponse:
    def test_constroi_a_partir_de_objeto_com_atributos(self):
        class _UsuarioFake:
            id = 1
            nome = "Ana"
            sobrenome = "Silva"
            email = "ana@example.com"
            senha_hash = "hash-secreto"

        response = UsuarioResponse.model_validate(_UsuarioFake())

        assert response.id == 1
        assert response.email == "ana@example.com"

    def test_nao_expoe_senha_no_response(self):
        campos = UsuarioResponse.model_fields.keys()

        assert "senha" not in campos
        assert "senha_hash" not in campos
