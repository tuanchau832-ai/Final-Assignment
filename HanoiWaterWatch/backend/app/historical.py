"""Immutable source evidence and ordered archive publication."""
import base64
import binascii
import calendar
import csv
import hashlib
import io
import json
import re
import unicodedata
from collections import Counter
from datetime import date, datetime
from decimal import Decimal, InvalidOperation

from fastapi import Request
from fastapi.responses import JSONResponse
from sqlalchemy import select, update
from sqlalchemy.dialects.postgresql import insert as postgres_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from starlette.concurrency import run_in_threadpool

from .models import HistoricalClock, HistoricalImport, HistoricalObservation, Station
from .service import Problem, stamp

HEADER = (
    'Tên sông & Điểm đại diện trên App', 'Thời gian quan trắc',
    'Độ pH', 'Độ đục', 'Biến trở Oxy DO', 'Biến trở TDS', 'Tình trạng thực tế',
    'pH (Số)', 'Độ đục (Số - NTU)', 'DO (Số - mg/L)', 'TDS (Số - ppm)', 'Theo app',
)
METRICS = (('ph', 'pH'), ('turbidity', 'NTU'), ('do', 'mg/L'), ('tds', 'ppm'))
MAX_BYTES = 1_000_000
CURSOR_WINDOW = 100
PAGE_SIZE = 5
REGISTRY_CODE = 'HWW-TLH-001'
MAPPING_VERSION = 1

# These aliases associate evidence with a river registry entry, not its pin coordinates.
# Everything outside this explicit review stays in the archive without a spatial match.
REVIEWED = {
    'Sông Tô Lịch (Hợp lưu Lừ, Sét, Kim Ngưu) - Đập Thanh Liệt (Thanh Trì)': ('thanh-liet', 'site'),
    'Sông Tô Lịch - Khánh Hà (Thường Tín - trước nhập lưu sông Nhuệ)': ('khanh-ha', 'site'),
    '1. Sông Tô Lịch - Đại diện trục chính nội đô (Hoàng Quốc Việt – Ngã Tư Sở – Cầu Dậu – Đập Thanh Liệt)': ('main-reach', 'context'),
    'Sông Tô Lịch - Điểm NT3 (Hạ lưu trước khi hợp lưu sông Nhuệ)': ('nt3-average', 'context'),
}
APPROVED_PERIODS = ('Đợt 2 Tháng 01/2020', 'Ngày 14 – 15/11/2023', 'Ngày 02 – 03/04/2024')
PENDING = {
    'Sông Tô Lịch - Đập Thanh Liệt (Thanh Trì - kết hợp TDS nền tại trạm)',
    'Sông Tô Lịch - Khánh Hà (Thường Tín - kết hợp TDS nền tại trạm)',
}


def normalized(value):
    return ' '.join(unicodedata.normalize('NFC', value).split()).casefold()


def temporal(period):
    exact = re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})', period)
    if exact:
        at = datetime.fromisoformat(period.replace('Z', '+00:00'))
        return 'instant', at.date().isoformat(), at.date().isoformat(), stamp(at)
    window = re.fullmatch(r'Ngày (\d{1,2})\s*[–-]\s*(\d{1,2})/(\d{2})/(\d{4})', period)
    if window:
        first, last, month, year = map(int, window.groups())
        return 'window', date(year, month, first).isoformat(), date(year, month, last).isoformat(), None
    month_label = re.fullmatch(r'(?:Đợt \d+ )?Tháng (\d{2})/(\d{4})', period, re.IGNORECASE)
    if month_label:
        month, year = map(int, month_label.groups())
        return 'month', date(year, month, 1).isoformat(), date(year, month, calendar.monthrange(year, month)[1]).isoformat(), None
    years = re.fullmatch(r'(Chuỗi|Ghép nối|Trung bình) (\d{4})\s*[–-]\s*(\d{4})', period)
    if years:
        label, first, last = years.groups()
        precision = {'Chuỗi': 'series', 'Ghép nối': 'composite', 'Trung bình': 'average'}[label]
        return precision, first + '-01-01', last + '-12-31', None
    return ('composite' if '&' in period else 'unknown'), None, None, None


