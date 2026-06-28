"""Testes unitários do RegistroHorasService.

O tempo (`datetime.now`) é fixado via monkeypatch para tornar o cálculo de
duração determinístico. Repositório, sessão e projeto_service são simulados.
"""

from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import pytest
from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.schemas.timer import TimerManualRequest, TimerUpdateRequest
from app.services import registro_horas_service as registro_module
from app.services.registro_horas_service import RegistroHorasService

USUARIO_ID = 42
AGORA = datetime(2026, 6, 22, 12, 0, tzinfo=timezone.utc)


class _AgoraFixo(datetime):
    @classmethod
    def now(cls, tz=None):
        return AGORA


@pytest.fixture
def tempo_fixo(monkeypatch):
    """Congela `datetime.now` do módulo do service em AGORA."""
    monkeypatch.setattr(registro_module, "datetime", _AgoraFixo)
    return AGORA


@pytest.fixture
def service(mock_session, mock_repository, mock_projeto_service) -> RegistroHorasService:
    return RegistroHorasService(
        session=mock_session,
        repository=mock_repository,
        projeto_service=mock_projeto_service,
    )


def _payload_manual(**overrides) -> TimerManualRequest:
    dados = {
        "projeto_id": 2,
        "inicio": datetime(2026, 6, 22, 8, 0, tzinfo=timezone.utc),
        "fim": datetime(2026, 6, 22, 10, 0, tzinfo=timezone.utc),
        "descricao": "Trabalho realizado",
    }
    dados.update(overrides)
    return TimerManualRequest(**dados)


class TestIniciarTimer:
    async def test_inicia_timer_quando_nao_ha_ativo(
        self, service, mock_session, mock_repository, tempo_fixo
    ):
        mock_repository.get_active_timer_by_user.return_value = None
        registro = SimpleNamespace(id=1)
        mock_repository.create.return_value = registro

        resultado = await service.iniciar_timer(USUARIO_ID, projeto_id=3)

        assert resultado is registro
        mock_repository.create.assert_awaited_once_with(
            usuario_id=USUARIO_ID, projeto_id=3, inicio=AGORA
        )
        mock_session.commit.assert_awaited_once()
        mock_session.refresh.assert_awaited_once_with(registro)

    async def test_timer_ativo_existente_lanca_400(self, service, mock_repository):
        mock_repository.get_active_timer_by_user.return_value = SimpleNamespace(id=99)

        with pytest.raises(HTTPException) as exc:
            await service.iniciar_timer(USUARIO_ID, projeto_id=3)

        assert exc.value.status_code == status.HTTP_400_BAD_REQUEST
        mock_repository.create.assert_not_called()

    async def test_projeto_inexistente_propaga_404(
        self, service, mock_repository, mock_projeto_service
    ):
        mock_projeto_service.obter_projeto_por_id.side_effect = HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Projeto não encontrado."
        )

        with pytest.raises(HTTPException) as exc:
            await service.iniciar_timer(USUARIO_ID, projeto_id=999)

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND
        mock_repository.create.assert_not_called()

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository, tempo_fixo
    ):
        mock_repository.get_active_timer_by_user.return_value = None
        mock_repository.create.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.iniciar_timer(USUARIO_ID, projeto_id=3)

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()


class TestObterTimerAtivo:
    async def test_delega_para_o_repositorio(self, service, mock_repository):
        registro = SimpleNamespace(id=1)
        mock_repository.get_active_timer_by_user.return_value = registro

        resultado = await service.obter_timer_ativo(USUARIO_ID)

        assert resultado is registro
        mock_repository.get_active_timer_by_user.assert_awaited_once_with(USUARIO_ID)


class TestListarRegistrosPorProjeto:
    async def test_valida_projeto_e_lista(
        self, service, mock_repository, mock_projeto_service
    ):
        registros = [SimpleNamespace(id=1)]
        mock_repository.list_by_project.return_value = registros

        resultado = await service.listar_registros_por_projeto(USUARIO_ID, 3)

        assert resultado == registros
        mock_projeto_service.obter_projeto_por_id.assert_awaited_once_with(3, USUARIO_ID)
        mock_repository.list_by_project.assert_awaited_once_with(USUARIO_ID, 3)


class TestPararTimer:
    async def test_para_timer_e_calcula_duracao(
        self, service, mock_session, mock_repository, tempo_fixo
    ):
        registro = SimpleNamespace(
            id=1,
            usuario_id=USUARIO_ID,
            inicio=AGORA - timedelta(minutes=90),
            fim=None,
        )
        mock_repository.get_by_id.return_value = registro
        mock_repository.update.return_value = SimpleNamespace(id=1)

        await service.parar_timer(1, USUARIO_ID, "Concluí a tarefa")

        mock_repository.update.assert_awaited_once_with(
            registro,
            fim=AGORA,
            duracao_minutos=90,
            descricao="Concluí a tarefa",
        )
        mock_session.commit.assert_awaited_once()

    async def test_timer_inexistente_lanca_404(self, service, mock_repository):
        mock_repository.get_by_id.return_value = None

        with pytest.raises(HTTPException) as exc:
            await service.parar_timer(1, USUARIO_ID, "desc")

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND

    async def test_timer_de_outro_usuario_lanca_404(self, service, mock_repository):
        mock_repository.get_by_id.return_value = SimpleNamespace(
            id=1, usuario_id=999, fim=None
        )

        with pytest.raises(HTTPException) as exc:
            await service.parar_timer(1, USUARIO_ID, "desc")

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND

    async def test_timer_ja_parado_lanca_400(self, service, mock_repository):
        mock_repository.get_by_id.return_value = SimpleNamespace(
            id=1, usuario_id=USUARIO_ID, fim=AGORA
        )

        with pytest.raises(HTTPException) as exc:
            await service.parar_timer(1, USUARIO_ID, "desc")

        assert exc.value.status_code == status.HTTP_400_BAD_REQUEST

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository, tempo_fixo
    ):
        registro = SimpleNamespace(
            id=1, usuario_id=USUARIO_ID, inicio=AGORA - timedelta(minutes=10), fim=None
        )
        mock_repository.get_by_id.return_value = registro
        mock_repository.update.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.parar_timer(1, USUARIO_ID, "desc")

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()


