from .Base import Base, IdMixin, TimestampMixin
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey, UniqueConstraint

class Cliente(Base, IdMixin, TimestampMixin):
    __tablename__ = "clientes"

    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id",ondelete="CASCADE"),
        nullable=False
    )
    nome: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )
    cnpj: Mapped[str] = mapped_column(
        String(14),
        nullable=True
    )
    contato: Mapped[str] = mapped_column(
        String(100),
        nullable=True
    )
    link_arquivos: Mapped[str] = mapped_column(
        String(512),
        nullable=True
    )
    usuario: Mapped["Usuario"] = relationship(back_populates="clientes")

    """garante unicidade no cadastro do usuário"""
    __table_args__ = (
        UniqueConstraint("usuario_id", "nome", name="cliente_nome"),
        UniqueConstraint("usuario_id", "cnpj", name="cliente_cnpj")
    )

    projetos: Mapped[list["Projeto"]] = relationship(back_populates="cliente", cascade="all, delete-orphan")