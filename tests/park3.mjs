import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const errs = [];
const p = await b.newPage({ viewport: { width: 900, height: 600 } });
p.on('pageerror', e => errs.push(e.message));
const t0 = Date.now();
await p.goto('http://localhost:8080/game/', { timeout: 90000 }); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
console.log('load ms', Date.now() - t0);
await p.click('#go'); await p.waitForTimeout(500);
await p.addStyleTag({ content: '#dash,#tpanel{display:none!important}' });
// physics check: ride into the big bowl and out the other side
const r = await p.evaluate(() => { const g = window.__game, H = 800;
  const out = { depthAtCentre: g.groundH(0, H + 158), deepPit: g.groundH(-88, H + 165), flat: g.groundH(0, H + 135) };
  Object.assign(g.p, { x: 0, y: 0, z: H + 136, h: 0, speed: 8, vy: 0, grounded: true }); g.keys.gas = true;
  let minY = 0; for (let i = 0; i < 60 * 6; i++) { g.step(1 / 60); minY = Math.min(minY, g.p.y); } g.keys.gas = false;
  out.minY = minY.toFixed(2); out.end = [g.p.x.toFixed(1), g.p.y.toFixed(2), g.p.z.toFixed(1)]; return out; });
console.log(JSON.stringify(r));
for (const [n, x, z, h, yaw, pitch, dist] of [['bowl', 0, 800 + 136, 0, 0, 0.5, 4], ['deep', -88, 800 + 148, 0, 0, 0.55, 5], ['half', -100, 800 + 30, 0, 0, 0.3, 6], ['mega', 102, 800 + 5, 0, 0, 0.3, 4], ['overview', 0, 800 + 40, 0, 0, 0.75, 70]]) {
  await p.evaluate(([x, z, h, yaw, pitch, dist]) => { Object.assign(window.__game.p, { x, y: 0, z, h, speed: 0, vy: 0, grounded: true }); window.__game.cam(yaw, pitch, dist); }, [x, z, h, yaw, pitch, dist]);
  await p.waitForTimeout(6000);
  await p.screenshot({ path: `/tmp/park3-${n}.png`, timeout: 90000 });
}
console.log(errs.join('\n') || 'no errors');
await b.close();
