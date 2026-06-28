"""Testes unitários para os schemas de cliente (validação Pydantic)."""

import pytest
from pydantic import ValidationError

from app.schemas.cliente import ClienteCreate, ClienteUpdate


class TestClienteCreate:
    def test_cria_cliente_apenas_com_nome(self):
        cliente = ClienteCreate(nome="Empresa X")

        assert cliente.nome == "Empresa X"
        assert cliente.cnpj is None
        assert cliente.contato is None
        assert cliente.link_arquivos is None

    def test_cria_cliente_completo(self):
        cliente = ClienteCreate(
            nome="Empresa X",
            cnpj="12345678000199",
            contato="(11) 99999-9999",
            link_arquivos="https://drive.example.com/pasta",
        )

        assert cliente.cnpj == "12345678000199"
        assert cliente.contato == "(11) 99999-9999"

    def test_nome_obrigatorio(self):
        with pytest.raises(ValidationError):
            ClienteCreate()

    def test_nome_acima_do_maximo_falha(self):
        with pytest.raises(ValidationError):
            ClienteCreate(nome="N" * 51)

    def test_cnpj_acima_do_maximo_falha(self):
        with pytest.raises(ValidationError):
            ClienteCreate(nome="Empresa X", cnpj="1" * 15)


class TestClienteUpdate:
    def test_todos_os_campos_opcionais(self):
        update = ClienteUpdate()

        assert update.nome is None
        assert update.cnpj is None

    def test_atualiza_apenas_um_campo(self):
        update = ClienteUpdate(contato="novo@contato.com")

        assert update.contato == "novo@contato.com"
        assert update.nome is None

    def test_respeita_max_length_do_nome(self):
        with pytest.raises(ValidationError):
            ClienteUpdate(nome="N" * 51)
