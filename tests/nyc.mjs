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
const shots = JSON.parse(process.argv[2] || '[["start",2.5,30,3.14159,0,0.12,2],["tsq",2.5,-110,3.14159,0,0.05,2],["cp",2.5,-140,3.14159,0,0.35,25],["liberty",-100,990,-1.2,0,0.05,2],["air",2.5,200,3.14159,0,0.5,60]]');
for (const [n, x, z, h, yaw, pitch, dist] of shots) {
  await p.evaluate(([x, z, h, yaw, pitch, dist]) => { Object.assign(window.__game.p, { x, y: 0, z, h, speed: 0, vy: 0, grounded: true }); window.__game.cam(yaw, pitch, dist); }, [x, z, h, yaw, pitch, dist]);
  await p.waitForTimeout(7000);
  const info = await p.evaluate(() => window.__game.renderer.info.render.calls);
  console.log(n, 'calls', info);
  await p.screenshot({ path: `/tmp/nyc-${n}.png`, timeout: 90000 });
}
console.log(errs.join('\n') || 'no errors');
await b.close();
