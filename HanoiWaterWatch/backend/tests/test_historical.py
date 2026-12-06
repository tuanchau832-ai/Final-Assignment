import base64
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pytest
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError

from app.models import Alert, HistoricalClock, Measurement, Notification, Review
from test_admin import login, post
from test_core import client

FIXTURE = Path(__file__).resolve().parents[1] / 'data' / 'du_lieu_nuoc_song_ha_noi.csv'


def upload(raw):
    return {'csv_base64': base64.b64encode(raw).decode()}


def test_archive_import_and_snapshot(client):
    path = '/admin/historical/import'
    body = upload(FIXTURE.read_bytes())
    assert post(client, path + '/dry-run', body).status_code == 401
    assert post(client, path + '/commit', body).status_code == 401
    assert client.get('/api/v1/historical/snapshot').status_code == 401
    login(client, 'reviewer')
    assert post(client, path + '/dry-run', body).status_code == 403
    assert post(client, path + '/commit', body).status_code == 403
    login(client, 'admin')
    empty = client.get('/api/v1/historical/snapshot').json()
    assert empty['revision'] == 0
    dry = post(client, path + '/dry-run', body).json()
    assert (dry['rows'], dry['columns'], dry['duplicates'], dry['status_disagreements']) == (107, 12, 0, 7)
    assert client.get('/api/v1/historical/snapshot').json()['revision'] == 0
    assert post(client, path + '/commit', {**body, 'sha256': 'wrong'}).status_code == 409
    confirmed = {**body, 'sha256': dry['sha256']}
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(lambda _: post(client, path + '/commit', confirmed), range(4)))
    assert {result.status_code for result in results} == {200}
    assert sum(not result.json()['already_imported'] for result in results) == 1
    snapshot = client.get('/api/v1/historical/snapshot').json()
    assert len(snapshot['observations']) == 107 and snapshot['revision'] == 1
    assert all(row['observed_at'] is None for row in snapshot['observations'])
    default = [row for row in snapshot['observations'] if row['replay']]
    assert len(default) == 6 and len({row['period'] for row in default}) == 3
    assert all(row['observed_at'] is None for row in default)
    assert {row['precision'] for row in default} == {'month', 'window'}
    assert len([row for row in snapshot['observations'] if row['mapping'] == 'context']) == 2
    background = [row for row in snapshot['observations'] if 'background_tds' in row['flags']]
    assert len(background) == 3 and all(not row['replay'] for row in background)
    changed = [row for row in background if 'changed_site_label' in row['flags']]
    assert len(changed) == 2 and sum('status_disagreement' in row['flags'] for row in changed) == 1
    assert all(row['station_code'] is None and not row['replay'] for row in changed)
    assert all(row['station_code'] is None for row in snapshot['observations'] if 'Cống Liên Mạc' in row['location'] and row['row'] > 10)
    updates = client.get('/api/v1/historical/updates', params={'cursor': empty['cursor']}).json()
    assert [event['id'] for event in updates['events']] == [1]
    assert updates['events'][0]['observations'] == snapshot['observations']
    with client.app.state.service.DB() as db:
        assert all(not db.scalar(select(func.count()).select_from(model))
                   for model in (Alert, Measurement, Notification, Review))
    login(client, 'admin')
    assert client.get('/api/v1/historical/updates', params={'cursor': empty['cursor']}).status_code == 409


def test_ordered_catch_up_and_cursor_expiration(client):
    login(client, 'admin')
    root = '/api/v1/historical'
    before = client.get(root + '/snapshot').json()
    raw = FIXTURE.read_bytes()
    for value in (b'7.33', b'7.34', b'7.35'):
        variant = raw.replace(b'7.32', value)
        body = upload(variant)
        dry = post(client, '/admin/historical/import/dry-run', body).json()
        assert post(client, '/admin/historical/import/commit', {**body, 'sha256': dry['sha256']}).status_code == 200
    result = client.get(root + '/updates', params={'cursor': before['cursor']}).json()
    assert [event['id'] for event in result['events']] == [1, 2, 3]
    assert not result['has_more']
    assert len({row['id'] for event in result['events'] for row in event['observations']}) == 321
    assert client.get(root + '/updates', params={'cursor': result['cursor']}).json()['events'] == []
    assert 'no-store' in client.get(root + '/snapshot').headers['cache-control']
    with client.app.state.service.DB.begin() as db:
        db.get(HistoricalClock, 1).revision = 101
    assert client.get(root + '/updates', params={'cursor': before['cursor']}).status_code == 409
    assert client.get(root + '/updates', params={'cursor': before['cursor'].split(':')[0] + ':100'}).status_code == 409


def test_publication_rolls_back_all_rows_and_revision(client):
    from app.historical import parse, publish

    login(client, 'admin')
    summary, records = parse(FIXTURE.read_bytes())
    service = client.app.state.service
    with pytest.raises(IntegrityError):
        publish(service, 'admin', summary, [*records, records[0]])
    snapshot = client.get('/api/v1/historical/snapshot').json()
    assert snapshot['revision'] == 0 and snapshot['observations'] == []
    assert publish(service, 'admin', summary, records)['revision'] == 1


def test_parse_missing_and_exact_time():
    import csv
    import io
    from app.historical import parse

    lines = list(csv.reader(io.StringIO(FIXTURE.read_text(encoding='utf-8-sig'))))
    row = lines[9]
    row[1] = '2024-04-02T12:03:00+07:00'
    row[5] = row[10] = ''
    row[2] = '8.0'
    file = io.StringIO()
    csv.writer(file).writerows([lines[0], row, row])
    summary, (record,) = parse(file.getvalue().encode('utf-8-sig'))
    assert summary['duplicates'] == 1
    assert record['observed_at'] == '2024-04-02T05:03:00.000Z'
    assert record['values']['tds'] is None and record['units']['tds'] == 'ppm'
    assert {'missing_tds', 'display_mismatch_ph'} <= set(record['flags'])
