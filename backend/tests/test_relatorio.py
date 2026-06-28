"""
Testes automatizados para o endpoint GET /relatorio.
Usa dependency_overrides do FastAPI para injetar autenticação e sessão mockadas.
"""
from datetime import date, datetime, timezone
from unittest.mock import AsyncMock, MagicMock

import pytest
from httpx import ASGITransport, AsyncClient

from app.core.security.security_context import get_current_user
from app.db.session import get_db
from app.models.Projeto import TipoContrato
from main import app


class FakeUser:
    def __init__(self, id=1):
        self.id = id
        self.nome = "Test"
        self.sobrenome = "User"
        self.email = "test@test.com"


@pytest.fixture(autouse=True)
def override_auth():
    app.dependency_overrides[get_current_user] = lambda: FakeUser(id=1)
    yield
    app.dependency_overrides.clear()


@pytest.fixture
def mock_session():
    return AsyncMock()


@pytest.fixture
def client(mock_session):
    async def override_get_db():
        yield mock_session

    app.dependency_overrides[get_db] = override_get_db
    return AsyncClient(transport=ASGITransport(app=app), base_url="http://test")


def make_rows_result(rows):
    result = MagicMock()
    row_objects = []
    for row_dict in rows:
        row_obj = MagicMock()
        for key, val in row_dict.items():
            setattr(row_obj, key, val)
        row_objects.append(row_obj)
    result.all.return_value = row_objects
    return result


def setup_session_execute(mock_session, results_sequence):
    mock_session.execute = AsyncMock(side_effect=results_sequence)


def grouped_row(
    projeto_id=1,
    projeto_nome="Projeto API",
    cliente_id=1,
    cliente_nome="Cliente A",
    tipo_contrato=TipoContrato.por_hora,
    valor=100.0,
    total_minutos=120,
    count_registros=1,
    data_entrega_real=None,
):
    return {
        "projeto_id": projeto_id,
        "projeto_nome": projeto_nome,
        "tipo_contrato": tipo_contrato,
        "valor": valor,
        "data_entrega_real": data_entrega_real,
        "cliente_id": cliente_id,
        "cliente_nome": cliente_nome,
        "total_minutos": total_minutos,
        "count_registros": count_registros,
    }


def registro_row(
    id=1,
    inicio=datetime(2026, 6, 10, 9, 0, tzinfo=timezone.utc),
    fim=datetime(2026, 6, 10, 11, 0, tzinfo=timezone.utc),
    duracao_minutos=120,
    descricao="Implementação",
):
    return {
        "id": id,
        "inicio": inicio,
        "fim": fim,
        "duracao_minutos": duracao_minutos,
        "descricao": descricao,
    }


@pytest.mark.anyio
async def test_relatorio_retorna_422_quando_parametros_ausentes(client):
    response = await client.get("/relatorio")
    assert response.status_code == 422


@pytest.mark.anyio
async def test_relatorio_retorna_422_quando_data_inicio_maior_que_data_fim(client):
    response = await client.get(
        "/relatorio",
        params={"dataInicio": "2026-06-30", "dataFim": "2026-06-01"},
    )
    assert response.status_code == 422
    assert "dataInicio" in response.json()["detail"]


@pytest.mark.anyio
async def test_relatorio_retorna_totais_zerados_quando_sem_dados(client, mock_session):
    setup_session_execute(mock_session, [make_rows_result([])])

    response = await client.get(
        "/relatorio",
        params={"dataInicio": "2026-06-01", "dataFim": "2026-06-30"},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["total_geral_minutos"] == 0
    assert data["total_geral_valor_estimado"] == 0.0
    assert data["total_registros"] == 0
    assert data["total_projetos"] == 0
    assert data["projetos"] == []


@pytest.mark.anyio
async def test_relatorio_por_projeto_calcula_por_hora_e_retorna_registros(client, mock_session):
    setup_session_execute(
        mock_session,
        [
            make_rows_result([
                grouped_row(
                    projeto_id=10,
                    projeto_nome="Projeto Hora",
                    tipo_contrato=TipoContrato.por_hora,
                    valor=150.0,
                    total_minutos=90,
                    count_registros=1,
                )
            ]),
            make_rows_result([
                registro_row(id=99, duracao_minutos=90, descricao="Ajuste fino"),
            ]),
        ],
    )

    response = await client.get(
        "/relatorio",
        params={
            "dataInicio": "2026-06-01",
            "dataFim": "2026-06-30",
            "projetoId": 10,
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["total_geral_minutos"] == 90
    assert data["total_geral_valor_estimado"] == 225.0
    assert data["total_registros"] == 1
    assert data["total_projetos"] == 1
    assert data["projetos"][0]["valor_estimado"] == 225.0
    assert data["projetos"][0]["registros"][0]["id"] == 99
    assert data["projetos"][0]["registros"][0]["descricao"] == "Ajuste fino"


@pytest.mark.anyio
async def test_relatorio_por_cliente_retorna_registros_de_todos_os_projetos(client, mock_session):
    setup_session_execute(
        mock_session,
        [
            make_rows_result([
                grouped_row(
                    projeto_id=1,
                    projeto_nome="Projeto A",
                    cliente_id=7,
                    tipo_contrato=TipoContrato.por_hora,
                    valor=100.0,
                    total_minutos=60,
                    count_registros=1,
                ),
                grouped_row(
                    projeto_id=2,
                    projeto_nome="Projeto B",
                    cliente_id=7,
                    tipo_contrato=TipoContrato.fixo,
                    valor=5000.0,
                    total_minutos=120,
                    count_registros=1,
                    data_entrega_real=date(2030, 1, 1),
                ),
            ]),
            make_rows_result([
                registro_row(id=1, duracao_minutos=60, descricao="Projeto A"),
            ]),
            make_rows_result([
                registro_row(id=2, duracao_minutos=120, descricao="Projeto B"),
            ]),
        ],
    )

    response = await client.get(
        "/relatorio",
        params={
            "dataInicio": "2026-06-01",
            "dataFim": "2026-06-30",
            "clienteId": 7,
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["total_geral_minutos"] == 180
    assert data["total_geral_valor_estimado"] == 5100.0
    assert data["total_registros"] == 2
    assert data["total_projetos"] == 2
    assert [len(projeto["registros"]) for projeto in data["projetos"]] == [1, 1]
    assert data["projetos"][1]["valor_estimado"] == 5000.0
