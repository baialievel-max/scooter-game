import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1204, height: 450 } });
await p.goto('file:///tmp/sheet2.html'); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/details-sheet.png' }); await b.close();
