import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 900, height: 600 } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8080/game/', { timeout: 90000 }); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
await p.click('#go');
await p.addStyleTag({ content: '#dash,#tpanel{display:none!important}' });
for (const [n, x, z, h, pitch, dist] of [['tsq2', 2.5, 5, 3.14159, 0.12, 4]]) {
  await p.evaluate(([x, z, h, pitch, dist]) => { Object.assign(window.__game.p, { x, y: 0, z, h, speed: 0 }); window.__game.cam(0, pitch, dist); }, [x, z, h, pitch, dist]);
  for (let i = 0; i < 12; i++) await p.waitForTimeout(2500);
  await p.screenshot({ path: `/tmp/nyc-${n}.png`, timeout: 90000 });
}
console.log(errs.join('\n') || 'no errors');
await b.close();
