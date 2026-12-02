import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const station = '/stations/HWW-KNG-001';

test.beforeEach(async ({ page }) => {
  // The station directory remains usable without network imagery.
  await page.route('https://tile.openstreetmap.org/**', route => route.abort());
});

test('loads public routes and labels simulated station data', async ({ page }) => {
  await page.goto('/overview');
  await expect(page.locator('.station-row')).toHaveCount(3);
  await expect(page.locator('.station-row').filter({ hasText: 'HWW-NHU-001' })).toContainText('Planned station');
  for (const path of ['/overview', `${station}/dashboard`, '/overview/alerts']) {
    await page.goto(path);
    await expect(page.getByRole('note')).toContainText('All readings on this site');
    await expect(page.locator('main h1')).toBeVisible();
  }
  await page.goto(`${station}/model`);
  await expect(page).toHaveURL(url => url.pathname === '/map');
  await page.goto('/map?station=HWW-KNG-001');
  await expect(page.getByRole('heading', { name: 'Latest simulated readings' })).toBeVisible();
  await page.goto('/login');
  await expect(page.getByLabel('Username')).toBeVisible();
  await page.goto('/simulation');
  await expect(page.getByRole('button', { name: 'Start replay' })).toHaveCount(0);
});

test('keeps Dashboard sensor selection keyboard-accessible', async ({ page }) => {
  await page.goto(`${station}/dashboard`);
  const sensor = page.getByRole('combobox', { name: 'Sensor', exact: true });
  await expect(sensor.locator('option[value="temp"]')).toHaveText('Water temperature');
  await sensor.focus();
  await sensor.press('End');
  await expect(sensor).toHaveValue('temp');
  await expect(page).toHaveURL(url => url.searchParams.get('sensor') === 'temp');
  const readings = page.getByRole('region', { name: 'Current snapshot' }).locator('.sensor-card');
  await expect(readings).toHaveCount(1);
  await expect(readings.first()).toContainText('Water temperature');
  await expect(readings.first().locator('.reading')).toContainText('—');

  const audit = await new AxeBuilder({ page }).include('.water-dashboard').withTags(['wcag2a', 'wcag2aa']).analyze();
  const serious = audit.violations.filter(violation => ['serious', 'critical'].includes(violation.impact ?? ''));
  expect(serious.flatMap(violation => violation.nodes.map(node => `${violation.id}: ${node.target.join(' ')}`))).toEqual([]);
});

test('Alerts displays replay evidence and review access follows staff roles', async ({ page }) => {
  test.setTimeout(120_000);
  const stationCode = 'HWW-KNG-001';
  const alertsPath = '/alerts?station=' + stationCode;
  const headers = { 'X-Requested-With': 'hww' };
  async function signInAs(prefix: string) {
    const response = await page.request.post('/api/v1/auth/login', {
      headers, data: { username: process.env[prefix + 'USERNAME'], password: process.env[prefix + 'PASSWORD'] },
    });
    expect(response.ok()).toBeTruthy();
  }
  await signInAs('HWW_E2E_');
  await page.goto(alertsPath);
  await expect(page).toHaveURL(url => url.pathname + url.search === alertsPath);

  const run = await page.request.post('/api/v1/replays/turbidity-spike/runs', {
    headers, data: { station_code: stationCode, speed: 5, takeover: true, loop: false },
  });
  expect(run.status()).toBe(202);
  const { session_id, started_at } = await run.json();
  const episodes = page.locator('.episode-list');
  await expect(episodes).toContainText('Turbidity', { timeout: 45_000 });

  const query = new URLSearchParams({ station: stationCode, category: 'water_quality', from: started_at });
  const list = await page.request.get('/api/v1/alerts?' + query);
  expect(list.ok()).toBeTruthy();
  const { items } = await list.json() as { items: { id: number; rule_code: string }[] };
  const replayAlert = items.find(item => item.rule_code === 'CHG_TURB_SPIKE');
  if (!replayAlert) throw new Error('The replay did not produce a turbidity alert.');
  await page.request.post('/api/v1/replay-runs/' + session_id + '/stop', { headers, data: {} });

  const alertPath = '/api/v1/alerts/' + replayAlert.id;
  const privateNote = 'Reviewed the simulated replay in browser QA.';
  const acknowledgement = await page.request.post(alertPath + '/acknowledge', { headers, data: { note: privateNote } });
  expect(acknowledgement.ok()).toBeTruthy();
  expect(await acknowledgement.json()).toMatchObject({
    review_status: 'acknowledged',
    session: { id: session_id, source: 'simulated_replay' },
  });
  const review = await page.request.post('/api/v1/incident-reviews', {
    headers, data: { alert_ids: [replayAlert.id], note: privateNote },
  });
  expect(review.status()).toBe(201);
  const reviewPath = '/api/v1/incident-reviews/' + (await review.json()).id;

  const outcome = { outcome: 'confirmed_simulated_anomaly', note: privateNote };
  await signInAs('HWW_E2E_OPERATOR_');
  const forbidden = await page.request.post(reviewPath + '/submit', { headers, data: outcome });
  expect(forbidden.status()).toBe(403);

  await signInAs('HWW_E2E_ADMIN_');
  const adminEdit = await page.request.patch(reviewPath, { headers, data: { note: privateNote } });
  expect(adminEdit.ok()).toBeTruthy();

  await signInAs('HWW_E2E_');
  const submitted = await page.request.post(reviewPath + '/submit', { headers, data: outcome });
  expect(submitted.ok()).toBeTruthy();
  expect(await submitted.json()).toMatchObject({ status: 'submitted', outcome: outcome.outcome });

  const signOut = await page.request.post('/api/v1/auth/logout', { headers, data: {} });
  expect(signOut.status()).toBe(204);
  const publicDetail = await page.request.get(alertPath);
  expect(publicDetail.ok()).toBeTruthy();
  const detail = await publicDetail.json();
  expect(detail).toMatchObject({
    review_status: 'closed',
    events: expect.arrayContaining([expect.objectContaining({ type: 'alert_closed' })]),
  });
  expect(JSON.stringify(detail)).not.toContain(privateNote);
  expect((await page.request.get(reviewPath)).status()).toBe(401);
  await page.reload();
  await expect(episodes).toContainText('Turbidity');
  await expect(page.getByText(privateNote)).toHaveCount(0);
});
