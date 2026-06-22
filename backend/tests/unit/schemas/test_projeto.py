"""Testes unitários para os schemas de projeto (validação Pydantic)."""

import pytest
from pydantic import ValidationError

from app.models.Projeto import StatusProjeto, TipoContrato
from app.schemas.projeto import ProjetoCreate, ProjetoUpdate


def _dados_validos(**overrides):
    base = {
        "nome": "Site institucional",
        "descricao": "Desenvolvimento do site",
        "tipo_contrato": TipoContrato.fixo,
        "valor": 5000.0,
        "cliente_id": 1,
    }
    base.update(overrides)
    return base


class TestProjetoCreate:
    def test_cria_projeto_valido(self):
        projeto = ProjetoCreate(**_dados_validos())

        assert projeto.nome == "Site institucional"
        assert projeto.cliente_id == 1

    def test_status_padrao_e_planejamento(self):
        projeto = ProjetoCreate(**_dados_validos())

        assert projeto.status == StatusProjeto.planejamento

    def test_cliente_id_obrigatorio(self):
        dados = _dados_validos()
        dados.pop("cliente_id")

        with pytest.raises(ValidationError):
            ProjetoCreate(**dados)

    @pytest.mark.parametrize("campo", ["nome", "descricao", "tipo_contrato", "valor"])
    def test_campos_obrigatorios(self, campo):
        dados = _dados_validos()
        dados.pop(campo)

        with pytest.raises(ValidationError):
            ProjetoCreate(**dados)

    def test_tipo_contrato_invalido_falha(self):
        with pytest.raises(ValidationError):
            ProjetoCreate(**_dados_validos(tipo_contrato="contrato_inexistente"))

    def test_aceita_tipo_contrato_por_hora(self):
        projeto = ProjetoCreate(**_dados_validos(tipo_contrato=TipoContrato.por_hora))

        assert projeto.tipo_contrato == TipoContrato.por_hora

    def test_nome_acima_do_maximo_falha(self):
        with pytest.raises(ValidationError):
            ProjetoCreate(**_dados_validos(nome="N" * 101))


class TestProjetoUpdate:
    def test_todos_os_campos_opcionais(self):
        update = ProjetoUpdate()

        assert update.nome is None
        assert update.valor is None

    def test_atualiza_apenas_status(self):
        update = ProjetoUpdate(status=StatusProjeto.concluido)

        assert update.status == StatusProjeto.concluido
        assert update.nome is None
