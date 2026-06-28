"""cria tabela atividades

Revision ID: 9b2c7a1d4e6f
Revises: e7d083825996
Create Date: 2026-06-28 19:20:29.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "9b2c7a1d4e6f"
down_revision: Union[str, Sequence[str], None] = "e7d083825996"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


status_atividade_enum = sa.Enum(
    "a_fazer",
    "fazendo",
    "feito",
    name="status_atividade_enum",
)


def upgrade() -> None:
    """Upgrade schema."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)

    if "atividades" not in inspector.get_table_names():
        op.create_table(
            "atividades",
            sa.Column("usuario_id", sa.Integer(), nullable=False),
            sa.Column("projeto_id", sa.Integer(), nullable=True),
            sa.Column("nome", sa.String(length=200), nullable=False),
            sa.Column("descricao", sa.Text(), nullable=False),
            sa.Column("status", status_atividade_enum, nullable=False),
            sa.Column("data_entrega", sa.Date(), nullable=True),
            sa.Column("deletado_em", sa.DateTime(timezone=True), nullable=True),
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("criado_em", sa.DateTime(timezone=True), nullable=False),
            sa.Column("atualizado_em", sa.DateTime(timezone=True), nullable=False),
            sa.ForeignKeyConstraint(["projeto_id"], ["projetos.id"], ondelete="SET NULL"),
            sa.ForeignKeyConstraint(["usuario_id"], ["usuarios.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )

    registro_horas_columns = {
        column["name"] for column in inspector.get_columns("registro_horas")
    }
    if "atividade_id" not in registro_horas_columns:
        op.add_column(
            "registro_horas",
            sa.Column("atividade_id", sa.Integer(), nullable=True),
        )

    if bind.dialect.name != "sqlite":
        op.create_foreign_key(
            "fk_registro_horas_atividade_id_atividades",
            "registro_horas",
            "atividades",
            ["atividade_id"],
            ["id"],
            ondelete="SET NULL",
        )


def downgrade() -> None:
    """Downgrade schema."""
    bind = op.get_bind()

    if bind.dialect.name == "sqlite":
        with op.batch_alter_table("registro_horas") as batch_op:
            batch_op.drop_column("atividade_id")
    else:
        op.drop_constraint(
            "fk_registro_horas_atividade_id_atividades",
            "registro_horas",
            type_="foreignkey",
        )
        op.drop_column("registro_horas", "atividade_id")

    op.drop_table("atividades")

    if bind.dialect.name == "postgresql":
        status_atividade_enum.drop(bind, checkfirst=True)
