from typing import Annotated, Optional
import jwt
from fastapi import Depends, HTTPException, status, Cookie, Request
from fastapi.security import OAuth2PasswordBearer

from app.core.config.config import settings
from app.core.security.jwt_utils import ALGORITHM
from app.models import Usuario
from app.services.usuario_service import UsuarioServiceDep

class OAuth2PasswordBearerCookie(OAuth2PasswordBearer):
    async def __call__(self, request: Request) -> Optional[str]:
        access_token = request.cookies.get("access_token")

        if access_token:
            return access_token
        
        try:
            return await super().__call__(request)
        except HTTPException:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Não autorizado"
            )

oauth2_scheme = OAuth2PasswordBearerCookie(tokenUrl="/auth/login")

async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    usuario_service: UsuarioServiceDep
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciais inválidas ou token expirado.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[ALGORITHM],
        )

        email: str | None = payload.get("sub")
        if email is None:
            raise credentials_exception

    except jwt.InvalidTokenError:
        raise credentials_exception

    usuario = await usuario_service.obter_por_email(email)

    if usuario is None:
        raise credentials_exception

    return usuario


CurrentUserDep = Annotated[Usuario, Depends(get_current_user)]
