const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 800 } })).newPage();
  await p.goto('http://localhost:5174/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2500);
  await p.keyboard.press('Enter');
  for (let i = 0; i < 9; i++) { await p.waitForTimeout(650); await p.keyboard.press('Enter'); }
  await p.waitForTimeout(1200);
  // clique « Partir mourir ailleurs »
  await p.evaluate(() => {
    const t = [...document.querySelectorAll('button, div, span')].find(x => /Partir mourir/.test(x.innerText || '') && x.children.length < 4);
    if (t) t.click();
  });
  await p.waitForTimeout(1500);
  for (let i = 0; i < 6; i++) {
    const btn = await p.evaluate(() => {
      const bs = [...document.querySelectorAll('button, .btn, [onclick], div')];
      const t = bs.find(x => /Continuer/.test(x.innerText || '') && (x.innerText||'').length < 30);
      if (t) { t.click(); return true; } return false;
    });
    if (!btn) break;
    await p.waitForTimeout(700);
  }
  await p.waitForTimeout(1500);
  await p.screenshot({ path: 'proto_scene.png' });
  await b.close();
})();
