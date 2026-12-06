/* Alerts: pollution episodes with their handling status, the live monitoring board and statistics. */
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TriangleAlert, Gauge, ChartColumn, LineChart } from 'lucide-react';
import { useUser, useOnline } from './api';
import { useNetworkStations } from './useNetworkStations';
import { useFeed, CHANNELS, type Episode, type HandlingStatus } from './community';
import { useText } from './common';
import { HandlingControl } from './HandlingControl';

const fmt = (at?: string | null) => at ? new Date(at).toLocaleString() : '—';

export default function AlertsHub() {
  const { t, i18n } = useTranslation(), text = useText();
  const vi = i18n.language.startsWith('vi');
  const feed = useFeed(), user = useUser(), online = useOnline();
  const admin = user.data?.user.role === 'admin';
  const { stations, snapshotQueries } = useNetworkStations();
  const [params, setParams] = useSearchParams();
  const station = params.get('station') || '';
  const setStation = (code: string) => setParams(code ? { station: code } : {}, { replace: true });
  const names = useMemo(() => Object.fromEntries(stations.map(s => [s.code, text(s.name)])), [stations, text]);
  // Ongoing and not-yet-handled events first, then the newest; only a few at a time.
  const rank = (e: Episode) => e.active ? 0 : e.status !== 'resolved' ? 1 : 2;
  const episodes = (feed.data?.episodes || []).filter(e => !e.is_simulated && (!station || e.station === station))
    .sort((a, b) => rank(a) - rank(b) || b.started_at.localeCompare(a.started_at));
  const demoEpisodes = (feed.data?.demo_episodes || []).filter(e => !station || e.station === station);
  const [shown, setShown] = useState(5);
  const label = (c: string) => CHANNELS[c] ? (vi ? CHANNELS[c].vi : CHANNELS[c].en) : c;
  const stats = stations.map(s => {
    const list = (feed.data?.episodes || []).filter(e => e.station === s.code);
    const by = (st: HandlingStatus) => list.filter(e => e.status === st).length;
    return { s, total: list.length, open: by('open'), reported: by('reported'), resolved: by('resolved'), last: list[0]?.started_at };
  });
  return <>
    <div className="page-title"><div><h1>{t('alertsPage')}</h1></div>
      <label className="station-filter"><span>{t('station')}</span><select value={station} onChange={e => setStation(e.target.value)}>
        <option value="">{t('allStations')}</option>{stations.map(s => <option key={s.code} value={s.code}>{text(s.name)}</option>)}</select></label>
    </div>

    <section className="panel hub-panel"><div className="panel-head"><h2><TriangleAlert size={18}/>{t('pollutionAlerts')}</h2><span className="badge">{episodes.length}</span></div>
      {!episodes.length && <p className="hub-empty">{feed.isLoading ? t('loading') : t('noEpisodes')}</p>}
      <ul className="episode-list">{episodes.slice(0, shown).map(e => <EpisodeRow key={e.id} e={e} name={names[e.station] || e.station} label={label} admin={admin}/>)}</ul>
      {episodes.length > shown && <button className="show-more" onClick={() => setShown(shown + 10)}>{t('showMore', { count: Math.min(10, episodes.length - shown), total: episodes.length - shown })}</button>}
    </section>

    {!!demoEpisodes.length && <section className="panel hub-panel" aria-labelledby="demo-alert-heading">
      <div className="panel-head"><h2 id="demo-alert-heading"><TriangleAlert size={18}/>{t('demoAlerts')}</h2></div>
      <ul className="episode-list">{demoEpisodes.slice(0, shown).map(e =>
        <EpisodeRow key={e.id} e={e} name={names[e.station] || e.station} label={label} admin={false}/>)}</ul>
      {demoEpisodes.length > shown && <button className="show-more" onClick={() => setShown(shown + 10)}>{t('showMore', { count: Math.min(10, demoEpisodes.length - shown), total: demoEpisodes.length })}</button>}
    </section>}

    <section className="panel hub-panel"><div className="panel-head"><h2><Gauge size={18}/>{t('monitoringBoard')}</h2></div>
      <div className="table-scroll"><table className="board"><thead><tr><th>{t('station')}</th><th>{t('stationState')}</th>
        {Object.keys(CHANNELS).map(c => <th key={c}>{label(c)}{CHANNELS[c].unit && <small> {CHANNELS[c].unit}</small>}</th>)}<th>{t('updatedAt')}</th><th/></tr></thead>
        <tbody>{stations.filter(s => !station || s.code === station).map(s => {
          const snap = online ? snapshotQueries[stations.indexOf(s)]?.data : undefined;
          const stopped = s.lifecycle && s.lifecycle !== 'active';
          return <tr key={s.code}><th scope="row">{text(s.name)}<small>{s.code}</small></th>
            <td><span className={'chip ' + (stopped ? 'st-stopped' : snap?.station_status === 'abnormal' ? 'st-open' : snap?.sensors.some(x => x.value !== null) ? 'st-resolved' : 'st-idle')}>
              {stopped ? t('stationPaused') : snap?.station_status === 'abnormal' ? t('demoAlert') : snap?.sensors.some(x => x.value !== null) ? t('simulatedLabel') : t('noData')}</span></td>
            {Object.keys(CHANNELS).map(c => { const v = snap?.sensors.find(x => x.channel === c);
              return <td key={c} className={v?.status === 'abnormal' ? 'over' : ''}>{v && v.value !== null ? v.value.toFixed(v.decimals ?? 1) : '—'}</td>; })}
            <td>{fmt(snap?.last_frame_at)}</td>
            <td><Link className="icon-link" to={'/stations/' + encodeURIComponent(s.code) + '/dashboard'} aria-label={t('chart')} title={t('chart')}><LineChart size={17}/></Link></td></tr>;
        })}</tbody></table></div>
    </section>

    <section className="panel hub-panel"><div className="panel-head"><h2><ChartColumn size={18}/>{t('statistics')}</h2></div>
      <div className="table-scroll"><table className="board stats"><thead><tr><th>{t('station')}</th><th>{t('episodesTotal')}</th><th>{t('st_open')}</th><th>{t('st_reported')}</th><th>{t('st_resolved')}</th><th>{t('lastEvent')}</th></tr></thead>
        <tbody>{stats.filter(r => !station || r.s.code === station).map(r => <tr key={r.s.code}><th scope="row">{text(r.s.name)}</th>
          <td><b>{r.total}</b></td><td>{r.open}</td><td>{r.reported}</td><td>{r.resolved}</td><td>{fmt(r.last)}</td></tr>)}
          <tr className="total"><th scope="row">{t('total')}</th>{(['total', 'open', 'reported', 'resolved'] as const).map(k => <td key={k}><b>{stats.reduce((a, r) => a + r[k], 0)}</b></td>)}<td/></tr>
        </tbody></table></div>
    </section>
  </>;
}

