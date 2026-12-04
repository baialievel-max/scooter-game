import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1000, height: 650 } });
const errs=[]; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8080/game/');
await p.waitForFunction(() => window.__ready);
await p.click('#go'); await p.waitForTimeout(300);
const out = await p.evaluate(() => {
  const g = window.__game, P = g.p, res = [];
  const reset = () => Object.assign(P, { x: -147.5, z: 120, h: Math.PI, speed: 8, y: 0, vy: 0, grounded: true, stun: 0, mode: 2 });
  const air = (setup, frames = 120) => { g.jump(); for (let i = 0; i < frames; i++) { setup(i); g.step(1/60); if (P.grounded && i > 5) break; } };
  // 1) flip only
  reset(); let s0 = P.score; air(i => { if (i === 1) g.keys.flipReq = true; }); res.push('flip: +' + (P.score - s0) + ' stun=' + P.stun.toFixed(1));
  // 2) 360 by holding right ~0.6s
  reset(); s0 = P.score; air(i => { g.keys.right = i < 30; }); g.keys.right = false; res.push('360: +' + (P.score - s0) + ' stun=' + P.stun.toFixed(1));
  // 3) tailwhip + flip combo
  reset(); s0 = P.score; air(i => { if (i === 1) g.keys.tailReq = true; if (i === 2) g.keys.flipReq = true; }); res.push('tail+flip: +' + (P.score - s0) + ' stun=' + P.stun.toFixed(1));
  // 4) late flip → crash
  reset(); s0 = P.score; air(i => { if (i === 45) g.keys.flipReq = true; }); res.push('late flip: +' + (P.score - s0) + ' stun=' + P.stun.toFixed(1) + ' speed=' + P.speed);
  // 5) wheelie 2s
  reset(); P.stun = 0; s0 = P.score; g.keys.gas = true; g.keys.wheelie = true; for (let i = 0; i < 120; i++) g.step(1/60); g.keys.wheelie = false; for (let i = 0; i < 5; i++) g.step(1/60); g.keys.gas = false;
  res.push('wheelie: +' + (P.score - s0));
  return res.join('\n');
});
console.log(out);
await p.evaluate(() => { const g = window.__game; Object.assign(g.p, { x: -147.5, z: 120, h: Math.PI, speed: 6, stun: 0 }); g.jump(); g.keys.tailReq = true; g.keys.flipReq = true; });
await p.waitForTimeout(700);
await p.screenshot({ path: '/tmp/g-trick.png' });
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
