// P1 test: four scenarios x 10 runs on the embedded ESP32 simulator, driven through the report page.
// Run `npm run build && npx vite preview --port 4173` in website/, then `node tests/p1-four-scenarios.cjs`.
// Needs Playwright (npm i -D playwright). Results are written to OUT as JSON.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.env.OUT || '.';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.goto('http://127.0.0.1:4173/#solution-demo'); await p.waitForTimeout(4000);
  // record every state message the page receives from the simulator
  await p.evaluate(() => { window.__S = []; addEventListener('message', e => { const d = e.data; if (d && d.type === 'station-state') { window.__last = d.sim; window.__S.push({ t: performance.now(), sim: d.sim, cnt: d.cnt, alert: d.alert, mode: d.mode, v: d.values }); } }); });
  const sim = async js => p.evaluate(js);
  const frameClick = sel => sim(`document.querySelector('#simFrame').contentDocument.querySelector('${sel}').click()`);
  const speed = x => frameClick(`#spd [data-s="${x}"]`);
  const normalMode = () => frameClick('#modes [data-m="normal"]');
  const states = () => sim('window.__S.splice(0)');
  const phoneAlert = () => sim(`document.querySelector('#appAlert').classList.contains('show')`);
  const mapBadge = () => sim(`document.querySelector('#ptBadge').textContent`);
  const reset = async () => { await p.evaluate(() => document.querySelector('#btnReset').click()); await p.waitForTimeout(600); await states(); };
  const rows = [];
  const waitUntil = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return Date.now() - t0; await p.waitForTimeout(100); } return null; };

  // 1. Normal water, 5 simulated minutes per run (simulator at x10 speed)
  for (let r = 1; r <= 10; r++) {
    await speed(1); await reset(); await speed(10);
    const t0 = Date.now(); let s = [];
    while (true) { await p.waitForTimeout(1000); s = s.concat(await states()); const last = s[s.length - 1]; if (last && last.sim >= 300) break; if (Date.now() - t0 > 90000) break; }
    const alerts = s.filter(x => x.alert).length, warnings = Math.max(0, ...s.map(x => x.cnt));
    rows.push({ scenario: 'Normal water, 5 min', run: r, simulated_s: Math.round(s[s.length - 1].sim), alert_raised: alerts > 0, max_count: warnings, phone_alert: await phoneAlert(), map: await mapBadge(), pass: alerts === 0 });
    console.log(JSON.stringify(rows[rows.length - 1]));
  }
  await speed(1);
  // 2. Sudden discharge at x1 speed: simulated and wall-clock seconds to the station alert and to the phone
  for (let r = 1; r <= 10; r++) {
    await reset(); await p.waitForTimeout(4000); await states();
    const s0 = await sim('window.__last');
    await p.evaluate(() => document.querySelector('#btnDischarge').click()); const w0 = Date.now();
    const toPhone = await waitUntil(phoneAlert, 30000);
    const s = await states(); const first = s.find(x => x.alert);
    rows.push({ scenario: 'Sudden discharge', run: r, alert_raised: !!first, station_alert_sim_s: first ? +(first.sim - s0).toFixed(1) : null, phone_alert_wall_s: toPhone != null ? +(toPhone / 1000).toFixed(1) : null, map: await mapBadge(), pass: !!first && toPhone != null });
    console.log(JSON.stringify(rows[rows.length - 1]));
    // 4. Return to normal: water clears (mode back to normal, no reset); time until the alert clears and the map is green
    await normalMode(); const w1 = Date.now();
    const cleared = await waitUntil(async () => !(await phoneAlert()) && (await mapBadge()) === 'Normal', 60000);
    const s2 = await states(); const end = s2.find(x => !x.alert && x.cnt === 0);
    rows.push({ scenario: 'Return to normal', run: r, cleared: cleared != null, clear_wall_s: cleared != null ? +(cleared / 1000).toFixed(1) : null, map: await mapBadge(), pass: cleared != null });
    console.log(JSON.stringify(rows[rows.length - 1]));
  }
  // 3. One odd reading (debris on the probe)
  for (let r = 1; r <= 10; r++) {
    await reset(); await p.waitForTimeout(3000); await states();
    await p.evaluate(() => document.querySelector('#btnSpike').click()); await p.waitForTimeout(12000);
    const s = await states(); const alerts = s.filter(x => x.alert).length, maxc = Math.max(0, ...s.map(x => x.cnt));
    rows.push({ scenario: 'Single false spike', run: r, alert_raised: alerts > 0, max_count: maxc, phone_alert: await phoneAlert(), map: await mapBadge(), pass: alerts === 0 && maxc >= 1 });
    console.log(JSON.stringify(rows[rows.length - 1]));
  }
  fs.writeFileSync(OUT + '/p1-results.json', JSON.stringify(rows, null, 1));
  await p.screenshot({ path: OUT + '/final.png' });
  await b.close();
})();
