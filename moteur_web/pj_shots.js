// ================= « Pourquoi l'année commence le 1er janvier ? » (Énigme pirate n°15) : script, sous-titres, plans =================
// Décor : place de Paris au matin du 1er janvier + roue des 12 mois (pj_world.js) ; flash-back : salle du roi ado, temple de Janus. who : bob | coco.
const LINES = [
  { who: 'bob', d: 2.2, text: 'Bonne année ? Reviens à Pâques !', keys: ['Pâques'] },
  { who: 'bob', d: 2.9, text: "Avant, on changeait d'année… selon la ville !", keys: ['ville'] },
  { who: 'bob', d: 3.6, text: "À Lyon, c'était à Noël. À Paris… à Pâques !", keys: ['Noël', 'Pâques'] },
  { who: 'coco', d: 2.2, text: 'Croâ ! Mais Pâques, ça bouge !', keys: ['bouge'] },
  { who: 'bob', d: 3.5, text: 'Justement ! Certaines années avaient deux fois le dix avril !', keys: ['deux', 'fois'] },
  { who: 'coco', d: 2, text: 'Croâ ! Deux fois mon anniversaire ?!', keys: ['anniversaire'] },
  { who: 'bob', d: 3, text: "Ou jamais ! D'autres années… n'en avaient pas !", keys: ['jamais', 'pas'] },
  { who: 'bob', d: 4.3, text: 'Un vrai bazar… Alors un roi ado tranche : Charles IX !', keys: ['bazar', 'Charles', 'IX'] },
  { who: 'bob', d: 2.6, text: "« L'année commence le premier janvier. Partout ! »", keys: ['janvier', 'Partout'] },
  { who: 'coco', d: 1.6, text: 'Croâ ! Et pourquoi janvier ?', keys: ['janvier'] },
  { who: 'bob', d: 4.2, text: "Comme chez les Romains ! Janvier, c'est Janus, leur dieu à deux visages.", keys: ['Romains', 'Janus', 'visages'] },
  { who: 'bob', d: 3.8, text: "Un visage regarde l'année finie, l'autre… celle qui arrive !", keys: ['finie', 'arrive'] },
  { who: 'bob', d: 4.3, text: "Mon verdict ? Ton premier janvier, c'est un roi… qui rangeait le calendrier !", keys: ['verdict', 'roi', 'calendrier'] },
  { who: 'bob', d: 4.1, text: 'Mais attends, le plus fou : « décembre », ça vient de… « dix » !', keys: ['décembre', 'dix'] },
  { who: 'coco', d: 1.7, text: "Croâ ! C'est le douzième !", keys: ['douzième'] },
  { who: 'bob', d: 4.6, text: "Au tout début, les Romains commençaient l'année en mars ! Compte sur tes doigts !", keys: ['mars', 'doigts'] },
  { who: 'bob', d: 3.2, text: 'Et toi, matelot, tu es né quel mois ? Réponds en un mot !', keys: ['mois', 'mot'] },
  { who: 'bob', d: 2.7, text: 'Envoie ça au premier à qui tu diras « bonne année » !', keys: ['premier', 'bonne', 'année'] },
  { who: 'bob', d: 2.4, text: 'Abonne-toi, moussaillon… et bonne année !', keys: ['Abonne-toi', 'bonne', 'année'] },
];
(function () {
  if (window.PJ_T) { PJ_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = PJ_T.words; return; }
  let t = 0.08; LINES.forEach((L, i) => { if (i) t += 0.18; L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const PJ_TOTAL = window.PJ_T ? PJ_T.total : +(LEND(LINES.length - 1) + 2.2).toFixed(2);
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
const WT = (i, re, d) => wordT(i, re, d);
function bigPlus(t, t0, x, y) { const k = popScale(t, t0); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); line(-30, 0, 30, 0, OUT, 34); line(0, -30, 0, 30, OUT, 34); line(-28, 0, 28, 0, '#fff', 16); line(0, -28, 0, 28, '#fff', 16); ctx.restore(); }
function bigArrow(y, dir, txt, col, k, s = 1.8) { // grande flèche centrée, jamais plus large que l'écran
  ctx.font = '900 54px Pop'; const w = Math.max(150, ctx.measureText(txt).width - 30), ss = Math.min(s, 960 / (190 + w)); sideArrow(540 + dir * (w - 190) / 2 * ss, y, dir, txt, col, k, ss);
}
const reset = () => ctx.setTransform(1, 0, 0, 1, 0, 0);
const mC = t => npcMouth('coco', t)[0];
// ---------- accessoires de l'épisode ----------
const SHOUT = pz([[-105, 95], [-122, 205]], [[150, 20], [205, -75]]);
const POINT_L = pz([[-160, 0], [-260, -40]], [[105, 95], [122, 205]]);
const POUF = 0.66;                                                       // Coco tire le canon à confettis sur Bob
const G = 1250;                                                          // ligne du sol de la place
function bobC(t, x, y, s, pose, mood, o = {}) { bob(t, x, y, s, pose, mood, { coco: false, ...o }); confettiOn(x, y - 284 * s, 250 * s, 9, 0.85 * s); }   // Bob garde des confettis sur son tricorne
function cannonAt(x, y, s, rot, flip) { ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); confettiCannon(0, 0, s, rot); ctx.restore(); }
function puff(t, t0, x, y, r) { const v = (t - t0) / 0.7; if (v < 0 || v > 1) return; ctx.save(); ctx.globalAlpha = 1 - v; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; circle(x + Math.cos(a) * r * (0.4 + v), y + Math.sin(a) * r * 0.7 * (0.4 + v), r * (0.5 - 0.25 * v), '#ffffff', 'rgba(60,70,90,.5)', 4); } ctx.restore(); }
function miniCrown(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); poly([[-90, 36], [-104, -56], [-54, -10], [0, -78], [54, -10], [104, -56], [90, 36]], GOLD, OUT, 7); rr(-94, 22, 188, 30, 8); fs('#f2c14a', OUT, 6); [-54, 0, 54].forEach((d, i) => circle(d, 37, 9, ['#e0262f', '#36a9ff', '#3ddc6e'][i], OUT, 3)); ctx.restore(); }
function needle(t, from, to, t0, d = 0.22) { const u = clamp((t - t0) / d, 0, 1); return lerp(from, to, backOut(u)); }
const hop = (t, k = 1) => Math.abs(Math.sin(t * 9)) * 22 * k;
// ---------- les plans ----------
SH.hook = (t, lt) => { // gros plan : Bob crie « Bonne année ? », Coco lui tire des confettis en pleine figure
  const z = lerp(1.75, 1.45, easeOut(t / 0.5)), [sx, sy] = abShake(t, POUF, 22, 0.4), TP = WT(0, /^Pâques/, 1.6) - 0.08;
  abCam(530, 1010, t > TP ? 1.5 : z, sx, sy); parisSquare(t, { h0: 1230 });
  const hit = t > POUF; bob(t, 390, 1100, 0.95, !hit ? EXPLAIN : t < POUF + 0.45 ? UP : SHOUT, !hit ? 'happy' : t < POUF + 0.45 ? 'shock' : 'angry', { coco: false });
  const rec = hit ? 26 * Math.exp(-(t - POUF) * 6) : 0; confettiCannon(700 + rec, 1290, 0.8, Math.PI + 0.62); drawCocoTalk(t, 805 + rec, 1080 - (hit ? hop(t) : 0), 0.5, hit && t < POUF + 0.5 ? 0.8 : 0);
  if (!hit) circle(752, 1318, 9 + Math.sin(t * 50) * 4, '#ffd93b', '#ff6a1e', 5);
  if (t > POUF + 0.28) { confettiOn(390, 830, 250, 12, 0.9); confettiOn(390, 1130, 170, 9, 0.9); } confettiBurst(t, POUF - 0.05, 610, 1210, -2.2, 1.15, 90, 2.0);
  if (t > TP) { const k = popScale(t, TP, 0.2); chocoEgg(590, 960, 0.62 * k, Math.sin(t * 12) * 0.12); }
};
SH.ville = (t, lt) => { // la roue des mois s'affole
  const TV = WT(1, /^selon/, 1.8) - 0.1, u = easeOut(lt / 0.45); abCam(540, 1010, lerp(1.35, 1.02, u)); parisSquare(t, { h0: G });
  monthWheel(t, 540, 800, 330, { month: lt * 7 + Math.sin(t * 7) * 1.5 }); bobC(t, 200, 1350, 0.6, SHRUG, 'curious'); drawCocoTalk(t, 890, 1390, 0.42, 0);
  reset(); wordTile(t, TV, 285, 320, 'LYON ?', '#FFD93B', 420); wordTile(t, TV + 0.25, 795, 320, 'PARIS ?', '#FFD93B', 420);
};
SH.noel = (t, lt) => { // l'aiguille claque sur DÉCEMBRE (Lyon), puis sur AVRIL (Paris)
  const T1 = WT(2, /^Noël/, 1.1) - 0.1, TP = WT(2, /^Paris/, 2) - 0.1, T2 = WT(2, /^Pâques/, 2.8) - 0.1, hit = t > T2 ? T2 : T1, [sx, sy] = abShake(t, hit, 12, 0.25); abCam(540, 1010, 1.02 + 0.01 * lt, sx, sy); parisSquare(t, { h0: G });
  const mo = t < T1 ? 6 + Math.sin(t * 9) * 2 : t < TP ? needle(t, 7, 11, T1) : needle(t, 11, 15, T2); monthWheel(t, 540, 800, 330, { month: mo, hl: t < T1 ? [] : t < TP ? [11] : t < T2 ? [] : [3] });
  bobC(t, 200, 1350, 0.6, t > T2 ? UP : EXPLAIN, t > T2 ? 'shock' : 'happy');
  if (t > T1) { const k = popScale(t, T1), dx = t > TP ? 0 : 0; if (t < T2) miniFir(870 + dx, 1440, 1.5 * k); else chocoEgg(870, 1440, 1.35 * popScale(t, T2), Math.sin(t * 6) * 0.1); }
  reset(); if (t < TP) wordTile(t, LINES[2].a, 540, 320, 'LYON : NOËL', '#FFD93B', 700); else wordTile(t, TP, 540, 320, t < T2 ? 'PARIS…' : 'PARIS : PÂQUES', '#FFD93B', t < T2 ? 420 : 860);
};
SH.bouge = (t, lt) => { // l'œuf de Pâques file, Coco court derrière
  const x = lerp(260, 900, clamp(lt / 2.1, 0, 1)); abCam(lerp(560, 640, clamp(lt / 2, 0, 1)), 1060, 1.3); parisSquare(t, { h0: 1300, pan: 60 });
  const ex = x + 240 + Math.sin(t * 7) * 30; chocoEgg(ex, 1420 - Math.abs(Math.sin(t * 8)) * 60, 1.0, t * 5); for (let i = 0; i < 3; i++) line(ex - 130 - i * 26, 1390 + i * 34, ex - 190 - i * 30, 1390 + i * 34, '#ffffff', 9);
  ctx.save(); ctx.translate(x - 60, 1150 - hop(t)); ctx.scale(-1, 1); drawCocoTalk(t, 0, 0, 0.72, mC(t)); ctx.restore();
  reset(); sign(540, 330, 'PÂQUES', 'du 22 mars au 25 avril', t, WT(3, /^Pâques/, 0.9) - 0.1);
};
SH.deux = (t, lt) => { // la même année contient deux fois le 10 avril
  const TD = WT(4, /^deux/, 1.8) - 0.1, T2 = WT(4, /^fois/, 2.1), TA = WT(4, /^avril/, 2.7) - 0.05; abCam(540, 1010, 1.02 + 0.012 * lt); parisSquare(t, { h0: G });
  bobC(t, 540, 1190, 0.85, t > TD ? UP : EXPLAIN, t > TD ? 'happy' : 'smug'); drawCocoTalk(t, 930, 1400, 0.4, 0);
  calLeaf(250, 730, popScale(t, TD), 'AVRIL', '10', '#e0262f', -0.06 + Math.sin(t * 3) * 0.02, 1.05); calLeaf(830, 730, popScale(t, T2 + 0.05), 'AVRIL', '10', '#1f6fd1', 0.06 - Math.sin(t * 3) * 0.02, 1.05);
  reset(); abTitle('LA MÊME ANNÉE !', '#FFD93B', 540, 330, 104, t, TA, LEND(4) + 0.15);
};
SH.gateaux = (t, lt) => { // Coco ravi : deux gâteaux
  abCam(560, 1080, 1.28 + 0.02 * lt); parisSquare(t, { h0: 1330, pan: 30 }); const T2 = WT(5, /^Deux/, 0.7) - 0.1; confettiRain(t, 22);
  drawCocoTalk(t, 560, 1060 - hop(t, 1.3), 0.72, mC(t)); bdayCake(t, 330, 1470, popScale(t, T2)); bdayCake(t, 790, 1470, popScale(t, T2 + 0.18));
  reset(); abTitle('2 GÂTEAUX ?!', '#FFD93B', 540, 350, 120, t, WT(5, /^anniversaire/, 1.2) - 0.05, LEND(5) + 0.1);
};
SH.jamais = (t, lt) => { // pouf : plus de gâteaux, plus de 10 avril
  const TJ = WT(6, /^jamais/, 0.3) - 0.08, TN = WT(6, /^n'en/, 1.9) - 0.1; abCam(540, 1040, 1.04 + 0.012 * lt); parisSquare(t, { h0: G });
  bobC(t, 270, 1170, 0.88, t < TJ ? SHRUG : POINT_R, 'smug'); drawCocoTalk(t, 800, 1190, 0.6, 0);
  if (t < TJ) { bdayCake(t, 690, 1560, 0.95); bdayCake(t, 960, 1560, 0.95); } else { tears(t, 770, 1070, 1.3); puff(t, TJ, 690, 1470, 130); puff(t, TJ, 950, 1470, 130); }
  const fall = clamp((t - TN - 0.5) / 0.6, 0, 1); calLeaf(720, 700 + 40 * fall, popScale(t, TJ + 0.3), 'AVRIL', '10', '#8d95a0', 0.05 + 0.1 * fall, 1.1); stampX(t, TN, 720, 720, 130);
  reset(); abTitle('PAS DE 10 AVRIL !', '#FFD93B', 540, 330, 100, t, TN, LEND(6) + 0.15);
};
SH.bazar = (t, lt) => { // la roue se détraque, puis la salle du trône et le roi ado
  const TA = WT(7, /^Alors/, 1.6) - 0.1, TT = WT(7, /^tranche/, 2.6) - 0.1, TC = WT(7, /^Charles/, 3.3) - 0.1;
  if (t < TA) { const [sx, sy] = abShake(t, LINES[7].a + 0.3, 14, 1.2); abCam(540, 1010, 1.05, sx, sy); parisSquare(t, { h0: G });
    ctx.save(); ctx.translate(540, 1250); ctx.rotate(0.12 * Math.sin(t * 8)); ctx.translate(-540, -1250); monthWheel(t, 540, 800, 330, { month: t * 9, rot: t * 2.4 }); ctx.restore();
    bobC(t, 200, 1350, 0.6, UP, 'shock'); dizzy(t, 200, 1140, 0.8); drawCocoTalk(t, 890, 1390, 0.42, 0); reset(); stampText(t, WT(7, /^vrai/, 0.2), 540, 330, 'QUEL BAZAR !', 640); return; }
  const u = clamp((t - TA) / (LEND(7) - TA), 0, 1); abCam(540, lerp(960, 1000, u), lerp(1.45, 1.12, easeOut(u))); throneRoom(t); throne(540, 1320, 1.0); youngKing(t, 540, 1210, 1.0, { arm: t > TT ? 'up' : 'down' });
  if (t - TA < 1 / 30) { reset(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  reset(); sign(540, 330, 'CHARLES IX', 'roi de France… et ado !', t, TC);
};
SH.edit = (t, lt) => { // le parchemin se déroule, BONG
  const TP = WT(8, /^Partout/, 2.1) - 0.08, [sx, sy] = abShake(t, TP, 16, 0.35); abCam(540, 990, 1.0 + 0.012 * lt, sx, sy); throneRoom(t);
  youngKing(t, 540, 1470, 0.95, { m: bobMouth(t)[0], arm: t > TP ? 'up' : 'down' }); edict(t, 540, 330, easeOut(clamp((lt - 0.05) / 0.5, 0, 1)), [['ÉDIT DU ROI', 66, 90], ["L'année commence", 56, 200], ['le 1er janvier !', 72, 300, '#b3161f']], 1.2);
  if (t > TP) { const k = lerp(2, 1, easeOut(clamp((t - TP) / 0.14, 0, 1))); ctx.save(); ctx.translate(860, 800); ctx.scale(k, k); ctx.rotate(0.15); for (let i = 0; i < 12; i++) circle(Math.cos(i * 0.5236) * 62, Math.sin(i * 0.5236) * 62, 22, '#c21f2d', OUT, 4); circle(0, 0, 66, '#c21f2d'); circle(0, 0, 48, '#a01c2a', '#7d1420', 5); ctx.restore(); miniCrown(860, 802, 0.36 * k, 0.15); }
  reset(); if (t > TP) stampText(t, TP, 420, 860, 'PARTOUT !', 470);
};
SH.pourquoi = (t, lt) => { // Coco a pris la place du roi
  abCam(560, 1040, 1.3 + 0.04 * lt); throneRoom(t); throne(560, 1340, 1.0); drawCocoTalk(t, 560, 1080, 0.7, mC(t)); miniCrown(588, 838 + Math.sin(t * 6) * 4, 0.9, 0.12);
  reset(); wordTile(t, WT(9, /^janvier/, 1.0) - 0.1, 540, 330, 'JANVIER ?', '#FFD93B', 640);
};
SH.janus = (t, lt) => { // chez les Romains : le temple, puis le buste
  const TJ = WT(10, /^Janvier/, 1.4) - 0.1, TU = WT(10, /^Janus/, 2.3) - 0.1, TV = WT(10, /^deux/, 3.4) - 0.1, u = easeOut(clamp((t - TJ) / 0.7, 0, 1)); abCam(540, lerp(980, 1000, u), lerp(1.0, 1.12, u)); romanTemple(t);
  janusBust(t, 560, 1010, 1.05, {}); if (t > TV) [[-1, 0], [1, 0.12]].forEach(([d, w]) => { const k = popScale(t, TV + w); if (k > 0) { ctx.save(); ctx.translate(560 + d * 118, 806); ctx.scale(k, k); circle(0, 0, 46 + 5 * Math.sin(t * 9), null, '#FFD93B', 11); ctx.restore(); } });
  bob(t, 190, 1330, 0.66, t > TU ? POINT_R : EXPLAIN, 'happy', { coco: false }); drawCocoTalk(t, 920, 1400, 0.42, 0);
  reset(); if (t < TJ) abTitle('LES ROMAINS', '#FFD93B', 540, 300, 120, t, WT(10, /^Romains/, 0.6) - 0.05, TJ - 0.12); else { wordTile(t, TJ, 285, 290, 'JANVIER', '#FFFFFF', 430); if (t > TU) wordTile(t, TU, 795, 290, 'JANUS', '#FFD93B', 430); }
};
SH.visages = (t, lt) => { // un regard vers l'année finie, l'autre vers la nouvelle
  const T1 = WT(11, /^regarde/, 0.6), TF = WT(11, /^finie/, 1.4) - 0.1, T2 = WT(11, /^l'autre/, 2.1) - 0.05, TA = WT(11, /^celle/, 2.9) - 0.05; abCam(540, 960, 1.2 + 0.012 * lt); romanTemple(t);
  const l = clamp((t - T1) / 0.3, 0, 1) * (t > T2 ? 0.45 : 1), r = clamp((t - T2) / 0.3, 0, 1); janusBust(t, 540, 1080, 1.15, { l, r });
  reset(); calLeaf(205, 560, popScale(t, TF), 'DÉC', '31', '#5b6fb5', -0.07, 0.95); calLeaf(875, 560, popScale(t, TA), 'JANV', '1', '#ff9130', 0.07, 0.95); if (t > TA) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28 + t * 1.5; star5(875 + Math.cos(a) * 215, 550 + Math.sin(a) * 225, 18, '#ffd93b'); }
};
SH.verdict = (t, lt) => { // le verdict : un roi qui range le calendrier
  const TR = WT(12, /^roi/, 2.4) - 0.1, TC = WT(12, /^calendrier/, 3.7) - 0.05, [sx, sy] = abShake(t, TC, 12, 0.3); abCam(540, 1040, 1.02 + 0.01 * lt, sx, sy); parisSquare(t, { h0: G });
  monthWheel(t, 735, 790, 300, { month: t < TR ? 5 + Math.sin(t * 8) * 3 : t < TC ? lerp(8, 10.5, clamp((t - TR) / (TC - TR), 0, 1)) : needle(t, 10.5, 12, TC), hl: t > TC ? [0] : [] });
  bobC(t, 235, 1170, 0.86, t > TR ? POINT_R : EXPLAIN, 'smug');
  if (t > TR) { const k = popScale(t, TR), sw = t < TC ? Math.sin(t * 13) * 26 : 0; ctx.save(); ctx.translate(sw * 0.5, 0); youngKing(t, 760, 1530, 0.78 * k, { arm: 'up' }); ctx.translate(908 + sw * 0.4, 1236); ctx.rotate(sw * 0.012); line(0, 0, 14, -90, '#8a5527', 12); for (let i = -3; i <= 3; i++) ellipse(18 + i * 14, -118 + Math.abs(i) * 6, 15, 40, i * 0.3, ['#ff7ad1', '#ffd93b'][Math.abs(i) % 2], OUT, 4); ctx.restore(); }
  reset(); if (t < TR) stampText(t, LINES[12].a + 0.1, 540, 330, 'MON VERDICT', 640); else abTitle('TOUT EST RANGÉ !', '#FFD93B', 540, 300, 100, t, TC, LEND(12) + 0.15);
};
SH.dix = (t, lt) => { // surprise : décembre veut dire « dix »
  const TF = WT(13, /^fou/, 1.2) - 0.05, TD = WT(13, /décembre/, 1.9) - 0.1, TX = WT(13, /dix/, 3.6) - 0.08, z = lerp(1.7, 1.06, easeOut(clamp((t - TF) / 0.4, 0, 1))), [sx, sy] = abShake(t, TX, 18, 0.4); abCam(lerp(330, 540, clamp((t - TF) / 0.3, 0, 1)), 1030, z, sx, sy); parisSquare(t, { h0: G });
  bobC(t, 300, 1170, 0.9, t < TF ? NERVOUS : t > TX ? UP : POINT_R, t > TX ? 'shock' : t < TF ? 'curious' : 'smug');
  const f = clamp((t - TX) / 0.3, 0, 1), k = popScale(t, TD); if (k > 0) { ctx.save(); ctx.translate(785, 850); ctx.scale(Math.max(0.05, Math.abs(Math.cos(f * Math.PI))), 1); calLeaf(0, 0, k, 'DÉCEMBRE', f < 0.5 ? '12' : '10', f < 0.5 ? '#5f7fd0' : '#e0262f', 0.04, 1.35); ctx.restore(); }
  if (t > TX + 0.2) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + t * 1.6; star5(785 + Math.cos(a) * 280, 840 + Math.sin(a) * 310, 20, '#ffd93b'); }
  reset(); abTitle('LE PLUS FOU…', '#FFD93B', 540, 330, 110, t, LINES[13].a + 0.3, TD - 0.1); abTitle('« DECEM » = DIX !', '#FFD93B', 540, 330, 100, t, TX, LEND(13) + 0.15);
};
SH.douze = (t, lt) => { // Coco compte et râle
  const [sx, sy] = abShake(t, LINES[14].a, 10, 0.3); abCam(600, 1050, 1.42 + 0.03 * lt, sx, sy); parisSquare(t, { h0: 1330, pan: 20 }); drawCocoTalk(t, 600, 1130, 0.8, mC(t)); qmarks(t, 850, 1000, 0.7);
  reset(); wordTile(t, LINES[14].a + 0.1, 285, 330, '10 ?', '#FFFFFF', 380); wordTile(t, WT(14, /^douzième/, 1.0) - 0.1, 795, 330, '12 !', '#FFD93B', 380);
};
SH.mars = (t, lt) => { // on numérote les mois à partir de mars : décembre = 10
  const TM = WT(15, /^mars/, 2.7) - 0.1, TC = WT(15, /^Compte/, 3.3) - 0.05, TE = LEND(15) - 0.28, n = t < TM ? 0 : t < TC ? 1 : Math.min(10, 1 + Math.floor((t - TC) / (TE - TC) * 9)), done = n >= 10; abCam(540, 1010, 1.03 + 0.01 * lt); parisSquare(t, { h0: 1270 });
  monthWheel(t, 540, 830, 360, { month: n === 0 ? (t < TM - 0.25 ? 0.7 * Math.sin(t * 6) : 0) + lerp(12, 14, easeOut(clamp((t - TM + 0.25) / 0.25, 0, 1))) : 13 + n, nl: 0.42, num: 2, numMax: n, hl: n === 0 ? [] : done ? [11] : Array.from({ length: n }, (_, i) => (2 + i) % 12) });
  bobC(t, 185, 1390, 0.58, done ? UP : EXPLAIN, 'happy'); drawCocoTalk(t, 910, 1430 - (n > 1 && !done ? hop(t) : 0), 0.42, 0);
  reset(); if (n === 0) wordTile(t, WT(15, /^Romains/, 1.4) - 0.1, 540, 300, '1er CALENDRIER ROMAIN', '#FFFFFF', 860); if (n > 0 && !done) wordTile(t, TM, 540, 300, 'MARS = 1', '#FFD93B', 600); if (done) wordTile(t, TE, 540, 300, 'DÉCEMBRE = 10 !', '#FFD93B', 900);
};
SH.comment = (t, lt) => { // tu es né quel mois ? (1 mot)
  const TQ = WT(16, /^quel/, 1.3) - 0.1, TC = WT(16, /^Réponds/, 2.0) - 0.05; abCam(540, 1010, 1.02); parisSquare(t, { h0: G });
  monthWheel(t, 540, 780, 330, { month: lt * 8 }); bobC(t, 540, 1330, 0.7, SHRUG, 'curious'); drawCocoTalk(t, 900, 1390, 0.42, 0);
  reset(); abTitle('NÉ QUEL MOIS ?', '#FFFFFF', 540, 300, 108, t, TQ, TC - 0.1); abTitle('EN 1 MOT !', '#FFD93B', 540, 300, 130, t, TC, LEND(16) + 0.15);
};
SH.share = (t, lt) => { // envoie ça au premier à qui tu diras « bonne année »
  const TB = WT(17, /bonne/, 1.8) - 0.1; abCam(560, 1060, 1.02); parisSquare(t, { h0: G }); bobC(t, 290, 1150, 0.88, THROW, 'happy');
  const u = clamp((lt - 0.35) / 1.3, 0, 1); if (u > 0 && u < 1) paperPlane(lerp(520, 1250, u), 830 - Math.sin(u * Math.PI) * 170, 1.3, -0.25 + u * 0.4);
  drawCocoTalk(t, 800, 1220 - (t > TB ? hop(t) : 0), 0.55, 0); const k = popScale(t, TB); if (k > 0) { ctx.save(); ctx.translate(780, 830); ctx.scale(k, k); poly([[10, 80], [60, 80], [20, 150]], '#ffffff', OUT, 6); rr(-230, -95, 460, 185, 40); fs('#ffffff', OUT, 7); poly([[14, 84], [56, 84], [30, 110]], '#ffffff'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 66px Pop'; ctx.fillStyle = '#d3202b'; ctx.fillText('BONNE', 0, -38); ctx.fillText('ANNÉE !', 0, 36); ctx.restore(); }
  reset(); stampText(t, WT(17, /^premier/, 0.7) - 0.05, 540, 360, 'ENVOIE AU PREMIER !', 800, '#1f6fd1');
};
const REV = () => LEND(18) + 0.4;   // Bob se venge : le canon à confettis pour Coco
SH.cta = (t, lt) => {
  const R = REV(), [sx, sy] = abShake(t, R, 20, 0.4), hit = t > R; abCam(540, 1060, 1.0 + 0.012 * lt, sx, sy); parisSquare(t, { h0: G });
  bobC(t, 270, 1170, 0.9, hit ? UP : t > LEND(18) - 0.3 ? THROW : WAVE(t), hit ? 'happy' : 'smug'); confettiRain(t, 16);
  const v = Math.max(0, t - R), cx = 850 + (hit ? Math.min(90, v * 300) : 0); ctx.save(); ctx.translate(cx, 1190 - (hit ? Math.abs(Math.sin(v * 8)) * 60 * Math.exp(-v * 2) : 0)); if (hit) ctx.rotate(0.28 * Math.min(1, v * 5)); drawCocoTalk(t, 0, 0, 0.58, hit && v < 0.6 ? 0.9 : 0); ctx.restore(); if (hit) { confettiOn(cx + 20, 1040, 150, 10, 0.9); confettiOn(cx, 1220, 130, 10, 0.9); dizzy(t, cx + 20, 990, 0.9); }
  const rec = hit ? 30 * Math.exp(-v * 6) : 0; confettiCannon(500 - rec, 1530, 0.8, -0.62); if (!hit && t > LEND(18) - 0.3) circle(462, 1556, 10 + Math.sin(t * 50) * 4, '#ffd93b', '#ff6a1e', 5); confettiBurst(t, R - 0.05, 595, 1450, -0.85, 1.25, 110, 2.0);
};
const SHOTDEF = ['hook', 'ville', 'noel', 'bouge', 'deux', 'gateaux', 'jamais', 'bazar', 'edit', 'pourquoi', 'janus', 'visages', 'verdict', 'dix', 'douze', 'mars', 'comment', 'share', 'cta'];
const PJ_SHOTS = SHOTDEF.map((n, i) => [n, i ? LINES[i].a - 0.1 : 0]);
function pjFrame(t) {
  let i = PJ_SHOTS.length - 1; while (i > 0 && t < PJ_SHOTS[i][1]) i--;
  const [name, a] = PJ_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore(); reset();
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  boxCard([["POURQUOI L'ANNÉE COMMENCE", '#FFFFFF', 58], ['LE 1er JANVIER ?', '#FFD93B', 86]], t, -99, 2.3, 'Énigme pirate n°15');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[18].a + 0.2, 99, 'Et bonne année !');
  drawSubs(t);
  if (t > PJ_TOTAL - 0.3) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - (PJ_TOTAL - 0.3)) / 0.3, 0, 1)})`; ctx.fillRect(0, 0, 1080, 1920); }
}
window.PJ_SFX = (function () {
  const E = [], A = i => LINES[i].a, add = (k, t, g) => E.push([k, +Math.max(0, t).toFixed(3), g]);
  PJ_SHOTS.slice(1).forEach(([n, t]) => add('whoosh', t, 0.13));
  add('whoosh', 0, 0.2); add('hiss', 0.02, 0.05); add('boom', POUF, 0.15); add('flutter', POUF + 0.08, 0.14); add('squawk', POUF + 0.12, 0.12); add('thudbig', POUF + 0.02, 0.14); add('pop', WT(0, /^Pâques/, 1.6) - 0.08, 0.18);
  for (let q = A(1); q < LEND(1); q += 0.14) add('tick', q, 0.11); add('pop', WT(1, /^selon/, 1.8) - 0.1, 0.16); add('pop', WT(1, /^selon/, 1.8) + 0.15, 0.16);
  add('thudbig', WT(2, /^Noël/, 1.1) - 0.1, 0.22); add('ding', WT(2, /^Noël/, 1.1) - 0.05, 0.16); add('thudbig', WT(2, /^Pâques/, 2.8) - 0.1, 0.22); add('ding', WT(2, /^Pâques/, 2.8) - 0.05, 0.16); add('pop', WT(2, /^Paris/, 2) - 0.1, 0.15);
  add('squawk', A(3) + 0.02, 0.1); for (let q = A(3) + 0.1; q < LEND(3); q += 0.39) add('boing', q, 0.07); add('pop', WT(3, /^Pâques/, 0.9) - 0.1, 0.15);
  add('pop', WT(4, /^deux/, 1.8) - 0.1, 0.18); add('pop', WT(4, /^fois/, 2.1) + 0.05, 0.18); add('ding', WT(4, /^avril/, 2.7) - 0.05, 0.2);
  add('squawk', A(5) + 0.02, 0.1); add('pop', WT(5, /^Deux/, 0.7) - 0.1, 0.17); add('pop', WT(5, /^Deux/, 0.7) + 0.08, 0.17); add('cheer', A(5) + 0.4, 0.05);
  add('thudbig', WT(6, /^jamais/, 0.3) - 0.08, 0.18); add('flutter', WT(6, /^jamais/, 0.3) - 0.05, 0.12); add('trombone', WT(6, /^jamais/, 0.3) + 0.35, 0.06); add('thudbig', WT(6, /^n'en/, 1.9) - 0.1, 0.24);
  for (let q = A(7); q < WT(7, /^Alors/, 1.6) - 0.15; q += 0.16) add('tick', q, 0.12); add('clang', A(7) + 0.35, 0.1); add('whoosh', WT(7, /^Alors/, 1.6) - 0.1, 0.15); add('thudbig', WT(7, /^Charles/, 3.3) - 0.1, 0.22); add('sparkle', WT(7, /^Charles/, 3.3), 0.12);
  add('rope', A(8), 0.07); add('thudbig', WT(8, /^Partout/, 2.1) - 0.08, 0.3); add('bells', WT(8, /^Partout/, 2.1), 0.08);
  add('squawk', A(9) + 0.02, 0.1); add('pop', WT(9, /^janvier/, 1) - 0.1, 0.16);
  add('sparkle', A(10) + 0.1, 0.1); add('pop', WT(10, /^Janvier/, 1.4) - 0.1, 0.15); add('ding', WT(10, /^Janus/, 2.3) - 0.1, 0.2); add('pop', WT(10, /^deux/, 3.4) - 0.1, 0.15); add('pop', WT(10, /^deux/, 3.4) + 0.02, 0.15);
  add('whoosh', WT(11, /^regarde/, 0.6), 0.1); add('knock', WT(11, /^finie/, 1.4) - 0.1, 0.17); add('whoosh', WT(11, /^l'autre/, 2.1), 0.1); add('sparkle', WT(11, /^celle/, 2.9) - 0.05, 0.15); add('pop', WT(11, /^celle/, 2.9) - 0.05, 0.14);
  add('thudbig', A(12) + 0.1, 0.22); add('pop', WT(12, /^roi/, 2.4) - 0.1, 0.17); for (let q = WT(12, /^roi/, 2.4) + 0.15; q < WT(12, /^calendrier/, 3.7) - 0.1; q += 0.24) add('swish', q, 0.12); add('ding', WT(12, /^calendrier/, 3.7) - 0.02, 0.22);
  add('whoosh', WT(13, /^fou/, 1.2) - 0.05, 0.12); add('pop', WT(13, /décembre/, 1.9) - 0.1, 0.18); add('boing', WT(13, /dix/, 3.6) - 0.08, 0.13); add('thudbig', WT(13, /dix/, 3.6) + 0.05, 0.24); add('sparkle', WT(13, /dix/, 3.6) + 0.1, 0.12);
  add('squawk', A(14) + 0.02, 0.12); add('pop', A(14) + 0.1, 0.14); add('pop', WT(14, /^douzième/, 1) - 0.1, 0.17);
  { const TM = WT(15, /^mars/, 2.7) - 0.1, TC = WT(15, /^Compte/, 3.3) - 0.05, TE = LEND(15) - 0.28; add('pop', WT(15, /^Romains/, 1.4) - 0.1, 0.16); add('knock', TM, 0.18); for (let k = 1; k < 9; k++) add('tick', TC + (TE - TC) * k / 9, 0.2); add('ding', TE, 0.26); add('thudbig', TE, 0.16); }
  for (let q = A(16); q < LEND(16); q += 0.16) add('tick', q, 0.07); add('pop', WT(16, /^quel/, 1.3) - 0.1, 0.17); add('ding', WT(16, /^Réponds/, 2) - 0.05, 0.17);
  add('toss', A(17) + 0.3, 0.16); add('thudbig', WT(17, /^premier/, 0.7) - 0.05, 0.2); add('pop', WT(17, /bonne/, 1.8) - 0.1, 0.17); add('cheer', WT(17, /bonne/, 1.8), 0.05);
  add('ding', A(18) + 0.2, 0.18); add('hiss', LEND(18) - 0.3, 0.05); add('boom', REV(), 0.15); add('flutter', REV() + 0.08, 0.14); add('squawk', REV() + 0.12, 0.13); add('thudbig', REV() + 0.02, 0.14); add('cheer', REV() + 0.2, 0.07); add('bells', REV() + 0.3, 0.06);
  return { total: PJ_TOTAL, off: 0, events: E, music: { from: 0, to: PJ_TOTAL - 0.4, bpm: 116, gain: 0.035 } };
})();
