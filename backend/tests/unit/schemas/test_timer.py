"""Testes unitários para os schemas do timer / registro de horas."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.timer import (
    TimerManualRequest,
    TimerStartRequest,
    TimerStopRequest,
    TimerUpdateRequest,
)

INICIO = datetime(2026, 6, 22, 10, 0, tzinfo=timezone.utc)
FIM = INICIO + timedelta(hours=2)


class TestTimerStartRequest:
    def test_projeto_id_valido(self):
        req = TimerStartRequest(projeto_id=5)

        assert req.projeto_id == 5

    @pytest.mark.parametrize("invalido", [0, -1])
    def test_projeto_id_deve_ser_positivo(self, invalido):
        with pytest.raises(ValidationError):
            TimerStartRequest(projeto_id=invalido)


class TestTimerStopRequest:
    def test_descricao_valida(self):
        req = TimerStopRequest(descricao="Implementação da feature")

        assert req.descricao == "Implementação da feature"

    def test_descricao_vazia_falha(self):
        with pytest.raises(ValidationError):
            TimerStopRequest(descricao="")


class TestTimerManualRequest:
    def test_cria_registro_manual_valido(self):
        req = TimerManualRequest(
            projeto_id=1,
            inicio=INICIO,
            fim=FIM,
            descricao="Trabalho realizado",
        )

        assert req.projeto_id == 1
        assert req.fim > req.inicio

    def test_fim_anterior_ao_inicio_falha(self):
        with pytest.raises(ValidationError):
            TimerManualRequest(
                projeto_id=1,
                inicio=FIM,
                fim=INICIO,
                descricao="Trabalho",
            )

    def test_fim_igual_ao_inicio_falha(self):
        with pytest.raises(ValidationError):
            TimerManualRequest(
                projeto_id=1,
                inicio=INICIO,
                fim=INICIO,
                descricao="Trabalho",
            )

    def test_projeto_id_deve_ser_positivo(self):
        with pytest.raises(ValidationError):
            TimerManualRequest(
                projeto_id=0,
                inicio=INICIO,
                fim=FIM,
                descricao="Trabalho",
            )

    def test_descricao_obrigatoria(self):
        with pytest.raises(ValidationError):
            TimerManualRequest(
                projeto_id=1,
                inicio=INICIO,
                fim=FIM,
                descricao="",
            )


class TestTimerUpdateRequest:
    def test_herda_validacao_de_intervalo(self):
        with pytest.raises(ValidationError):
            TimerUpdateRequest(
                projeto_id=1,
                inicio=FIM,
                fim=INICIO,
                descricao="Trabalho",
            )
