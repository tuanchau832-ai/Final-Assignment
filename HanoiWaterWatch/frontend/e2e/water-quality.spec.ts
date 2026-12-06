import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('simulated quality changes appear as demo alerts and never notify', async ({ page, request }) => {
  const headers = { 'X-Requested-With': 'hww' };
  const admin = await request.post('/api/v1/auth/login', { headers, data: {
    username: process.env.HWW_E2E_ADMIN_USERNAME, password: process.env.HWW_E2E_ADMIN_PASSWORD,
  } });
  expect(admin.ok()).toBeTruthy();
  const device = 'wokwi-esp32-01', station = 'HWW-KNG-001';
  const rotated = await request.post('/api/v1/admin/devices/' + device + '/rotate-key', { headers, data: {} });
  expect(rotated.ok()).toBeTruthy();
  const key = (await rotated.json()).key;
  await page.request.post('/api/v1/auth/login', { headers, data: {
    username: process.env.HWW_E2E_OPERATOR_USERNAME, password: process.env.HWW_E2E_OPERATOR_PASSWORD,
  } });
  await page.goto('/overview');
  const account = process.env.HWW_E2E_OPERATOR_USERNAME;
  async function poll() {
    const result = await page.request.post('/api/v1/notifications/poll', {
      headers, data: { account, request_id: randomUUID() },
    });
    expect(result.ok()).toBeTruthy();
    expect((await result.json()).items.filter((item: { type: string }) => item.type === 'water_quality')).toEqual([]);
  }
  await poll();
  const start = Date.now() - 300;
  const frames = [7, 5, 5, 5, 7, 7, 7].map((v, seq) => ({
    seq, measured_at: new Date(start + seq * 30).toISOString(), time_source: 'ntp',
    uptime_ms: seq * 30, buffered: false, mode: 'manual',
    readings: { ph: { v, q: 'ok', u: 'pH', gen: 'input' } },
  }));
  const response = await request.post('/api/v1/ingest/frames', { headers: { 'X-Device-Key': key }, data: {
    schema: 'hww.frames.v1', station_code: station, device_code: device, boot_id: 'c0ffee12',
    fw_version: 'e2e', sent_at: null, sent_uptime_ms: 300, diag: {}, frames,
  } });
  expect(response.ok()).toBeTruthy();
  await page.goto('/alerts?station=' + station);
  await expect(page.getByRole('region', { name: 'Demo alerts' })).toContainText('Demo alert');
  await expect(page.locator('.feed-toast.k-pollution,.feed-toast.k-recovered')).toHaveCount(0);
  await poll();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Demo alerts' })).toContainText('Demo alert');
  await expect(page.locator('.feed-toast.k-pollution,.feed-toast.k-recovered')).toHaveCount(0);
  await page.getByRole('button', { name: 'Notifications' }).click();
  const history = page.locator('.bell-panel');
  await expect(history.locator('.k-pollution,.k-recovered')).toHaveCount(0);
});
