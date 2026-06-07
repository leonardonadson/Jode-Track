import bcrypt


def get_password_hash(password: str) -> str:
    """Recebe a senha em texto puro e retorna o hash bcrypt."""
    senha_bytes = password.encode("utf-8")
    salt = bcrypt.gensalt()
    hash_gerado = bcrypt.hashpw(senha_bytes, salt)
    return hash_gerado.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifica se a senha em texto puro corresponde ao hash armazenado."""
    senha_bytes = plain_password.encode("utf-8")
    hash_bytes = hashed_password.encode("utf-8")
    return bcrypt.checkpw(senha_bytes, hash_bytes)
