const { chromium } = require('playwright-core');
(async () => {
  const [url, out] = process.argv.slice(2);
  const b = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
  await p.goto(url, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1800);
  await p.keyboard.press('m');
  await p.keyboard.press('r');
  await p.waitForTimeout(2200);
  await p.screenshot({ path: out, clip: { x: 100, y: 480, width: 1400, height: 380 } });
  await b.close();
})();
