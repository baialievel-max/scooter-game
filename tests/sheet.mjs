import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 912, height: 990 } });
await p.goto('file:///tmp/sheet.html'); await p.waitForTimeout(500);
await p.screenshot({ path: '/tmp/tricks-sheet.png', fullPage: true });
await b.close();
