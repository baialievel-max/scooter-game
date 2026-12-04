import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 600, height: 400 } });
await p.goto('http://localhost:8080/game/', { timeout: 90000 }); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
console.log(await p.evaluate(() => { const out = []; window.__game.scene.traverse(o => { if (o.isMesh && o.geometry.parameters && o.geometry.parameters.radiusTop === 42) { const v = new o.position.constructor(); o.getWorldPosition(v); out.push(v.toArray(), o.visible, o.parent.visible); } }); return JSON.stringify(out); }));
await b.close();
