// node brand_render.js <dossier>  -> banniere_youtube.png (2560×1440), photo_profil.png (1080) + 800 px
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const out = process.argv[2] || '.'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (const [mode, w, h, name] of [['banner', 2560, 1440, 'banniere_youtube.png'], ['profile', 1080, 1080, 'photo_profil.png']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('file://' + process.cwd() + '/brand.html?mode=' + mode); await p.evaluate(() => window.ready);
    const url = await p.evaluate(() => { window.draw(0); return document.getElementById('c').toDataURL('image/png'); });
    fs.writeFileSync(`${out}/${name}`, Buffer.from(url.split(',')[1], 'base64')); await p.close(); }
  await b.close(); })();
