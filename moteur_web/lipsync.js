// Lip-sync « par syllabes » à partir du minutage mot à mot (transcription ElevenLabs) + volume de la voix.
// Renvoie { open: [0..1 par image], shape: ['A'|'O'|'E' par image] }.
const VOW = 'aàâäeéèêëiîïoôöuùûüyœæ';
const reGroups = new RegExp(`[${VOW}]+`, 'g');

function syllables(word) {
  const w = word.toLowerCase().normalize('NFC').replace(/[^a-zàâäéèêëîïôöùûüçœæ']/g, '');
  const out = []; let m, last = 0;
  while ((m = reGroups.exec(w))) {
    const onset = w.slice(last, m.index), after = w.slice(m.index + m[0].length, m.index + m[0].length + 2);
    out.push({ v: m[0], onset, after }); last = m.index + m[0].length;
  }
  // e muet final (« planche », « pirates », « faisaient »)
  if (out.length > 1 && /(e|es|ent)$/.test(w) && /^e$/.test(out[out.length - 1].v)) out.pop();
  if (!out.length) out.push({ v: 'a', onset: w, after: '' });
  return out;
}
function shapeOf(g) {
  let v = g.v;
  if (/[qg]$/.test(g.onset) && v.length > 1 && v[0] === 'u') v = v.slice(1);   // « qu », « gu »
  if (v.startsWith('oi')) return 'A';                                          // « noir » = « nwar »
  const nasal = /^[nm]([^aeiouyéèêàâ]|$)/.test(g.after);
  if (/^(ou|où|oû|au|eau|o|ô|u|ù|û|eu|œu|œ)/.test(v)) return 'O';
  if (nasal && /^(o)/.test(v)) return 'O';
  if (nasal && /^(a|e)/.test(v)) return 'A';
  if (/^(a|à|â)/.test(v) && !/^(ai|au)/.test(v)) return 'A';
  return 'E';
}
const PEAK = { A: 1.0, O: 0.78, E: 0.58 };

function buildLipsync(words, rms, nFrames, fps, inserts = [], lead = 0.035) {
  const shift = t => { let x = t; for (const [at, d] of inserts) if (t >= at) x += d; return x; };
  const open = new Float32Array(nFrames), shape = new Array(nFrames).fill('A');
  const W = words.filter(w => w.type === 'word' && /[A-Za-zÀ-ÿ]/.test(w.text))
    .map(w => ({ text: w.text, s: shift(w.start), e: shift(w.end), tag: w.text.startsWith('[') }));
  for (const w of W) {
    if (w.tag) {
      if (!/laugh|chuckle|giggle/.test(w.text) || w.e - w.s < 0.2) continue;
      for (let f = Math.floor(w.s * fps); f <= Math.ceil(w.e * fps) && f < nFrames; f++) {
        const t = f / fps; open[f] = Math.max(open[f], 0.45 + 0.5 * Math.abs(Math.sin(Math.PI * 5 * (t - w.s)))); shape[f] = 'A';
      }
      continue;
    }
    const syl = syllables(w.text), d = (w.e - w.s) / syl.length;
    syl.forEach((g, i) => {
      const a = w.s + i * d, b = a + d, shp = shapeOf(g), pk = PEAK[shp];
      const bilabial = /[mbp]$/.test(g.onset) || (i === 0 && /^[mbp]/.test(g.onset));
      for (let f = Math.floor((a - lead) * fps); f <= Math.ceil((b - lead) * fps); f++) {
        if (f < 0 || f >= nFrames) continue;
        const u = ((f / fps + lead) - a) / d; if (u < 0 || u > 1) continue;
        const start = bilabial ? 0 : 0.3;
        const v = u < 0.35 ? start + (1 - start) * (u / 0.35) : 1 - 0.55 * ((u - 0.35) / 0.65);
        if (pk * v >= open[f]) { open[f] = pk * v; shape[f] = shp; }
      }
    });
  }
  // le volume réel module l'ouverture et ferme la bouche dès que la voix se tait
  for (let f = 0; f < nFrames; f++) {
    const r = rms[Math.min(f, rms.length - 1)] || 0;
    if (r < 0.1) { open[f] = 0; continue; }
    open[f] = Math.min(1, open[f] * Math.min(1, 0.45 + 0.75 * r));
  }
  return { open: Array.from(open), shape };
}
module.exports = { buildLipsync, syllables, shapeOf };
