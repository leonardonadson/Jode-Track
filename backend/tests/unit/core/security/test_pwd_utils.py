"""Testes unitários para o hashing de senhas (bcrypt)."""

from app.core.security.pwd_utils import get_password_hash, verify_password


class TestGetPasswordHash:
    def test_retorna_hash_diferente_da_senha_original(self):
        senha = "SenhaForte123"

        hash_gerado = get_password_hash(senha)

        assert hash_gerado != senha

    def test_retorna_string_no_formato_bcrypt(self):
        hash_gerado = get_password_hash("SenhaForte123")

        assert hash_gerado.startswith(("$2a$", "$2b$", "$2y$"))

    def test_mesma_senha_gera_hashes_diferentes_por_causa_do_salt(self):
        senha = "SenhaForte123"

        primeiro = get_password_hash(senha)
        segundo = get_password_hash(senha)

        assert primeiro != segundo


class TestVerifyPassword:
    def test_retorna_true_para_senha_correta(self):
        senha = "SenhaForte123"
        hash_gerado = get_password_hash(senha)

        assert verify_password(senha, hash_gerado) is True

    def test_retorna_false_para_senha_incorreta(self):
        hash_gerado = get_password_hash("SenhaForte123")

        assert verify_password("SenhaErrada999", hash_gerado) is False

    def test_diferencia_maiusculas_e_minusculas(self):
        hash_gerado = get_password_hash("SenhaForte123")

        assert verify_password("senhaforte123", hash_gerado) is False
