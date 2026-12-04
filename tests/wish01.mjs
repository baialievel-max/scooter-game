import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const errs = [];
const p = await b.newPage({ viewport: { width: 560, height: 420 } });
p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8080/game/'); await p.waitForFunction(() => window.__ready);
await p.evaluate(() => { localStorage.setItem('scooter_owned_v2', JSON.stringify(['M365', 'WISH01'])); localStorage.setItem('scooter_sel_v2', 'WISH01'); localStorage.setItem('acc_bugel_on','0'); });
await p.reload(); await p.waitForFunction(() => window.__ready);
await p.click('#go'); await p.waitForTimeout(300);
await p.evaluate(() => { const P = window.__game.p; Object.assign(P, { x: 0, z: 200, h: 0 });
  const st = document.createElement('style'); st.textContent = '#dash,#top,#mini,.pill,#pills{display:none!important}'; document.head.appendChild(st); });
for (const [n, yaw, pitch, dist] of (process.argv[2] ? JSON.parse(process.argv[2]) : [['a', -1.0, 0.25, -3.6], ['b', 1.57, 0.12, -3.4], ['c', -0.6, 0.2, -3.2]])) {
  await p.evaluate(([y, pi, d]) => window.__game.cam(y, pi, d), [yaw, pitch, dist]);
  await p.waitForTimeout(6000);
  await p.screenshot({ path: `/tmp/wish01-${n}.png`, clip: { x: 60, y: 60, width: 440, height: 330 } });
}
console.log(errs.join('\n') || 'no errors');
await b.close();
