/* Resident-facing feed: pollution episodes (one warning per episode) and notices from the administrator. */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useSyncExternalStore } from 'react';
import { api } from './api';

export type HandlingStatus = 'open' | 'reported' | 'resolved';
export interface Episode {
  id: number; station: string; started_at: string; ended_at: string | null; active: boolean;
  severity: 'warning' | 'critical'; channels: string[]; peaks: Record<string, number>; alert_ids: number[];
  auto_status: HandlingStatus; status: HandlingStatus;
  is_simulated?: boolean;
  handling: { status: HandlingStatus; note: string | null; actor: string; at: string } | null;
}
export type NoticeCategory = 'station_stopped' | 'station_resumed' | 'station_fault' | 'maintenance' | 'app_update' | 'general';
export interface Notice { id: number; at: string; station: string | null; category: NoticeCategory; message: string }

export const useFeed = () => useQuery({
  queryKey: ['feed'], refetchInterval: 4000,
  queryFn: () => api<{ episodes: Episode[]; demo_episodes?: Episode[]; notices: Notice[] }>('/public/feed'),
});
export function useRefreshFeed() {
  const client = useQueryClient();
  return () => { void client.invalidateQueries({ queryKey: ['feed'] }); void client.invalidateQueries({ queryKey: ['stations'] }); };
}

/* Which feed items this browser has already shown, so each warning pops up only once. */
const KEY = 'hww-seen-v1';
const listeners = new Set<() => void>();
function read(): string[] { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } }
let cache = read();
export function useSeen() {
  const seen = useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, () => cache);
  const mark = useCallback((ids: string[]) => {
    const next = Array.from(new Set([...cache, ...ids])).slice(-400);
    cache = next;
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep in memory */ }
    listeners.forEach(l => l());
  }, []);
  return { seen, mark };
}

export function requestId() {
  return crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16));
}

export const CHANNELS: Record<string, { vi: string; en: string; unit: string }> = {
  ph: { vi: 'pH', en: 'pH', unit: '' },
  do: { vi: 'Oxy hòa tan', en: 'Dissolved oxygen', unit: 'mg/L' },
  turbidity: { vi: 'Độ đục', en: 'Turbidity', unit: 'NTU' },
  temp: { vi: 'Nhiệt độ', en: 'Temperature', unit: '°C' },
};
