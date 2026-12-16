// node cc_dump.js sfx_cerveau.json  -> écrit window.CC_SFX (bruitages + musique)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + process.cwd() + '/cerveau.html'); await p.waitForFunction(() => window.CC_SFX);
  fs.writeFileSync(process.argv[2], JSON.stringify(await p.evaluate(() => window.CC_SFX))); await b.close(); })();
