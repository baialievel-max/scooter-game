import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 600, height: 400 } });
await p.goto('http://localhost:8080/game/');
await p.waitForFunction(() => window.__ready);
const out = await p.evaluate(() => { const g = window.__game, res = [];
  for (const [i, r] of g.ramps.entries()) {
    Object.assign(g.p, { x: r.cx - r.dx * 10, z: r.cz - r.dz * 10, y: 0, vy: 0, grounded: true, h: Math.atan2(r.dx, r.dz), speed: 15.3, mode: 2, battery: 100 });
    g.keys.gas = true; let maxY = 0, airT = 0;
    for (let k = 0; k < 150; k++) { g.step(1/60); maxY = Math.max(maxY, g.p.y); if (!g.p.grounded) airT += 1/60; }
    res.push(`ramp${i} maxY=${maxY.toFixed(2)} air=${airT.toFixed(2)}s`);
  }
  return res.join('\n') + '\nstars=' + document.getElementById('stars').textContent; });
console.log(out);
await b.close();
