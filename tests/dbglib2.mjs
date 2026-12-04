import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 600, height: 400 } });
await p.goto('http://localhost:8080/game/', { timeout: 90000 }); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
await p.click('#go');
await p.evaluate(() => { Object.assign(window.__game.p, { x: -118, y: 0, z: 995, h: -1.75, speed: 0 }); window.__game.cam(0, 0.2, 10); });
for (let i = 0; i < 12; i++) { await p.waitForTimeout(2500); }
console.log(await p.evaluate(() => { const g = window.__game, c = g.camera; const v = c.position.clone(); const t = v.clone().set(-430, 50, 960).project(c);
  let statue = null; g.scene.traverse(o => { if (o.isMesh && o.geometry.parameters && o.geometry.parameters.radiusTop === 42) statue = o; });
  const fr = new (c.constructor === Object ? Object : window.THREE_Frustum || Object)();
  return JSON.stringify({ cam: c.position.toArray().map(x => x.toFixed(1)), proj: t.toArray().map(x => x.toFixed(2)), far: c.far, fog: [g.scene.fog.near, g.scene.fog.far], vis: statue.visible, fc: statue.frustumCulled }); }));
await p.screenshot({ path: '/tmp/lib3.png' });
await b.close();
