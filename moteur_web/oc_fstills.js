// node oc_fstills.js out_dir shot1,shot2 n  -> n images régulières dans chaque plan
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const out = process.argv[2], names = process.argv[3].split(','), n = parseInt(process.argv[4] || '8'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  await p.goto('file://' + process.cwd() + '/oc.html'); await p.evaluate(() => window.ready);
  for (const nm of names) { const [a, z] = await p.evaluate(nm => shotSpan(nm), nm);
    for (let k = 0; k < n; k++) { const t = a + (z - a) * (k + 0.5) / n;
      const url = await p.evaluate(t => { window.draw(t); return document.getElementById('c').toDataURL('image/jpeg', 0.7); }, t);
      fs.writeFileSync(`${out}/${nm}_${k}_${t.toFixed(2)}.jpg`, Buffer.from(url.split(',')[1], 'base64')); } }
  console.log(errs.slice(0, 10).join('\n')); await b.close(); })();
