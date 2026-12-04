import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 800, height: 500 } });
const errs=[]; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
await p.goto('http://localhost:8080/game/', { timeout: 20000 });
const ok = await p.waitForFunction(() => window.__ready, null, { timeout: 20000 }).then(() => true, () => false);
console.log('ready', ok); console.log(errs.join('\n') || 'no errors');
await b.close();
