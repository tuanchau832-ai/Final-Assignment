import { api, ApiError } from './api';

export const historicalMetrics = ['ph', 'turbidity', 'do', 'tds'] as const;
export type Metric = typeof historicalMetrics[number];
export const metricLabels: Record<Metric, string> = { ph: 'pH', turbidity: 'Turbidity', do: 'Dissolved oxygen', tds: 'TDS' };
export type SourceMode = 'monitoring' | 'archive' | 'replay';
export const historicSites = { 'thanh-liet': 'Đập Thanh Liệt', 'khanh-ha': 'Khánh Hà' } as const;
export type HistoricSite = keyof typeof historicSites;

export interface Observation {
  id: string;
  file_sha256: string;
  row: number;
  location: string;
  period: string;
  precision: string;
  window_start: string | null;
  window_end: string | null;
  observed_at: string | null;
  actual_status: string;
  app_status: string;
  values: Record<Metric, number | null>;
  units: Record<Metric, string>;
  flags: string[];
  station_code: string | null;
  site: string | null;
  mapping: 'site' | 'context' | 'pending_review' | 'unmapped';
  replay: boolean;
}

export interface Archive {
  revision: number;
  cursor: string;
  observations: Observation[];
}

export interface Updates {
  revision: number;
  cursor: string;
  has_more: boolean;
  events: { id: number; observations: Observation[] }[];
}

export function applyArchiveUpdates(current: Archive, update: Updates, scope: string): Archive | null {
  let revision = current.revision;
  const observations = new Map(current.observations.map(row => [row.id, row]));
  for (const event of update.events) {
    if (event.id !== ++revision || !event.observations.length) return null;
    for (const row of event.observations) observations.set(row.id, row);
  }
  if (update.revision !== revision || update.cursor !== scope + ':' + revision || (update.has_more && revision === current.revision)) return null;
  return { revision, cursor: update.cursor, observations: [...observations.values()] };
}

export async function synchronizeArchive(scope: string, cached?: Archive): Promise<Archive> {
  async function snapshot() {
    const initial = await api<Archive>('/historical/snapshot');
    if (initial.cursor !== scope + ':' + initial.revision) throw new ApiError(409, 'The sign-in session changed.');
    return initial;
  }
  if (!cached) return snapshot();
  let current = cached;
  for (;;) {
    let update: Updates;
    try {
      update = await api<Updates>('/historical/updates?cursor=' + encodeURIComponent(current.cursor));
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) return snapshot();
      throw error;
    }
    const next = applyArchiveUpdates(current, update, scope);
    if (!next) return snapshot();
    if (!update.has_more) return next;
    current = next;
  }
}

export function campaignsFor(observations: Observation[]) {
  const campaigns = new Map<string, { key: string; start: string; rows: Observation[] }>();
  for (const row of observations) {
    if (!row.replay || !row.window_start) continue;
    const existing = campaigns.get(row.period);
    if (existing) {
      if (!existing.rows.some(item => item.site === row.site)) existing.rows.push(row);
    } else {
      campaigns.set(row.period, { key: row.period, start: row.window_start, rows: [row] });
    }
  }
  return [...campaigns.values()].sort((a, b) => a.start.localeCompare(b.start));
}
