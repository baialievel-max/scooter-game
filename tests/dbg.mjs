import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 900, height: 600 } });
await p.goto('http://localhost:8080/game/');
await p.waitForFunction(() => window.__ready);
await p.click('#go');
for (const t of [1000, 4000]) {
  await p.waitForTimeout(t);
  console.log(await p.evaluate(() => { const g = window.__game, c = g.camera.position; return `cam ${c.x.toFixed(1)},${c.y.toFixed(1)},${c.z.toFixed(1)} p ${g.p.x.toFixed(1)},${g.p.z.toFixed(1)} h=${g.p.h.toFixed(2)} groundVis=${g.ground.visible} locked=${!!document.pointerLockElement}`; }));
}
await p.screenshot({ path: '/tmp/g-dbg.png' });
await b.close();
