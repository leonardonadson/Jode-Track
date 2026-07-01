from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .Base import Base, IdMixin, TimestampMixin


class RegistroHoras(Base, IdMixin, TimestampMixin):
    __tablename__ = "registro_horas"

    usuario_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
    )

    projeto_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("projetos.id", ondelete="CASCADE"),
        nullable=False,
    )

    atividade_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("atividades.id", ondelete="SET NULL"),
        nullable=True,
        default=None,
    )

    inicio: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    fim: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        default=None,
    )

    duracao_minutos: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
        default=None,
    )

    descricao: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
        default=None,
    )

    deletado_em: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        default=None,
    )

    usuario: Mapped["Usuario"] = relationship(
        "Usuario",
        back_populates="registro_horas"
    )

    projeto: Mapped["Projeto"] = relationship(
        "Projeto",
        back_populates="registro_horas",
    )

    atividade: Mapped["Atividade"] = relationship(
        "Atividade",
        back_populates="registro_horas",
    )

    def __repr__(self) -> str:
        status = "em andamento" if self.fim is None else f"{self.duracao_minutos}min"
        return f"<RegistroHoras id={self.id} usuario={self.usuario_id} [{status}]>"
