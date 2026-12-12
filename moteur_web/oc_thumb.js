// node oc_thumb.js <sortie.png> [instant]  -> miniature YouTube 1280×720 de « La dernière bataille de Barbe Noire »
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const out = process.argv[2] || 'miniature_ocracoke.png';
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + process.cwd() + '/oc.html'); await p.evaluate(() => window.ready);
  const url = await p.evaluate((TT) => {
    const t = TT;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1920, 1080);
    // décor : ciel et mer rouges, Barbe Noire en gros plan, mèches allumées
    cam(1.7, 870, 330); skyL(t, 'red', 700); seaL(t, 'red', 700, 1200);
    npc(t, 'teach', 600, 470, 1.3, { mood: 'angry', arms: ARMS.up, still: true, m: 0.9 });
    scr();
    // assombrir à droite pour le texte + vignette
    let g = ctx.createLinearGradient(820, 0, 1920, 0); g.addColorStop(0, 'rgba(20,0,0,0)'); g.addColorStop(0.35, 'rgba(20,0,0,.72)'); g.addColorStop(1, 'rgba(15,0,0,.88)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
    g = ctx.createRadialGradient(700, 420, 300, 900, 540, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
    const T = (txt, x, y, size, fill, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `900 ${size}px Pop`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.lineWidth = size * 0.2; ctx.strokeText(txt, 0, 0); ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); ctx.restore(); };
    T('5 BALLES', 1430, 230, 170, '#ffffff', -0.03);
    T('20 COUPS', 1430, 430, 170, '#FFD93B', -0.03);
    T('DE SABRE', 1430, 610, 140, '#FFD93B', -0.03);
    // tampon rouge
    ctx.save(); ctx.translate(1430, 850); ctx.rotate(-0.06);
    ctx.fillStyle = '#d3202b'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-360, -85, 720, 170, 22); ctx.fill(); ctx.stroke();
    ctx.font = '900 104px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('IMMORTEL ?', 0, 6); ctx.restore();
    return document.getElementById('c').toDataURL('image/png'); }, parseFloat(process.argv[3] || '331.0'));
  fs.writeFileSync('/tmp/_oc_thumb_full.png', Buffer.from(url.split(',')[1], 'base64')); await b.close();
  require('child_process').execSync(`ffmpeg -v error -y -i /tmp/_oc_thumb_full.png -vf scale=1280:720:flags=lanczos "${out}"`); })();
