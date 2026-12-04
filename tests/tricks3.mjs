import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 800, height: 500 } });
const errs=[]; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8080/game/');
await p.waitForFunction(() => window.__ready);
await p.click('#go');
await p.evaluate(() => {
  const g = window.__game, P = g.p;
  window.T = {
    reset: () => Object.assign(P, { x: -147.5, z: 130, h: Math.PI, speed: 6, y: 0, vy: 0, grounded: true, stun: 0, mode: 1, battery: 100, spin: 0, fakie: 0 }),
    run: (n, fn) => { for (let i = 0; i < n; i++) { fn && fn(i); g.step(1/60); } },
    air: fn => { g.jump(); let i = 0; while (!P.grounded && i < 200) { fn && fn(i); g.step(1/60); i++; } return i; },
  };
});
const trial = async (label, code) => {
  const t0 = Date.now();
  const r = await p.evaluate(code);
  console.log(label.padEnd(34), r, `(${Date.now() - t0}ms)`);
};
const mk = body => `(() => { const g = window.__game, P = g.p, T = window.T; T.reset(); const s0 = P.score; ${body}; T.run(100); return '+' + (P.score - s0) + (P.stun > 0 ? ' CRASH' : ''); })()`;
await trial('bunny hop', mk(`T.air()`));
for (const t of ['barspin','tailwhip','backflip','frontflip','superman','nohander','nofooter','onehander'])
  await trial(t, mk(`T.air(i => { if (i === 0) g.keys.req = '${t}'; })`));
await trial('180 → fakie', mk(`T.air(i => { g.keys.right = i < 20; }); g.keys.right = false`));
await trial('360', mk(`T.air(i => { g.keys.left = i < 40; }); g.keys.left = false`));
await trial('combo bar+tail+nohander', mk(`T.air(i => { if (i===0) g.keys.req='barspin'; if (i===1) g.keys.req='tailwhip'; if (i===2) g.keys.req='nohander'; })`));
await trial('late backflip = crash', mk(`T.air(i => { if (i === 30) g.keys.req = 'backflip'; })`));
await trial('wheelie 2s', mk(`g.keys.wheelie = true; T.run(120); g.keys.wheelie = false`));
await trial('manual 2s', mk(`g.keys.manual = true; T.run(120); g.keys.manual = false`));
await trial('hop+barspin → manual', mk(`T.air(i => { if (i === 0) g.keys.req = 'barspin'; }); g.keys.manual = true; T.run(60); g.keys.manual = false`));
console.log('money', await p.evaluate(() => window.__money()));
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
