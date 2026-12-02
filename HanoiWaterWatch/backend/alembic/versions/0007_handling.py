"""Store the administrator's handling status for pollution episodes."""
from alembic import op
from app.models import AlertHandling
revision = '0007_handling'
down_revision = '0006_admin'
branch_labels = None
depends_on = None
def upgrade():
    AlertHandling.__table__.create(bind=op.get_bind(), checkfirst=True)
def downgrade():
    raise RuntimeError('Forward-only project migration')
