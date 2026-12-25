// node couverture_render.js : couverture.pdf (KDP) + aperçus (face avant seule, couverture complète)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1700, height: 840 }, deviceScaleFactor: 2 });
  await p.goto('file://' + process.cwd() + '/couverture.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.pdf({ path: 'couverture.pdf', preferCSSPageSize: true, printBackground: true });
  await (await p.$('.wrap')).screenshot({ path: 'apercus/couverture_complete.png' });
  const f = await p.$('.front'); const bb = await f.boundingBox();
  await p.screenshot({ path: 'apercus/couverture_face.png', clip: { x: bb.x, y: bb.y + 12, width: bb.width - 12, height: bb.height - 24 } });
  await b.close(); })();
