import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 900, height: 600 } });
const errs=[]; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8080/game/'); await p.waitForFunction(() => window.__ready);
await p.click('#go'); await p.waitForTimeout(300);
const t = async (label, keysSeq) => {
  await p.evaluate(() => { const P = window.__game.p; Object.assign(P, { x: -147.5, z: 130, h: Math.PI, speed: 5, y: 0, vy: 0, grounded: true, stun: 0, spin: 0, fakie: 0 }); window.__s0 = P.score; });
  for (const [key, frames] of keysSeq) {
    await p.keyboard.press(key);
    await p.evaluate(n => { for (let i = 0; i < n; i++) window.__game.step(1/60); }, frames);
  }
  const r = await p.evaluate(() => { const g = window.__game, P = g.p; const combo = document.getElementById('combo').textContent; for (let i = 0; i < 150; i++) g.step(1/60); return { combo, pts: P.score - window.__s0, crash: P.stun > 0 }; });
  console.log(label.padEnd(30), JSON.stringify(r));
};
await t('Q only', [['KeyQ', 70]]);
await t('Q then F fast', [['KeyQ', 10], ['KeyF', 70]]);
await t('F then X then T', [['KeyF', 8], ['KeyX', 8], ['KeyT', 70]]);
await t('Space, wait, F late', [['Space', 35], ['KeyF', 70]]);
await t('spam Z X V H Q T', [['KeyZ', 3], ['KeyX', 3], ['KeyV', 3], ['KeyH', 3], ['KeyQ', 3], ['KeyT', 70]]);
console.log(errs.join('\n') || 'no errors');
await b.close();
