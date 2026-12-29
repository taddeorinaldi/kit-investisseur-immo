// node bt_dump.js sfx_babord.json  -> écrit window.BT_SFX (bruitages + musique)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + process.cwd() + '/babord.html'); await p.waitForFunction(() => window.BT_SFX);
  fs.writeFileSync(process.argv[2], JSON.stringify(await p.evaluate(() => window.BT_SFX))); await b.close(); })();