class TestCriarRegistroManual:
    async def test_cria_registro_com_duracao_calculada(
        self, service, mock_session, mock_repository, mock_projeto_service
    ):
        registro = SimpleNamespace(id=1)
        mock_repository.create.return_value = registro
        payload = _payload_manual()

        resultado = await service.criar_registro_manual(USUARIO_ID, payload)

        assert resultado is registro
        mock_projeto_service.obter_projeto_por_id.assert_awaited_once_with(2, USUARIO_ID)
        mock_repository.create.assert_awaited_once_with(
            usuario_id=USUARIO_ID,
            projeto_id=2,
            inicio=payload.inicio,
            fim=payload.fim,
            duracao_minutos=120,
            descricao="Trabalho realizado",
        )
        mock_session.commit.assert_awaited_once()

    async def test_projeto_inexistente_propaga_404(
        self, service, mock_repository, mock_projeto_service
    ):
        mock_projeto_service.obter_projeto_por_id.side_effect = HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Projeto não encontrado."
        )

        with pytest.raises(HTTPException) as exc:
            await service.criar_registro_manual(USUARIO_ID, _payload_manual())

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND
        mock_repository.create.assert_not_called()

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository
    ):
        mock_repository.create.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.criar_registro_manual(USUARIO_ID, _payload_manual())

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()


class TestAtualizarRegistroManual:
    def _payload_update(self) -> TimerUpdateRequest:
        return TimerUpdateRequest(
            projeto_id=2,
            inicio=datetime(2026, 6, 22, 8, 0, tzinfo=timezone.utc),
            fim=datetime(2026, 6, 22, 11, 0, tzinfo=timezone.utc),
            descricao="Ajuste de horas",
        )

    async def test_atualiza_registro_finalizado(
        self, service, mock_session, mock_repository, mock_projeto_service
    ):
        registro = SimpleNamespace(id=1, usuario_id=USUARIO_ID, fim=AGORA)
        mock_repository.get_by_id.return_value = registro
        mock_repository.update.return_value = SimpleNamespace(id=1)
        payload = self._payload_update()

        await service.atualizar_registro_manual(1, USUARIO_ID, payload)

        mock_projeto_service.obter_projeto_por_id.assert_awaited_once_with(2, USUARIO_ID)
        mock_repository.update.assert_awaited_once_with(
            registro,
            projeto_id=2,
            inicio=payload.inicio,
            fim=payload.fim,
            duracao_minutos=180,
            descricao="Ajuste de horas",
        )
        mock_session.commit.assert_awaited_once()

    async def test_registro_inexistente_lanca_404(self, service, mock_repository):
        mock_repository.get_by_id.return_value = None

        with pytest.raises(HTTPException) as exc:
            await service.atualizar_registro_manual(
                1, USUARIO_ID, self._payload_update()
            )

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND

    async def test_registro_em_andamento_lanca_400(self, service, mock_repository):
        mock_repository.get_by_id.return_value = SimpleNamespace(
            id=1, usuario_id=USUARIO_ID, fim=None
        )

        with pytest.raises(HTTPException) as exc:
            await service.atualizar_registro_manual(
                1, USUARIO_ID, self._payload_update()
            )

        assert exc.value.status_code == status.HTTP_400_BAD_REQUEST

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository
    ):
        mock_repository.get_by_id.return_value = SimpleNamespace(
            id=1, usuario_id=USUARIO_ID, fim=AGORA
        )
        mock_repository.update.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.atualizar_registro_manual(
                1, USUARIO_ID, self._payload_update()
            )

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()


class TestDeletarRegistro:
    async def test_remove_registro_logicamente(
        self, service, mock_session, mock_repository, tempo_fixo
    ):
        registro = SimpleNamespace(id=1, usuario_id=USUARIO_ID)
        mock_repository.get_by_id.return_value = registro

        resultado = await service.deletar_registro(1, USUARIO_ID)

        assert resultado is None
        mock_repository.soft_delete.assert_awaited_once_with(registro, AGORA)
        mock_session.commit.assert_awaited_once()

    async def test_registro_inexistente_lanca_404(self, service, mock_repository):
        mock_repository.get_by_id.return_value = None

        with pytest.raises(HTTPException) as exc:
            await service.deletar_registro(1, USUARIO_ID)

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND
        mock_repository.soft_delete.assert_not_called()

    async def test_registro_de_outro_usuario_lanca_404(self, service, mock_repository):
        mock_repository.get_by_id.return_value = SimpleNamespace(id=1, usuario_id=999)

        with pytest.raises(HTTPException) as exc:
            await service.deletar_registro(1, USUARIO_ID)

        assert exc.value.status_code == status.HTTP_404_NOT_FOUND

    async def test_erro_no_banco_faz_rollback_e_lanca_500(
        self, service, mock_session, mock_repository, tempo_fixo
    ):
        mock_repository.get_by_id.return_value = SimpleNamespace(
            id=1, usuario_id=USUARIO_ID
        )
        mock_repository.soft_delete.side_effect = SQLAlchemyError("falha")

        with pytest.raises(HTTPException) as exc:
            await service.deletar_registro(1, USUARIO_ID)

        assert exc.value.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
        mock_session.rollback.assert_awaited_once()
