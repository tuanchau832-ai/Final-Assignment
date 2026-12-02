import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.service import Service


TLS_DATABASE = 'postgresql://role:example@db.example.test/postgres?sslmode=verify-full'


@pytest.mark.parametrize(('database_url', 'settings', 'error'), [
    ('sqlite:///local.db', {}, 'DATABASE_URL'),
    ('postgresql://role:example@db.example.test/postgres?sslmode=require', {}, 'DATABASE_URL'),
    (TLS_DATABASE, {'COOKIE_SECURE': 'false'}, 'COOKIE_SECURE'),
    (TLS_DATABASE, {'DEMO_MODE': 'true'}, 'DEMO_MODE'),
    (TLS_DATABASE, {'REPLAY_TLH_ENABLED': 'true'}, 'REPLAY_TLH_ENABLED'),
])
def test_production_rejects_unsafe_startup(monkeypatch, database_url, settings, error):
    for key, value in {'APP_ENV': 'production', 'COOKIE_SECURE': 'true',
                       'DEMO_MODE': 'false', 'REPLAY_TLH_ENABLED': 'false', **settings}.items():
        monkeypatch.setenv(key, value)
    with pytest.raises(RuntimeError, match=error):
        create_app(database_url, testing=True)


def test_production_checks_schema_without_seeding(monkeypatch):
    checks = []
    monkeypatch.setenv('APP_ENV', 'production')
    monkeypatch.setenv('COOKIE_SECURE', 'true')
    monkeypatch.setenv('DEMO_MODE', 'false')
    monkeypatch.setenv('REPLAY_TLH_ENABLED', 'false')
    monkeypatch.setattr('app.main.require_migrated_schema', lambda engine: checks.append(engine))

    def unexpected_seed(self):
        pytest.fail('Production startup attempted to seed the database.')

    monkeypatch.setattr(Service, 'seed', unexpected_seed)
    app = create_app(TLS_DATABASE, testing=True)
    with TestClient(app) as client:
        assert client.get('/api/v1/meta').status_code == 200
    assert checks == [app.state.service.engine]