def decimal(value):
    try:
        number = Decimal(value.strip().replace(',', '.'))
        return number if number.is_finite() and abs(number) <= Decimal('1e12') else None
    except InvalidOperation:
        return None


def parse(raw):
    digest = hashlib.sha256(raw).hexdigest()
    try:
        reader = csv.reader(io.StringIO(raw.decode('utf-8-sig'), newline=''), strict=True)
        header = next(reader, ())
        if tuple(header) != HEADER:
            raise Problem(422, 'historical_columns', 'Expected the 12 Hanoi water archive columns in source order.')
        rows, records, seen, disagreements = 0, [], set(), 0
        duplicates = 0
        for cells in reader:
            rows += 1
            row_number = rows + 1
            if len(cells) != len(HEADER) or not all(cells[index].strip() for index in (0, 1)):
                raise Problem(422, 'historical_row', f'CSV row {row_number} needs 12 columns, a location and a period.')
            disagreement = normalized(cells[6]) != normalized(cells[11])
            disagreements += disagreement
            fingerprint = tuple(cells)
            if fingerprint in seen:
                duplicates += 1
                continue
            seen.add(fingerprint)
            location, period = cells[:2]
            precision, start, end, observed_at = temporal(period.strip())
            site, mapping = REVIEWED.get(location.strip(), (None, 'unmapped'))
            flags = []
            if disagreement:
                flags.append('status_disagreement')
            if 'tds nền tại trạm' in normalized(location):
                flags.append('background_tds')
            if location.strip() in PENDING:
                flags.append('changed_site_label')
                mapping = 'pending_review'
            if mapping == 'unmapped':
                flags.append('unmapped_location')
            values, units = {}, {}
            for index, (metric, unit) in enumerate(METRICS):
                value = decimal(cells[7 + index])
                display = cells[2 + index].strip()
                match = re.fullmatch(r'([+-]?\d+(?:[.,]\d+)?)\s*(.*)', display)
                if value is None:
                    flags.append(('invalid_' if cells[7 + index].strip() else 'missing_') + metric)
                if display and (not match or decimal(match[1]) != value):
                    flags.append('display_mismatch_' + metric)
                if match and match[2].casefold() != ('' if metric == 'ph' else unit.casefold()):
                    flags.append('display_unit_' + metric)
                units[metric] = unit
                values[metric] = float(value) if value is not None else None
            records.append({
                'id': f'{digest}:{row_number}', 'file_sha256': digest, 'row': row_number,
                'location': location, 'period': period, 'precision': precision,
                'window_start': start, 'window_end': end, 'observed_at': observed_at,
                'actual_status': cells[6], 'app_status': cells[11], 'values': values, 'units': units,
                'flags': flags, 'station_code': REGISTRY_CODE if site else None, 'site': site,
                'mapping': mapping, 'mapping_version': MAPPING_VERSION, 'raw': dict(zip(HEADER, cells)),
                'replay': mapping == 'site' and period in APPROVED_PERIODS,
            })
        if not records:
            raise Problem(422, 'historical_empty', 'The CSV has no observations.')
    except (UnicodeError, csv.Error, ValueError) as error:
        raise Problem(422, 'historical_csv', f'Invalid UTF-8 CSV or observation date: {error}') from error
    unresolved = sorted({record['location'] for record in records if not record['station_code']})
    flag_counts = dict(Counter(flag for row in records for flag in row['flags']))
    return dict(sha256=digest, rows=rows, columns=len(HEADER), duplicates=duplicates,
                status_disagreements=disagreements, unresolved_locations=unresolved,
                flag_counts=flag_counts,
                disagreement_rows=[row['row'] for row in records if 'status_disagreement' in row['flags']],
                replay_rows=sum(row['replay'] for row in records)), records


