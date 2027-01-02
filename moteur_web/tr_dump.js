// node tr_dump.js sfx_tresors.json  -> écrit window.TR_SFX (bruitages + musique)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + process.cwd() + '/tresors.html'); await p.waitForFunction(() => window.TR_SFX);
  fs.writeFileSync(process.argv[2], JSON.stringify(await p.evaluate(() => window.TR_SFX))); await b.close(); })();
