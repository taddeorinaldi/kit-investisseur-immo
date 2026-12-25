// node rv_dump.js sfx_reveillon.json  -> écrit window.RV_SFX (bruitages + musique)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + process.cwd() + '/reveillon.html'); await p.waitForFunction(() => window.RV_SFX);
  fs.writeFileSync(process.argv[2], JSON.stringify(await p.evaluate(() => window.RV_SFX))); await b.close(); })();
