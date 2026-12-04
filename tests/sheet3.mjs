import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1212, height: 204 } });
await p.goto('file:///tmp/sheet3.html'); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/phone-sheet.png' }); await b.close();
