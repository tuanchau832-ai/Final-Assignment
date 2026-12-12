import { expect, it } from 'vitest';
import { mergeHistorySeries, withGaps } from './domain';

it('keeps four sensor values in one time-ordered series and preserves gaps', () => {
  const a = '2026-12-07T08:20:00.000Z';
  const b = '2026-12-07T08:20:02.000Z';
  const c = '2026-12-07T08:20:04.000Z';
  const data = mergeHistorySeries([
    { channel: 'ph', points: withGaps([{ t: a, v: 7.2 }, { t: c, v: 7.3 }], 2000) },
    { channel: 'do', points: [{ t: a, v: 5.1 }] },
    { channel: 'turbidity', points: [{ t: a, v: 33 }, { t: b, v: 35 }] },
    { channel: 'temp', points: [{ t: a, v: 24.7 }, { t: b, v: null }] },
  ]);
  expect(data).toEqual([
    { time: Date.parse(a), ph: 7.2, do: 5.1, turbidity: 33, temp: 24.7 },
    { time: Date.parse(b), ph: null, turbidity: 35, temp: null },
    { time: Date.parse(c), ph: 7.3 },
  ]);
});
