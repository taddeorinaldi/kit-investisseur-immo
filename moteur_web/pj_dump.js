// node pj_dump.js sfx_janvier.json  -> écrit window.PJ_SFX (bruitages + musique)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + process.cwd() + '/janvier.html'); await p.waitForFunction(() => window.PJ_SFX);
  fs.writeFileSync(process.argv[2], JSON.stringify(await p.evaluate(() => window.PJ_SFX))); await b.close(); })();
