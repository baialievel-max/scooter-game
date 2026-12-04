import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const errs = [];
const p = await b.newPage({ viewport: { width: 900, height: 600 } });
p.on('pageerror', e => errs.push(e.message));
p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
const t0 = Date.now();
await p.goto('http://localhost:8080/game/'); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
console.log('load ms', Date.now() - t0);
await p.click('#go'); await p.waitForTimeout(500);
for (const [n, x, z, h, yaw, pitch, dist] of [['center', 0, 2.5, 0, 0, 0.35, -6], ['far', 300, 302.5, -1.57, 0, 0.6, -14], ['edge', -780, -752.5, 0.8, 0, 0.3, -6], ['mid', 600, 652.5, 0, 0, 0.3, -6]]) {
  await p.evaluate(([x, z, h, yaw, pitch, dist]) => { Object.assign(window.__game.p, { x, z, h, speed: 0 }); window.__game.cam(yaw, pitch, dist); }, [x, z, h, yaw, pitch, dist]);
  await p.waitForTimeout(7000);
  const info = await p.evaluate(() => { const r = window.__game.renderer.info.render; return { calls: r.calls, tris: r.triangles }; });
  console.log(n, JSON.stringify(info));
  await p.screenshot({ path: `/tmp/big-${n}.png`, timeout: 90000 });
}
console.log(errs.join('\n') || 'no errors');
await b.close();
