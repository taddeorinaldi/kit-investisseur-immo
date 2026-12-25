// node maquette_render.js : maquette.pdf (KDP, fond perdu) + aperçus des doubles pages (PNG) dans apercus/
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); fs.mkdirSync('apercus', { recursive: true });
  const p = await b.newPage({ viewport: { width: 828, height: 840 }, deviceScaleFactor: 2 });
  await p.goto('file://' + process.cwd() + '/maquette.html'); await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.pdf({ path: 'maquette.pdf', preferCSSPageSize: true, printBackground: true });
  const n = await p.evaluate(() => document.querySelectorAll('.page').length);
  for (let i = 0; i < n; i++) { const el = (await p.$$('.page'))[i]; await el.screenshot({ path: `apercus/page${i + 1}.png` }); }
  await b.close(); })();
