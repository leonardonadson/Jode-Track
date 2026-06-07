from datetime import datetime, timedelta, timezone
import jwt

from app.core.config.config import settings

ALGORITHM = "HS256"


def create_access_token(data: dict) -> str:
    """
    Cria um JWT assinado com HS256.

    - Copia `data` para não modificar o dicionário original do chamador.
    - Injeta a claim 'exp' com base em ACCESS_TOKEN_EXPIRE_MINUTES.
    - Assina com SECRET_KEY lida do .env via settings.
    """

    payload = data.copy()

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload["exp"] = expire

    return jwt.encode(payload, settings.SECRET_KEY, algorithm=ALGORITHM)
