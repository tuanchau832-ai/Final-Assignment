/* The bell for everyone: pollution warnings (once per episode) and notices from the administrator.
   Administrators also hear when a polluted station is back to normal. New items pop up once. */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bell, X, TriangleAlert, Megaphone, CircleCheck } from 'lucide-react';
import { useStations, useUser } from './api';
import { useFeed, useSeen } from './community';
import { useText } from './common';

interface Item { key: string; at: string; kind: 'pollution' | 'recovered' | 'notice'; title: string; body?: string; to: string; status?: string; active?: boolean }

export function useFeedItems() {
  const { t } = useTranslation(), text = useText();
  const feed = useFeed(), stations = useStations(), user = useUser();
  const admin = user.data?.user.role === 'admin';
  const names = useMemo(() => Object.fromEntries((stations.data?.items || []).map(s => [s.code, text(s.name)])), [stations.data, text]);
  const items = useMemo(() => {
    const out: Item[] = [];
    for (const e of feed.data?.episodes || []) {
      if (e.is_simulated) continue;
      const name = names[e.station] || e.station;
      out.push({ key: 'ep-' + e.id, at: e.started_at, kind: 'pollution', title: t('pollutionAt', { name }), status: e.status,
        body: e.active ? t('polluting') : t('recovered'), active: e.active, to: admin ? '/notices' : '/alerts' });
      if (admin && e.ended_at) out.push({ key: 'ep-end-' + e.id, at: e.ended_at, kind: 'recovered', title: t('recoveredAt', { name }), to: '/notices' });
    }
    for (const n of feed.data?.notices || []) {
      out.push({ key: 'notice-' + n.id, at: n.at, kind: 'notice', title: t('cat_' + n.category) + (n.station ? ' · ' + (names[n.station] || n.station) : ''), body: n.message, to: '/overview' });
    }
    return out.sort((a, b) => b.at.localeCompare(a.at));
  }, [feed.data, names, admin, t]);
  return { items, ready: feed.isSuccess && stations.isSuccess, admin };
}

const ICON = { pollution: TriangleAlert, recovered: CircleCheck, notice: Megaphone };
const OPENED = 'hww-bell-opened';

export default function ResidentBell() {
  const { t } = useTranslation();
  const { items, ready } = useFeedItems();
  const { seen, mark } = useSeen();
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(() => { try { return localStorage.getItem(OPENED) || ''; } catch { return ''; } });
  const unread = items.filter(i => i.at > opened).length;
  const fresh = (i: Item) => Date.now() - Date.parse(i.at) < (i.kind === 'pollution' ? 7 : 2) * 864e5;
  // Pop each new item up once: open pollution episodes, and recent notices or recoveries.
  const queue = ready ? items.filter(i => !seen.includes(i.key) && fresh(i) && (i.kind !== 'pollution' || !!i.active)) : [];
  // Active pollution first, then the newest item.
  const toast = queue.find(i => i.kind === 'pollution') || queue[0];
  useEffect(() => {
    if (!ready) return;
    const stale = items.filter(i => !seen.includes(i.key) && !(fresh(i) && (i.kind !== 'pollution' || !!i.active))).map(i => i.key);
    if (stale.length) mark(stale);
  }, [ready, items]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!toast || toast.kind === 'pollution') return;
    const timer = window.setTimeout(() => mark([toast.key]), 9000);
    return () => window.clearTimeout(timer);
  }, [toast?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = () => {
    if (!open) { const now = new Date().toISOString(); setOpened(now); try { localStorage.setItem(OPENED, now); } catch { /* ignore */ } }
    setOpen(!open);
  };
  return <div className="resident-bell">
    <button className="floating-icon bell-button" aria-label={t('noticesTitle')} title={t('noticesTitle')} aria-expanded={open} onClick={toggle}>
      <Bell size={20}/>{unread > 0 && <span className="bell-count">{unread > 9 ? '9+' : unread}</span>}
    </button>
    {open && <div className="bell-panel" role="dialog" aria-label={t('noticesTitle')}>
      <div className="bell-head"><strong>{t('noticesTitle')}</strong><button aria-label={t('close')} onClick={() => setOpen(false)}><X size={16}/></button></div>
      {!items.length && <p className="bell-empty">{t('noNotices')}</p>}
      <ul>{items.slice(0, 12).map(i => { const Icon = ICON[i.kind]; return <li key={i.key} className={'bell-item k-' + i.kind}>
        <Link to={i.to} onClick={() => setOpen(false)}><Icon size={18}/><span><b>{i.title}</b>{i.body && <small>{i.body}</small>}
          {i.status && <em className={'chip st-' + i.status}>{t('st_' + i.status)}</em>}<time>{new Date(i.at).toLocaleString()}</time></span></Link>
      </li>; })}</ul>
    </div>}
    {toast && <div className={'feed-toast k-' + toast.kind} role="alert">
      {(() => { const Icon = ICON[toast.kind]; return <Icon size={22}/>; })()}
      <div><b>{toast.title}</b>{toast.body && <p>{toast.body}</p>}{toast.status && <em className={'chip st-' + toast.status}>{t('st_' + toast.status)}</em>}
        <div className="toast-actions"><Link className="button primary" to={toast.to} onClick={() => mark([toast.key])}>{t('view')}</Link><button className="button" onClick={() => mark([toast.key])}>{t('close')}</button></div></div>
    </div>}
  </div>;
}
