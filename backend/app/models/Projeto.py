import enum
from datetime import date
from typing import Optional

from sqlalchemy import ForeignKey, String, Text, Float, Date, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .Base import Base, IdMixin, TimestampMixin


class StatusProjeto(str, enum.Enum):
    planejamento = "planejamento"
    em_andamento = "em_andamento"
    pausado = "pausado"
    concluido = "concluido"
    cancelado = "cancelado"


class TipoContrato(str, enum.Enum):
    fixo = "fixo"
    por_hora = "por_hora"


class Projeto(Base, IdMixin, TimestampMixin):
    __tablename__ = "projetos"

    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False
    )
    cliente_id: Mapped[int] = mapped_column(
        ForeignKey("clientes.id", ondelete="CASCADE"),
        nullable=False
    )
    icone: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True
    )
    nome: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )
    descricao: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )
    repositorio_url: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True
    )
    status: Mapped[StatusProjeto] = mapped_column(
        SAEnum(StatusProjeto, name="status_projeto_enum"),
        default=StatusProjeto.planejamento,
        nullable=False
    )
    tipo_contrato: Mapped[TipoContrato] = mapped_column(
        SAEnum(TipoContrato, name="tipo_contrato_enum"),
        nullable=False
    )


    valor: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )
    link_contrato: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True
    )


    data_inicio: Mapped[Optional[date]] = mapped_column(
        Date, 
        nullable=True
    )
    data_prazo: Mapped[Optional[date]] = mapped_column(
        Date,
        nullable=True
    )
    data_entrega_real: Mapped[Optional[date]] = mapped_column(
        Date,
        nullable=True
    )

    # Relacionamentos
    usuario: Mapped["Usuario"] = relationship(back_populates="projetos")
    cliente: Mapped["Cliente"] = relationship(
        back_populates="projetos"
    )
    registro_horas: Mapped[list["RegistroHoras"]] = relationship(
        "RegistroHoras",
        back_populates="projeto",
        cascade="all, delete-orphan"
    )
    atividades: Mapped[list["Atividade"]] = relationship(
        "Atividade",
        back_populates="projeto",
        cascade="all, delete-orphan",
    )
