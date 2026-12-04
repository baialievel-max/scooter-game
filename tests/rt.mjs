import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 640, height: 420 } });
await p.goto('https://rainy-weasel-748.agentbuilt.app/game/'); await p.waitForFunction(() => window.__ready);
console.log('live version text:', await p.evaluate(() => document.body.innerText.match(/версия [0-9.]+/)?.[0]));
await p.click('#go'); await p.waitForTimeout(1000);
await p.keyboard.press('KeyF');
await p.waitForTimeout(12000);   // real time, game loop only (headless runs slowly)
console.log('real-time F: score', await p.evaluate(() => window.__game.p.score), 'stun', await p.evaluate(() => window.__game.p.stun > 0));
await b.close();
