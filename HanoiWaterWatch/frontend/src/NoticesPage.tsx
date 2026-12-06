/* Administrator notifications: pollution inbox, station on/off with a notice to users,
   and announcements to users (app updates, station maintenance). */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Inbox, Power, Send, History, TriangleAlert, CircleCheck } from 'lucide-react';
import { api, useStations } from './api';
import { requestId, useFeed, useRefreshFeed, type NoticeCategory } from './community';
import { useText } from './common';
import { HandlingControl } from './HandlingControl';
import { HistoricalImport } from './HistoricalImport';
import { demoMode } from './features';
import type { Station } from './types';

const fmt = (at?: string | null) => at ? new Date(at).toLocaleString() : '—';

export default function NoticesPage() {
  const { t } = useTranslation(), text = useText();
  const feed = useFeed(), stations = useStations();
  const list = stations.data?.items || [];
  const names = useMemo(() => Object.fromEntries(list.map(s => [s.code, text(s.name)])), [list, text]);
  // Events still needing action first, then the newest.
  const inbox = useMemo(() => [...(feed.data?.episodes || [])].sort((a, b) =>
    Number(a.status === 'resolved') - Number(b.status === 'resolved') || b.started_at.localeCompare(a.started_at)), [feed.data]);
  const waiting = inbox.filter(e => e.status !== 'resolved').length;
  const [shown, setShown] = useState(0);
  const visible = inbox.slice(0, waiting + 3 + shown);
  return <>
    <div className="page-title"><div><h1>{t('noticesPage')}</h1></div></div>
    <div className="notices-grid">
      <section className="panel hub-panel inbox"><div className="panel-head"><h2><Inbox size={18}/>{t('inbox')}</h2>{waiting > 0 && <span className="chip st-open">{t('needsAction', { count: waiting })}</span>}</div>
        {!inbox.length && <p className="hub-empty">{t('noEpisodes')}</p>}
        <ul className="inbox-list">{visible.map(e => <li key={e.id} className={'inbox-card' + (e.status === 'resolved' ? ' done' : '')}>
          <b className="inbox-title">{names[e.station] || e.station}<em className={'chip st-' + e.status}>{t('st_' + e.status)}</em></b>
          <ol className="inbox-steps">
            <li className="k-pollution"><TriangleAlert size={16}/><span>{t('detected')}</span><time>{fmt(e.started_at)}</time></li>
            {e.ended_at ? <li className="k-recovered"><CircleCheck size={16}/><span>{t('machineNormal')}</span><time>{fmt(e.ended_at)}</time></li>
              : <li className="k-live"><TriangleAlert size={16}/><span>{t('stillPolluted')}</span></li>}
          </ol>
          <p className="inbox-hint">{e.status === 'resolved' ? t('hintDone') : e.status === 'reported' ? (e.active ? t('hintWait') : t('hintConfirm')) : t('hintContact')}</p>
          <HandlingControl e={e}/>
        </li>)}</ul>
        {inbox.length > visible.length && <button className="show-more" onClick={() => setShown(shown + 10)}>{t('showMore', { count: Math.min(10, inbox.length - visible.length), total: inbox.length - visible.length })}</button>}
      </section>
      <div className="notices-side">
        {!demoMode && <HistoricalImport/>}
        <StationControl stations={list} names={names}/>
        <SendNotice stations={list} names={names}/>
        <section className="panel hub-panel"><div className="panel-head"><h2><History size={18}/>{t('sentNotices')}</h2></div>
          {!(feed.data?.notices || []).length && <p className="hub-empty">{t('noNotices')}</p>}
          <ul className="sent-list">{(feed.data?.notices || []).map(n => <li key={n.id}><b>{t('cat_' + n.category)}{n.station && ' · ' + (names[n.station] || n.station)}</b><p>{n.message}</p><small>{fmt(n.at)}</small></li>)}</ul>
        </section>
      </div>
    </div>
  </>;
}

