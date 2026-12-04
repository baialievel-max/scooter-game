import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const errs = [];
async function test(touch) {
  const ctx = await b.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 900, height: 600 }, hasTouch: touch, isMobile: touch });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8080/game/'); await p.waitForFunction(() => window.__ready);
  await p.click('#go'); await p.waitForTimeout(500);
  const res = [];
  const tricks = touch ? ['barspin', 'backflip', 'superman', 'nohander'] : [['KeyQ','barspin'], ['KeyF','backflip'], ['KeyZ','superman'], ['KeyX','nohander'], ['KeyT','tailwhip'], ['KeyE','frontflip'], ['KeyV','nofooter'], ['KeyH','onehander']];
  for (const t of tricks) {
    await p.evaluate(() => { const P = window.__game.p; Object.assign(P, { x: -147.5, z: 130, h: Math.PI, speed: 5, y: 0, vy: 0, grounded: true, stun: 0 }); });
    if (touch) await p.tap(`[data-trick="${t}"]`); else await p.keyboard.press(t[0]);
    // run the game forward deterministically
    const r = await p.evaluate(() => { const g = window.__game, P = g.p; const act = JSON.stringify(P.act); const air = !P.grounded;
      for (let i = 0; i < 160; i++) g.step(1/60); return { air, act, combo: document.getElementById('combo').textContent, stun: P.stun > 0 }; });
    res.push(`${touch ? t : t[0] + ' ' + t[1]}: started in air=${r.air} act=${r.act} combo="${r.combo}" crash=${r.stun}`);
  }
  console.log((touch ? 'PHONE' : 'PC') + '\n' + res.join('\n'));
  await ctx.close();
}
await test(false); await test(true);
console.log(errs.join('\n') || 'no errors');
await b.close();
