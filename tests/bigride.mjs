import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const errs = [];
const p = await b.newPage({ viewport: { width: 900, height: 600 } });
p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8080/game/'); await p.waitForFunction(() => window.__ready);
await p.click('#go'); await p.waitForTimeout(500);
// drive with deterministic physics steps far out: 300 m along the main street
await p.evaluate(() => { const g = window.__game; Object.assign(g.p, { x: 2.5, z: -2, h: Math.PI }); g.keys.gas = true; for (let i = 0; i < 60 * 30; i++) g.step(1 / 60); g.keys.gas = false; for (let i = 0; i < 60 * 4; i++) g.step(1 / 60); });
const st = await p.evaluate(() => { const P = window.__game.p; return { x: P.x.toFixed(1), z: P.z.toFixed(1), v: P.speed.toFixed(1) }; });
console.log('after 30 s ride', JSON.stringify(st));
await p.evaluate(() => window.__game.cam(0, 0.3, -6));
await p.waitForTimeout(8000);
await p.screenshot({ path: '/tmp/big-ride.png', timeout: 90000 });
await p.evaluate(() => window.__game.goSkatepark()); await p.waitForTimeout(6000);
await p.screenshot({ path: '/tmp/big-sp.png', timeout: 90000 });
console.log(errs.join('\n') || 'no errors');
await b.close();
