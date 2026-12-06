import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const source = new URL('../../backend/data/du_lieu_nuoc_song_ha_noi.csv', import.meta.url);
const headers = { 'X-Requested-With': 'hww' };
const credentials = {
  username: process.env.HWW_E2E_ADMIN_USERNAME!,
  password: process.env.HWW_E2E_ADMIN_PASSWORD!,
};

test('dry-run, replay consistency, ordered reconnect and session isolation', async ({ page, request }) => {
  test.setTimeout(75000);
  await page.route('https://tile.openstreetmap.org/**', route => route.abort());
  await page.goto('/login');
  await page.getByLabel('Username').fill(credentials.username);
  await page.getByLabel('Password', { exact: true }).fill(credentials.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/map/);
  await page.getByRole('link', { name: 'Notifications', exact: true }).click();
  const importer = page.locator('.historical-import');
  await importer.getByLabel('Source CSV').setInputFiles({ name: 'du_lieu_nuoc_song_ha_noi.csv', mimeType: 'text/csv', buffer: readFileSync(source) });
  await importer.getByRole('button', { name: 'Dry run' }).click();
  await expect(importer.getByRole('status')).toContainText('107 rows · 12 columns · 0 exact duplicates · 7 status disagreements');
  await expect(importer.getByRole('status')).toContainText('Dry run only');
  await importer.getByRole('button', { name: 'Commit reviewed import' }).click();
  await expect(importer.getByRole('status')).toContainText('Published · revision 1');
  await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('link', { name: 'Map', exact: true }).click();
  await page.getByRole('button', { name: 'Historical replay', exact: true }).click();

  const surface = page.locator('.historical-surface');
  const link = (name: string) => surface.getByRole('navigation', { name: 'Historical workspace' }).getByRole('link', { name });
  await expect(surface).toHaveAttribute('data-revision', '1');
  await expect(surface.locator('.historical-campaign')).toContainText('Đợt 2 Tháng 01/2020');
  await surface.getByRole('combobox', { name: 'Sampling site' }).selectOption('khanh-ha');
  await surface.getByRole('button', { name: 'Step' }).click();
  await expect(surface.locator('.historical-campaign')).toContainText('Ngày 14 – 15/11/2023');
  await expect(surface.locator('.historical-campaign')).toContainText('5.12 mg/L');
  await expect(surface.locator('.station-pin-label')).toContainText('Khánh Hà · Ngày 14 – 15/11/2023');
  await link('Dashboard').click();
  await expect(surface.getByRole('heading', { name: 'Historical replay · Dashboard' })).toBeVisible();
  await expect(surface.locator('.historical-plot li[aria-current="step"]')).toHaveCount(4);
  await expect(surface.locator('.historical-plot li[aria-current="step"]').nth(2)).toContainText('5.12 mg/L');
  await link('Alert context').click();
  await expect(surface.locator('.historical-campaign')).toContainText('CSV app label: An toàn');
  await expect(surface).toContainText('Playback time 3 s');
  await surface.getByRole('combobox', { name: 'Source campaign' }).selectOption('2');
  await expect(surface).toContainText('Playback time 6 s');
  await surface.getByRole('button', { name: 'Reset' }).click();
  await expect(surface).toContainText('Playback time 0 s');
  await surface.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(surface).toContainText('Playback time 3 s');
  await surface.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(surface.getByRole('button', { name: 'Play', exact: true })).toBeEnabled();

  await page.context().setOffline(true);
  await expect(surface.getByRole('status')).toContainText('Archive connection stale');
  await expect(surface).toHaveAttribute('data-revision', '1');
  const login = await request.post('/api/v1/auth/login', { headers, data: credentials });
  expect(login.ok()).toBeTruthy();
  for (const value of ['7.33', '7.34']) {
    const csv_base64 = Buffer.from(readFileSync(source, 'utf8').replaceAll('7.32', value)).toString('base64');
    const preview = await request.post('/api/v1/admin/historical/import/dry-run', { headers, data: { csv_base64 } });
    const { sha256 } = await preview.json();
    expect((await request.post('/api/v1/admin/historical/import/commit', { headers, data: { csv_base64, sha256 } })).ok()).toBeTruthy();
  }
  const resumed = page.waitForResponse(response => response.url().includes('/historical/updates?') && response.ok());
  await page.context().setOffline(false);
  expect((await (await resumed).json()).events.map((event: { id: number }) => event.id)).toEqual([2, 3]);
  await expect(surface).toHaveAttribute('data-revision', '3');
  await expect(surface).toContainText('Playback time 3 s');

  const refetched = page.waitForResponse(response => response.url().endsWith('/historical/snapshot') && response.ok());
  await page.route('**/api/v1/historical/updates?*', route => route.fulfill({ status: 409, json: { detail: 'Expired archive cursor' } }), { times: 1 });
  expect((await (await refetched).json()).revision).toBe(3);
  await expect(surface).toContainText('Playback time 3 s');

  await page.getByRole('button', { name: 'Simulated monitoring', exact: true }).click();
  await expect(surface).toHaveCount(0);
  await expect(page.getByRole('note')).toContainText('Simulated');
  const notifications = await request.post('/api/v1/notifications/poll',
    { headers, data: { account: credentials.username, request_id: randomUUID() } });
  expect((await notifications.json()).items).toEqual([]);
  expect((await (await request.get('/api/v1/incident-reviews')).json()).items).toEqual([]);
  await page.getByRole('button', { name: 'Historical replay', exact: true }).click();
  await page.getByRole('button', { name: 'Account', exact: true }).click();
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto('/map', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: 'Historical replay', exact: true })).toHaveCount(0);
});
