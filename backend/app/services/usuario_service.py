from typing import Annotated

from fastapi import HTTPException, Depends, status
from sqlalchemy.exc import SQLAlchemyError

from app.core.security.pwd_utils import get_password_hash, verify_password
from app.core.security.jwt_utils import create_access_token
from app.db.session import SessionDep
from app.models.Usuario import Usuario
from app.repositories.usuario_repository import UsuarioRepositoryDep
from app.schemas.token import Token
from app.schemas.usuario import UsuarioCreate


class UsuarioService:
    def __init__(self, session: SessionDep, repository: UsuarioRepositoryDep):
        self.session = session
        self.repository = repository

    # ------------------------------------------------------------------
    # Registro
    # ------------------------------------------------------------------

    async def registrar_usuario(self, novo_usuario: UsuarioCreate) -> Usuario:
        """Cria um novo usuário com a senha já hasheada no banco."""

        if await self.repository.existe_por_email(novo_usuario.email):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Este e-mail já está cadastrado no sistema.",
            )

        usuario_dict = novo_usuario.model_dump()
        senha_plana = usuario_dict.pop("senha")

        usuario_dict["senha_hash"] = get_password_hash(senha_plana)

        db_usuario = Usuario(**usuario_dict)

        try:
            usuario_criado = await self.repository.criar(db_usuario)
            await self.session.commit()
            await self.session.refresh(usuario_criado)
            return usuario_criado
        except SQLAlchemyError:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Falha ao adicionar o novo usuário no banco de dados.",
            )
    
    async def autenticar_usuario(self, email: str, senha_plana: str) -> Token:
        """Valida credenciais e retorna um JWT em caso de sucesso."""

        _credenciais_invalidas = HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-mail ou senha incorretos.",
            headers={"WWW-Authenticate": "Bearer"},
        )

        usuario = await self.obter_por_email(email)

        if not usuario or not verify_password(senha_plana, usuario.senha_hash):
            raise _credenciais_invalidas

        token = create_access_token(data={"sub": usuario.email})
        return Token(access_token=token)

    async def obter_por_email(self, email: str) -> Usuario | None:
        return await self.repository.obter_por_email(email)



UsuarioServiceDep = Annotated[UsuarioService, Depends()]
