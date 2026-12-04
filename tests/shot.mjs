import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const errs = [];
async function run(w, h, name, clicks, explode) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', e => errs.push(name + ': ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(name + ' console: ' + m.text()); });
  await p.goto('http://localhost:8080/');
  await p.waitForFunction(() => window.__ready, null, { timeout: 30000 });
  for (let i = 0; i < clicks; i++) await p.click('#next');
  if (explode) await p.click('#explode');
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `/home/agent/scooter3d/shot-${name}.png` });
  await p.close();
}
await run(1200, 800, 'step0', 0);
await run(1200, 800, 'step6', 6);
await run(1200, 800, 'exploded', 0, true);
await run(390, 844, 'phone3', 3);
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
