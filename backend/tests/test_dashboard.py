"""
Testes automatizados para o endpoint GET /dashboard/resumo.
Usa dependency_overrides do FastAPI para injetar mocks.
"""
import pytest
from datetime import datetime, timezone, date
from unittest.mock import AsyncMock, MagicMock

from httpx import AsyncClient, ASGITransport

from main import app
from app.db.session import get_db
from app.core.security.security_context import get_current_user
from app.models.Projeto import TipoContrato


# ──────────── Fixtures ────────────

class FakeUser:
    """Simula um objeto Usuario retornado pelo get_current_user."""
    def __init__(self, id=1):
        self.id = id
        self.nome = "Test"
        self.sobrenome = "User"
        self.email = "test@test.com"


@pytest.fixture(autouse=True)
def override_auth():
    """Sobrescreve a dependência de autenticação para todos os testes."""
    app.dependency_overrides[get_current_user] = lambda: FakeUser(id=1)
    yield
    app.dependency_overrides.clear()


@pytest.fixture
def mock_session():
    """Cria uma sessão mock assíncrona."""
    session = AsyncMock()
    return session


@pytest.fixture
def client(mock_session):
    """Sobrescreve get_db para retornar a sessão mock."""
    async def override_get_db():
        yield mock_session

    app.dependency_overrides[get_db] = override_get_db
    return AsyncClient(transport=ASGITransport(app=app), base_url="http://test")


# ──────────── Helpers ────────────

def make_scalar_result(value):
    """Cria um mock de resultado que retorna um escalar."""
    result = MagicMock()
    result.scalar.return_value = value
    return result


def make_rows_result(rows):
    """Cria um mock de resultado que retorna rows via .all()."""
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
    """
    Configura o mock_session.execute para retornar uma sequência de resultados.
    Cada chamada a execute retornará o próximo resultado da lista.
    """
    mock_session.execute = AsyncMock(side_effect=results_sequence)


# ──────────── Testes de Validação de Parâmetros ────────────

@pytest.mark.anyio
async def test_retorna_400_quando_data_inicio_maior_que_data_fim(client):
    """dataInicio > dataFim deve retornar 400."""
    response = await client.get(
        "/dashboard/resumo",
        params={"dataInicio": "2026-06-30", "dataFim": "2026-06-01"}
    )
    assert response.status_code == 400
    assert "data inicial" in response.json()["detail"].lower() or "dataInicio" in response.json()["detail"]


@pytest.mark.anyio
async def test_retorna_422_quando_parametros_ausentes(client):
    """Parâmetros obrigatórios ausentes devem retornar 422 (validação do FastAPI)."""
    response = await client.get("/dashboard/resumo")
    assert response.status_code == 422


@pytest.mark.anyio
async def test_retorna_422_quando_formato_data_invalido(client):
    """Formato de data inválido deve retornar 422."""
    response = await client.get(
        "/dashboard/resumo",
        params={"dataInicio": "invalido", "dataFim": "2026-06-30"}
    )
    assert response.status_code == 422


# ──────────── Teste de Autenticação ────────────

@pytest.mark.anyio
async def test_retorna_401_sem_autenticacao(mock_session):
    """Sem token de autenticação deve retornar 401."""
    # Remove o override de auth para este teste
    app.dependency_overrides.clear()

    async def override_get_db():
        yield mock_session

    app.dependency_overrides[get_db] = override_get_db

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get(
            "/dashboard/resumo",
            params={"dataInicio": "2026-06-01", "dataFim": "2026-06-30"}
        )
    assert response.status_code == 401


# ──────────── Teste com Dados Vazios (Edge Case) ────────────

@pytest.mark.anyio
async def test_retorna_zeros_e_listas_vazias_quando_sem_dados(client, mock_session):
    """Quando não há registros no período, retorna zeros e arrays vazios."""
    setup_session_execute(mock_session, [
        make_scalar_result(None),      # total_minutos → 0
        make_scalar_result(None),      # projetos_ativos → 0
        make_scalar_result(None),      # clientes_atendidos → 0
        make_rows_result([]),          # top_projetos → []
        make_rows_result([]),          # ultimos_registros → []
        make_rows_result([]),          # dados_para_calculo_valor → []
    ])

    response = await client.get(
        "/dashboard/resumo",
        params={"dataInicio": "2026-06-01", "dataFim": "2026-06-30"}
    )
    assert response.status_code == 200

    data = response.json()
    assert data["total_minutos"] == 0
    assert data["total_valor_estimado"] == 0.0
    assert data["projetos_ativos"] == 0
    assert data["clientes_atendidos"] == 0
    assert data["top_projetos"] == []
    assert data["ultimos_registros"] == []