type Action = 'stop' | 'fault' | 'restart';
function StationControl({ stations, names }: { stations: Station[]; names: Record<string, string> }) {
  const { t } = useTranslation(), refresh = useRefreshFeed();
  const [draft, setDraft] = useState<{ s: Station; action: Action; message: string } | null>(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const start = (s: Station, action: Action) => setDraft({ s, action, message: t('msg_' + action, { name: names[s.code] || s.code }) });
  const confirm = async () => {
    if (!draft) return;
    const { s, action, message } = draft, previous = s.lifecycle || 'active';
    setBusy(true); setError('');
    try {
      await api(`/admin/stations/${encodeURIComponent(s.code)}/lifecycle`, { request_id: requestId(), confirmed: true,
        lifecycle: action === 'restart' ? 'active' : 'maintenance', previous, reason: message.slice(0, 500) });
      const category: NoticeCategory = action === 'restart' ? 'station_resumed' : action === 'fault' ? 'station_fault' : 'station_stopped';
      await api('/admin/public-notices', { request_id: requestId(), confirmed: true, category, message, station: s.code });
      setDraft(null); refresh();
    } catch { setError(t('error')); } finally { setBusy(false); }
  };
  return <section className="panel hub-panel"><div className="panel-head"><h2><Power size={18}/>{t('stationControl')}</h2></div>
    <ul className="control-list">{stations.filter(s => s.lifecycle !== 'archived').map(s => { const on = (s.lifecycle || 'active') === 'active';
      return <li key={s.code}><div><b>{names[s.code]}</b><span className={'chip ' + (on ? 'st-resolved' : 'st-stopped')}>{on ? t('stationActive') : t('stationPaused')}</span></div>
        <div className="control-btns">{on ? <><button className="button" onClick={() => start(s, 'stop')}>{t('stopStation')}</button><button className="button" onClick={() => start(s, 'fault')}>{t('reportFault')}</button></>
          : <button className="button primary" onClick={() => start(s, 'restart')}>{t('restart')}</button>}</div></li>; })}</ul>
    {draft && <div className="confirm-box"><b>{t('act_' + draft.action)} · {names[draft.s.code]}</b>
      <label>{t('messageToUsers')}<textarea rows={3} value={draft.message} onChange={e => setDraft({ ...draft, message: e.target.value })}/></label>
      <div className="control-btns"><button className="button primary" disabled={busy || !draft.message.trim()} onClick={() => void confirm()}>{busy ? t('sending') : t('confirmSend')}</button>
        <button className="button" onClick={() => setDraft(null)}>{t('cancel')}</button></div>{error && <p role="alert">{error}</p>}</div>}
  </section>;
}

function SendNotice({ stations, names }: { stations: Station[]; names: Record<string, string> }) {
  const { t } = useTranslation(), refresh = useRefreshFeed();
  const [category, setCategory] = useState<NoticeCategory>('app_update'), [station, setStation] = useState(''), [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false), [done, setDone] = useState(false), [error, setError] = useState('');
  const send = async () => {
    setBusy(true); setError(''); setDone(false);
    try { await api('/admin/public-notices', { request_id: requestId(), confirmed: true, category, message, station: station || null }); setMessage(''); setDone(true); refresh(); }
    catch { setError(t('error')); } finally { setBusy(false); }
  };
  return <section className="panel hub-panel"><div className="panel-head"><h2><Send size={18}/>{t('sendNotice')}</h2></div>
    <div className="send-form">
      <label>{t('noticeType')}<select value={category} onChange={e => setCategory(e.target.value as NoticeCategory)}>
        {(['app_update', 'maintenance', 'general'] as const).map(c => <option key={c} value={c}>{t('cat_' + c)}</option>)}</select></label>
      <label>{t('station')}<select value={station} onChange={e => setStation(e.target.value)}><option value="">{t('allStations')}</option>
        {stations.map(s => <option key={s.code} value={s.code}>{names[s.code]}</option>)}</select></label>
      <label className="wide">{t('messageToUsers')}<textarea rows={3} value={message} onChange={e => { setMessage(e.target.value); setDone(false); }}/></label>
      <div className="wide control-btns"><button className="button primary" disabled={busy || !message.trim()} onClick={() => void send()}>{busy ? t('sending') : t('send')}</button>
        {done && <span className="sent-ok">{t('sent')}</span>}{error && <span role="alert">{error}</span>}</div>
    </div>
  </section>;
}
