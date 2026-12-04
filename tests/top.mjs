import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 600, height: 400 } });
await p.goto('http://localhost:8080/game/');
await p.waitForFunction(() => window.__ready);
console.log(await p.evaluate(() => { const g = window.__game;
  Object.assign(g.p, { x: -150 + 2.5, z: 140, h: Math.PI, speed: 0, mode: 2, battery: 100 }); g.keys.gas = true;
  const out = []; for (let t = 1; t <= 300; t++) { g.step(1/60); if (t % 60 === 0) out.push(`${t/60}s: ${Math.round(g.p.speed*3.6)} км/ч (z=${g.p.z.toFixed(0)})`); }
  return out.join(', '); }));
await b.close();
