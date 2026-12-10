// node oc_dump.js sfx.json  -> écrit window.OC_SFX (bruitages + repères musicaux)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + process.cwd() + '/oc.html'); await p.evaluate(() => window.ready);
  fs.writeFileSync(process.argv[2], JSON.stringify(await p.evaluate(() => window.OC_SFX))); await b.close(); })();
