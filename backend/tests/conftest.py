"""Configuração compartilhada da suíte de testes.

As variáveis de ambiente são definidas no topo do módulo, ANTES de qualquer
import da aplicação, porque `app.core.config.config` instancia `Settings()` no
momento do import e exige `SECRET_KEY`. O conftest é importado pelo pytest antes
dos módulos de teste, garantindo a ordem correta.
"""

import os

os.environ.setdefault(
    "SECRET_KEY", "test-secret-key-please-change-0123456789abcdef"
)
os.environ.setdefault("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
os.environ.setdefault(
    "DATABASE_URL", "postgresql+asyncpg://test:test@localhost:5432/testdb"
)
os.environ.setdefault("DB_SCHEMA", "public")
os.environ.setdefault("CORS_ORIGIN", "http://localhost:5173")

from unittest.mock import AsyncMock

import pytest

import app.models.Usuario
import app.models.Cliente
import app.models.Projeto
import app.models.RegistroHoras


@pytest.fixture
def mock_session() -> AsyncMock:
    """Sessão async simulada: commit/rollback/refresh são awaitables no-op."""
    return AsyncMock()


@pytest.fixture
def mock_repository() -> AsyncMock:
    """Repositório async genérico simulado (cada método é um AsyncMock)."""
    return AsyncMock()


@pytest.fixture
def mock_cliente_service() -> AsyncMock:
    """ClienteService simulado, usado como dependência do ProjetoService."""
    return AsyncMock()


@pytest.fixture
def mock_projeto_service() -> AsyncMock:
    """ProjetoService simulado, usado como dependência do RegistroHorasService."""
    return AsyncMock()
