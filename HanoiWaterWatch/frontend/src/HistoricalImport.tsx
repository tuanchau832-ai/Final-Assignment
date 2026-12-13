import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from './api';

interface ImportSummary {
  sha256: string;
  rows: number;
  columns: number;
  duplicates: number;
  status_disagreements: number;
  disagreement_rows: number[];
  replay_rows: number;
  unresolved_locations: string[];
  revision?: number;
  already_imported?: boolean;
}

async function encode(file: File) {
  if (file.size > 1_000_000) throw new Error('Select a CSV under 1 MB.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary);
}

export function HistoricalImport() {
  const client = useQueryClient();
  const [file, setFile] = useState<File>();
  const [summary, setSummary] = useState<ImportSummary>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(commit: boolean) {
    if (!file || (commit && !summary)) return;
    setBusy(true);
    setError('');
    if (!commit) setSummary(undefined);
    try {
      const result = await api<ImportSummary>('/admin/historical/import/' + (commit ? 'commit' : 'dry-run'), {
        csv_base64: await encode(file), ...(commit && { sha256: summary?.sha256 }),
      });
      setSummary(result);
      if (commit) void client.invalidateQueries({ queryKey: ['historical'] });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Historical import failed.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel hub-panel historical-import">
    <div className="panel-head"><h2>Import historical evidence</h2></div>
    <div className="send-form">
      <label>Source CSV <input type="file" accept=".csv,text/csv" disabled={busy} onChange={event => {
        setFile(event.target.files?.[0]); setSummary(undefined); setError('');
      }}/></label>
      <div className="control-btns">
        <button className="button" type="button" disabled={!file || busy} onClick={() => void submit(false)}>Dry run</button>
        <button className="button primary" type="button" disabled={busy || !summary || summary.revision !== undefined}
          onClick={() => void submit(true)}>Commit reviewed import</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {summary && <div role="status">
        <p>{summary.rows} rows · {summary.columns} columns · {summary.duplicates} exact duplicates · {summary.status_disagreements} status disagreements.</p>
        <p>{summary.replay_rows} default replay records · {summary.unresolved_locations.length} unresolved site labels.</p>
        {!!summary.disagreement_rows.length && <p>Disagreements at CSV rows {summary.disagreement_rows.join(', ')}.</p>}
        <p className="historical-hash">SHA-256 {summary.sha256}</p>
        {summary.revision !== undefined ? <p>{summary.already_imported ? 'Already imported' : 'Published'} · revision {summary.revision}</p> : <p>Dry run only. Review the results before committing.</p>}
        {!!summary.unresolved_locations.length && <details><summary>Unresolved site labels</summary>
          <ul>{summary.unresolved_locations.map(location => <li key={location} lang="vi">{location}</li>)}</ul>
        </details>}
      </div>}
    </div>
  </section>;
}
