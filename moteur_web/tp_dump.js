// node tp_dump.js sfx_tempete.json  -> écrit window.TP_SFX (bruitages + musique)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + process.cwd() + '/tempete.html'); await p.waitForFunction(() => window.TP_SFX);
  fs.writeFileSync(process.argv[2], JSON.stringify(await p.evaluate(() => window.TP_SFX))); await b.close(); })();
