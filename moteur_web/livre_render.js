// node livre_render.js <page.html> <sortie_dossier> : écrit main.png (page gauche, fond perdu 300 DPI), coco.png, bob.png
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [page, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/' + page); await p.evaluate(() => window.ready);
  const jobs = process.argv[4] ? [[process.argv[4], 2588, 2625, 1080]] : [['main', 2588, 2625, 1080], ['coco', 900, 900, 520], ['bob', 900, 900, 620]];
  for (const [n, w, h, lw] of jobs) { const url = await p.evaluate(a => renderArt(...a), [n, w, h, lw]); fs.writeFileSync(`${out}/${n}.png`, Buffer.from(url.split(',')[1], 'base64')); }
  if (errs.length) console.log(errs); await b.close(); })();
