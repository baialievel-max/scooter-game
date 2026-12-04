import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
for (const [w, h, touch, name] of [[1100, 700, false, 'pc'], [390, 844, true, 'phone']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8080/game/');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('kirin_money', '1100'); });
  await p.reload(); await p.waitForFunction(() => window.__ready);
  await p.click('#go'); await p.waitForTimeout(300);
  await p.evaluate(() => window.__shop.openShop()); await p.waitForTimeout(400);
  const cards1 = await p.$$eval('.shopcard h3', a => a.map(x => x.textContent));
  await p.click('.tab[data-tab="bike"]'); await p.waitForTimeout(300);
  const cards2 = await p.$$eval('.shopcard h3', a => a.map(x => x.textContent));
  await p.screenshot({ path: `/tmp/tabs-${name}.png` });
  await p.click('[data-buy="WISH"]'); await p.waitForTimeout(300);
  console.log(name, 'scooters tab:', cards1.join(', '), '| bikes tab:', cards2.join(', '), '| bought:', await p.evaluate(() => window.__shop.cur() + ' money ' + window.__money()));
  console.log(errs.length ? errs.join('\n') : 'no errors');
  await ctx.close();
}
await b.close();