def publish(service, actor, summary, records):
    digest = summary['sha256']
    with service.DB.begin() as db:
        # Both dialects serialize on this row before allocating a revision. A
        # retried hash never allocates a revision or partially publishes rows.
        insert = sqlite_insert if db.bind.dialect.name == 'sqlite' else postgres_insert
        db.execute(insert(HistoricalClock).values(id=1, revision=0).on_conflict_do_nothing(index_elements=['id']))
        clock = db.scalar(select(HistoricalClock).where(HistoricalClock.id == 1).with_for_update())
        existing = db.get(HistoricalImport, digest)
        if existing:
            return {**existing.summary, 'revision': existing.revision, 'already_imported': True}
        if any(row['station_code'] for row in records) and not db.get(Station, REGISTRY_CODE):
            raise Problem(409, 'historical_registry', 'The reviewed river registry entry is unavailable.')
        clock.revision += 1
        revision = clock.revision
        db.add(HistoricalImport(sha256=digest, revision=revision, actor=actor, published_at=stamp(), summary=summary))
        db.flush()
        db.add_all(HistoricalObservation(file_sha256=digest, row_number=row['row'], evidence=row) for row in records)
        return {**summary, 'revision': revision, 'already_imported': False}


def register_historical(app, service, current):
    headers = {'Cache-Control': 'private, no-store', 'Vary': 'Cookie'}

    async def import_body(request):
        body = bytearray()
        async for chunk in request.stream():
            if len(body) + len(chunk) > 2 * MAX_BYTES:
                raise Problem(413, 'payload_too_large')
            body.extend(chunk)
        try:
            data = json.loads(body)
            raw = base64.b64decode(data['csv_base64'], validate=True)
        except (ValueError, KeyError, TypeError, binascii.Error):
            raise Problem(422, 'historical_csv', 'Provide the source bytes as Base64.')
        if len(raw) > MAX_BYTES:
            raise Problem(413, 'payload_too_large')
        return data, raw

    @app.post('/api/v1/admin/historical/import/dry-run')
    async def dry_run(request: Request):
        current(request, 'admin')
        _, raw = await import_body(request)
        summary, _ = await run_in_threadpool(parse, raw)
        return JSONResponse(summary, headers=headers)

    @app.post('/api/v1/admin/historical/import/commit')
    async def commit(request: Request):
        actor = current(request, 'admin').username
        body, raw = await import_body(request)
        summary, records = await run_in_threadpool(parse, raw)
        if body.get('sha256') != summary['sha256']:
            raise Problem(409, 'historical_hash', 'Confirm the exact hash from the dry run before committing.')
        result = await run_in_threadpool(publish, service, actor, summary, records)
        return JSONResponse(result, headers=headers)

    def revision_of(db):
        clock = db.get(HistoricalClock, 1)
        return clock.revision if clock else 0

    def observations(db, first, last):
        return db.execute(
            select(HistoricalImport.revision, HistoricalObservation.evidence)
            .join(HistoricalObservation, HistoricalObservation.file_sha256 == HistoricalImport.sha256)
            .where(HistoricalImport.revision > first, HistoricalImport.revision <= last)
            .order_by(HistoricalImport.revision, HistoricalObservation.row_number)
        ).all()

    def cursor(scope, revision):
        return f'{scope}:{revision}'

    @app.get('/api/v1/historical/snapshot')
    def snapshot(request: Request):
        current(request, 'operator')
        scope = request.state.session_scope
        with service.DB() as db:
            revision = revision_of(db)
            rows = [evidence for _, evidence in observations(db, 0, revision)]
        return JSONResponse(dict(revision=revision, cursor=cursor(scope, revision), observations=rows), headers=headers)

    @app.get('/api/v1/historical/updates')
    def updates(request: Request, cursor: str):
        current(request, 'operator')
        scope = request.state.session_scope
        token, _, offset = cursor.partition(':')
        if token != scope or not re.fullmatch(r'[0-9]{1,12}', offset):
            raise Problem(409, 'historical_cursor', 'Refetch the archive snapshot.')
        after = int(offset)
        with service.DB() as db:
            current_revision = revision_of(db)
            if after > current_revision or current_revision - after > CURSOR_WINDOW:
                raise Problem(409, 'historical_cursor', 'Refetch the archive snapshot.')
            through = min(after + PAGE_SIZE, current_revision)
            groups = {number: [] for number in range(after + 1, through + 1)}
            for revision, evidence in observations(db, after, through):
                groups[revision].append(evidence)
        if any(not rows for rows in groups.values()):
            raise Problem(409, 'historical_cursor', 'Refetch the archive snapshot.')
        return JSONResponse(dict(events=[dict(id=number, observations=rows) for number, rows in groups.items()],
                                 revision=through, cursor=f'{scope}:{through}', has_more=through < current_revision), headers=headers)
