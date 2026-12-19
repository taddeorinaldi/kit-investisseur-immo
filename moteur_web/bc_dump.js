// node bc_dump.js sfx_boucanier.json  -> écrit window.BC_SFX (bruitages + musique)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + process.cwd() + '/boucanier.html'); await p.waitForFunction(() => window.BC_SFX);
  fs.writeFileSync(process.argv[2], JSON.stringify(await p.evaluate(() => window.BC_SFX))); await b.close(); })();
