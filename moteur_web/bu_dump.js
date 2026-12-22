// node sa_dump.js sfx_buche.json  -> écrit window.BU_SFX (bruitages + musique)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + process.cwd() + '/buche.html'); await p.waitForFunction(() => window.BU_SFX);
  fs.writeFileSync(process.argv[2], JSON.stringify(await p.evaluate(() => window.BU_SFX))); await b.close(); })();