function EpisodeRow({ e, name, label, admin }: { e: Episode; name: string; label: (c: string) => string; admin: boolean }) {
  const { t } = useTranslation();
  return <li className={'episode ' + (e.active ? 'is-active' : 'is-over')}>
    <span className="episode-icon"><TriangleAlert size={20}/></span>
    <div className="episode-main">
      <div className="episode-top"><b>{e.is_simulated ? t('demoAlert') + ' · ' + name : t('pollutionAt', { name })}</b><em className={'chip st-' + e.status}>{t('st_' + e.status)}</em>
        <span className={'chip ' + (e.active ? 'live' : 'calm')}>{e.active ? t('polluting') : t('recovered')}</span></div>
      <div className="episode-values">{e.channels.map(c => <span key={c}>{label(c)}{e.peaks[c] !== undefined && <b> {e.peaks[c]}{CHANNELS[c]?.unit ? ' ' + CHANNELS[c].unit : ''}</b>}</span>)}</div>
      <small>{t('started')}: {fmt(e.started_at)}{e.ended_at && <> · {t('ended')}: {fmt(e.ended_at)}</>}{e.handling?.note && <> · {e.handling.note}</>}</small>
    </div>
    {admin && !e.is_simulated && <HandlingControl e={e}/>}
  </li>;
}
