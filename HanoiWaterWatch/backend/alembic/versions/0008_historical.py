"""Archive historical water observations outside operational telemetry."""
from alembic import op

from app.models import HistoricalClock, HistoricalImport, HistoricalObservation

revision = '0008_historical'
down_revision = '0007_handling'
branch_labels = None
depends_on = None


def upgrade():
    bind = op.get_bind()
    for model in (HistoricalClock, HistoricalImport, HistoricalObservation):
        table = model.__table__
        table.create(bind=bind, checkfirst=True)
        if bind.dialect.name == 'postgresql':
            op.execute(f'ALTER TABLE {table.name} ENABLE ROW LEVEL SECURITY')
            # The installation guide also supports creating the API role after migration.
            runtime = "current_user = 'hww_runtime'"
            op.execute(f'CREATE POLICY hww_runtime_archive ON {table.name} USING ({runtime}) WITH CHECK ({runtime})')


def downgrade():
    raise RuntimeError('Forward-only project migration')
