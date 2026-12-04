import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1000, height: 650 } });
const p = await ctx.newPage();
const errs=[]; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8080/game/');
await p.waitForFunction(() => window.__ready);
await p.click('#go'); await p.waitForTimeout(300);
const r = await p.evaluate(() => { const g = window.__game, P = g.p;
  Object.assign(P, { x: -147.5, z: 120, h: Math.PI, speed: 8, y: 0, vy: 0, grounded: true, stun: 0 });
  g.jump(); for (let i = 0; i < 120; i++) { if (i === 1) { g.keys.flipReq = true; } g.step(1/60); if (P.grounded && i > 5) break; }
  return { score: P.score, money: window.__money(), shown: document.getElementById('money').textContent }; });
console.log('after flip', JSON.stringify(r));
await p.reload(); await p.waitForFunction(() => window.__ready);
console.log('after reload money shown:', await p.evaluate(() => document.getElementById('money').textContent));
await p.click('#go'); await p.waitForTimeout(2500);
await p.screenshot({ path: '/tmp/g-money.png' });
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
