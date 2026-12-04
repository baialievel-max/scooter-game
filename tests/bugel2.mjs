import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const errs = [];
for (const [id, wa, name] of [['WISH', 0.25, 'bike-side'], ['WISH', 1.0, 'bike-wheelie'], ['G2', 0.25, 'scooter-side'], ['G2', 1.0, 'scooter-wheelie']]) {
  const p = await b.newPage({ viewport: { width: 560, height: 420 } });
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8080/game/'); await p.waitForFunction(() => window.__ready);
  await p.evaluate(id => { localStorage.setItem('scooter_owned_v2', JSON.stringify(['M365', id])); localStorage.setItem('scooter_sel_v2', id); localStorage.setItem('acc_bugel', '1'); localStorage.setItem('acc_bugel_on', '1'); }, id);
  await p.reload(); await p.waitForFunction(() => window.__ready);
  await p.click('#go'); await p.waitForTimeout(300);
  await p.evaluate(wa => { const g = window.__game, P = g.p; Object.assign(P, { x: 0, z: 200, h: 0, speed: 0 }); g.cam(-1.57, 0.08, -3.6);
    const st = document.createElement('style'); st.textContent = '#dash,#top,#mini{display:none!important}'; document.head.appendChild(st);
    if (wa > 0.5) { g.keys.wheelie = true; } }, wa);
  await p.waitForTimeout(9000);
  await p.screenshot({ path: `/tmp/bg-${name}.png`, clip: { x: 80, y: 70, width: 400, height: 300 } });
  await p.close();
}
console.log(errs.join('\n') || 'no errors');
await b.close();
