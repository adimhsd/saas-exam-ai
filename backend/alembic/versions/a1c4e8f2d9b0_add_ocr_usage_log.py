"""add_ocr_usage_log

Revision ID: a1c4e8f2d9b0
Revises: 9b727261c206
Create Date: 2026-12-04 19:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a1c4e8f2d9b0'
down_revision: Union[str, Sequence[str], None] = '9b727261c206'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        'ocr_usage_log',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('submission_id', sa.Integer(), nullable=True, comment='Referensi ke submission terkait (dipertahankan null jika submission di-reset)'),
        sa.Column('ujian_id', sa.Integer(), nullable=True, comment='Referensi ke ujian terkait'),
        sa.Column('mode', sa.String(length=20), nullable=False, comment='Mode OCR Datalab: lite | fast | balanced | accurate'),
        sa.Column('pages', sa.Integer(), nullable=False, comment='Jumlah halaman PDF yang diproses'),
        sa.Column('cost_usd', sa.Numeric(precision=10, scale=6), nullable=False, comment='Biaya aktual dalam USD dari cost_breakdown Datalab'),
        sa.Column('status', sa.String(length=30), nullable=False, comment='Status OCR: SUCCESS | CREDITS_EXHAUSTED | FAILED'),
        sa.Column('duration_ms', sa.Integer(), nullable=True, comment='Durasi eksekusi OCR dalam milidetik'),
        sa.Column('error_message', sa.Text(), nullable=True, comment='Pesan error jika OCR gagal atau kredit habis'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['submission_id'], ['submission.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['ujian_id'], ['ujian.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_ocr_usage_log_created_at', 'ocr_usage_log', ['created_at'], unique=False)


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index('ix_ocr_usage_log_created_at', table_name='ocr_usage_log')
    op.drop_table('ocr_usage_log')
