import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 900, height: 600 } });
const errs=[]; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8080/game/');
await p.waitForFunction(() => window.__ready);
await p.click('#go');
const r = await p.evaluate(() => { const g = window.__game, P = g.p, out = [];
  Object.assign(P, { x: -147.5, z: 120, h: Math.PI, speed: 0, stun: 0 });
  g.keys.wheelie = true; for (let i = 0; i < 600; i++) { g.step(1/60); if (i % 120 === 119) out.push(`${(i+1)/60}s angle=${(P.wheelieA*57.3).toFixed(0)}° pts=${P.wheeliePts.toFixed(0)}`); }
  return out.join(', '); });
console.log(r);
await p.waitForTimeout(3000);
await p.screenshot({ path: '/tmp/g-wheelie.png' });
await p.evaluate(() => { window.__game.keys.wheelie = false; });
await p.waitForTimeout(1500);
console.log('score', await p.evaluate(() => window.__game.p.score));
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