# ──────────── Teste de Cálculo de Valor por Hora ────────────

@pytest.mark.anyio
async def test_calculo_valor_estimado_por_hora(client, mock_session):
    """Projeto por_hora: valor * (minutos / 60)."""
    setup_session_execute(mock_session, [
        make_scalar_result(120),       # total_minutos = 120
        make_scalar_result(1),         # projetos_ativos = 1
        make_scalar_result(1),         # clientes_atendidos = 1
        make_rows_result([{"nome": "Projeto A", "minutos": 120}]),
        make_rows_result([]),          # ultimos_registros
        make_rows_result([{            # dados_para_calculo_valor
            "id": 1,
            "tipo_contrato": TipoContrato.por_hora,
            "valor": 100.0,
            "minutos_alocados_no_projeto": 120
        }]),
    ])

    response = await client.get(
        "/dashboard/resumo",
        params={"dataInicio": "2026-06-01", "dataFim": "2026-06-30"}
    )
    assert response.status_code == 200

    data = response.json()
    assert data["total_minutos"] == 120
    # 100 * (120 / 60) = 200.0
    assert data["total_valor_estimado"] == 200.0


# ──────────── Teste de Cálculo de Valor Fixo ────────────

@pytest.mark.anyio
async def test_calculo_valor_estimado_fixo(client, mock_session):
    """Projeto fixo: valor cheio do projeto (somado uma única vez)."""
    setup_session_execute(mock_session, [
        make_scalar_result(300),       # total_minutos = 300
        make_scalar_result(1),         # projetos_ativos = 1
        make_scalar_result(1),         # clientes_atendidos = 1
        make_rows_result([{"nome": "Projeto Fixo", "minutos": 300}]),
        make_rows_result([]),          # ultimos_registros
        make_rows_result([{            # dados_para_calculo_valor
            "id": 2,
            "tipo_contrato": TipoContrato.fixo,
            "valor": 5000.0,
            "minutos_alocados_no_projeto": 300
        }]),
    ])

    response = await client.get(
        "/dashboard/resumo",
        params={"dataInicio": "2026-06-01", "dataFim": "2026-06-30"}
    )
    assert response.status_code == 200

    data = response.json()
    # Fixo: soma o valor cheio uma vez → 5000.0
    assert data["total_valor_estimado"] == 5000.0


# ──────────── Teste de Cálculo Misto ────────────

@pytest.mark.anyio
async def test_calculo_valor_estimado_misto(client, mock_session):
    """Combina projetos por_hora e fixo no mesmo período."""
    setup_session_execute(mock_session, [
        make_scalar_result(180),       # total_minutos
        make_scalar_result(2),         # projetos_ativos
        make_scalar_result(2),         # clientes_atendidos
        make_rows_result([
            {"nome": "Projeto Fixo", "minutos": 120},
            {"nome": "Projeto Hora", "minutos": 60},
        ]),
        make_rows_result([]),          # ultimos_registros
        make_rows_result([
            {
                "id": 1,
                "tipo_contrato": TipoContrato.fixo,
                "valor": 3000.0,
                "minutos_alocados_no_projeto": 120
            },
            {
                "id": 2,
                "tipo_contrato": TipoContrato.por_hora,
                "valor": 150.0,
                "minutos_alocados_no_projeto": 60
            },
        ]),
    ])

    response = await client.get(
        "/dashboard/resumo",
        params={"dataInicio": "2026-06-01", "dataFim": "2026-06-30"}
    )
    assert response.status_code == 200

    data = response.json()
    # fixo: 3000.0 + por_hora: 150 * (60/60) = 150 → total = 3150.0
    assert data["total_valor_estimado"] == 3150.0


