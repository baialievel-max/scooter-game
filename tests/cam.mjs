import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1000, height: 650 } });
const errs=[]; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8080/game/');
await p.waitForFunction(() => window.__ready);
await p.click('#go'); await p.waitForTimeout(800);
const r = await p.evaluate(async () => {
  const h0 = window.__game.p.h;
  for (let i = 0; i < 20; i++) document.dispatchEvent(new MouseEvent('mousemove', { movementX: 40, movementY: 5 }));
  await new Promise(r => setTimeout(r, 3000));
  return { locked: !!document.pointerLockElement, h0, h: window.__game.p.h };
});
await p.screenshot({ path: '/tmp/g-cam.png' });
console.log(JSON.stringify(r)); console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
