import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const errs = [];
for (const [w, h, touch, name] of [[1000, 680, false, 'pc'], [390, 844, true, 'phone']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message));
  await p.goto('http://localhost:8080/game/'); await p.waitForFunction(() => window.__ready);
  await p.evaluate(() => localStorage.setItem('kirin_money', '420')); await p.reload(); await p.waitForFunction(() => window.__ready);
  await p.waitForTimeout(800);
  await p.screenshot({ path: `/tmp/menu-${name}.png` });
  const out = [];
  await p.click('#mShop'); await p.waitForTimeout(300); out.push('shop open=' + await p.isVisible('#shop'));
  await p.click('#shopClose'); await p.waitForTimeout(300); out.push('back to menu=' + await p.isVisible('#start'));
  await p.click('#mGarage'); await p.waitForTimeout(300); out.push('garage open=' + await p.isVisible('#garage'));
  await p.click('#garageClose'); await p.waitForTimeout(300); out.push('back=' + await p.isVisible('#start'));
  await p.click('#mSettings'); await p.waitForTimeout(300); out.push('settings open=' + await p.isVisible('#settings'));
  if (name === 'pc') await p.screenshot({ path: '/tmp/menu-settings.png' });
  await p.click('#setSound'); await p.click('.seg button[data-q="0"]'); await p.click('#setMap');
  out.push('saved=' + await p.evaluate(() => localStorage.getItem('game_settings')));
  await p.click('#setClose'); await p.waitForTimeout(300);
  await p.click('#go'); await p.waitForTimeout(500); out.push('playing=' + !(await p.isVisible('#start')) + ' map hidden=' + !(await p.isVisible('#mini')));
  if (!touch) { await p.evaluate(() => document.exitPointerLock && document.exitPointerLock()); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(300); out.push('esc→menu=' + await p.isVisible('#start') + ' btn=' + await p.textContent('#go')); }
  console.log(name, out.join(' | '));
  await ctx.close();
}
console.log(errs.join('\n') || 'no errors');
await b.close();
