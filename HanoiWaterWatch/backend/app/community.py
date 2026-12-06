"""What residents see, and the administrator actions behind it.

A pollution episode is one run of overlapping water-quality alerts at a station. Residents are told
once when an episode starts; it stays "open" until every reading is back to normal, then becomes
"resolved". If the station is polluted again later, that is a new episode and a new warning.
The administrator can mark an episode "reported" (handed to the responsible agency) or set the
status by hand, and can publish notices to residents (station stopped, back online, faulty,
maintenance, app updates)."""
from typing import Annotated, Literal, Optional

from fastapi import Request
from pydantic import StringConstraints
from sqlalchemy import select

from .admin import Command, receipt, validate, write_transaction
from .models import Alert, AlertHandling, Notification
from .service import Problem

Status = Literal['open', 'reported', 'resolved']
Category = Literal['station_stopped', 'station_resumed', 'station_fault', 'maintenance', 'app_update', 'general']


class SetHandling(Command):
    status: Status
    note: Annotated[str, StringConstraints(strip_whitespace=True, max_length=500)] = ''


class PublicNotice(Command):
    category: Category
    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1600)]
    station: Optional[str] = None


def episodes(db, limit=100, *, demo=False):
    provenance = Alert.evidence_class == 'simulated_anomaly' if demo else Alert.evidence_class != 'simulated_anomaly'
    rows = db.scalars(select(Alert).where(provenance, Alert.category == 'water_quality', Alert.severity.in_(['warning', 'critical']))
                      .order_by(Alert.station, Alert.opened_at, Alert.id)).all()
    groups = []
    for alert in rows:
        start = alert.opened_at or alert.detected_at
        last = groups[-1] if groups else None
        if last and last['station'] == alert.station and (last['active'] or start <= last['ended_at']):
            last['alerts'].append(alert)
        else:
            last = {'station': alert.station, 'alerts': [alert], 'started_at': start}
            groups.append(last)
        last['active'] = any(a.cleared_at is None for a in last['alerts'])
        last['ended_at'] = None if last['active'] else max(a.cleared_at for a in last['alerts'])
    handled = {} if demo else {h.alert_id: h for h in db.scalars(select(AlertHandling))}
    out = []
    for group in groups:
        alerts, root = group['alerts'], group['alerts'][0]
        peaks = {}
        for alert in alerts:
            channel = (alert.sensor or '').split(':')[-1]
            if alert.observed_value is not None and (channel not in peaks or abs(alert.observed_value) > abs(peaks[channel])):
                peaks[channel] = alert.observed_value
        auto = 'open' if group['active'] else 'resolved'
        handling = handled.get(root.id)
        out.append({
            'id': root.id, 'station': group['station'], 'started_at': group['started_at'], 'ended_at': group['ended_at'],
            'active': group['active'], 'severity': 'critical' if any(a.severity == 'critical' for a in alerts) else 'warning',
            'channels': sorted({(a.sensor or '').split(':')[-1] for a in alerts}), 'peaks': peaks,
            'alert_ids': [a.id for a in alerts], 'auto_status': auto,
            'status': handling.status if handling else auto,
            'handling': {'status': handling.status, 'note': handling.note, 'actor': handling.actor, 'at': handling.at} if handling else None,
            'is_simulated': demo,
        })
    out.sort(key=lambda e: (e['started_at'] or '', e['id']), reverse=True)
    return out[:limit]


def notices(db, limit=40):
    rows = db.scalars(select(Notification).where(Notification.kind == 'public_notice')
                      .order_by(Notification.id.desc()).limit(limit)).all()
    return [{'id': n.id, 'at': n.at, 'station': n.station, 'category': n.detail.get('category'), 'message': n.detail.get('message')}
            for n in rows]


def community_routes(app, service, current, payload):
    @app.get('/api/v1/public/feed')
    def feed():
        with service.DB() as db:
            return {'episodes': episodes(db), 'demo_episodes': episodes(db, demo=True),
                    'notices': notices(db), 'is_simulated': True}

    @app.post('/api/v1/admin/episodes/{alert_id}/handling')
    async def set_handling(alert_id: int, request: Request):
        actor = current(request, 'admin').username
        command = validate(SetHandling, await payload(request))
        with write_transaction(service) as db:
            root = db.get(Alert, alert_id)
            if root is None:
                raise Problem(404, 'not_found')
            if root.evidence_class == 'simulated_anomaly':
                raise Problem(409, 'demo_alert', 'Demo alerts cannot enter the operational handling queue.')
            audit, duplicate = receipt(db, actor, 'episode_handling', command, root.station)
            if not duplicate:
                handling = db.get(AlertHandling, alert_id)
                audit.before = handling.status if handling else None
                audit.after, audit.reason = command.status, command.note or None
                if handling is None:
                    handling = AlertHandling(alert_id=alert_id)
                    db.add(handling)
                handling.status, handling.note, handling.actor, handling.at = command.status, command.note or None, actor, audit.at
                db.add(audit)
            match = next((e for e in episodes(db, limit=10**6) if e['id'] == alert_id), None)
            return match or {'id': alert_id, 'status': command.status}

    @app.post('/api/v1/admin/public-notices', status_code=201)
    async def publish_notice(request: Request):
        actor = current(request, 'admin').username
        command = validate(PublicNotice, await payload(request))
        with write_transaction(service) as db:
            if command.station:
                service.station(db, command.station)
            audit, duplicate = receipt(db, actor, 'public_notice', command, command.station)
            if not duplicate:
                notice = Notification(kind='public_notice', station=command.station, at=audit.at,
                                      detail={'category': command.category, 'message': command.message, 'actor': actor})
                db.add(notice)
                db.flush()
                audit.notification_id, audit.reason, audit.audience = notice.id, command.message[:500], 'public'
                db.add(audit)
            return {'notification_id': audit.notification_id}
