/* Administrator: set an episode to not handled / reported to the agency / handled. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from './api';
import { requestId, useRefreshFeed, type Episode, type HandlingStatus } from './community';

export function HandlingControl({ e }: { e: Episode }) {
  const { t } = useTranslation(), refresh = useRefreshFeed();
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const set = async (status: HandlingStatus) => {
    if (status === e.status) return;
    setBusy(true); setError('');
    try { await api(`/admin/episodes/${e.id}/handling`, { request_id: requestId(), confirmed: true, status, note: '' }); refresh(); }
    catch { setError(t('error')); } finally { setBusy(false); }
  };
  return <div className="handling" role="group" aria-label={t('setStatus')}>
    {(['open', 'reported', 'resolved'] as const).map(s => <button key={s} disabled={busy} aria-pressed={e.status === s}
      className={'handling-btn ' + (e.status === s ? 'on st-' + s : '')} onClick={() => void set(s)}>{t('st_' + s)}</button>)}
    {error && <small role="alert">{error}</small>}
  </div>;
}
