// ================= « Les pirates enterraient-ils leurs trésors ? » (Énigme pirate n°16) : script, sous-titres, plans =================
// Décor : île au trésor (tr_world.js), pont du Joli Rouge, îlot, port bloqué, tribunal, taverne, bureau de l'écrivain. who : bob | coco.
const LINES = [
  { who: 'bob', d: 2.4, text: 'Ton trésor de pirate ? Des médicaments !', keys: ['trésor', 'médicaments'] },
  { who: 'bob', d: 3, text: 'Le butin ? Partagé tout de suite, entre tous !', keys: ['butin', 'Partagé'] },
  { who: 'bob', d: 3.3, text: 'Tu cachais une pièce ? Abandonné… sur une île !', keys: ['Abandonné', 'île'] },
  { who: 'coco', d: 1.8, text: "Croâ ! C'était pour rire !", keys: ['rire'] },
  { who: 'bob', d: 4.7, text: "Et l'or, c'était rare ! On volait surtout des voiles, de la corde, du sucre !", keys: ['rare', 'voiles', 'corde', 'sucre'] },
  { who: 'bob', d: 5.1, text: 'Barbe Noire bloque un port entier ! Sa rançon ? Un coffre… de médicaments !', keys: ['Barbe', 'Noire', 'rançon', 'médicaments'] },
  { who: 'coco', d: 2.4, text: "Croâ ! Alors personne n'a rien enterré ?", keys: ['personne', 'enterré'] },
  { who: 'bob', d: 3.9, text: 'Si ! Un seul connu : le capitaine Kidd, près de New York !', keys: ['seul', 'Kidd'] },
  { who: 'bob', d: 3, text: 'Mais son or est vite déterré… comme preuve contre lui !', keys: ['déterré', 'preuve'] },
  { who: 'coco', d: 1.7, text: 'Croâ ! Quel maladroit !', keys: ['maladroit'] },
  { who: 'bob', d: 4.5, text: "Mon verdict ? L'or d'un pirate ne dormait pas… il filait à la taverne !", keys: ['verdict', 'taverne'] },
  { who: 'bob', d: 3.8, text: "Mais le plus fou : la carte avec une croix rouge… vient d'un roman !", keys: ['croix', 'rouge', 'roman'] },
  { who: 'coco', d: 1.7, text: 'Croâ ! Et ma carte, alors ?', keys: ['carte'] },
  { who: 'bob', d: 5, text: "« L'Île au trésor » ! Et sa première carte… a été perdue. Jamais retrouvée !", keys: ["L'Île", 'trésor', 'perdue', 'Jamais'] },
  { who: 'bob', d: 4.4, text: 'Et toi, ton trésor : enterré, ou dépensé ? Réponds en un mot !', keys: ['enterré', 'dépensé', 'mot'] },
  { who: 'bob', d: 2.1, text: 'Envoie ça au pote qui claque toute sa paie !', keys: ['claque', 'paie'] },
  { who: 'bob', d: 2.8, text: 'Abonne-toi, moussaillon, la prochaine énigme arrive !', keys: ['Abonne-toi', 'énigme'] },
];
(function () {
  if (window.TR_T) { TR_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = TR_T.words; return; }
  let t = 0.08; LINES.forEach((L, i) => { if (i) t += 0.18; L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const TR_TOTAL = window.TR_T ? TR_T.total : +(LEND(LINES.length - 1) + 2.4).toFixed(2);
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
// ---------- outils de l'épisode ----------
const SHOUT = pz([[-105, 95], [-122, 205]], [[150, 20], [205, -75]]);
const DIG = pz([[-60, 90], [60, 130]], [[130, 60], [150, 150]]);          // Bob tient la pelle
const HIPS = pz([[-150, 85], [-82, 190]], [[150, 85], [82, 190]]);
const G = 1230;                                                            // ligne du sable
const LID = 0.4;                                                           // le couvercle saute
const BURST = () => WT(0, /^Des/, 1.5) - 0.04;                             // les fioles jaillissent
const bobN = (t, x, y, s, pose, mood, o = {}) => bob(t, x, y, s, pose, mood, { coco: false, ...o });
const hop = (t, k = 1) => Math.abs(Math.sin(t * 9)) * 22 * k;
const drop = (t, t0, h = 900, d = 0.28) => { const u = clamp((t - t0) / d, 0, 1); return -(1 - u * u) * h; };
const sq = (t, t0) => 1 + 0.18 * Math.exp(-(t - t0) * 9) * Math.cos((t - t0) * 26) * (t > t0 ? 1 : 0);
function sandFront(x, y, w) { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y + 76, x + w, y); ctx.lineTo(x + w, y + 150); ctx.lineTo(x - w, y + 150); ctx.closePath(); ctx.fillStyle = '#ffe2a0'; ctx.fill(); ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y + 76, x + w, y); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke(); }
function trDeck(t, y = 1290) { // pont du Joli Rouge, l'île au loin
  abSky(t, 0, 1000); skullRock(t, 385, 1010, 0.34); abSea(t, 1000, 30); ctx.save(); ctx.beginPath(); ctx.rect(-900, 1090, 2900, y - 1090); ctx.clip(); abBulwark(t, 1120, -900, 2000); ctx.restore(); abDeck(t, y); rr(470, -900, 76, y + 920, 12); fs('#8a5527', OUT, 8); line(480, 300, -300, 1120, '#5a4630', 7); line(536, 300, 1340, 1120, '#5a4630', 7); ctx.beginPath(); ctx.moveTo(150, -200); ctx.quadraticCurveTo(508, 330, 870, -200); ctx.closePath(); fs('#fff6dc', OUT, 8);
}
function flash(t, t0) { if (t >= t0 && t - t0 < 1 / 30) { ctx.save(); reset(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); } }
// ---------- les plans ----------
SH.hook = (t, lt) => { // gros plan : le coffre s'ouvre sur une lumière dorée… et ce sont des fioles qui jaillissent
  const B = BURST(), hit = t > B, [sx, sy] = abShake(t, hit ? B : LID, hit ? 26 : 14, 0.4); abCam(540, 1030, hit ? 1.44 : lerp(1.66, 1.4, easeOut(t / 0.45)), sx, sy); treasureIsle(t, { h0: 1190, skullX: 800 });
  const open = easeOut((t - LID) / 0.16); sandHeap(215, 1530, 0.9); bobN(t, 370, 1110, 0.92, t < LID ? EXPLAIN : !hit ? UP : t < B + 0.5 ? UP : SHRUG, !hit ? 'happy' : 'shock');
  sandHole(700, 1520, 1.02); const jig = t < LID ? Math.sin(t * 62) * 8 : 0; trChest(t, 700 + jig, 1450, 0.84 * (hit ? sq(t, B) : 1), t < LID ? 0 : open, { glow: hit ? 0 : open * (0.85 + 0.15 * Math.sin(t * 9)), rot: t < LID ? Math.sin(t * 47) * 0.03 : 0, fill: hit ? medFill(easeOut((t - B) / 0.18)) : null }); sandFront(700, 1535, 262);
  drawCocoTalk(t, 880, 1060 - (t > LID ? hop(t) : 0), 0.42, hit && t < B + 0.5 ? 0.9 : 0); bottleBurst(t, B, 690, 1330, 11, 0.95, 1.2);
  if (hit) { const u = clamp((t - B) / 0.22, 0, 1); if (u < 1) { const cx = lerp(690, 395, u), cy = lerp(1320, 960, u); rr(cx - 16, cy - 16, 32, 32, 6); fs('#b98246', OUT, 5); } else abSpark(400, 960, t, B + 0.22, 0.9); }
};
SH.partage = (t, lt) => { // sur le pont : une pile de pièces claque devant chacun
  const T0 = WT(1, /^Partagé/, 1.1) - 0.08, T = [T0, WT(1, /^tout/, 1.5) - 0.05, WT(1, /^suite/, 1.9) - 0.05], TE = WT(1, /^entre/, 2.3) - 0.05, TT = WT(1, /^tous/, 2.6) - 0.06; abCam(540, 1030, 1.06 + 0.014 * lt); trDeck(t);
  npcAt(t, 'jack', 545, 1620, 0.82, { mood: t > T[1] ? 'happy' : 'normal', arms: t > TT ? NPC_UP : NPC_CARRY }); npcAt(t, 'anne', 850, 1620, 0.8, { mood: t > T[2] ? 'happy' : 'normal', arms: t > TT ? NPC_UP : NPC_CARRY }); bobN(t, 225, 1150, 0.82, t > TT ? UP : EXPLAIN, 'happy');
  rr(-60, 1400, 1200, 56, 10); fs('#a8743a', OUT, 8); [[10, 0], [1010, 0]].forEach(([x]) => { ellipse(x + 30, 1600, 110, 150, 0, '#8a5527', OUT, 7); line(x - 74, 1550, x + 134, 1550, '#4e2d12', 9); line(x - 74, 1650, x + 134, 1650, '#4e2d12', 9); }); rr(-60, 1400, 1200, 56, 10); fs('#a8743a', OUT, 8);
  if (t < T0) { const k = Math.sin(t * 26) * 4; trChest(t, 545 + k, 1290, 0.66, 1, { glow: 0.6, fill: () => { for (let i = 0; i < 15; i++) circle(-160 + (i * 23) % 320, -76 - (i % 3) * 20, 25, '#f3c63c', '#8a5f08', 4); } }); }
  [225, 545, 850].forEach((x, i) => { if (t > T[i]) coinStack(x, 1398 + drop(t, T[i], 420, 0.14), 6, 1.25); }); if (t > TE) { ctx.save(); ctx.translate(372, 1335 - hop(t)); ctx.scale(-1, 1); drawCocoTalk(t, 0, 0, 0.36, 0); ctx.restore(); coinStack(445, 1398 + drop(t, TE, 420, 0.14), 2, 0.9); }
  reset(); wordTile(t, LINES[1].a, 540, 320, 'LE BUTIN ?', '#FFFFFF', 640); if (t > T0) { ctx.save(); wordTile(t, T0, 540, 320, 'PARTAGÉ !', '#FFD93B', 680); ctx.restore(); }
};
SH.cache = (t, lt) => { // Coco glisse une pièce sous son aile… et se retrouve seul sur un îlot
  const TA = WT(2, /^Abandonné/, 1.4) - 0.1, TI = WT(2, /^île/, 3) - 0.1, TS = WT(2, /^pièce/, 0.8) - 0.15;
  if (t < TA) { abCam(600, 1090, 1.5 + 0.06 * lt); trDeck(t); rr(-60, 1400, 1200, 56, 10); fs('#a8743a', OUT, 8); coinStack(330, 1398, 6, 1.5); coinStack(880, 1398, 5, 1.5); ctx.save(); ctx.translate(620, 1160); drawCocoTalk(t, 0, 0, 0.72, 0); ctx.restore(); const u = ease(clamp((t - TS) / 0.35, 0, 1)); if (u < 1) coin(lerp(430, 585, u), lerp(1320, 1250, u) - Math.sin(u * 3.14) * 90, 1.3 * (1 - 0.4 * u), t * 12); line(560, 1020, 600, 1010, OUT, 6); reset(); if (t > TS) stampText(t, TS + 0.2, 540, 330, 'NI VU, NI CONNU…', 720, '#1f6fd1'); return; }
  const u = t - TA, fly = clamp(u / 0.5, 0, 1); flash(t, TA); abCam(540, 1000, 1.0 + 0.03 * u); openSea(t, 900); drawShip(lerp(620, 1000, clamp(u / 2.4, 0, 1)), 905, lerp(0.75, 0.5, clamp(u / 2.4, 0, 1)), t, { flag: 'pirate', label: 'JOLI ROUGE' });
  tinyIsland(t, 470, 1400, 1.15); ctx.save(); ctx.translate(lerp(1000, 380, fly), lerp(800, 1225, fly) - Math.sin(fly * 3.14) * 430); ctx.rotate(fly < 1 ? -fly * 12.56 : 0); ctx.scale(-1, 1); drawCocoTalk(t, 0, 0, 0.5, fly < 1 ? 0.9 : 0); ctx.restore(); if (fly >= 1) sandSpray(t, TA + 0.5, 380, 1370, 16, 0.7);
  reset(); abTitle('SUR UNE ÎLE !', '#FFD93B', 540, 330, 124, t, TI, LEND(2) + 0.2);
};
SH.rire = (t, lt) => { // Coco plaide la blague ; un crabe l'écoute
  const TR = WT(3, /^C'était/, 0.7) - 0.1; abCam(520, 1120, 1.42 + 0.03 * lt); openSea(t, 900); tinyIsland(t, 470, 1440, 1.3); ctx.save(); ctx.translate(420, 1180); drawCocoTalk(t, 0, 0, 0.62, mC(t)); ctx.restore(); crab(t, 690, 1440, 1.05); if (t > TR) { const u = clamp((t - TR) / 0.4, 0, 1); coin(lerp(440, 560, u), lerp(1290, 1455, u * u), 1.2, t * 10 * (1 - u)); }
  reset(); qmarks(t, 800, 940, 0.7); stampText(t, WT(3, /^rire/, 1.3) - 0.08, 540, 330, 'ET ÇA ?', 420);
};
SH.rare = (t, lt) => { // l'or est rare : voile, corde et sucre tombent du ciel
  const TR = WT(4, /^rare/, 1.1) - 0.1, TV = WT(4, /^voiles/, 2.9) - 0.1, TC = WT(4, /^corde/, 3.6) - 0.1, TS = WT(4, /^sucre/, 4.3) - 0.1, last = t > TS ? TS : t > TC ? TC : TV, [sx, sy] = abShake(t, last, 16, 0.3); abCam(540, 1030, 1.04 + 0.008 * lt, sx, sy); treasureIsle(t, { h0: G, skullX: 830 });
  bobN(t, 255, 1160, 0.86, t < TV ? SHRUG : POINT_R, t < TV ? 'worried' : 'happy');
  if (t < TV - 0.3) { trChest(t, 720, 1510, 0.9, 1, { fill: () => coin(0, -96 - hop(t, 0.6), 1.5, t * 3) }); trMoth(t, 800 + 60 * Math.sin(t * 2.3), 1230, 0.9); }
  else { const q = t > TV ? sq(t, TV) : 1; sailBundle(690, 1560 + drop(t, TV), 1.05 * q); if (t > TC - 0.3) ropeCoil(690, 1452 + drop(t, TC), 1.05); const st = clamp((t - TS) / 0.1, 0, 1); drawCocoTalk(t, 900, 1330, 0.46, st ? 0.5 * Math.abs(Math.sin(t * 20)) * (t < TS + 0.5 ? 1 : 0) : 0); if (t > TS - 0.28 && t < TS) sugarBag(915, 1160 + drop(t, TS, 800), 1.0, 0.1); if (t > TS) { sugarOn(908, 1330, 0.46); sugarBurst(t, TS, 915, 1210, 1.0); ctx.save(); ctx.translate(985, 1545); ctx.rotate(0.5); sugarBag(0, 0, 0.6); ctx.restore(); } }
  reset(); if (t < TV - 0.25) abTitle("L'OR ? TRÈS RARE !", '#FFD93B', 540, 330, 104, t, TR, TV - 0.4); wordTile(t, TV, 200, 320, 'VOILES', '#FFFFFF', 330); wordTile(t, TC, 545, 320, 'CORDE', '#FFFFFF', 310); wordTile(t, TS, 880, 320, 'SUCRE', '#FFD93B', 310);
};
SH.barbe = (t, lt) => { // Barbe Noire bloque un port, puis réclame SON coffre
  const TP = WT(5, /^entier/, 1.5) - 0.1, TR = WT(5, /^Sa$/, 2.2) - 0.1, TC = WT(5, /^coffre/, 3.5) - 0.1, TM = WT(5, /^médicaments/, 4.1) - 0.1;
  if (t < TR) { abCam(540, 1010, 1.12 - 0.02 * lt); abSky(t, 0, 940); ctx.save(); ctx.translate(0, 950); ctx.scale(0.62, 0.62); ctx.translate(0, -1250); for (let i = 0; i < 12; i++) timberHouse(-500 + i * 200, 1250, 190, 330 + ((i * 53) % 3) * 80, ['#ffd9a8', '#f7b7b0', '#cfe8c4', '#ffe58f', '#bfdcf2', '#f4c6e0'][i % 6], i, false); ctx.restore(); ctx.fillStyle = '#9c8a6a'; ctx.fillRect(-900, 944, 2900, 40); line(-900, 944, 2000, 944, OUT, 6); abSea(t, 980, 34);
    [[20, 1170, 0.85], [760, 1190, 0.85], [270, 1400, 1.5]].forEach(([x, y, s], i) => { const u = easeOut(clamp((lt + 0.25 - i * 0.2) / 0.5, 0, 1)); drawShip(lerp(x + (i === 0 ? -900 : 1000), x, u), y, s, t + i, { flag: 'pirate', label: i === 2 ? "QUEEN ANNE'S REVENGE" : '' }); }); reset(); stampText(t, TP, 540, 330, 'PORT BLOQUÉ !', 680); return; }
  flash(t, TR); const op = clamp((t - TC) / 0.16, 0, 1), k = easeOut(clamp((t - TM) / 0.2, 0, 1)), [sx, sy] = abShake(t, t > TM ? TM : TC, 16, 0.35); abCam(540, 1040, 1.1 + 0.02 * (t - TR), sx, sy); const g = ctx.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, '#4b2a7b'); g.addColorStop(0.65, '#e4574a'); g.addColorStop(1, '#ffc15a'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2300); circle(540, 860, 350, '#ffdf85'); abDeck(t, 1330);
  drawNPC(t, 'teach', { x: 540, y: 970, s: 1.12, m: 0, arms: t > TM ? NPC_UP : t > TC ? NPC_CARRY : { L: [[-110, 90], [-120, 200]], R: [[150, -20], [250, -60]] }, mood: t > TM ? 'happy' : 'angry' }); trChest(t, 540, 1470 + drop(t, TR + 0.3, 1100, 0.3), 1.02 * (t > TC ? sq(t, TC) : 1), op, { glow: op * (1 - k), fill: medFill(k) }); bottleBurst(t, TM, 540, 1340, 9, 0.9, 1.1); drawCocoTalk(t, 930, 1300, 0.42, 0);
  reset(); if (t < TC) wordTile(t, WT(5, /^rançon/, 2.5) - 0.1, 540, 320, 'SA RANÇON ?', '#FFFFFF', 720); abTitle('DES MÉDICAMENTS !', '#FFD93B', 540, 320, 88, t, TM, LEND(5) + 0.2);
};
SH.personne = (t, lt) => { // Coco a creusé partout
  const TE = WT(6, /^enterré/, 1.7) - 0.1; abCam(560, 1090, 1.3 + 0.03 * lt); treasureIsle(t, { h0: 1180, skullX: 860 }); [[250, 1330, 0.5], [880, 1340, 0.5], [330, 1560, 0.62], [860, 1580, 0.66]].forEach(([x, y, s], i) => { sandHole(x, y, s); sandHeap(x + 150 * s + 40, y - 6, 0.5 * s + 0.1); }); drawCocoTalk(t, 560, 1180, 0.74, mC(t)); shovel(430, 1180, -0.12, 0.62);
  reset(); abTitle('PERSONNE ?', '#FFD93B', 540, 330, 130, t, WT(6, /^personne/, 1) - 0.08, LEND(6) + 0.15);
};
SH.kidd = (t, lt) => { // « Si ! » puis le capitaine Kidd, la nuit, à la lanterne
  const TU = WT(7, /^seul/, 0.9) - 0.1, TK = WT(7, /^le$/, 1.9) - 0.1, TN = WT(7, /^Kidd/, 2.7) - 0.1;
  if (t < TK) { const z = lerp(1.9, 1.5, easeOut(lt / 0.3)); abCam(540, 1000, z); treasureIsle(t, { h0: 1190, skullX: 900 }); bobN(t, 540, 1110, 0.95, POINT_UP, t < TU ? 'shock' : 'smug'); reset(); abTitle('SI ! UN SEUL…', '#FFD93B', 540, 330, 124, t, LINES[7].a, TK - 0.15); return; }
  flash(t, TK); const dg = Math.sin(t * 8), y0 = 1150 + Math.max(0, dg) * 70; abCam(540, 1040, 1.12 + 0.02 * (t - TK)); treasureIsle(t, { h0: 1180, skullX: 850, noSun: true }); sandHeap(900, 1530, 0.9); sandHole(660, 1600, 0.95); isleNight(t, 800, 1380); ctx.save(); ctx.beginPath(); ctx.moveTo(300, 900); ctx.lineTo(1020, 900); ctx.lineTo(1020, 1600); ctx.lineTo(896, 1600); ctx.quadraticCurveTo(660, 1676, 424, 1600); ctx.lineTo(300, 1600); ctx.closePath(); ctx.clip(); trChest(t, 690, 1590, 0.66, 0); ctx.restore(); npcAt(t, 'kidd', 400, 1600, 0.98, { mood: 'worried', arms: { L: [[-40, 90], [110, 110]], R: [[130, 20], [190, 90]] } }); shovel(580, y0, -0.22, 0.72); for (let q = TK; q < t; q += 0.785) sandSpray(t, q + 0.3, 700, 1560, 9, 0.6); lantern(905, 1270, t, 1.0);
  reset(); sign(540, 320, 'CAPITAINE KIDD', 'près de New York, en 1699', t, TN);
};
SH.preuve = (t, lt) => { // le coffre ressort… et finit sur la table du juge
  const TD = WT(8, /^déterré/, 1) - 0.12, TC = WT(8, /^comme/, 1.7) - 0.1, TP = WT(8, /^preuve/, 2) - 0.08, TL = WT(8, /^lui/, 2.5) - 0.05;
  if (t < TC) { const u = easeOut(clamp((t - TD) / 0.35, 0, 1)), [sx, sy] = abShake(t, TD, 20, 0.4); abCam(560, 1090, 1.22, sx, sy); treasureIsle(t, { h0: 1180, skullX: 840 }); sandHeap(250, 1570, 0.9); sandHole(600, 1560, 1.15); ctx.save(); ctx.translate(600, 1530 - 330 * u + 60 * u * u); ctx.rotate(u * 0.14 * Math.sin(t * 14)); trChest(t, 0, 0, 0.95, 0); ctx.restore(); sandFront(600, 1572, 290); if (t < TD) { shovel(430, 1180 + 60 * Math.sin(t * 16), -0.3, 0.75); shovel(800, 1180 + 60 * Math.cos(t * 16), 0.3, 0.75); for (let q = LINES[8].a; q < t; q += 0.3) sandSpray(t, q, 600, 1520, 10, 0.7); } sandSpray(t, TD, 600, 1520, 30, 1.2); reset(); stampText(t, TD + 0.1, 540, 330, 'DÉTERRÉ !', 560); return; }
  flash(t, TC); const [sx, sy] = abShake(t, TP, 18, 0.35); abCam(540, 1040, 1.06 + 0.02 * (t - TC), sx, sy); trCourt(t); npcAt(t, 'trJudge', 560, 1380, 0.95, { mood: 'angry', arms: { L: [[-110, 90], [-120, 200]], R: [[150, -40], [200, -180]] } }); ctx.save(); ctx.translate(750, 672); ctx.rotate(t > TP ? 0.9 : 0.1); line(0, 70, 0, -10, '#8a5527', 14); rr(-52, -56, 104, 54, 10); fs('#a8743a', OUT, 7); ctx.restore();
  bench(560, 1060, 780, 620); npcAt(t, 'kidd', 170, 1690, 0.84, { mood: 'shock', arms: t > TL ? NPC_UP : undefined }); trChest(t, 650, 1420, 0.9, 1, { glow: 0.5, fill: () => { for (let i = 0; i < 15; i++) circle(-160 + (i * 23) % 320, -76 - (i % 3) * 20, 25, '#f3c63c', '#8a5f08', 4); } }); reset(); stampText(t, TP, 560, 330, 'PREUVE N°1', 620);
};
SH.maladroit = (t, lt) => { // Coco se moque… et tombe dans son propre trou
  const TF = LEND(9) - 0.22, u = clamp((t - TF) / 0.3, 0, 1); abCam(570, 1100, 1.34 + 0.03 * lt); treasureIsle(t, { h0: 1180, skullX: 850 }); sandHeap(300, 1560, 0.8); sandHole(650, 1560, 1.1); const lx = lerp(470, 620, clamp(lt / 1.3, 0, 1)); ctx.save(); ctx.beginPath(); ctx.rect(-900, -900, 2900, 900 + 1560); ctx.clip(); ctx.translate(lx, 1285 - hop(t, 1 - u) + 540 * u * u); ctx.rotate(0.1 * Math.sin(t * 20) * (1 - u) + 0.5 * u); drawCocoTalk(t, 0, 0, 0.7, mC(t)); ctx.restore(); sandFront(650, 1572, 276); sandSpray(t, TF + 0.24, 640, 1540, 22, 0.9);
  reset(); wordTile(t, WT(9, /^maladroit/, 0.9) - 0.1, 540, 330, 'HA ! HA !', '#FFD93B', 560);
};
SH.verdict = (t, lt) => { // l'or ne dort pas sous le sable : il court à la taverne
  const TO = WT(10, /^L'or/, 1) - 0.1, TP = WT(10, /^pas/, 2.5) - 0.08, TI = WT(10, /^il$/, 3) - 0.12, TT = WT(10, /^taverne/, 4) - 0.1;
  if (t < TI) { abCam(540, 1040, 1.06 + 0.01 * lt); treasureIsle(t, { h0: 1180, skullX: 850 }); bobN(t, 235, 1150, 0.84, t < TO ? HIPS : POINT_R, 'smug'); const k = popScale(t, TO); ellipse(730, 1420, 250 * k, 190 * k, 0, '#8f6a34', OUT, 7); if (k > 0.5) { coinGuy(t, 730, 1400, 1.12 * k, { sleep: t < TP + 0.15 }); ctx.beginPath(); ctx.moveTo(520, 1480); ctx.quadraticCurveTo(730, 1420, 940, 1480); ctx.quadraticCurveTo(900, 1612, 730, 1612); ctx.quadraticCurveTo(560, 1612, 520, 1480); ctx.closePath(); fs('#4a7fd6', OUT, 7); line(560, 1490, 900, 1490, '#ffffff', 15); if (t < TP) zzz(860, 1290, t); } reset(); if (t < TO) stampText(t, LINES[10].a + 0.1, 540, 330, 'MON VERDICT', 640); else { stampX(t, TP, 730, 1400, 150); } return; }
  flash(t, TI); abCam(540, 1040, 1.04 + 0.012 * (t - TI)); tavern(t, { noSign: true }); bobN(t, 760, 1130, 0.84, t > TT ? UP : EXPLAIN, 'happy'); tavernTable(760, 1400, 620); [560, 690, 850, 980].forEach((x, i) => mug(x, 1400, 1.0)); [0, 1, 2].forEach(i => { const u = clamp((t - TI - i * 0.18) / 1.0, 0, 1), x = lerp(-260 - i * 60, 330 - i * 170, u); coinGuy(t + i * 0.13, x + 60, 1500 - Math.abs(Math.sin(t * 10 + i)) * 40, 0.82, { rot: 0.1 }); }); drawCocoTalk(t, 985, 1180, 0.34, 0); reset(); abTitle('À LA TAVERNE !', '#FFD93B', 540, 330, 120, t, TT, LEND(10) + 0.2);
};
SH.roman = (t, lt) => { // surprise : la carte à la croix rouge se change en livre
  const TF = WT(11, /^fou/, 0.7) - 0.05, TC = WT(11, /^la$/, 1.3) - 0.1, TX = WT(11, /^croix/, 2.2) - 0.1, TR = WT(11, /^roman/, 3.4) - 0.22, u = clamp((t - TR) / 0.3, 0, 1), [sx, sy] = abShake(t, TR + 0.15, 16, 0.35);
  if (t < TC) { abCam(440, 1000, lerp(1.85, 1.55, easeOut(lt / 0.35))); treasureIsle(t, { h0: 1190, skullX: 860 }); bobN(t, 440, 1110, 0.95, NERVOUS, 'curious'); reset(); abTitle('LE PLUS FOU…', '#FFD93B', 540, 330, 124, t, LINES[11].a + 0.15, TC - 0.12); return; }
  flash(t, TC); abCam(540, 1020, 1.03 + 0.012 * (t - TC), sx, sy); treasureIsle(t, { h0: 1230, noSkull: true }); const fl = Math.abs(Math.cos(u * Math.PI)); if (u < 0.5) treasureMap(t, 540, 760, 1.14 * fl + 0.02, { k: backOut(clamp((t - TC) / 0.25, 0, 1)), path: clamp((t - TC - 0.15) / 0.6, 0, 1), cross: t > TX ? (1 + 0.16 * Math.sin((t - TX) * 12)) * popScale(t, TX) * 1.3 : 0 }); else islandBook(t, 540, 740, 1.0 * fl + 0.02, 0.03);
  bobN(t, 220, 1370, 0.56, u >= 0.5 ? UP : POINT_R, u >= 0.5 ? 'shock' : 'curious'); drawCocoTalk(t, 870, 1400 - (u >= 0.5 ? hop(t) : 0), 0.44, 0); if (u >= 0.5) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + t * 1.6; star5(540 + Math.cos(a) * 400, 740 + Math.sin(a) * 440, 22, '#ffd93b'); }
  reset(); stampText(t, TR + 0.25, 540, 1290, 'UN ROMAN !', 560);
};
SH.macarte = (t, lt) => { // et la carte de Coco ?
  abCam(560, 1060, 1.36 + 0.03 * lt); treasureIsle(t, { h0: 1190, skullX: 900 }); drawCocoTalk(t, 640, 1180, 0.76, mC(t)); kidMap(t, 440, 1345, 0.9, { rot: -0.1 }); tears(t, 650, 1075, 1.3); reset(); wordTile(t, WT(12, /^carte/, 1) - 0.1, 540, 330, 'ET LA MIENNE ?', '#FFD93B', 760);
};
SH.perdue = (t, lt) => { // la toute première carte s'envole et ne revient jamais
  const TE = WT(13, /^Et$/, 1.5) - 0.1, TC = WT(13, /^carte/, 2.3) - 0.1, TP = WT(13, /^perdue/, 3.3) - 0.15, TJ = WT(13, /^Jamais/, 4) - 0.1;
  if (t < TE) { abCam(540, 960, lerp(1.3, 1.06, easeOut(lt / 0.4))); writerRoom(t); islandBook(t, 540, 860, 1.1, -0.03); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 - t * 1.4; star5(540 + Math.cos(a) * 430, 860 + Math.sin(a) * 480, 20, '#ffd93b'); } return; }
  if (t < TJ) { flash(t, TE); const u = clamp((t - TP) / 0.75, 0, 1); abCam(540, 1030, 1.06 + 0.01 * (t - TE)); writerRoom(t); rr(820, 1180, 110, 110, 14); fs('#2b3a67', OUT, 7); line(880, 1180, 960, 980, '#ffffff', 16); line(880, 1180, 960, 980, OUT, 4); bobN(t, 205, 1060, 0.74, u > 0 ? UP : POINT_R, u > 0 ? 'shock' : 'happy'); ctx.save(); ctx.beginPath(); ctx.restore(); rr(-40, 1290, 1160, 74, 14); fs('#a8743a', OUT, 8); rr(20, 1364, 1040, 620, 8); fs('#8a5527', OUT, 7); ctx.save(); ctx.translate(lerp(610, 1250, u * u), lerp(1060, 420, u) + Math.sin(u * 9) * 60); ctx.rotate(u * 4); ctx.scale(1 - 0.5 * u, 1 - 0.5 * u); treasureMap(t, 0, 0, 0.78 * popScale(t, TE + 0.05), {}); ctx.restore(); if (u > 0 && u < 1) for (let i = 0; i < 5; i++) line(300 + i * 60, 560 + i * 120, 470 + i * 60, 530 + i * 120, 'rgba(255,255,255,.85)', 9); reset(); if (t < TP) wordTile(t, TC - 0.3, 540, 320, 'LA 1re CARTE', '#FFFFFF', 720); else stampText(t, TP + 0.1, 540, 330, 'PERDUE !', 520); return; }
  flash(t, TJ); abCam(540, 1010, 1.1 + 0.03 * (t - TJ)); writerRoom(t); emptyFrame(t, 540, 800, 1.12); drawCocoTalk(t, 800, 1390, 0.5, 0); bobN(t, 250, 1330, 0.66, SHRUG, 'worried'); reset(); abTitle('JAMAIS RETROUVÉE !', '#FFD93B', 540, 320, 84, t, TJ + 0.05, LEND(13) + 0.2);
};
SH.comment = (t, lt) => { // enterré ou dépensé ?
  const TE = WT(14, /^enterré/, 1.5) - 0.1, TD = WT(14, /^dépensé/, 2.4) - 0.1, TR = WT(14, /^Réponds/, 3.3) - 0.05; abCam(540, 1010, 1.02); treasureIsle(t, { h0: G, noSkull: true }); bobN(t, 540, 1330, 0.68, t < TE ? pz([[-105, 95], [-122, 205]], [[150, 40], [235, 70]]) : SHRUG, 'curious'); drawCocoTalk(t, 900, 1400, 0.42, 0);
  reset(); imgCard(280, 760, popScale(t, TE), 'ENTERRÉ', () => { ctx.save(); ctx.translate(0, 40); ctx.scale(0.62, 0.62); sandHole(0, 110, 1.05); trChest(t, 0, 60, 0.9, 0); sandFront(0, 116, 262); shovel(-170, -230, 0.25, 0.8); ctx.restore(); }); imgCard(800, 760, popScale(t, TD), 'DÉPENSÉ', () => { mug(-90, 110, 1.5); mug(80, 110, 1.5); coinGuy(t, 0, -90 - hop(t), 0.72); });
  abTitle('TON TRÉSOR ?', '#FFFFFF', 540, 320, 124, t, WT(14, /^trésor/, 0.9) - 0.1, TR - 0.12); abTitle('EN 1 MOT !', '#FFD93B', 540, 320, 136, t, TR, LEND(14) + 0.15);
};
SH.share = (t, lt) => { // la bourse est vide
  const TC = WT(15, /^claque/, 1) - 0.1; abCam(560, 1040, 1.1 + 0.02 * lt); treasureIsle(t, { h0: G, skullX: 870 }); bobN(t, 290, 1150, 0.88, THROW, 'mis'); purse(520, 1000, 1.05, Math.PI + 0.12 * Math.sin(t * 15)); const u = clamp((t - TC) / 1.0, 0, 1); if (t > TC - 0.5) trMoth(t, lerp(520, 760, u), lerp(1180, 830, u), 1.25); if (t < TC) coin(525, 1120 + 420 * Math.pow(clamp(lt / 0.7, 0, 1), 2), 1.1, t * 10);
  const v = clamp((lt - 0.2) / 1.3, 0, 1); if (v > 0 && v < 1) paperPlane(lerp(560, 1300, v), 720 - Math.sin(v * Math.PI) * 170, 1.3, -0.25 + v * 0.4); drawCocoTalk(t, 860, 1370 - hop(t), 0.5, 0); reset(); stampText(t, WT(15, /^pote/, 0.5) - 0.05, 540, 340, 'ENVOIE AU DÉPENSIER !', 860, '#1f6fd1');
};
const REV = () => LEND(16) + 0.45;   // le coffre de Coco s'ouvre : encore des médicaments
SH.cta = (t, lt) => {
  const R = REV(), hit = t > R, dig = LEND(16) - 0.5, up = easeOut(clamp((t - dig) / 0.3, 0, 1)), [sx, sy] = abShake(t, hit ? R : dig, hit ? 24 : 10, 0.4); abCam(540, 1060, 1.0 + 0.01 * lt, sx, sy); treasureIsle(t, { h0: G, skullX: 830 }); bobN(t, 255, 1170, 0.88, hit ? { ...pz([[-120, 70], [-35, 150]], [[120, 70], [35, 160]]), name: 'belly' } : WAVE(t), 'happy');
  sandHole(660, 1580, 1.0); if (up > 0) trChest(t, 660, 1560 - 90 * up, 0.8 * (hit ? sq(t, R) : 1), hit ? 1 : 0, { fill: medFill(easeOut((t - R) / 0.16)) }); sandFront(660, 1590, 252); if (t < dig) { shovel(800, 1230 + 60 * Math.sin(t * 15), 0.25, 0.62); for (let q = LINES[16].a; q < t; q += 0.42) sandSpray(t, q + 0.2, 660, 1550, 9, 0.6); } sandSpray(t, dig, 660, 1560, 20, 0.9);
  drawCocoTalk(t, 905, 1200 - (hit ? 80 * Math.abs(Math.sin((t - R) * 8)) * Math.exp(-(t - R) * 1.6) : up > 0 ? hop(t) : 0), 0.56, hit && t < R + 0.7 ? 0.9 : 0); bottleBurst(t, R, 660, 1400, 12, 0.95, 1.5); reset(); if (t > R) stampText(t, R + 0.25, 540, 640, 'ENCORE ?!', 520);
};
const SHOTDEF = ['hook', 'partage', 'cache', 'rire', 'rare', 'barbe', 'personne', 'kidd', 'preuve', 'maladroit', 'verdict', 'roman', 'macarte', 'perdue', 'comment', 'share', 'cta'];
const TR_SHOTS = SHOTDEF.map((n, i) => [n, i ? LINES[i].a - 0.1 : 0]);
function trFrame(t) {
  let i = TR_SHOTS.length - 1; while (i > 0 && t < TR_SHOTS[i][1]) i--;
  const [name, a] = TR_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore(); reset();
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  boxCard([['LES PIRATES ENTERRAIENT', '#FFFFFF', 64], ['LEURS TRÉSORS ?', '#FFD93B', 92]], t, -99, 2.35, 'Énigme pirate n°16');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[16].a + 0.2, 99, 'Nouvelle énigme bientôt');
  drawSubs(t);
  if (t > TR_TOTAL - 0.3) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - (TR_TOTAL - 0.3)) / 0.3, 0, 1)})`; ctx.fillRect(0, 0, 1080, 1920); }
}

// ---------- bruitages (temps lus sur la voix) ----------
window.TR_SFX = (() => {
  const BASE = { squawk: 0.34, cheer: 0.17, hiss: 0.15, trombone: 0.22, boom: 0.24, whoosh: 0.3, tick: 0.3, scrape: 0.26, fwoosh: 0.2, gull: 0.25 }, S = [], a = (n, t, p = {}) => S.push([n, +Math.max(0, t).toFixed(3), +((p.a || 0.5) * (BASE[n] || 0.25)).toFixed(3)]), W0 = (l, r, d) => WT(l, r, d), B = BURST();
  a('whoosh', 0, { a: 0.5 }); a('scrape', 0.02, { a: 0.45 }); a('thudbig', LID, { a: 0.8 }); a('sparkle', LID + 0.05, { a: 0.5 }); a('pop', B, { a: 0.9 }); a('poplow', B + 0.05, { a: 0.7 }); a('clink', B + 0.1, { a: 0.7 }); a('boing', B + 0.22, { a: 0.6 }); a('clink', B + 0.42, { a: 0.5 }); a('squawk', B + 0.35, { a: 0.3 });
  [[/^Partagé/, 1.1], [/^tout/, 1.5], [/^suite/, 1.9], [/^entre/, 2.3]].forEach(([r, d]) => { a('clink', W0(1, r, d) + 0.02, { a: 0.7 }); a('thud', W0(1, r, d) + 0.02, { a: 0.4 }); }); a('cheer', W0(1, /^tous/, 2.6), { a: 0.3 });
  const PA = W0(2, /^pièce/, 0.8) - 0.15, TA = W0(2, /^Abandonné/, 1.4) - 0.1; a('swish', PA, { a: 0.5 }); a('tick', PA + 0.35, { a: 0.6 }); a('whiz', TA, { a: 0.5 }); a('thud', TA + 0.5, { a: 0.7 }); a('gull', TA + 1.0, { a: 0.35 });
  a('squawk', LINES[3].a, { a: 0.3 }); a('clink', W0(3, /^C'était/, 0.7) + 0.3, { a: 0.7 }); a('tick', LINES[3].a + 0.5, { a: 0.4 }); a('tick', LINES[3].a + 0.65, { a: 0.4 });
  a('flutter', LINES[4].a + 0.1, { a: 0.3 }); a('thudbig', W0(4, /^voiles/, 2.9) - 0.1, { a: 0.8 }); a('thud', W0(4, /^corde/, 3.6) - 0.1, { a: 0.8 }); a('rope', W0(4, /^corde/, 3.6) - 0.1, { a: 0.5 }); a('poplow', W0(4, /^sucre/, 4.3) - 0.1, { a: 0.9 }); a('hiss', W0(4, /^sucre/, 4.3) - 0.05, { a: 0.35 });
  const TR = W0(5, /^Sa$/, 2.2) - 0.1; a('splash', LINES[5].a + 0.1, { a: 0.35 }); a('boom', W0(5, /^bloque/, 0.8), { a: 0.6 }); a('boom', W0(5, /^entier/, 1.5) - 0.1, { a: 0.7 }); a('thudbig', TR + 0.3, { a: 0.9 }); a('scrape', W0(5, /^coffre/, 3.5) - 0.1, { a: 0.5 }); a('pop', W0(5, /^médicaments/, 4.1) - 0.1, { a: 0.9 }); a('clink', W0(5, /^médicaments/, 4.1), { a: 0.7 }); a('clink', W0(5, /^médicaments/, 4.1) + 0.3, { a: 0.5 });
  a('squawk', LINES[6].a, { a: 0.3 }); a('scrape', LINES[6].a + 0.5, { a: 0.3 }); a('ding', LINES[7].a, { a: 0.6 }); a('whoosh', LINES[7].a, { a: 0.5 });
  const TK = W0(7, /^le$/, 1.9) - 0.1; [0.25, 1.03, 1.8].forEach(d => a('scrape', TK + d, { a: 0.45 }));
  [0, 0.3, 0.6].forEach(d => a('scrape', LINES[8].a + d, { a: 0.45 })); a('poplow', W0(8, /^déterré/, 1) - 0.12, { a: 0.9 }); a('swish', W0(8, /^déterré/, 1) - 0.1, { a: 0.5 }); a('knock', W0(8, /^preuve/, 2) - 0.08, { a: 0.9 }); a('knock', W0(8, /^preuve/, 2) + 0.14, { a: 0.9 });
  a('squawk', LINES[9].a, { a: 0.3 }); a('whiz', LEND(9) - 0.22, { a: 0.4 }); a('thud', LEND(9) + 0.04, { a: 0.8 });
  const TI = W0(10, /^il$/, 3) - 0.12; a('knock', LINES[10].a + 0.1, { a: 0.6 }); a('hiss', W0(10, /^dormait/, 1.8) - 0.5, { a: 0.15 }); a('boing', W0(10, /^pas/, 2.5) - 0.08, { a: 0.5 }); [0, 0.15, 0.3, 0.45, 0.6, 0.75].forEach(d => a('step', TI + 0.1 + d, { a: 0.6 })); a('clink', W0(10, /^taverne/, 4) - 0.1, { a: 0.8 }); a('cheer', W0(10, /^taverne/, 4) - 0.05, { a: 0.35 });
  a('whoosh', LINES[11].a, { a: 0.5 }); a('flutter', W0(11, /^la$/, 1.3) - 0.1, { a: 0.5 }); a('crack', W0(11, /^croix/, 2.2) - 0.1, { a: 0.6 }); a('whoosh', W0(11, /^roman/, 3.4) - 0.24, { a: 0.7 }); a('thudbig', W0(11, /^roman/, 3.4) + 0.05, { a: 0.8 }); a('sparkle', W0(11, /^roman/, 3.4) + 0.1, { a: 0.5 });
  a('squawk', LINES[12].a, { a: 0.3 }); a('flutter', LINES[12].a + 0.5, { a: 0.4 });
  a('sparkle', LINES[13].a + 0.05, { a: 0.4 }); a('pop', W0(13, /^Et$/, 1.5) - 0.05, { a: 0.6 }); a('fwoosh', W0(13, /^perdue/, 3.3) - 0.15, { a: 0.6 }); a('flutter', W0(13, /^perdue/, 3.3), { a: 0.5 }); a('trombone', W0(13, /^Jamais/, 4) + 0.25, { a: 0.3 });
  a('pop', W0(14, /^enterré/, 1.5) - 0.1, { a: 0.7 }); a('pop', W0(14, /^dépensé/, 2.4) - 0.1, { a: 0.7 }); a('ding', W0(14, /^Réponds/, 3.3) - 0.05, { a: 0.6 });
  a('whoosh', LINES[15].a + 0.15, { a: 0.4 }); a('clink', LINES[15].a + 0.6, { a: 0.6 }); a('flutter', W0(15, /^claque/, 1) - 0.1, { a: 0.4 });
  [0.2, 0.62, 1.04, 1.46].forEach(d => a('scrape', LINES[16].a + d, { a: 0.3 })); a('ding', LINES[16].a + 0.2, { a: 0.5 }); a('thud', LEND(16) - 0.5, { a: 0.7 }); a('pop', REV(), { a: 0.9 }); a('poplow', REV() + 0.05, { a: 0.7 }); [0.1, 0.35, 0.6].forEach(d => a('clink', REV() + d, { a: 0.6 })); a('squawk', REV() + 0.2, { a: 0.45 }); a('cheer', REV() + 0.5, { a: 0.3 });
  TR_SHOTS.slice(1).forEach(([n, q]) => a('whoosh', q, { a: 0.42 }));
  return { total: TR_TOTAL, off: 0, events: S, music: { from: 0, to: TR_TOTAL - 0.4, bpm: 112, gain: 0.035 } };
})();
