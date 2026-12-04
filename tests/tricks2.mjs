import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1000, height: 650 } });
const errs=[]; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8080/game/');
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('kirin_money', '0'); });
await p.reload(); await p.waitForFunction(() => window.__ready);
await p.click('#go'); await p.waitForTimeout(300);
const out = await p.evaluate(() => {
  const g = window.__game, P = g.p, res = [];
  const reset = () => { Object.assign(P, { x: -147.5, z: 130, h: Math.PI, speed: 6, y: 0, vy: 0, grounded: true, stun: 0, mode: 1, battery: 100 }); };
  const run = (frames, fn) => { for (let i = 0; i < frames; i++) { fn && fn(i); g.step(1/60); } };
  const air = (fn) => { g.jump(); let i = 0; while (!P.grounded && i < 200) { fn && fn(i); g.step(1/60); i++; } return i; };
  const settle = () => run(120);  // let the combo pay out
  const trial = (label, fn, pre) => { reset(); if (pre) pre(); const s0 = P.score; const f = air(fn); settle(); res.push(`${label}: +${P.score - s0} (air ${f}f, stun ${P.stun > 0 ? 'YES' : 'no'})`); };
  trial('bunny hop', null);
  for (const t of ['barspin','tailwhip','backflip','frontflip','superman','nohander','nofooter','onehander'])
    trial(t, i => { if (i === 0) g.keys.req = t; });
  trial('180 (fakie)', i => { g.keys.right = i < 20; }); g.keys.right = false;
  trial('360', i => { g.keys.left = i < 40; }); g.keys.left = false;
  trial('combo barspin+tailwhip+nohander', i => { if (i === 0) g.keys.req = 'barspin'; if (i === 1) g.keys.req = 'tailwhip'; if (i === 2) g.keys.req = 'nohander'; });
  trial('late backflip (crash)', i => { if (i === 30) g.keys.req = 'backflip'; });
  // wheelie, manual
  reset(); let s0 = P.score; g.keys.wheelie = true; run(120); g.keys.wheelie = false; settle(); res.push('wheelie 2s: +' + (P.score - s0));
  reset(); s0 = P.score; g.keys.manual = true; run(120); g.keys.manual = false; settle(); res.push('manual 2s: +' + (P.score - s0));
  // ground combo: hop + barspin → land into manual
  reset(); s0 = P.score; air(i => { if (i === 0) g.keys.req = 'barspin'; }); g.keys.manual = true; run(60); g.keys.manual = false; settle(); res.push('hop+barspin → manual: +' + (P.score - s0));
  return res.join('\n') + '\nmoney ' + window.__money();
});
console.log(out);
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
