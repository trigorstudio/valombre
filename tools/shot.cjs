// usage: node tools/shot.cjs <url> <out.png> [quick]
const { chromium } = require('playwright-core');
(async () => {
  const [url, out, mode] = process.argv.slice(2);
  const b = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
  await p.goto(url, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1800);
  await p.keyboard.press('m'); // son coupé
  if (mode === 'quick') { await p.keyboard.press('r'); await p.waitForTimeout(2200); }
  await p.screenshot({ path: out });
  await b.close();
})();
