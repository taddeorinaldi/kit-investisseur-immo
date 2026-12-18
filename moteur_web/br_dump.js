// node cc_dump.js sfx_boulets.json  -> écrit window.BR_SFX (bruitages + musique)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + process.cwd() + '/boulets.html'); await p.waitForFunction(() => window.BR_SFX);
  fs.writeFileSync(process.argv[2], JSON.stringify(await p.evaluate(() => window.BR_SFX))); await b.close(); })();
