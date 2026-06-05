from typing import Annotated
from fastapi import HTTPException, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import SQLAlchemyError
from app.schemas.usuario import UsuarioCreate
from app.repositories.usuario_repository import UsuarioRepository
from app.db.session import get_db
from app.models.Usuario import Usuario

SessionDep = Annotated[AsyncSession, Depends(get_db)]
UsuarioRepositoryDep = Annotated[UsuarioRepository, Depends()]

class UsuarioService:
    def __init__(self, session: SessionDep, repository: UsuarioRepositoryDep):
        self.session = session
        self.repository = repository

    async def registrar_usuario(self, novo_usuario: UsuarioCreate) -> Usuario:
        email_existente = await self.repository.obter_por_email(novo_usuario.email)
        if email_existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, 
                detail="Este e-mail já está cadastrado no sistema."
            )
        
        usuario_dict = novo_usuario.model_dump()
        senha_plana = usuario_dict.pop("senha")
        
        # Como a encryptação será feita em outra issue, estamos guardando direto por agora
        usuario_dict["senha_hash"] = senha_plana
        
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
                detail="Falha ao adicionar o novo usuário no banco de dados."
            )
