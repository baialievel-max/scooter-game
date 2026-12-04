import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const errs = [];
async function page(w, h, touch) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:8080/game/');
  await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  return p;
}
const d = await page(1200, 750, false);
await d.waitForTimeout(1500);
await d.screenshot({ path: '/tmp/g-start.png' });
await d.click('#go');
await d.keyboard.down('ArrowUp'); await d.waitForTimeout(4000);
await d.keyboard.down('ArrowRight'); await d.waitForTimeout(700); await d.keyboard.up('ArrowRight');
await d.waitForTimeout(800);
await d.screenshot({ path: '/tmp/g-ride.png' });
const st = await d.evaluate(() => { const p = window.__game.p; return { x: p.x.toFixed(1), z: p.z.toFixed(1), speed: p.speed.toFixed(1), bat: p.battery.toFixed(1) }; });
console.log('state', JSON.stringify(st));
await d.keyboard.up('ArrowUp');
const m = await page(390, 844, true);
await m.click('#go'); await m.waitForTimeout(2000);
await m.screenshot({ path: '/tmp/g-phone.png' });
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
