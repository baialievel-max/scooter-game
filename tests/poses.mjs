import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 520, height: 420 } });
await p.goto('http://localhost:8080/game/');
await p.waitForFunction(() => window.__ready);
await p.click('#go');
await p.evaluate(() => { for (let i = 0; i < 4; i++) document.dispatchEvent(new MouseEvent('mousemove', { movementX: 95, movementY: -10 })); });
await p.waitForTimeout(2500);
const poses = [['superman', 0.5], ['nohander', 0.5], ['nofooter', 0.5], ['onehander', 0.5], ['barspin', 0.3], ['tailwhip', 0.3], ['backflip', 0.4], ['frontflip', 0.4]];
for (const [id, t] of poses) {
  await p.evaluate(([id, t]) => { clearInterval(window.__hold); const P = window.__game.p;
    window.__hold = setInterval(() => { P.act = { [id]: t }; P.y = 1.2; P.vy = 0; P.grounded = false; P.speed = 0; P.stun = 0; }, 3); }, [id, t]);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `/tmp/pose-${id}.png`, clip: { x: 110, y: 80, width: 300, height: 300 } });
}
await p.evaluate(() => { clearInterval(window.__hold); const P = window.__game.p; Object.assign(P, { act: {}, y: 0, grounded: true }); window.__game.keys.manual = true; });
await p.waitForTimeout(2500);
await p.screenshot({ path: '/tmp/pose-manual.png', clip: { x: 110, y: 80, width: 300, height: 300 } });
await b.close();
