// ================= « Pourquoi dit-on « bâbord » et « tribord » ? » (Énigme pirate n°14) : script, sous-titres, plans =================
// Décor : port d'Amsterdam en plein jour (bt_world.js) ; « autrefois » : nef vue de l'arrière, grande rame à droite. who : bob | coco.
const LINES = [
  { who: 'bob', d: 2.2, text: 'Dis « gauche », et tu frottes le pont !', keys: ['gauche', 'frottes'] },
  { who: 'coco', d: 2.8, text: "Croâ ! Pourquoi « bâbord » et « tribord », d'abord ?", keys: ['bâbord', 'tribord'] },
  { who: 'bob', d: 2.9, text: 'Ces deux mots, on les a piqués… aux Hollandais !', keys: ['piqués', 'Hollandais'] },
  { who: 'bob', d: 3.6, text: 'Autrefois, on dirigeait avec une grande rame, sur le côté droit !', keys: ['grande', 'rame', 'droit'] },
  { who: 'coco', d: 1.4, text: 'Croâ ! Pourquoi à droite ?', keys: ['droite'] },
  { who: 'bob', d: 2.9, text: 'Parce que la plupart des marins étaient droitiers !', keys: ['droitiers'] },
  { who: 'bob', d: 4.2, text: 'Cette rame, en hollandais : « stier ». Le bord : « boord ».', keys: ['stier', 'boord'] },
  { who: 'bob', d: 2.6, text: "« Stierboord »… c'est devenu « tribord » !", keys: ['Stierboord', 'tribord'] },
  { who: 'coco', d: 1.6, text: 'Croâ ! Et bâbord, alors ?', keys: ['bâbord'] },
  { who: 'bob', d: 3.0, text: "Pour tenir sa rame, le barreur tournait le dos à l'autre côté.", keys: ['dos', 'autre'] },
  { who: 'bob', d: 4.0, text: 'Le dos, en hollandais : « bak ». « Bakboord »… bâbord !', keys: ['bak', 'Bakboord', 'bâbord'] },
  { who: 'bob', d: 3.1, text: 'Et pour ne pas écraser la rame, on accostait par bâbord !', keys: ['écraser', 'bâbord'] },
  { who: 'coco', d: 2.6, text: 'Croâ ! Et pourquoi pas juste gauche et droite ?', keys: ['gauche', 'droite'] },
  { who: 'bob', d: 3.6, text: 'Parce que ta gauche change quand tu te retournes ! Bâbord, jamais !', keys: ['gauche', 'change', 'Bâbord', 'jamais'] },
  { who: 'bob', d: 4.0, text: "L'astuce : « batterie ». « Ba » à gauche, « tri » à droite !", keys: ['batterie', 'Ba', 'tri'] },
  { who: 'bob', d: 4.4, text: "Mon verdict ? Deux mots hollandais, nés d'une rame… et d'un dos tourné !", keys: ['verdict', 'rame', 'dos'] },
  { who: 'bob', d: 3.7, text: 'Et toi, matelot : gaucher ou droitier ? Réponds en un mot !', keys: ['gaucher', 'droitier', 'mot'] },
  { who: 'bob', d: 3.0, text: 'Envoie ça au pote qui confond toujours bâbord et tribord !', keys: ['pote', 'confond'] },
  { who: 'bob', d: 2.5, text: 'Abonne-toi, moussaillon, pour la prochaine énigme !', keys: ['Abonne-toi', 'énigme'] },
];
// minutage : réel (window.BT_T, produit par bt_build.py) ou estimé
(function () {
  if (window.BT_T) { BT_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = BT_T.words; return; }
  let t = 0.08; LINES.forEach((L, i) => { if (i) t += 0.18; L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const BT_TOTAL = window.BT_T ? BT_T.total : +(LEND(LINES.length - 1) + 2.2).toFixed(2);
// ---------- mots, bouches, sous-titres (même méthode que les épisodes 4 à 6) ----------
const norm = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9'-]/g, '');
function lineWords(i) {
  const L = LINES[i];
  if (window.WORDS && window.WORDS[i]) return window.WORDS[i];
  const toks = L.text.split(/\s+/).filter(Boolean);
  const words = []; toks.forEach(tk => { if (/^[!?…:;,.»]+$/.test(tk) && words.length) words[words.length - 1].w += ' ' + tk; else words.push({ w: tk }); });
  const wt = words.map(o => o.w.replace(/[^A-Za-zÀ-ÿ0-9]/g, '').length + 2 + (/[.!?…:]$/.test(o.w) ? 4 : /,$/.test(o.w) ? 2 : 0));
  const tot = wt.reduce((a, b) => a + b, 0); let acc = 0;
  return words.map((o, k) => { const s = L.a + L.d * 0.96 * acc / tot; acc += wt[k]; const e = L.a + L.d * 0.96 * (acc - (/[.!?…:,]$/.test(o.w) ? 3 : 0.6)) / tot; return { w: o.w, s, e }; });
}
const ALLW = LINES.map((L, i) => lineWords(i));
// le « ouvrant va avec le mot qui suit (« stier », « tribord »)
ALLW.forEach(ws => ws.forEach((w, k) => { if (/ «$/.test(w.w) && ws[k + 1]) { w.w = w.w.replace(/ «$/, ''); ws[k + 1].w = '« ' + ws[k + 1].w; } }));
function isKey(L, w) { const n = norm(w); if (!n) return false; return L.keys.some(k => k.split(/[\s-]+/).map(norm).includes(n.replace(/-/g, '')) || norm(k) === n.replace(/-/g, '')); }
function estMouth(who, t) {
  for (let i = 0; i < LINES.length; i++) {
    if (LINES[i].who !== who || t < LINES[i].a - 0.05 || t > LEND(i) + 0.05) continue;
    for (const w of ALLW[i]) {
      if (t < w.s || t > w.e) continue;
      const g = w.w.toLowerCase().match(/[aàâeéèêiîoôuùûy]+/g) || ['a'], n = g.length, u = (t - w.s) / Math.max(0.05, w.e - w.s);
      const k = Math.min(n - 1, Math.floor(u * n)), v = g[k];
      return [0.3 + 0.7 * Math.abs(Math.sin(Math.PI * n * u)), /^(o|ô|u|ou|au)/.test(v) ? 'O' : /^(a|à|â)/.test(v) ? 'A' : 'E'];
    }
  }
  return [0, 'A'];
}
let _realMouth = null;
function bobMouth(t) { if (_realMouth === null) _realMouth = !!(window.MOUTH && window.MOUTH.some(v => v > 0)); if (_realMouth) return [mouthAt(t), undefined]; return estMouth('bob', t); }
const CHUNKS = [];
LINES.forEach((L, i) => {
  let cur = []; const push = () => { if (cur.length) CHUNKS.push({ line: i, words: cur, s: cur[0].s }); cur = []; };
  ALLW[i].forEach(w => { cur.push(w); if (cur.length >= 3 || /[.!?…:,]$/.test(w.w) || cur.map(x => x.w).join(' ').length > 16) push(); }); push();
});
CHUNKS.forEach((c, k) => { const nx = CHUNKS[k + 1]; c.s -= 0.04; c.e = Math.min(c.words[c.words.length - 1].e + 0.4, nx ? nx.s - 0.04 : 99); });
function drawSubs(t) {
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return;
  const L = LINES[c.line], k = backOut(clamp((t - c.s) / 0.12, 0, 1));
  ctx.save(); ctx.translate(540, 1640); ctx.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  ctx.font = '900 78px Pop'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const parts = c.words.map(w => ({ txt: w.w.toUpperCase(), key: isKey(L, w.w) }));
  const sp = ctx.measureText(' ').width, widths = parts.map(p => ctx.measureText(p.txt).width);
  const total = widths.reduce((a, b) => a + b, 0) + sp * (parts.length - 1), sc = Math.min(1, 980 / total);
  ctx.scale(sc, sc); let x = -total / 2;
  parts.forEach((p, j) => { ctx.textAlign = 'left'; ctx.strokeStyle = '#111'; ctx.lineWidth = 16; ctx.strokeText(p.txt, x, 0); ctx.fillStyle = p.key ? '#FFD93B' : '#FFFFFF'; ctx.fillText(p.txt, x, 0); x += widths[j] + sp; });
  ctx.restore();
}
// instant d'un mot dans une réplique (minutage réel si dispo)
function wordT(i, re, dflt) { const w = ALLW[i].find(o => re.test(o.w)); return w ? w.s : LINES[i].a + dflt; }
// ---------- mise en scène ----------
const REST = pz([[-105, 95], [-122, 205]], [[105, 95], [122, 205]]);
const UP = pz([[-140, -125], [-190, -265]], [[140, -125], [190, -265]]);
const EXPLAIN = pz([[-150, 70], [-235, 20]], [[150, 70], [235, 20]]);
const POINT_UP = { ...pz([[-150, -95], [-245, -235]], [[105, 95], [122, 205]]), fL: 1 };
const POINT_R = pz([[-105, 95], [-122, 205]], [[160, 0], [260, -40]]);
const SHRUG = pz([[-135, 50], [-215, -25]], [[135, 50], [215, -25]]);
const NERVOUS = { ...pz([[-120, 60], [-60, 120]], [[120, 60], [60, 120]]), name: 'nervous' };
const THROW = pz([[-105, 95], [-122, 205]], [[150, -120], [230, -250]]);
const WAVE = (t) => pz([[-105, 95], [-122, 205]], [[150, -110], [200 + Math.sin(t * 14) * 30, -250]]);
const NPC_UP = { L: [[-140, -60], [-170, -190]], R: [[140, -60], [170, -190]] };
const NPC_WAVE = t => ({ L: [[-110, 90], [-120, 200]], R: [[140, -40], [170 + Math.sin(t * 12) * 30, -180]] });
const NPC_THROW = { L: [[-110, 90], [-120, 200]], R: [[150, -20], [230, -120]] };
const NPC_CARRY = { L: [[-100, 60], [-60, 150]], R: [[100, 60], [60, 150]] };
function bob(t, x, y, s, pose, mood, o = {}) {
  const [m, shape] = bobMouth(t);
  drawBobFigure(t, { x, y, s, pose, mood, m, shape, still: o.still, hat: o.santa ? false : undefined, coco: o.coco,
    extra: o.santa ? () => santaHat(8, -252, 0.98, t, -0.1) : undefined });
}
function npcAt(t, who, x, feetY, s, o = {}) { drawNPC(t, who, { x, y: feetY - 566 * s, s, m: o.m || 0, mood: o.mood, arms: o.arms, flip: o.flip, step: o.step, still: o.still, alpha: o.alpha, noLegs: o.noLegs }); }
function sign(cx, y, title, sub, t, t0 = -99) { // panneau en bois sans poteaux (ne cache pas la scène)
  const k = t0 < -50 ? 1 : backOut(clamp((t - t0) / 0.3, 0, 1)); if (k <= 0) return;
  ctx.save(); ctx.translate(cx, y); ctx.scale(k, k); ctx.rotate(Math.sin(t * 1.7) * 0.015);
  ctx.font = '900 72px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = Math.min(760, Math.max(420, ctx.measureText(title).width + 90));
  rr(-tw / 2, -60, tw, 120, 8); fs('#7a4a22', OUT, 6); rr(-tw / 2 + 10, -50, tw - 20, 100, 4); fs(null, '#c9962f', 4);
  ctx.fillStyle = '#f7ead2'; ctx.fillText(title, 0, 4, tw - 50);
  if (sub) { ctx.font = '700 40px SignSC'; const sw = Math.min(820, Math.max(380, ctx.measureText(sub).width + 60)); rr(-sw / 2, 70, sw, 70, 6); fs('#f4ead6', OUT, 5); ctx.fillStyle = '#2a2a2a'; ctx.fillText(sub, 0, 107, sw - 30); }
  ctx.restore();
}
function popScale(t, t0, d = 0.3) { return backOut(clamp((t - t0) / d, 0, 1)); }
function stampX(t, t0, x, y, r) { const u = clamp((t - t0) / 0.15, 0, 1); if (u <= 0) return; ctx.save(); ctx.globalAlpha = 0.9; const s = lerp(1.8, 1, easeOut(u)); ctx.translate(x, y); ctx.scale(s, s); line(-r, -r, r, r, '#e0303a', 34); line(r, -r, -r, r, '#e0303a', 34); ctx.restore(); }
function stampText(t, t0, x, y, txt, w = 560, col = '#d3202b') {
  const u = clamp((t - t0) / 0.16, 0, 1); if (u <= 0) return; const s = lerp(2.2, 1, easeOut(u));
  ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * u; ctx.translate(x, y); ctx.rotate(-0.12); ctx.scale(s, s);
  rr(-w / 2, -70, w, 140, 16); fs('rgba(255,255,255,.88)', col, 12); ctx.fillStyle = col; ctx.font = '900 64px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 6, w - 40); ctx.restore();
}
function paperPlane(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); poly([[-70, -30], [80, 0], [-70, 34], [-40, 0]], '#ffffff', OUT, 5); line(-40, 0, 80, 0, OUT, 3); ctx.restore(); }
function imgCard(x, y, k, title, draw) { // carte « A ou B » avec un dessin
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(x < 540 ? -0.05 : 0.05);
  rr(-215, -260, 430, 520, 30); fs('#fff8e6', OUT, 9);
  ctx.save(); rr(-190, -235, 380, 360, 20); ctx.clip(); ctx.fillStyle = x < 540 ? '#ffe2a8' : '#cfeec0'; ctx.fillRect(-200, -240, 400, 380); draw(); ctx.restore();
  ctx.font = '900 60px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c8202e'; ctx.fillText(title, 0, 190, 400);
  ctx.restore();
}
const SH = {};
const SPL = 0.62;                                                        // le seau d'eau tombe sur Coco
const WT = (i, re, d) => wordT(i, re, d);
const SHOUT = pz([[-105, 95], [-122, 205]], [[150, 20], [205, -75]]);
const HOLD_OAR = pz([[-105, 95], [-122, 205]], [[140, 30], [190, -60]]);
const FLEX = { ...pz([[-170, -40], [-150, -190]], [[105, 95], [122, 205]]), fL: 1 };   // son bras DROIT (à gauche pour nous)
// ---------- accessoires de l'épisode ----------
function cocoBucket(t, x, y, s) { bucket(x + 36 * s, y - 330 * s + Math.sin(t * 6) * 6 * s, 1.27 * s, Math.PI + Math.sin(t * 5) * 0.05, 0); }
function oarProp(x, y, s, rot = 0) { // la grande rame, tenue à la verticale (pelle en bas)
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-13, -330, 26, 460, 12); fs('#c7955c', OUT, 6); rr(-34, -350, 68, 26, 10); fs('#a8743a', OUT, 5);
  ctx.beginPath(); ctx.moveTo(-13, 90); ctx.quadraticCurveTo(-56, 180, -40, 320); ctx.lineTo(40, 320); ctx.quadraticCurveTo(56, 180, 13, 90); ctx.closePath(); fs('#c7955c', OUT, 6); line(0, 120, 0, 300, '#9c6c3a', 5);
  ctx.restore();
}
function oarBit(x, y, s, rot, blade) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (blade) { ctx.beginPath(); ctx.moveTo(-14, -90); ctx.lineTo(-2, -112); ctx.lineTo(14, -84); ctx.quadraticCurveTo(58, 20, 40, 150); ctx.lineTo(-40, 150); ctx.quadraticCurveTo(-58, 20, -14, -90); ctx.closePath(); fs('#c7955c', OUT, 6); }
  else { poly([[-14, -130], [14, -130], [14, 110], [2, 136], [-14, 104]], '#c7955c', OUT, 6); }
  ctx.restore(); }
// Bob vu de DOS : sa gauche (jambe de bois) passe à gauche de l'écran
function bobBack(t, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const sw = Math.sin(t * 2.2) * 2;
  line(38, 355, 40, 562, OUT, 11); ellipse(30, 568, 40, 14, 0, OUT); poly([[-58, 355], [-26, 355], [-35, 560], [-51, 560]], '#a8743a', OUT, 5); ellipse(-43, 561, 10, 6, 0, '#7d5226', OUT, 3);
  ctx.translate(0, sw);
  const coat = () => { ctx.beginPath(); ctx.moveTo(-64, -42); ctx.lineTo(64, -42); ctx.lineTo(120, 360); ctx.lineTo(-120, 360); ctx.closePath(); };
  coat(); fs('#a3222b', OUT, 6); ctx.save(); coat(); ctx.clip(); line(-52, -36, 104, 350, '#5d3a1d', 17); line(52, -36, -104, 350, '#5d3a1d', 17); line(0, 170, 0, 360, OUT, 5); ctx.restore();
  circle(-108, -140, 24, SKIN, OUT, 5); circle(108, -140, 24, SKIN, OUT, 5);   // oreilles
  rr(-40, -62, 80, 40, 10); fs(SKIN, OUT, 5);   // nuque
  ctx.beginPath(); ctx.arc(0, -150, 106, 0, Math.PI * 2); fs('#3a2a20', OUT, 6);   // cheveux
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 30, -200); ctx.quadraticCurveTo(i * 24, -110, i * 5, -58); ctx.strokeStyle = '#5a4434'; ctx.lineWidth = 5; ctx.stroke(); }
  ctx.save(); ctx.translate(0, -52); ctx.rotate(Math.sin(t * 5) * 0.07); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(-46, 80, 0, 170); ctx.quadraticCurveTo(46, 80, 20, 0); ctx.closePath(); fs('#3a2a20', OUT, 5); line(0, 20, 0, 140, '#5a4434', 5);
  poly([[0, 4], [-58, -20], [-54, 30]], '#ffd93b', OUT, 4); poly([[0, 4], [58, -20], [54, 30]], '#ffd93b', OUT, 4); circle(0, 4, 13, '#ffd93b', OUT, 4); ctx.restore();   // ruban
  circle(-122, -112, 13, null, GOLD, 5);
  ctx.beginPath(); ctx.moveTo(-158, -200); ctx.lineTo(-122, -305); ctx.quadraticCurveTo(-60, -278, 0, -292); ctx.quadraticCurveTo(60, -280, 128, -310); ctx.lineTo(160, -200); ctx.quadraticCurveTo(0, -178, -158, -200); ctx.closePath(); fs('#141414', '#d4a437', 7);
  const P = o.pose || pz([[-105, 95], [-122, 205]], [[105, 95], [122, 205]]); drawArm([-58, -22], P.L[0], P.L[1], P.fL, 0); drawArm([58, -22], P.R[0], P.R[1], P.fR, 0);
  ctx.restore();
}
function stoneQuay(x0, x1, y, t) { // quai de pierre avec bitte d'amarrage
  ctx.fillStyle = '#9aa0a8'; ctx.fillRect(x0, y, x1 - x0, 900); ctx.strokeStyle = 'rgba(40,45,55,.45)'; ctx.lineWidth = 4;
  for (let r = 0; r < 12; r++) { line(x0, y + r * 70, x1, y + r * 70, 'rgba(40,45,55,.5)', 4); for (let x = x0 + (r % 2) * 60; x < x1; x += 120) line(x, y + r * 70, x, y + r * 70 + 70, 'rgba(40,45,55,.5)', 4); }
  rr(x0 - 8, y - 26, x1 - x0 + 16, 34, 6); fs('#c9ced6', OUT, 6); line(x0, y, x0, y + 900, OUT, 6); line(x1, y, x1, y + 900, OUT, 6);
  const mx = (Math.max(x0, 0) + Math.min(x1, 1080)) / 2; rr(mx - 24, y - 96, 48, 74, 10); fs('#3a3f46', OUT, 5); rr(mx - 38, y - 112, 76, 26, 10); fs('#4d535c', OUT, 5);
}
function handCard(thumbLeft) { // une main levée, paume vers nous
  ctx.save(); ctx.scale(thumbLeft ? 1 : -1, 1); ctx.translate(12, 30);
  [[-52, -150, -0.12], [-16, -172, -0.03], [22, -164, 0.06], [58, -136, 0.16]].forEach(([x, y, r]) => { ctx.save(); ctx.translate(x, -20); ctx.rotate(r); rr(-17, y + 20, 34, -y + 10, 17); fs(SKIN, OUT, 6); ctx.restore(); });
  ctx.save(); ctx.translate(-66, 30); ctx.rotate(-0.95); rr(-18, -104, 36, 120, 18); fs(SKIN, OUT, 6); ctx.restore();
  rr(-72, -36, 148, 130, 44); fs(SKIN, OUT, 6); rr(-60, -22, 124, 60, 20); fs(SKIN);
  rr(-64, 88, 132, 90, 10); fs('#a3222b', OUT, 6); rr(-70, 84, 144, 26, 8); fs(GOLD, OUT, 5);
  ctx.restore();
}
function batterie(t, t0, tba, ttri, x, y) { // B-A en rouge, T-R-I en vert
  const k = popScale(t, t0); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.03);
  rr(-440, -110, 880, 220, 34); fs('rgba(28,28,30,.92)', OUT, 8); ctx.font = '900 150px Pop'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const L = [['B', 1], ['A', 1], ['T', 0], ['T', 2], ['E', 0], ['R', 2], ['I', 2], ['E', 0]], ws = L.map(([c]) => ctx.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0); let xx = -tot / 2;
  L.forEach(([c, g], i) => { const on = (g === 1 && t > tba) || (g === 2 && t > ttri), dim = t > tba && !on; ctx.globalAlpha = dim ? 0.4 : 1; ctx.strokeStyle = '#111'; ctx.lineWidth = 14; const yy = 8 - (on ? 10 : 0); ctx.strokeText(c, xx, yy); ctx.fillStyle = on ? (g === 1 ? '#ff4b52' : '#3ddc6e') : '#ffffff'; ctx.fillText(c, xx, yy); xx += ws[i]; });
  ctx.restore();
}
const label = (txt) => { rr(40, 560, 420, 88, 10); fs('rgba(247,234,210,.95)', '#3a2a1a', 5); ctx.fillStyle = '#3a2a1a'; ctx.font = '900 46px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 250, 606, 390); };
function bigArrow(y, dir, txt, col, k, s = 1.8) { // grande flèche centrée, jamais plus large que l'écran
  ctx.font = '900 54px Pop'; const w = Math.max(150, ctx.measureText(txt).width - 30), ss = Math.min(s, 960 / (190 + w)); sideArrow(540 + dir * (w - 190) / 2 * ss, y, dir, txt, col, k, ss);
}
const reset = () => ctx.setTransform(1, 0, 0, 1, 0, 0);
const mC = t => npcMouth('coco', t)[0];
// ---------- les plans ----------
SH.hook = (t, lt) => { // gros plan : Bob gronde, le seau d'eau se renverse sur Coco
  const z = lerp(1.75, 1.45, easeOut(t / 0.5)), [sx, sy] = abShake(t, SPL, 18, 0.4), T2 = WT(0, /^frottes/, 1.6);
  abCam(530, 1010, t > T2 ? 1.5 : z, sx, sy); dutchDeck(t);
  bob(t, 400, 1100, 0.95, t < T2 ? SHOUT : UP, 'angry', { coco: false });
  const wet = t > SPL, cy = wet ? 1080 : 1040; drawCocoTalk(t, 760, cy, 0.55, wet && t < SPL + 0.5 ? 0.8 : 0);
  if (!wet) { const u = clamp(t / SPL, 0, 1); bucket(lerp(745, 775, u), lerp(840, 862, u), 0.62, lerp(0.35, 2.7, u * u)); }
  else { cocoBucket(t, 760, cy, 0.55); bigSplash(t, SPL, 770, 1000, 1.3); soapBubbles(t, 760, 1120, 6, 0.8); }
  scrubBrush(640 + (t > T2 ? Math.sin(t * 22) * 34 : 0), 1330, 0.7, 0.5);
  reset(); if (t > SPL) stampText(t, SPL, 540, 1450, '« GAUCHE » ? INTERDIT !', 780);
};
SH.coco = (t, lt) => { // Coco trempé, le seau sur la tête, frotte et râle : la question
  abCam(600, 1090, 1.3 + 0.03 * lt); dutchDeck(t);
  bob(t, 330, 1130, 0.85, REST, 'smug', { coco: false });
  drawCocoTalk(t, 720, 1130, 0.7, mC(t)); cocoBucket(t, 720, 1130, 0.7); scrubBrush(600 + Math.sin(t * 16) * 30, 1420, 0.8, 0.45); soapBubbles(t, 640, 1400, 8, 1);
  reset(); sideArrow(228, 420, -1, 'BÂBORD ?', BT_RED, popScale(t, WT(1, /bâbord/, 1.4) - 0.05), 1.0); sideArrow(852, 420, 1, 'TRIBORD ?', BT_GREEN, popScale(t, WT(1, /tribord/, 2.0) - 0.05), 1.0);
};
SH.piques = (t, lt) => { // whoosh : le port d'Amsterdam ; Bob file avec les deux mots sous le bras
  const u = easeOut(lt / 0.5); abCam(lerp(1000, 560, u), lerp(820, 1040, u), lerp(1.5, 1.08, u)); dutchDeck(t);
  const TH = WT(2, /^Hollandais/, 2.2), run = lt < 2 ? Math.sin(t * 18) : 0, x = lerp(340, 500, clamp(lt / 1.9, 0, 1));
  drawBobFigure(t, { x, y: 1130 - Math.abs(run) * 12, s: 0.85, pose: UP, mood: t > TH ? 'happy' : 'smug', m: bobMouth(t)[0], legs: lt < 1.9 ? 'run' : 'stand', step: run, coco: false });
  ctx.save(); ctx.translate(x, 826); ctx.rotate(Math.sin(t * 9) * 0.04);
  rr(-250, -40, 240, 80, 12); fs(BT_RED, OUT, 6); rr(10, -40, 240, 80, 12); fs(BT_GREEN, OUT, 6); ctx.font = '900 44px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('BÂBORD', -130, 3); ctx.fillText('TRIBORD', 130, 3); ctx.restore();
  drawCocoTalk(t, 900, 1170, 0.42, 0); cocoBucket(t, 900, 1170, 0.42);
  reset(); sign(540, 330, 'LES HOLLANDAIS !', 'port d\'Amsterdam', t, TH - 0.15);
};
SH.rame = (t, lt) => { // autrefois : la nef vue de l'arrière, la grande rame à droite
  const TR = WT(3, /^rame/, 2.0), TD = WT(3, /^droit/, 3.0), z = lerp(1.0, 1.14, easeOut(lt / 3.4)); abCam(lerp(540, 610, clamp(lt / 3, 0, 1)), 980, z);
  dutchPort(t, { h0: 1250, noMill: true, flag: false }); sternShip(t, 500, 1300, 0.95, { oar: 1, helm: 1, glow: t > TR - 0.1 }); oldTint(0.22);
  reset(); label('AUTREFOIS…'); abTitle('UNE GRANDE RAME', '#FFD93B', 540, 330, 96, t, WT(3, /^grande/, 1.7) - 0.05, TD - 0.12);
  bigArrow(350, 1, 'À DROITE !', BT_GREEN, popScale(t, TD - 0.1), 1.7);
};
SH.droite = (t, lt) => { // Coco : pourquoi à droite ?
  const [sx, sy] = abShake(t, LINES[4].a, 8, 0.25); abCam(640, 1030, 1.5, sx, sy); dutchDeck(t); drawCocoTalk(t, 640, 1120, 0.8, mC(t)); cocoBucket(t, 640, 1120, 0.8);
  reset(); qmarks(t, 540, 380, 1.3);
};
SH.droitiers = (t, lt) => { // l'équipage lève la main droite, Bob montre son biceps
  const TD = WT(5, /^droitiers/, 2.4) - 0.1; abCam(540, 1050, 1.0 + 0.03 * lt); dutchDeck(t, { noTulips: true });
  const RUP = { L: [[-135, -60], [-165, -190]], R: [[105, 95], [118, 200]] }, k = i => clamp((lt - 0.3 - i * 0.22) / 0.25, 0, 1), DN = { L: [[-105, 95], [-118, 200]], R: [[105, 95], [118, 200]] };
  [['jack', 170], ['olonnais', 900], ['anne', 690]].forEach(([w, x], i) => npcAt(t, w, x, 1420, 0.62, { arms: k(i) > 0.5 ? RUP : DN, mood: 'happy' }));
  bob(t, 430, 1180, 0.88, t > TD ? FLEX : EXPLAIN, t > TD ? 'happy' : 'smug', { coco: false });
  if (t > TD) { const p = 1 + 0.12 * Math.sin(t * 14); ellipse(430 - 118 * 0.88, 1180 - 62 * 0.88, 40 * p, 30 * p, 0.4, '#a3222b', OUT, 5); for (let i = 0; i < 3; i++) star5(290 + i * 34, 980 - i * 26, 16, '#ffd93b'); }
  reset(); abTitle('DROITIERS !', '#FFD93B', 540, 350, 128, t, TD, LEND(5) + 0.15);
};
SH.stier = (t, lt) => { // stier = la rame, boord = le bord
  const TS = WT(6, /stier/, 1.9) - 0.1, TB = WT(6, /boord/, 3.6) - 0.1; abCam(540, 1060, 1.06 + 0.012 * lt); dutchDeck(t);
  oarProp(660, 1150, 0.95, 0.06 + Math.sin(t * 2) * 0.02); bob(t, 430, 1130, 0.9, HOLD_OAR, 'curious', { coco: false }); drawCocoTalk(t, 910, 1190, 0.42, 0); cocoBucket(t, 910, 1190, 0.42);
  reset(); wordTile(t, TS, 290, 400, 'STIER', '#FFD93B', 420, 'la rame'); if (t > TB - 0.05) bigPlus(t, TB - 0.05, 540, 400); wordTile(t, TB, 790, 400, 'BOORD', '#FFD93B', 420, 'le bord');
};
function bigPlus(t, t0, x, y) { const k = popScale(t, t0); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); line(-30, 0, 30, 0, OUT, 34); line(0, -30, 0, 30, OUT, 34); line(-28, 0, 28, 0, '#fff', 16); line(0, -28, 0, 28, '#fff', 16); ctx.restore(); }
function morph(t, i, TM, TW, col, dir, a, b, whole, word) { // les deux planches se cognent -> le mot néerlandais -> le mot français (flèche)
  const t0 = LINES[i].a - 0.1, u = easeOut(clamp((t - t0) / 0.3, 0, 1));
  if (t < TM) { if (a) { wordTile(t, -9, lerp(290, 330, u), 400, a, '#FFD93B', 420); wordTile(t, -9, lerp(790, 750, u), 400, b, '#FFD93B', 420); } }
  else if (t < TW) wordTile(t, TM, 540, 400, whole, '#FFD93B', 800);
  else { bigArrow(400, dir, word, col, popScale(t, TW), 2.0); for (let k = 0; k < 10; k++) { const an = k / 10 * 6.28 + t * 1.5; star5(540 + Math.cos(an) * 470, 400 + Math.sin(an) * 190, 18, '#ffd93b'); } }
}
SH.tribord = (t, lt) => { // STIERBOORD -> TRIBORD
  const TT = WT(7, /tribord/, 1.9) - 0.1; abCam(540, 1060, 1.1 + 0.02 * lt); dutchDeck(t);
  oarProp(660, 1150, 0.95, 0.06); bob(t, 430, 1130, 0.9, t > TT ? { ...POINT_R } : UP, t > TT ? 'happy' : 'shock', { coco: false }); drawCocoTalk(t, 910, 1190, 0.42, 0); cocoBucket(t, 910, 1190, 0.42);
  reset(); morph(t, 7, LINES[7].a + 0.12, TT, BT_GREEN, 1, 'STIER', 'BOORD', 'STIERBOORD', 'TRIBORD !');
};
SH.alors = (t, lt) => { // Coco : et bâbord, alors ?
  abCam(640, 1030, 1.5 + 0.05 * lt); dutchDeck(t); drawCocoTalk(t, 640, 1120, 0.8, mC(t)); cocoBucket(t, 640, 1120, 0.8);
  reset(); bigArrow(400, -1, 'BÂBORD ?', BT_RED, popScale(t, WT(8, /bâbord/, 0.8) - 0.05), 1.8);
};
SH.dos = (t, lt) => { // gros plan sur le barreur : il tient la rame à droite, son dos est à gauche
  const TD = WT(9, /^dos/, 2.0) - 0.1; abCam(lerp(660, 600, clamp(lt / 2.6, 0, 1)), 860, 1.75);
  dutchPort(t, { h0: 1250, noMill: true, flag: false }); sternShip(t, 500, 1300, 0.95, { oar: 1, helm: 1 }); oldTint(0.22);
  reset(); label('AUTREFOIS…'); abTitle('LE BARREUR', '#FFD93B', 540, 330, 110, t, WT(9, /^barreur/, 1.2) - 0.05, TD - 0.1);
  bigArrow(340, -1, 'SON DOS', BT_RED, popScale(t, TD), 1.9);
};
SH.bak = (t, lt) => { // bak = le dos ; BAKBOORD -> BÂBORD
  const TK = WT(10, /^(«\s)?bak\b/, 1.7) - 0.1, TM = WT(10, /Bakboord/, 2.8) - 0.1, TT = WT(10, /^bâbord/, 3.4) - 0.1; abCam(540, 1060, 1.06 + 0.012 * lt); dutchDeck(t);
  if (t < TK) bobBack(t, 450, 1130, 0.9, {}); else bob(t, 450, 1130, 0.9, t > TT ? pz([[-160, 0], [-260, -40]], [[105, 95], [122, 205]]) : EXPLAIN, t > TT ? 'happy' : 'curious', { coco: false });
  drawCocoTalk(t, 880, 1180, 0.45, 0); cocoBucket(t, 880, 1180, 0.45);
  if (t < TK) { reset(); abTitle('LE DOS', '#FFD93B', 540, 350, 130, t, LINES[10].a + 0.05, TK - 0.1); return; }
  reset(); if (t < TM) { wordTile(t, TK, 290, 400, 'BAK', '#FFD93B', 420, 'le dos'); bigPlus(t, TK + 0.25, 540, 400); wordTile(t, TK + 0.35, 790, 400, 'BOORD', '#FFD93B', 420, 'le bord'); }
  else morph(t, 10, TM, TT, BT_RED, -1, null, null, 'BAKBOORD', 'BÂBORD !');
};
const CRAC = () => WT(11, /^écraser/, 0.7) + 0.02, OKQ = () => WT(11, /^accostait/, 1.8) + 0.06, FALL = 0.52;
SH.accoste = (t, lt) => { // rebondissement : on accoste du mauvais côté… CRAC ; puis du bon côté
  const TC = CRAC(), TO = OKQ();
  if (t < TO) {
    const u = clamp((t - LINES[11].a + 0.1) / (TC - LINES[11].a + 0.1), 0, 1), x = lerp(270, 512, u * u), [sx, sy] = abShake(t, TC, 30, 0.5); abCam(560, 1010, 1.05, sx, sy);
    dutchPort(t, { h0: 1250, noMill: true, flag: false }); stoneQuay(890, 1700, 1180, t); const hit = t > TC;
    ctx.save(); if (hit) { ctx.translate(x, 1300); ctx.rotate(-0.07 * Math.exp(-(t - TC) * 3) * Math.cos((t - TC) * 14)); ctx.translate(-x, -1300); } sternShip(t, x, 1300, 0.95, { oar: hit ? 0 : 1 }); ctx.restore();
    const v = t - TC; if (!hit) { drawCocoTalk(t, x + 60, 880, 0.42, 0); }
    else { oarBit(800 - 260 * v, 1130 - 900 * v + 1100 * v * v, 0.9, v * 9, false); oarBit(850 + 60 * v, 1330 - 700 * v + 1100 * v * v, 0.9, -v * 11, true);
      const cx = x + 60 - 560 * Math.min(v, FALL), cyy = 880 - 600 * v + 3080 * v * v; if (v < FALL) { ctx.save(); ctx.translate(cx, cyy); ctx.rotate(-v * 7); drawCocoTalk(t, 0, 0, 0.42, 1); ctx.restore(); } else bigSplash(t, TC + FALL, cx, 1400, 1.7); abFlash(830, 1160, t, TC, 2); }
    reset(); if (hit) stampText(t, TC, 540, 400, 'CRAC !', 460);
  } else {
    abCam(560, 1010, 1.05); dutchPort(t, { h0: 1250, noMill: true, flag: false }); stoneQuay(-700, 225, 1180, t); sternShip(t, 530, 1300, 0.95, { oar: 1, helm: 1 }); circle(870, 1040, 62, '#1fa64a', OUT, 6); line(840, 1042, 862, 1066, '#fff', 16); line(862, 1066, 902, 1016, '#fff', 16);
    reset(); bigArrow(400, -1, 'PAR BÂBORD !', BT_RED, popScale(t, WT(11, /^bâbord/, 2.6) - 0.1), 1.75);
  }
};
SH.plouf = (t, lt) => { // Coco ressort de l'eau, furieux, une étoile de mer sur la tête
  abCam(560, 1060, 1.35 + 0.02 * lt); dutchPort(t, { h0: 900, millX: 900, millS: 0.5, flagX: 60 });
  const up = easeOut(clamp(lt / 0.25, 0, 1)), y = 1200 + (1 - up) * 260 + Math.sin(t * 4) * 8, wl = 1290;
  ctx.save(); ctx.beginPath(); ctx.rect(-800, -800, 3000, wl + 800); ctx.clip(); drawCocoTalk(t, 580, y, 0.8, mC(t)); star5(604, y - 262 + Math.sin(t * 6) * 5, 52, '#ff8a1e'); ctx.restore();
  ellipse(570, wl, 180, 34, 0, null, '#ffffff', 7); ellipse(570, wl + 6, 250 + Math.sin(t * 5) * 14, 52, 0, null, 'rgba(255,255,255,.6)', 6); bigSplash(t, LINES[12].a - 0.1, 580, 1240, 1.6);
  for (let i = 0; i < 5; i++) { const u = (t * 1.3 + i / 5) % 1; ellipse(490 + i * 46, y - 120 + u * 170, 7, 12, 0, '#bfe8fb', '#fff', 3); }
  reset(); sideArrow(228, 400, -1, 'GAUCHE ?', '#5b6fb5', popScale(t, WT(12, /^gauche/, 1.8) - 0.05), 1.0); sideArrow(852, 400, 1, 'DROITE ?', '#5b6fb5', popScale(t, WT(12, /^droite/, 2.2) - 0.05), 1.0);
};
SH.retourne = (t, lt) => { // Bob se retourne : sa gauche change de côté, BÂBORD reste collé au navire
  const TB = WT(13, /^Bâbord/, 2.4) - 0.1, TJ = WT(13, /^jamais/, 3.0) - 0.05, T0 = WT(13, /^gauche/, 0.6) - 0.1; abCam(540, 1060, 1.12); dutchDeck(t, { noTulips: true });
  const st = t < TB ? Math.max(0, Math.floor((t - T0) / 0.42)) : 4, back = st % 2 === 1, sinceTurn = t < T0 ? 1 : (t - T0) % 0.42;
  const sq = t < TB ? clamp(sinceTurn / 0.1, 0.25, 1) : 1; ctx.save(); ctx.translate(540, 0); ctx.scale(sq, 1);
  if (back) bobBack(t, 0, 1140, 0.92, {}); else bob(t, 0, 1140, 0.92, NERVOUS, t > TB ? 'shock' : 'worried', { coco: false }); ctx.restore(); if (t > TB) dizzy(t, 540, 860, 1.1);
  reset(); if (t < TB) sideArrow(back ? 200 : 880, 1050, back ? -1 : 1, 'GAUCHE', '#5b6fb5', t < T0 ? 1 : popScale(t, T0 + st * 0.42, 0.18), 0.9);
  const kb = t < TB ? 0.95 : lerp(0.95, 1.7, backOut(clamp((t - TB) / 0.25, 0, 1))), bx = lerp(205, 540, clamp((t - TB) / 0.2, 0, 1)), by = lerp(1420, 400, clamp((t - TB) / 0.2, 0, 1)); if (t < TB) sideArrow(205, 1420, -1, 'BÂBORD', BT_RED, 1, 0.95); else bigArrow(by, -1, 'BÂBORD', BT_RED, 1, kb);
  if (t > TJ) stampText(t, TJ, 540, 590, 'JAMAIS !', 480);
};
SH.batterie = (t, lt) => { // l'astuce : BA-tte-RI-e, avec les feux rouge et vert du navire
  const TB = WT(14, /^(«\s)?batterie/, 1.0) - 0.1, TBA = WT(14, /^(«\s)?Ba\b/, 1.9) - 0.05, TT = WT(14, /^(«\s)?tri\b/, 3.0) - 0.05; abCam(540, 1000, 1.0 + 0.012 * lt);
  dutchPort(t, { h0: 1250, noMill: true, flag: false }); sternShip(t, 540, 1310, 0.95, { oar: 0 }); if (t > TBA) navLight(235, 1130, 'r', t, 1.35); if (t > TT) navLight(845, 1130, 'g', t, 1.35);
  bob(t, 540, 960, 0.42, EXPLAIN, 'smug', { coco: false });
  reset(); abTitle("L'ASTUCE", '#FFD93B', 540, 370, 130, t, LINES[14].a, TB - 0.05); batterie(t, TB, TBA, TT, 540, 370);
  sideArrow(240, 1440, -1, 'BÂBORD', BT_RED, popScale(t, TBA), 1.1); sideArrow(840, 1440, 1, 'TRIBORD', BT_GREEN, popScale(t, TT), 1.1);
};
SH.verdict = (t, lt) => { // le verdict : une rame… et un dos tourné
  const TR = WT(15, /^rame/, 2.8) - 0.1, TD = WT(15, /^dos/, 3.7) - 0.1; abCam(540, 1060, 1.1 + 0.015 * lt); dutchDeck(t);
  if (t < TD) { if (t > TR - 0.3) oarProp(650, 1150, 0.95, 0.06); bob(t, 430, 1130, 0.9, t > TR - 0.3 ? HOLD_OAR : EXPLAIN, 'smug', { coco: false }); } else { oarProp(680, 1150, 0.95, 0.06); bobBack(t, 450, 1130, 0.9, { pose: pz([[-105, 95], [-122, 205]], [[150, 20], [205, -40]]) }); }
  drawCocoTalk(t, 910, 1190, 0.42, 0);
  reset(); if (t < TR) stampText(t, LINES[15].a + 0.1, 540, 400, 'MON VERDICT', 640); abTitle('UNE RAME…', '#FFD93B', 540, 390, 120, t, TR, TD - 0.1); abTitle('UN DOS TOURNÉ !', '#FFD93B', 540, 390, 102, t, TD, LEND(15) + 0.15);
};
SH.comment = (t, lt) => { // gaucher ou droitier ? (1 mot)
  const TA = WT(16, /^gaucher/, 1.2) - 0.1, TB = WT(16, /^droitier/, 1.8) - 0.1, TC = WT(16, /^Réponds/, 2.5); abCam(560, 1060, 1.0); dutchDeck(t, { noTulips: true });
  bob(t, 540, 1290, 0.74, SHRUG, 'curious', { coco: false }); drawCocoTalk(t, 900, 1330, 0.4, 0);
  reset(); imgCard(285, 640, 0.9 * popScale(t, TA), 'GAUCHER', () => handCard(true)); imgCard(795, 640, 0.9 * popScale(t, TB), 'DROITIER', () => handCard(false));
  abTitle('OU', '#FFFFFF', 540, 640, 90, t, TB, LEND(16) + 0.3); abTitle('EN 1 MOT !', '#FFD93B', 540, 250, 120, t, TC, LEND(16) + 0.3);
};
SH.share = (t, lt) => { // envoie ça au pote qui confond : Coco tourne en rond, les panneaux à l'envers
  abCam(560, 1060, 1.0); dutchDeck(t, { noTulips: true }); bob(t, 300, 1150, 0.88, THROW, 'happy', { coco: false });
  const u = clamp((lt - 0.35) / 1.2, 0, 1); if (u > 0 && u < 1) paperPlane(lerp(520, 1250, u), 780 - Math.sin(u * Math.PI) * 170, 1.3, -0.25 + u * 0.4);
  const cx = 790 + Math.sin(t * 5) * 60; ctx.save(); ctx.translate(cx, 1180); ctx.scale(Math.cos(t * 5) > 0 ? -1 : 1, 1); drawCocoTalk(t, 0, 0, 0.55, 0); ctx.restore(); dizzy(t, cx, 1010, 1.1);
  sideArrow(720, 1450, 1, 'BÂBORD ?', BT_RED, popScale(t, WT(17, /^bâbord/, 2.0) - 0.1), 0.75); sideArrow(810, 1555, -1, 'TRIBORD ?', BT_GREEN, popScale(t, WT(17, /^tribord/, 2.5) - 0.1), 0.75);
  reset(); stampText(t, WT(17, /^pote/, 0.9), 560, 420, 'ENVOIE À UN POTE !', 760, '#1f6fd1');
};
const REV = () => LEND(18) + 0.55;   // Coco se venge : le seau d'eau pour Bob
SH.cta = (t, lt) => {
  const R = REV(), [sx, sy] = abShake(t, R, 16, 0.4); abCam(560, 1060, 1.0 + 0.012 * lt, sx, sy); dutchDeck(t, { noTulips: true });
  const wet = t > R; bob(t, 400, 1190, 0.95, wet ? NERVOUS : WAVE(t), wet ? 'shock' : 'happy', { coco: false });
  const fly = clamp((t - LEND(18) + 0.5) / 0.7, 0, 1), cx = lerp(860, 640, easeOut(fly)), cy = lerp(1200, 760, easeOut(fly)); drawCocoTalk(t, cx, cy, 0.5, 0);
  if (!wet) bucket(lerp(cx - 20, cx - 170, fly), lerp(cy + 160, cy + 30, fly), 0.8, fly < 1 ? 0 : lerp(0, -2.4, clamp((t - R + 0.35) / 0.35, 0, 1)), 1);
  else { bucket(408, 870, 1.25, Math.PI + 0.06, 0); bigSplash(t, R, 400, 960, 1.9); for (let i = 0; i < 6; i++) { const u = (t * 1.4 + i / 6) % 1; ellipse(290 + i * 44, 960 + u * 330, 8, 14, 0, '#bfe8fb', '#fff', 3); } }
};
const SHOTDEF = ['hook', 'coco', 'piques', 'rame', 'droite', 'droitiers', 'stier', 'tribord', 'alors', 'dos', 'bak', 'accoste', 'plouf', 'retourne', 'batterie', 'verdict', 'comment', 'share', 'cta'];
const BT_SHOTS = SHOTDEF.map((n, i) => [n, i ? LINES[i].a - 0.1 : 0]);
function btFrame(t) {
  let i = BT_SHOTS.length - 1; while (i > 0 && t < BT_SHOTS[i][1]) i--;
  const [name, a] = BT_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore(); reset();
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  boxCard([['POURQUOI DIT-ON', '#FFFFFF', 66], ['BÂBORD ET TRIBORD ?', '#FFD93B', 72]], t, -99, 2.35, 'Énigme pirate n°14');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[18].a + 0.3, 99, 'Pose ta question en commentaire !');
  drawSubs(t);
  if (t > BT_TOTAL - 0.3) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - (BT_TOTAL - 0.3)) / 0.3, 0, 1)})`; ctx.fillRect(0, 0, 1080, 1920); }
}
window.BT_SFX = (function () {
  const E = [], A = i => LINES[i].a, add = (k, t, g) => E.push([k, +Math.max(0, t).toFixed(3), g]);
  BT_SHOTS.slice(1).forEach(([n, t]) => add('whoosh', t, 0.13));
  add('whoosh', 0, 0.2); add('toss', 0.05, 0.16); add('splash', SPL - 0.02, 0.32); add('squawk', SPL + 0.05, 0.13); add('thudbig', SPL, 0.2); add('knock', SPL + 0.03, 0.16);
  const scr = (t0, t1, g) => { for (let q = t0; q < t1; q += 0.3) add('swish', q, g); };
  scr(WT(0, /^frottes/, 1.6), 2.4, 0.1); scr(A(1) + 0.1, LEND(1), 0.06); add('squawk', A(1) + 0.02, 0.1); add('pop', WT(1, /bâbord/, 1.4) - 0.05, 0.16); add('pop', WT(1, /tribord/, 2) - 0.05, 0.16);
  for (let k = 0; k < 6; k++) add('step', A(2) + 0.1 + k * 0.28, 0.09); add('gull', A(2) + 0.2, 0.08); add('thudbig', WT(2, /^Hollandais/, 2.2) - 0.15, 0.18); add('ding', WT(2, /^Hollandais/, 2.2) - 0.1, 0.12);
  add('rope', A(3) + 0.2, 0.07); add('sparkle', WT(3, /^rame/, 2) - 0.1, 0.13); add('pop', WT(3, /^droit/, 3) - 0.1, 0.18);
  add('squawk', A(4) + 0.02, 0.1); add('boing', A(4) + 0.5, 0.1);
  [0.3, 0.52, 0.74].forEach(d => add('pop', A(5) + d, 0.12)); add('thudbig', WT(5, /^droitiers/, 2.4) - 0.1, 0.18); add('cheer', WT(5, /^droitiers/, 2.4), 0.05);
  add('knock', WT(6, /stier/, 1.9) - 0.1, 0.18); add('pop', WT(6, /stier/, 1.9) - 0.1, 0.14); add('knock', WT(6, /boord/, 3.6) - 0.1, 0.18); add('pop', WT(6, /boord/, 3.6) - 0.1, 0.14);
  add('thudbig', A(7) + 0.12, 0.2); add('ding', WT(7, /tribord/, 1.9) - 0.1, 0.26); add('sparkle', WT(7, /tribord/, 1.9), 0.12);
  add('squawk', A(8) + 0.02, 0.1); add('pop', WT(8, /bâbord/, 0.8) - 0.05, 0.16);
  add('rope', A(9) + 0.3, 0.07); add('pop', WT(9, /^barreur/, 1.2) - 0.05, 0.14); add('thudbig', WT(9, /^dos/, 2) - 0.1, 0.16);
  add('knock', WT(10, /^(«\s)?bak\b/, 1.7) - 0.1, 0.18); add('knock', WT(10, /^(«\s)?bak\b/, 1.7) + 0.25, 0.14); add('thudbig', WT(10, /Bakboord/, 2.8) - 0.1, 0.2); add('ding', WT(10, /^bâbord/, 3.4) - 0.1, 0.26); add('sparkle', WT(10, /^bâbord/, 3.4), 0.12);
  add('rope', A(11), 0.1); add('crack', CRAC(), 0.15); add('crack', CRAC() + 0.07, 0.11); add('thudbig', CRAC() + 0.02, 0.24); add('squawk', CRAC() + 0.1, 0.12); add('splash', CRAC() + FALL, 0.3); add('ding', WT(11, /^bâbord/, 2.6) - 0.1, 0.2);
  add('splash', A(12) - 0.08, 0.26); add('squawk', A(12) + 0.02, 0.12); add('pop', WT(12, /^gauche/, 1.8) - 0.05, 0.15); add('pop', WT(12, /^droite/, 2.2) - 0.05, 0.15);
  { const T0 = WT(13, /^gauche/, 0.6) - 0.1, TB = WT(13, /^Bâbord/, 2.4) - 0.1; for (let q = T0; q < TB - 0.1; q += 0.42) add('swish', q, 0.16); add('boing', TB, 0.12); add('thudbig', WT(13, /^jamais/, 3) - 0.05, 0.28); }
  add('ding', A(14), 0.14); add('pop', WT(14, /^(«\s)?batterie/, 1) - 0.1, 0.18); add('ding', WT(14, /^(«\s)?Ba\b/, 1.9) - 0.05, 0.2); add('ding', WT(14, /^(«\s)?tri\b/, 3) - 0.05, 0.2);
  add('thudbig', A(15) + 0.1, 0.22); add('knock', WT(15, /^rame/, 2.8) - 0.1, 0.18); add('whoosh', WT(15, /^dos/, 3.7) - 0.15, 0.14); add('pop', WT(15, /^dos/, 3.7) - 0.1, 0.16);
  add('pop', WT(16, /^gaucher/, 1.2) - 0.1, 0.17); add('pop', WT(16, /^droitier/, 1.8) - 0.1, 0.17); add('ding', WT(16, /^Réponds/, 2.5), 0.15);
  add('toss', A(17) + 0.35, 0.16); add('thudbig', WT(17, /^pote/, 0.9), 0.18); add('boing', WT(17, /^bâbord/, 2), 0.1);
  add('ding', A(18) + 0.3, 0.18); add('flutter', LEND(18) - 0.4, 0.12); add('toss', REV() - 0.35, 0.16); add('splash', REV() - 0.02, 0.28); add('thudbig', REV() + 0.02, 0.18); add('knock', REV() + 0.05, 0.13); add('squawk', REV() + 0.35, 0.12); add('cheer', REV() + 0.3, 0.05);
  return { total: BT_TOTAL, off: 0, events: E, music: { from: 0, to: BT_TOTAL - 0.4, bpm: 112, gain: 0.035 } };
})();
