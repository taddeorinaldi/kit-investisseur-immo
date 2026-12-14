// node pn_dump.js sfx_perenoel.json  -> écrit window.PN_SFX (bruitages + musique)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + process.cwd() + '/perenoel.html'); await p.waitForFunction(() => window.PN_SFX);
  fs.writeFileSync(process.argv[2], JSON.stringify(await p.evaluate(() => window.PN_SFX))); await b.close(); })();
