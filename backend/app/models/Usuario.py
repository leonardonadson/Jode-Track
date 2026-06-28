from .Base import Base, IdMixin, TimestampMixin
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String

class Usuario(Base, IdMixin, TimestampMixin):
    __tablename__ = "usuarios"
    nome: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )
    sobrenome: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )
    email: Mapped[str] = mapped_column(
        String(255),
        unique=(True),
        index=True,
        nullable=False
    )
    senha_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )


    clientes: Mapped[list["Cliente"]] = relationship(back_populates="usuario")
    projetos: Mapped[list["Projeto"]] = relationship(back_populates="usuario", cascade="all, delete-orphan")
    registro_horas: Mapped[list["RegistroHoras"]] = relationship(
        "RegistroHoras",
        back_populates="usuario",
        cascade="all, delete-orphan"
    )
    atividades: Mapped[list["Atividade"]] = relationship(
        "Atividade",
        back_populates="usuario",
        cascade="all, delete-orphan",
    )
