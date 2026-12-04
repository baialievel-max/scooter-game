import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1000, height: 650 } });
const errs=[]; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8080/game/');
await p.waitForFunction(() => window.__ready);
await p.click('#go');
await p.waitForTimeout(500);
const lockedA = await p.evaluate(() => !!document.pointerLockElement);
if (!lockedA) { await p.mouse.click(500, 300); await p.waitForTimeout(500); }
const locked = await p.evaluate(() => !!document.pointerLockElement);
const h0 = await p.evaluate(() => window.__game.p.h);
await p.evaluate(() => { window.__mx = []; document.addEventListener('mousemove', e => window.__mx.push(e.movementX)); });
await p.mouse.down();
for (let i = 0; i < 10; i++) { await p.mouse.move(500 + (i + 1) * 30, 300); await p.waitForTimeout(150); }
await p.waitForTimeout(1500);
const st = await p.evaluate(() => ({ h: window.__game.p.h, speed: window.__game.p.speed }));
await p.mouse.up();
await p.screenshot({ path: '/tmp/g-mouse.png' });
console.log('mx', JSON.stringify(await p.evaluate(() => window.__mx)));
console.log('locked', locked, 'h0', h0.toFixed(2), 'h', st.h.toFixed(2), 'speed', st.speed.toFixed(2));
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
