from alembic.migration import MigrationContext
from alembic.script import ScriptDirectory
from sqlalchemy.engine import make_url
from sqlalchemy.exc import ArgumentError

from .service import ROOT


def require_production_database(database_url):
    message = 'Production DATABASE_URL must point to PostgreSQL with sslmode=verify-full.'
    if not database_url:
        raise RuntimeError(message)
    try:
        url = make_url(database_url)
    except ArgumentError:
        raise RuntimeError(message) from None
    if url.get_backend_name() != 'postgresql' or not url.host or url.query.get('sslmode') != 'verify-full':
        raise RuntimeError(message)


def require_migrated_schema(engine):
    expected = set(ScriptDirectory(str(ROOT / 'backend' / 'alembic')).get_heads())
    with engine.connect() as connection:
        actual = set(MigrationContext.configure(connection).get_current_heads())
    if actual != expected:
        raise RuntimeError('Run Alembic upgrade head against the production database before starting the API.')
