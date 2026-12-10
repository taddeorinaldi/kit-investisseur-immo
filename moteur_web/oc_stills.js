// node oc_stills.js out_dir [offset]  -> une image par plan (milieu du plan)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const out = process.argv[2], off = parseFloat(process.argv[3] || '0.5'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + process.cwd() + '/oc.html'); await p.evaluate(() => window.ready);
  const shots = await p.evaluate(() => OC_SHOTS.map(s => [s[0], s[1]]));
  for (let i = 0; i < shots.length; i++) { const a = shots[i][1], nx = i + 1 < shots.length ? shots[i + 1][1] : a + 4, t = a + (nx - a) * off;
    const url = await p.evaluate(t => { window.draw(t); return document.getElementById('c').toDataURL('image/jpeg', 0.8); }, t);
    fs.writeFileSync(`${out}/${String(i).padStart(3, '0')}_${shots[i][0]}.jpg`, Buffer.from(url.split(',')[1], 'base64')); }
  await b.close(); })();
