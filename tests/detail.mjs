import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const errs = [];
for (const id of (process.argv[2] || 'M365,G4,WISH').split(',')) {
  const p = await b.newPage({ viewport: { width: 560, height: 420 } });
  p.on('pageerror', e => errs.push(id + ': ' + e.message));
  await p.goto('http://localhost:8080/game/'); await p.waitForFunction(() => window.__ready);
  await p.evaluate(id => { localStorage.setItem('scooter_owned_v2', JSON.stringify(['M365', id])); localStorage.setItem('scooter_sel_v2', id); }, id);
  await p.reload(); await p.waitForFunction(() => window.__ready);
  await p.click('#go'); await p.waitForTimeout(300);
  await p.evaluate(() => { const P = window.__game.p; Object.assign(P, { x: 0, z: 200, h: 0 });
    window.__game.cam(-1.0, 0.3, -4.1);
    const st = document.createElement('style'); st.textContent = '#dash,#top,#mini{display:none!important}'; document.head.appendChild(st); });
  await p.waitForTimeout(9000);
  await p.screenshot({ path: `/tmp/detail-${id}.png`, clip: { x: 90, y: 90, width: 380, height: 300 } });
  await p.close();
}
console.log(errs.join('\n') || 'no errors');
await b.close();
