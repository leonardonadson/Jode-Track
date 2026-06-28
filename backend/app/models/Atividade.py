from __future__ import annotations

import enum
from datetime import date, datetime

from sqlalchemy import Date, DateTime, Enum as SAEnum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .Base import Base, IdMixin, TimestampMixin


class StatusAtividade(str, enum.Enum):
    a_fazer = "A_FAZER"
    fazendo = "FAZENDO"
    feito = "FEITO"


class Atividade(Base, IdMixin, TimestampMixin):
    __tablename__ = "atividades"

    usuario_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
    )

    projeto_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("projetos.id", ondelete="SET NULL"),
        nullable=True,
    )

    nome: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    descricao: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    status: Mapped[StatusAtividade] = mapped_column(
        SAEnum(StatusAtividade, name="status_atividade_enum"),
        default=StatusAtividade.a_fazer,
        nullable=False,
    )

    data_entrega: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
    )

    deletado_em: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        default=None,
    )

    # Relacionamentos
    usuario: Mapped["Usuario"] = relationship(back_populates="atividades")
    projeto: Mapped["Projeto"] = relationship(back_populates="atividades")
    registro_horas: Mapped[list["RegistroHoras"]] = relationship(
        "RegistroHoras",
        back_populates="atividade",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        return f"<Atividade id={self.id} nome='{self.nome}' status={self.status}>"
