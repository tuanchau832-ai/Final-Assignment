import { createContext, lazy, Suspense, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router-dom';
import { ApiError, useOnline, useStations } from './api';
import {
  campaignsFor, historicalMetrics, historicSites, metricLabels, synchronizeArchive,
  type Archive, type HistoricSite, type Metric, type Observation, type SourceMode,
} from './historicalFeed';
import './historical.css';

const EMPTY: Observation[] = [];
const STEP_MS = 3000;
const StationMap = lazy(() => import('./StationMap'));
const Context = createContext<ReturnType<typeof useHistoricalState> | null>(null);

function useHistoricalState(account: string, scope: string) {
  const [mode, switchMode] = useState<SourceMode>('monitoring');
  const [site, setSite] = useState<HistoricSite>('thanh-liet');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const client = useQueryClient();
  const online = useOnline();
  const key = ['historical', account, scope];
  const feed = useQuery({
    queryKey: key,
    queryFn: () => synchronizeArchive(scope, client.getQueryData<Archive>(key)),
    enabled: !!scope && mode !== 'monitoring',
    refetchInterval: 2500,
    retry: false,
  });
  const rows = feed.data?.observations ?? EMPTY;
  const campaigns = useMemo(() => campaignsFor(rows), [rows]);
  const last = Math.max(0, campaigns.length - 1);
  const selectedStep = Math.min(step, last);
  const campaign = campaigns[selectedStep];
  const current = campaign?.rows.find(row => row.site === site);
  const stale = !online || feed.isError || feed.fetchStatus === 'paused';
  const rejected = feed.error instanceof ApiError && [401, 403, 409].includes(feed.error.status);

  useEffect(() => {
    if (rejected) void client.invalidateQueries({ queryKey: ['user'] });
  }, [client, rejected]);

  useEffect(() => {
    if (mode !== 'replay' || !playing || stale || !campaigns.length) return;
    const timer = window.setTimeout(() => {
      if (step >= last) setPlaying(false);
      else setStep(step + 1);
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  }, [mode, playing, stale, step, last, campaigns.length]);

  function setMode(next: SourceMode) {
    switchMode(next);
    setPlaying(false);
  }

  function seek(value: number) {
    setPlaying(false);
    setStep(Math.min(last, Math.max(0, value)));
  }

  function play() {
    if (selectedStep === last) setStep(0);
    setPlaying(true);
  }

  return { mode, setMode, site, setSite, step: selectedStep, last, seek, playing, setPlaying, play, rows,
    campaigns, campaign, current, stale, rejected, feed, scope };
}

export function HistoricalProvider({ account, scope, children }: { account: string; scope: string; children: ReactNode }) {
  const model = useHistoricalState(account, scope);
  return <Context.Provider value={model}>{children}</Context.Provider>;
}

export function useHistorical() {
  const value = useContext(Context);
  if (!value) throw new Error('Historical workspace provider is missing.');
  return value;
}

export function HistoricalSwitcher() {
  const { mode, setMode, scope } = useHistorical();
  if (!scope) return null;
  return <div className="historical-switch" role="group" aria-label="Data source">
    {([['monitoring', 'Simulated monitoring'], ['archive', 'Historical archive'], ['replay', 'Historical replay']] as const).map(([value, text]) =>
      <button className="button" key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>{text}</button>)}
  </div>;
}

function MetricValues({ row }: { row: Observation }) {
  return <dl className="historical-values">
    {historicalMetrics.map(metric => <div key={metric}><dt>{metricLabels[metric]}</dt>
      <dd>{row.values[metric] == null ? 'Unavailable' : row.values[metric] + ' ' + row.units[metric]}</dd></div>)}
  </dl>;
}

function OriginalWindow({ row }: { row: Observation }) {
  return <><span lang="vi">{row.period}</span> · {row.precision}
    {row.observed_at && <> · <time dateTime={row.observed_at}>{row.observed_at}</time></>}
  </>;
}

function EvidenceStatus({ row }: { row: Observation }) {
  return <div className="historical-source-status">
    <p>Source status: <b lang="vi">{row.actual_status || 'Unavailable'}</b>. CSV app label: <b lang="vi">{row.app_status || 'Unavailable'}</b>.</p>
    {!!row.flags.length && <p>Quality flags: {row.flags.map(flag => flag.replaceAll('_', ' ')).join(', ')}.</p>}
  </div>;
}

function HistoryGraph({ rows, metric, selected }: { rows: Observation[]; metric: Metric; selected?: string }) {
  const plotted = rows.filter(row => row.window_start && row.values[metric] != null);
  if (!plotted.length) return <p>{metricLabels[metric]} unavailable.</p>;
  const times = plotted.map(row => Date.parse(row.window_start!));
  const values = plotted.map(row => row.values[metric]!);
  const first = Math.min(...times), last = Math.max(...times), low = Math.min(...values), high = Math.max(...values);
  const x = (time: number) => first === last ? 180 : 20 + 320 * (time - first) / (last - first);
  const y = (value: number) => low === high ? 50 : 75 - 55 * (value - low) / (high - low);
  return <figure className="historical-plot"><figcaption>{metricLabels[metric]} · {plotted[0].units[metric]}</figcaption>
    <svg role="img" aria-label={metricLabels[metric] + ' campaign points without interpolation'} viewBox="0 0 360 90">
      <path d="M 20 80 H 340" className="history-axis"/>
      {plotted.map((row, index) => <circle key={row.id} cx={x(times[index])} cy={y(values[index])}
        r={row.id === selected ? 6 : 4} className={row.id === selected ? 'current-campaign' : ''}>
        <title>{row.period}: {values[index]} {row.units[metric]}</title>
      </circle>)}
    </svg>
    <ul>{rows.map(row => <li key={row.id} aria-current={row.id === selected ? 'step' : undefined}>
      <span lang="vi">{row.period}</span><b>{row.values[metric] == null ? 'Unavailable' : row.values[metric] + ' ' + row.units[metric]}</b>
    </li>)}</ul>
  </figure>;
}

function ArchiveEntry({ row }: { row: Observation }) {
  return <li><p lang="vi">{row.location}</p><small><OriginalWindow row={row}/> · CSV row {row.row}</small>
    <MetricValues row={row}/><EvidenceStatus row={row}/></li>;
}

function ArchiveList() {
  const { rows } = useHistorical();
  const context = rows.filter(row => row.mapping === 'context');
  const sites = rows.filter(row => row.mapping === 'site' || row.mapping === 'pending_review');
  const other = rows.filter(row => row.mapping === 'unmapped');
  return <div className="historical-archive">
    <details open><summary>Tô Lịch site records ({sites.length})</summary><ul>{sites.map(row => <ArchiveEntry key={row.id} row={row}/>)}</ul></details>
    <details><summary>Tô Lịch main-reach summary and NT3 average ({context.length})</summary><ul>{context.map(row => <ArchiveEntry key={row.id} row={row}/>)}</ul></details>
    <details><summary>Other records without a reviewed registry match ({other.length})</summary><ul>{other.map(row => <ArchiveEntry key={row.id} row={row}/>)}</ul></details>
  </div>;
}

function HistoricalMap() {
  const { current, site } = useHistorical();
  const stations = useStations();
  const target = stations.data?.items.find(station => station.code === current?.station_code);
  if (!target) return <p>No registry marker is available for this campaign.</p>;
  const pin = historicSites[site] + ' · ' + current!.period;
  return <div className="historical-map">
    <p>{target.river} registry reference · {target.location.precision ?? 'location precision unverified'}. Sampling coordinates are unavailable.</p>
    <Suspense fallback={<p role="status">Loading map…</p>}>
      <StationMap stations={[target]} states={[]} selected={target.code} historyLabel={pin} onSelect={() => {}} onMap={() => {}}/>
    </Suspense>
  </div>;
}

export function HistoricalSurface() {
  const location = useLocation();
  const model = useHistorical();
  const { mode, site, setSite, step, last, seek, playing, setPlaying, play, campaign, current, campaigns, stale, feed } = model;
  const route = location.pathname;
  const map = route === '/map', alerts = route === '/alerts' || route.startsWith('/overview/alerts');
  const usage = map ? 'Map' : alerts ? 'Alert context' : 'Dashboard';
  if (mode === 'monitoring') return null;
  if (model.rejected) return <p role="status">Verifying the archive sign-in session…</p>;
  const station = current?.station_code ?? 'HWW-TLH-001';
  const graphRows = campaigns.flatMap(item => item.rows.filter(row => row.site === site));
  return <section className="historical-surface" aria-label={mode === 'replay' ? 'Historical replay' : 'Historical archive'} data-revision={feed.data?.revision}>
    <header><h1>{mode === 'replay' ? 'Historical replay' : 'Historical archive'} · {usage}</h1>
      <p>Imported campaign evidence. Source labels do not trigger operational alerts.</p>
    </header>
    {stale && <p role="status">Archive connection stale. Showing the last committed revision where available. <button className="button" onClick={() => void feed.refetch()}>Retry</button></p>}
    {feed.isPending && !stale ? <p role="status">Loading archive…</p> : null}
    {feed.data && <p className="historical-revision">Archive revision {feed.data.revision} · {model.rows.length} observations</p>}
    {mode === 'archive' ? <ArchiveList/> : <>
      {!campaigns.length && feed.data && <p>No default replay campaigns have been imported.</p>}
      {campaign && <div className="historical-controls">
        <label>Sampling site <select value={site} onChange={event => setSite(event.target.value as HistoricSite)}>
          {Object.entries(historicSites).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select></label>
        <label>Source campaign <select value={step} onChange={event => seek(Number(event.target.value))}>
          {campaigns.map((item, index) => <option value={index} key={item.key}>{item.key}</option>)}
        </select></label>
        <button className="button" type="button" disabled={stale || (!playing && !last)} onClick={() => playing ? setPlaying(false) : play()}>{playing ? 'Pause' : 'Play'}</button>
        <button className="button" type="button" disabled={step >= last} onClick={() => seek(step + 1)}>Step</button>
        <button className="button" type="button" onClick={() => seek(0)}>Reset</button>
        <p>Playback time {Math.floor(step * STEP_MS / 1000)} s · Step {step + 1} of {campaigns.length}</p>
      </div>}
      {campaign && <div className="historical-campaign" aria-live="polite">
        <h2>{historicSites[site]}</h2>
        {current ? <><p>Source window: <OriginalWindow row={current}/></p><MetricValues row={current}/>
          <p>Temperature: unavailable.</p>{alerts && <EvidenceStatus row={current}/>}</> : <p>No source reading at this site for the selected campaign.</p>}
      </div>}
      {map && campaign && <HistoricalMap/>}
      {!map && !alerts && graphRows.length > 0 && <>
        <p>Points mark campaign windows on the original calendar. Spaces between points are gaps in coverage.</p>
        <div className="historical-plots">{historicalMetrics.map(metric => <HistoryGraph key={metric} rows={graphRows} metric={metric} selected={current?.id}/>)}</div>
      </>}
      {campaign && <nav className="historical-links" aria-label="Historical workspace">
        <Link to="/map">Map</Link><Link to={'/stations/' + station + '/dashboard'}>Dashboard</Link><Link to="/alerts">Alert context</Link>
      </nav>}
    </>}
  </section>;
}
