// usage: node render.js <page.html> <voice.wav> stills out_dir t1 t2 ...   |   ... video out.mp4   |   ... frames out_dir K k (rendu parallèle)
const { chromium } = require('playwright');
const { execFileSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const DIR = __dirname, FPS = 30;

function mouthEnvelope(audio) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', audio, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  const s = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
  const sr = 16000, n = Math.ceil(s.length / sr * FPS) + 2, out = [];
  for (let i = 0; i < n; i++) {
    const c = Math.floor(i / FPS * sr), a = Math.max(0, c - 400), b = Math.min(s.length, c + 700);
    let e = 0; for (let j = a; j < b; j++) e += s[j] * s[j];
    const db = 10 * Math.log10(e / Math.max(1, b - a) + 1e-10);
    out.push(Math.max(0, Math.min(1, (db + 42) / 26)));
  }
  // light smoothing + articulation (close briefly between syllables)
  const sm = out.map((v, i) => 0.25 * (out[i - 1] ?? v) + 0.5 * v + 0.25 * (out[i + 1] ?? v));
  return sm.map(v => v < 0.12 ? 0 : v);
}

(async () => {
  const [pageFile, voice] = process.argv.splice(2, 2);
  // options : --words transcript.json  --insert 60.40:3.0 (silence inséré dans la voix après la transcription)
  const opt = k => { const i = process.argv.indexOf(k); if (i < 0) return null; const v = process.argv[i + 1]; process.argv.splice(i, 2); return v; };
  const wordsFile = opt('--words'), inserts = (opt('--insert') || '').split(',').filter(Boolean).map(x => x.split(':').map(Number));
  // second personnage (ex. le capitaine) : --voice2 voix.wav --words2 mots.json -> window.MOUTH2 / MSHAPE2
  const voice2 = opt('--voice2'), words2 = opt('--words2');
  // plusieurs personnages : --mouths fichier.json  {qui: {voice, words}} -> window.MOUTHS[qui] = {open, shape}
  const mouthsFile = opt('--mouths');
  const mode = process.argv[2];
  let mouth = mouthEnvelope(voice), mshape = [];
  if (wordsFile) {
    const { buildLipsync } = require('./lipsync.js');
    const words = JSON.parse(fs.readFileSync(wordsFile, 'utf8')).words;
    const ls = buildLipsync(words, mouth, mouth.length, FPS, inserts);
    mouth = ls.open; mshape = ls.shape;
  }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve(DIR, pageFile));
  const [cw, ch] = await page.evaluate(() => { const c = document.getElementById('c'); return [c.width, c.height]; });
  if (cw !== 1080 || ch !== 1920) await page.setViewportSize({ width: cw, height: ch });   // format 16:9
  await page.evaluate(([m, sh]) => { window.MOUTH = m; window.MSHAPE = sh; }, [mouth, mshape]);
  if (mouthsFile) {
    const { buildLipsync } = require('./lipsync.js'); const M = JSON.parse(fs.readFileSync(mouthsFile, 'utf8')), out = {};
    for (const [who, o] of Object.entries(M)) { const env = mouthEnvelope(o.voice); const ls = buildLipsync(JSON.parse(fs.readFileSync(o.words, 'utf8')).words, env, env.length, FPS, []); out[who] = { open: ls.open, shape: ls.shape }; }
    await page.evaluate(m => { window.MOUTHS = m; }, out);
  }
  if (voice2) {
    const env2 = mouthEnvelope(voice2); let m2 = env2, s2 = [];
    if (words2) { const { buildLipsync } = require('./lipsync.js'); const ls = buildLipsync(JSON.parse(fs.readFileSync(words2, 'utf8')).words, env2, env2.length, FPS, []); m2 = ls.open; s2 = ls.shape; }
    await page.evaluate(([m, sh]) => { window.MOUTH2 = m; window.MSHAPE2 = sh; }, [m2, s2]);
  }
  await page.evaluate(() => window.ready);
  const total = await page.evaluate(() => window.TOTAL);
  const grab = async t => {
    const url = await page.evaluate(t => { window.draw(t); return document.getElementById('c').toDataURL('image/png'); }, t);
    return Buffer.from(url.split(',')[1], 'base64');
  };
  if (mode === 'frames') {   // rendu parallèle : frames out_dir K k -> images i où i % K == k
    const out = process.argv[3], K = +process.argv[4], k = +process.argv[5]; fs.mkdirSync(out, { recursive: true });
    const n = Math.round(total * FPS);
    for (let i = k; i < n; i += K) fs.writeFileSync(path.join(out, `f_${String(i).padStart(5, '0')}.png`), await grab(i / FPS));
  } else if (mode === 'stills') {
    const out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
    for (const ts of process.argv.slice(4)) fs.writeFileSync(path.join(out, `t_${String(ts).padStart(5, '0')}.png`), await grab(parseFloat(ts)));
  } else {
    const out = process.argv[3];
    const n = Math.round(total * FPS);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) {
      const buf = await grab(i / FPS);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 150 === 0) console.log(`frame ${i}/${n}`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
