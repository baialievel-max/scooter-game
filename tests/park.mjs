import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1000, height: 640 } });
const errs=[]; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
await p.goto('http://localhost:8080/game/'); await p.waitForFunction(() => window.__ready);
await p.evaluate(() => { localStorage.setItem('scooter_owned_v2', '["M365","G2","WISH"]'); localStorage.setItem('kirin_money', '800'); });
await p.reload(); await p.waitForFunction(() => window.__ready);
await p.click('#go'); await p.waitForTimeout(300);
// ride from city through the gate into the park
const r = await p.evaluate(() => { const g = window.__game, P = g.p;
  Object.assign(P, { x: 1, z: 140, h: 0, speed: 0, mode: 2, battery: 100, stun: 0 }); g.keys.gas = true;
  for (let i = 0; i < 300; i++) g.step(1/60); g.keys.gas = false;
  const inPark = P.z; 
  // mega jump
  Object.assign(P, { x: -55, z: 160 + 12, h: 0, speed: 15, y: 0, vy: 0, grounded: true, stun: 0 }); let maxY = 0, air = 0;
  g.keys.gas = true; for (let i = 0; i < 300; i++) { g.step(1/60); maxY = Math.max(maxY, P.y); if (!P.grounded) air++; } g.keys.gas = false;
  // fence blocks outside the gate
  Object.assign(P, { x: 60, z: 150, h: 0, speed: 10, y: 0, vy: 0, grounded: true, stun: 0 }); for (let i = 0; i < 120; i++) g.step(1/60);
  return { zAfterGate: inPark.toFixed(1), megaMaxY: maxY.toFixed(1), megaAirFrames: air, fenceZ: P.z.toFixed(1) }; });
console.log(JSON.stringify(r));
await p.evaluate(() => window.__game.goSkatepark()); await p.waitForTimeout(3500);
await p.screenshot({ path: '/tmp/park1.png' });
await p.keyboard.press('KeyK'); await p.waitForTimeout(500);
console.log('garage cards:', await p.$$eval('#garageGrid h3', a => a.map(x => x.textContent).join(', ')));
await p.screenshot({ path: '/tmp/garage.png' });
await p.keyboard.press('KeyG'); await p.waitForTimeout(500);
console.log('shop cards (scooters tab):', await p.$$eval('#shopGrid h3', a => a.map(x => x.textContent).join(', ')));
console.log(errs.join('\n') || 'no errors');
await b.close();