# ──────────── Teste de Descrição Nula ────────────

@pytest.mark.anyio
async def test_descricao_nula_retorna_string_vazia(client, mock_session):
    """Quando descricao é None, deve retornar string vazia."""
    dt = datetime(2026, 6, 15, 10, 0, 0, tzinfo=timezone.utc)
    setup_session_execute(mock_session, [
        make_scalar_result(60),        # total_minutos
        make_scalar_result(1),         # projetos_ativos
        make_scalar_result(1),         # clientes_atendidos
        make_rows_result([{"nome": "Proj", "minutos": 60}]),
        make_rows_result([{            # ultimos_registros com descricao None
            "id": 1,
            "descricao": None,
            "minutos": 60,
            "projeto": "Proj",
            "data": dt,
        }]),
        make_rows_result([{            # dados para cálculo
            "id": 1,
            "tipo_contrato": TipoContrato.por_hora,
            "valor": 50.0,
            "minutos_alocados_no_projeto": 60,
        }]),
    ])

    response = await client.get(
        "/dashboard/resumo",
        params={"dataInicio": "2026-06-01", "dataFim": "2026-06-30"}
    )
    assert response.status_code == 200

    data = response.json()
    assert data["ultimos_registros"][0]["descricao"] == ""


# ──────────── Teste de Formato de Resposta Completo ────────────

@pytest.mark.anyio
async def test_formato_resposta_completo(client, mock_session):
    """Valida que todos os campos do contrato estão presentes e tipados."""
    dt = datetime(2026, 6, 17, 20, 0, 0, tzinfo=timezone.utc)
    setup_session_execute(mock_session, [
        make_scalar_result(2730),
        make_scalar_result(4),
        make_scalar_result(3),
        make_rows_result([
            {"nome": "App de Delivery Mobile", "minutos": 1200},
            {"nome": "Outro Projeto", "minutos": 500},
        ]),
        make_rows_result([{
            "id": 1,
            "descricao": "Implementação da API de pagamentos",
            "minutos": 120,
            "projeto": "App de Delivery Mobile",
            "data": dt,
        }]),
        make_rows_result([{
            "id": 10,
            "tipo_contrato": TipoContrato.por_hora,
            "valor": 50.0,
            "minutos_alocados_no_projeto": 2730,
        }]),
    ])

    response = await client.get(
        "/dashboard/resumo",
        params={"dataInicio": "2026-06-01", "dataFim": "2026-06-30"}
    )
    assert response.status_code == 200

    data = response.json()

    # Verifica presença de todos os campos do contrato
    assert "total_minutos" in data
    assert "total_valor_estimado" in data
    assert "projetos_ativos" in data
    assert "clientes_atendidos" in data
    assert "top_projetos" in data
    assert "ultimos_registros" in data

    # Tipos corretos
    assert isinstance(data["total_minutos"], int)
    assert isinstance(data["total_valor_estimado"], (int, float))
    assert isinstance(data["projetos_ativos"], int)
    assert isinstance(data["clientes_atendidos"], int)
    assert isinstance(data["top_projetos"], list)
    assert isinstance(data["ultimos_registros"], list)

    # Estrutura top_projetos
    tp = data["top_projetos"][0]
    assert "nome" in tp
    assert "minutos" in tp

    # Estrutura ultimos_registros
    ur = data["ultimos_registros"][0]
    assert "id" in ur
    assert "descricao" in ur
    assert "minutos" in ur
    assert "projeto" in ur
    assert "data" in ur


# ──────────── Teste de Datas Iguais (Edge Case Válido) ────────────

@pytest.mark.anyio
async def test_datas_iguais_e_valido(client, mock_session):
    """dataInicio == dataFim é um cenário válido (consultar um único dia)."""
    setup_session_execute(mock_session, [
        make_scalar_result(0),
        make_scalar_result(0),
        make_scalar_result(0),
        make_rows_result([]),
        make_rows_result([]),
        make_rows_result([]),
    ])

    response = await client.get(
        "/dashboard/resumo",
        params={"dataInicio": "2026-06-15", "dataFim": "2026-06-15"}
    )
    assert response.status_code == 200
