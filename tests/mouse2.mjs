import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1000, height: 650 } });
await p.goto('http://localhost:8080/game/');
await p.waitForFunction(() => window.__ready);
await p.click('#go'); await p.waitForTimeout(500);
const r = await p.evaluate(async () => {
  const g = window.__game; g.p.speed = 5; const h0 = g.p.h;
  for (let i = 0; i < 10; i++) document.dispatchEvent(new MouseEvent('mousemove', { movementX: 30 }));
  await new Promise(r => setTimeout(r, 2500));
  return { locked: !!document.pointerLockElement, h0, h: g.p.h, sp: g.p.speed, started: !!document.getElementById("start").style.display };
});
console.log(JSON.stringify(r));
await b.close();
