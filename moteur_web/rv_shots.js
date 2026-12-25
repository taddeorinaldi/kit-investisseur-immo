// ================= « Pourquoi dit-on « réveillon » ? » (Énigme pirate n°13) : script, sous-titres, plans =================
// Décor : port de nuit sous la neige (horloge du port) ; flash-back sépia (village d'autrefois), caravelle ; feu d'artifice. who : bob | coco.
const LINES = [
  { who: 'bob', d: 2.0, text: 'Ta dinde ? Interdite avant minuit !', keys: ['dinde', 'Interdite', 'minuit'] },
  { who: 'coco', d: 2.0, text: 'Croâ ! Pose cette fourchette, goinfre !', keys: ['fourchette', 'goinfre'] },
  { who: 'bob', d: 1.4, text: "Minuit ! À l'abordage !", keys: ['Minuit', 'abordage'] },
  { who: 'bob', d: 2.2, text: 'Alors, pourquoi on dit « réveillon » ?', keys: ['réveillon'] },
  { who: 'bob', d: 4.8, text: 'Autrefois, le soir du 24, on mangeait maigre : soupe et poisson, pas de viande.', keys: ['24', 'maigre', 'viande'] },
  { who: 'bob', d: 2.6, text: "Puis on veillait jusqu'à la messe de minuit.", keys: ['veillait', 'minuit'] },
  { who: 'coco', d: 2.0, text: 'Croâ ! Avec le ventre qui gargouille !', keys: ['ventre', 'gargouille'] },
  { who: 'bob', d: 3.2, text: 'Minuit passé, on passe au repas gras : enfin la viande !', keys: ['Minuit', 'gras', 'viande'] },
  { who: 'bob', d: 4.6, text: "Ce festin de la nuit, c'est le réveillon, de « réveiller » : on mange au lieu de dormir !", keys: ['réveillon', 'réveiller', 'dormir'] },
  { who: 'coco', d: 2.4, text: 'Croâ… Réveillez-moi pour le dessert…', keys: ['dessert'] },
  { who: 'bob', d: 3.4, text: 'Et la dinde ? Les explorateurs se croyaient aux Indes…', keys: ['dinde', 'explorateurs', 'Indes'] },
  { who: 'bob', d: 4.2, text: "Alors cet oiseau d'Amérique, ils l'ont appelé « poule d'Inde »… la dinde !", keys: ['Amérique', 'poule', "d'Inde", 'dinde'] },
  { who: 'coco', d: 2.4, text: "Croâ ! Et moi, je viens de Rio, pas d'Inde !", keys: ['Rio', "d'Inde"] },
  { who: 'bob', d: 4.2, text: "Et on ne réveillonne pas qu'à Noël : on remet ça à la Saint-Sylvestre !", keys: ['Noël', 'Saint-Sylvestre'] },
  { who: 'bob', d: 4.8, text: 'Mon verdict ? Le réveillon, c\'est le festin de ceux qui ne dorment pas… et qui ont faim !', keys: ['verdict', 'dorment', 'faim'] },
  { who: 'bob', d: 4.0, text: 'Et toi, au prochain réveillon : dinde ou huîtres ? Réponds avec un emoji !', keys: ['dinde', 'huîtres', 'emoji'] },
  { who: 'bob', d: 3.2, text: "Envoie ça au pote qui s'endort toujours avant minuit !", keys: ['pote', 'endort', 'minuit'] },
  { who: 'bob', d: 3.0, text: 'Abonne-toi, moussaillon, pour la prochaine énigme !', keys: ['Abonne-toi', 'énigme'] },
];
// minutage : réel (window.RV_T, produit par rv_build.py) ou estimé
(function () {
  if (window.RV_T) { RV_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = RV_T.words; return; }
  let t = 0.08; LINES.forEach((L, i) => { if (i) t += 0.18; L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const RV_TOTAL = window.RV_T ? RV_T.total : +(LEND(LINES.length - 1) + 2.2).toFixed(2);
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
// le « ouvrant va avec le mot qui suit (« poule d'Inde », « réveiller »)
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
const SLAP = 0.5;                                     // Coco tape sur la fourchette
const BONG = () => wordT(2, /^Minuit/, 0.05) + 0.02;  // minuit sonne sur « Minuit ! »
const REACH = pz([[-105, 95], [-122, 205]], [[170, -20], [300, -30]]);
const EAT = pz([[-105, 95], [-122, 205]], [[120, -20], [70, -120]]);
const BELLY = { ...pz([[-120, 60], [-40, 150]], [[120, 60], [40, 150]]), name: 'nervous' };
const NPC_LANT = { L: [[-100, 60], [-120, 170]], R: [[130, -10], [190, -90]] };
function fork(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rr(-8, 0, 16, 120, 6); fs('#c9ced6', OUT, 4); rr(-26, -60, 52, 66, 8); fs('#c9ced6', OUT, 4); [-16, 0, 16].forEach(d => line(d, -60, d, -110, OUT, 10)); [-16, 0, 16].forEach(d => line(d, -60, d, -108, '#c9ced6', 5)); ctx.restore(); }
function alarmClock(x, y, s, t, ring = 0) { ctx.save(); ctx.translate(x + (ring ? Math.sin(t * 60) * 8 : 0), y); ctx.scale(s, s); ctx.rotate(ring ? Math.sin(t * 40) * 0.08 : 0);
  [-1, 1].forEach(d => { circle(d * 70, -110, 38, '#e0ad2e', OUT, 6); }); line(-40, 100, -70, 150, OUT, 12); line(40, 100, 70, 150, OUT, 12);
  circle(0, 0, 120, '#d3202b', OUT, 8); circle(0, 0, 96, '#fff8e6', OUT, 5); line(0, 0, 0, -70, OUT, 9); line(0, 0, 50, 0, OUT, 9); circle(0, 0, 9, OUT);
  if (ring) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 150 + i * 30, -0.9, -0.3); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 150 + i * 30, Math.PI + 0.3, Math.PI + 0.9); ctx.stroke(); }
  ctx.restore(); }
const portTable = (t, o = {}) => { quayTable(t, 600, 1290, 820); roastTurkey(660, 1270, 0.75, t, { bite: o.bite || 0, cold: o.cold }); };
SH.hook = (t, lt) => { // gros plan : Bob fonce sur la dinde dès 0 s… Coco lui tape la fourchette
  const z = lerp(1.6, 1.4, easeOut(t / 0.6)), [sx, sy] = abShake(t, SLAP, 14, 0.3);
  abCam(540, 1110, z, sx, sy); portNight(t, { hh: 11, mm: 58 });
  const lunge = t < SLAP ? easeOut(t / SLAP) : lerp(1, 0.25, clamp((t - SLAP) / 0.3, 0, 1));
  bob(t, 360 + 60 * lunge, 1250, 0.95, REACH, t < SLAP ? 'smug' : 'shock', { coco: false });
  portTable(t);
  if (t < SLAP + 0.1) fork(360 + 60 * lunge + 290 * 0.95, 1180, 0.8, 0.9); else fork(lerp(700, 980, clamp((t - SLAP) / 0.4, 0, 1)), lerp(1150, 700, clamp((t - SLAP) / 0.4, 0, 1)), 0.8, t * 14);
  const cx = lerp(1000, 770, clamp((t - 0.25) / 0.25, 0, 1)), cy = 1010 + Math.sin(t * 16) * 10; drawCocoTalk(t, cx, cy, 0.58, npcMouth('coco', t)[0]);
  abFlash(640, 1120, t, SLAP, 0.8);
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (t > SLAP + 0.05) stampText(t, SLAP + 0.05, 540, 1440, 'INTERDITE !', 520);
};
SH.coco = (t, lt) => { // Coco en colère, l'horloge du port à 23 h 59
  const [sx, sy] = abShake(t, LINES[1].a, 8, 0.3); abCam(640, 1000, 1.3, sx, sy); portNight(t, { hh: 11, mm: 59 });
  bob(t, 390, 1250, 0.9, NERVOUS, 'worried', { coco: false }); portTable(t);
  drawCocoTalk(t, 700, 1060 + Math.sin(t * 9) * 6, 0.62, npcMouth('coco', t)[0]);
  ctx.setTransform(1, 0, 0, 1, 0, 0); caption('23 H 59', '#FFD93B', 540, 1440, 110, popScale(t, LINES[1].a + 0.3), 1);
};
SH.bong = (t, lt) => { // BONG ! minuit : la cloche sonne, Bob plonge sur la dinde
  const B = BONG(), mid = t > B, [sx, sy] = abShake(t, B, 24, 0.5); abCam(600, 1000, 1.15, sx, sy);
  portNight(t, { hh: mid ? 12 : 11, mm: mid ? 0 : 59, ring: mid ? 1 : 0 });
  const dive = mid ? easeOut((t - B) / 0.35) : 0;
  bob(t, 330 + 170 * dive, 1250 - 40 * dive, 0.9, mid ? UP : NERVOUS, mid ? 'happy' : 'worried', { coco: false });
  portTable(t, { bite: mid ? clamp((t - B - 0.45) / 0.4, 0, 1) : 0 });
  drawCocoTalk(t, 930, 1150, 0.5, 0);
  abFlash(880, 600, t, B, 1.6);
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (mid) stampText(t, B + 0.05, 540, 1440, 'BONG ! MINUIT !', 640);
};
SH.question = (t, lt) => { // la question : Bob la bouche pleine, pilon à la main
  abCam(560, 1060, 1.05 + 0.02 * lt); portNight(t, { hh: 12, mm: 1 });
  bob(t, 360, 1250, 0.85, EAT, 'curious', { coco: false }); drumstick(360 + 70 * 0.85, 1250 - 150 * 0.85, 0.55, -0.6);
  portTable(t, { bite: 1 }); drawCocoTalk(t, 900, 1150, 0.5, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('POURQUOI « RÉVEILLON » ?', '#FFD93B', 540, 330, 70, t, LINES[3].a + 0.05, LEND(3) + 0.2);
};
const oldTable = (t, o = {}) => { rr(240, 1300, 600, 34, 8); fs('#7a4a22', OUT, 6); rr(270, 1334, 30, 150, 4); fs('#5d3a1d', OUT, 5); rr(780, 1334, 30, 150, 4); fs('#5d3a1d', OUT, 5); rr(230, 1290, 620, 18, 6); fs('#f6f0e4', OUT, 4); };
SH.maigre = (t, lt) => { // sépia : le soir du 24, repas maigre (soupe, poisson, pas de viande)
  abCam(540, 1060, 1.0 + 0.02 * lt); oldVillageNight(t);
  oldMan(t, 300, 1520, 0.62, { still: true }); kid(t, 760, 1330, 0.66, {});
  oldTable(t); soupBowl(420, 1290, 0.8 * popScale(t, wordT(4, /^soupe/, 2.6) - 0.1), t); fishPlate(650, 1290, 0.85 * popScale(t, wordT(4, /^poisson/, 3.2) - 0.1));
  const TV = wordT(4, /^viande/, 4.2); if (t > TV - 0.1) { drumstick(540, 1060, 0.9 * popScale(t, TV - 0.1), -0.3); stampX(t, TV + 0.1, 540, 1060, 110); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); sepia('AUTREFOIS…');
  if (t > wordT(4, /^24/, 1.2) - 0.1) sign(540, 330, '24 DÉCEMBRE', 'repas maigre', t, wordT(4, /^24/, 1.2) - 0.1);
};
SH.veille = (t, lt) => { // on veille jusqu'à la messe de minuit (lanternes, clocher)
  abCam(540, 1060, 1.0 + 0.03 * lt); oldVillageNight(t);
  const u = lt * 60; oldMan(t, 180 + u, 1560, 0.6, { arms: NPC_LANT, step: Math.sin(t * 9) }); lantern(180 + u + 120, 1150, t, 0.7, 1);
  kid(t, 360 + u, 1380, 0.62, { happy: true });
  ctx.setTransform(1, 0, 0, 1, 0, 0); sepia('AUTREFOIS…');
  abTitle('ON VEILLE…', '#FFD93B', 540, 330, 100, t, wordT(5, /^veillait/, 0.6) - 0.1, LEND(5) + 0.2);
};
SH.gargouille = (t, lt) => { // Coco se moque : le ventre de Bob gargouille
  abCam(520, 1100, 1.35); portNight(t, { hh: 11, mm: 59 });
  bob(t, 400, 1250, 0.95, BELLY, 'worried', { coco: false }); portTable(t, { cold: true });
  drawCocoTalk(t, 820, 1060, 0.58, npcMouth('coco', t)[0]);
  growl(400, 1330, t, wordT(6, /^ventre/, 0.9) - 0.1);
};
SH.gras = (t, lt) => { // sépia : minuit passé, place au repas gras
  abCam(540, 1060, 1.0); oldVillageNight(t);
  oldMan(t, 300, 1520, 0.62, { arms: NPC_UP }); kid(t, 760, 1330, 0.66, { happy: true });
  oldTable(t); const TG = wordT(7, /^gras/, 1.6), TVI = wordT(7, /^viande/, 2.6);
  roastTurkey(540, 1290, 0.7 * popScale(t, TG - 0.1), t); if (t > TVI) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + t; star5(540 + Math.cos(a) * 280, 1150 + Math.sin(a) * 120, 18, '#ffd93b'); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); sepia('AUTREFOIS…');
  bigNum(t, LINES[7].a + 0.1, 540, 400, '0 H 01', '#FFD93B', 170);
};
SH.reveiller = (t, lt) => { // « réveiller » : on mange au lieu de dormir
  abCam(560, 1060, 1.1); portNight(t, { hh: 12, mm: 20 });
  bob(t, 360, 1250, 0.9, EAT, 'shock', { coco: false }); drumstick(360 + 70 * 0.9, 1250 - 150 * 0.9, 0.55, -0.6);
  portTable(t, { bite: 1 });
  const TR = wordT(8, /^(«\s)?réveiller/, 2.2); alarmClock(860, 1060, 0.55 * popScale(t, TR - 0.15), t, t > TR ? 1 : 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('RÉVEILLON', '#FFD93B', 540, 330, 120, t, wordT(8, /^réveillon/, 1.4) - 0.1, TR - 0.05);
  abTitle('« RÉVEILLER »', '#FFFFFF', 540, 330, 110, t, TR - 0.05, LEND(8) + 0.2);
};
SH.dodo = (t, lt) => { // Coco s'endort : « Réveillez-moi pour le dessert… »
  abCam(820, 1080, 1.45); portNight(t, { hh: 12, mm: 40 }); portTable(t, { bite: 1 });
  const sl = clamp((lt - 0.4) / 0.6, 0, 1); drawCocoTalk(t, 900, 1120 + sl * 20, 0.6, npcMouth('coco', t)[0]); if (sl > 0) { nightcap(900, 1030 + sl * 20, 0.62 * popScale(t, LINES[9].a + 0.4), t, -0.2); zzz(980, 980, t); }
};
SH.indes = (t, lt) => { // les explorateurs se croyaient aux Indes
  abCam(540, 1000, 1.0 + 0.02 * lt); abSky(t, lt * 30, 1200); abSea(t, 1200, 40);
  ctx.fillStyle = '#f0d69a'; ctx.beginPath(); ctx.moveTo(500, 1420); ctx.quadraticCurveTo(800, 1250, 1500, 1300); ctx.lineTo(1500, 2400); ctx.lineTo(500, 2400); ctx.closePath(); fs('#f0d69a', OUT, 6);
  palm(880, 1330, t, 0.9); palm(1010, 1320, t, 0.7);
  drawShip(lerp(-420, -60, easeOut(lt / 2.5)), 1230, 1.1, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(560, 360, 'LES INDES ?', '', t, wordT(10, /^Indes/, 2.6) - 0.15);
};
SH.poule = (t, lt) => { // la dinde surgit : « poule d'Inde » → « dinde »
  abCam(600, 1100, 1.15); abSky(t, 0, 1200); abSea(t, 1200, 40);
  ctx.fillStyle = '#f0d69a'; ctx.fillRect(-400, 1350, 2000, 1200); palm(900, 1360, t, 0.9);
  const TP = wordT(11, /^(«\s)?poule/, 2.4), TD = wordT(11, /^dinde/, 3.6);
  liveTurkey(560, 1560, 0.9 * popScale(t, LINES[11].a + 0.3), t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t > TP - 0.1) sign(540, 360, "POULE D'INDE", '', t, TP - 0.1);
  if (t > TD - 0.05) { stampX(t, TD - 0.05, 540, 364, 70); abTitle('DINDE !', '#FFD93B', 540, 560, 130, t, TD, LEND(11) + 0.2); }
};
SH.rio = (t, lt) => { // Coco vexé : « je viens de Rio, pas d'Inde ! »
  abCam(560, 1060, 1.3); portNight(t, { hh: 12, mm: 50 }); portTable(t, { bite: 1 });
  drawCocoTalk(t, 640, 1080 + Math.sin(t * 8) * 5, 0.66, npcMouth('coco', t)[0]);
  ctx.setTransform(1, 0, 0, 1, 0, 0); sign(540, 380, 'RIO', 'pas d\'Inde !', t, wordT(12, /^Rio/, 1.2) - 0.1);
};
SH.sylvestre = (t, lt) => { // on remet ça à la Saint-Sylvestre : feu d'artifice
  abCam(560, 980, 1.0); portNight(t, { hh: 12, mm: 0, ring: 0.4 });
  const T0 = wordT(13, /^Saint/, 3.2) - 0.4;
  [[300, 420, '#ff5a4e'], [760, 330, '#ffd93b'], [520, 560, '#5aa8ff'], [180, 650, '#58c46a'], [880, 600, '#ff8ad8']].forEach(([x, y, c], i) => firework(t, T0 + i * 0.35, x, y, c));
  bob(t, 360, 1250, 0.85, UP, 'happy', { coco: false, santa: true }); portTable(t, { bite: 1 });
  ctx.setTransform(1, 0, 0, 1, 0, 0); sign(540, 1440, 'SAINT-SYLVESTRE', '31 décembre', t, T0 + 0.3);
};
SH.verdict = (t, lt) => { // verdict : le festin de ceux qui ne dorment pas… et qui ont faim
  abCam(560, 1060, 1.1 + 0.02 * lt); portNight(t, { hh: 1, mm: 0 });
  bob(t, 380, 1250, 0.9, lt < 2.5 ? EXPLAIN : EAT, 'smug', { coco: false }); if (lt >= 2.5) drumstick(380 + 70 * 0.9, 1250 - 150 * 0.9, 0.55, -0.6);
  portTable(t, { bite: 1 }); drawCocoTalk(t, 900, 1150, 0.5, 0); nightcap(900, 1060, 0.6, t, -0.2); zzz(970, 1000, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const TF = wordT(14, /^faim/, 4.2); if (t < TF - 0.3) stampText(t, LINES[14].a + 0.1, 540, 420, 'MON VERDICT', 600);
  abTitle('ET QUI ONT FAIM !', '#FFD93B', 540, 420, 96, t, TF - 0.3, LEND(14) + 0.2);
};
SH.comment = (t, lt) => { // dinde ou huîtres ? (1 emoji)
  abCam(560, 1060, 1.0); portNight(t, { hh: 1, mm: 10 });
  bob(t, 540, 1300, 0.72, SHRUG, 'curious', { coco: false });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const TA = wordT(15, /^dinde/, 1.8), TB = wordT(15, /^huîtres/, 2.3), TC = wordT(15, /^emoji/, 3.6);
  imgCard(285, 630, 0.88 * popScale(t, TA - 0.05), 'DINDE', () => { roastTurkey(0, 60, 0.75, t); });
  imgCard(795, 630, 0.88 * popScale(t, TB - 0.05), 'HUÎTRES', () => { oyster(-70, 20, 0.9); oyster(80, 60, 0.8); oyster(0, -80, 0.75); });
  abTitle('OU', '#FFFFFF', 540, 630, 90, t, TB - 0.05, LEND(15) + 0.3);
  abTitle('EN 1 EMOJI !', '#FFD93B', 540, 250, 110, t, TC - 0.1, LEND(15) + 0.3);
};
SH.share = (t, lt) => { // envoie ça au pote qui s'endort toujours avant minuit
  abCam(560, 1060, 1.0); portNight(t, { hh: 11, mm: 30 });
  bob(t, 330, 1250, 0.9, THROW, 'happy', { coco: false });
  const u = clamp((lt - 0.4) / 1.2, 0, 1); if (u > 0) { const x = lerp(560, 1250, u), y = 860 - Math.sin(u * Math.PI) * 160; paperPlane(x, y, 1.2, -0.25 + u * 0.4); }
  quayTable(t, 680, 1290, 640); drawCocoTalk(t, 820, 1150, 0.5, 0); nightcap(820, 1060, 0.6, t, -0.2); zzz(890, 1000, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(16, /^pote/, 0.9), 600, 440, 'ENVOIE À UN POTE !', 760, '#1f6fd1');
};
SH.cta = (t, lt) => { // abonne-toi
  abCam(560, 1060, 1.0 + 0.015 * lt); portNight(t, { hh: 12, mm: 0 });
  firework(t, LINES[17].a + 0.2, 760, 420, '#ffd93b'); firework(t, LINES[17].a + 0.8, 300, 520, '#ff5a4e');
  quayTable(t, 760, 1290, 560); roastTurkey(800, 1270, 0.6, t, { bite: 1 });
  drawCocoTalk(t, 940, 1150, 0.5, 0);
  bob(t, 300, 1220, 0.95, WAVE(t), 'happy', { santa: true, coco: false });
};
const SHOTDEF = [['hook', 0, -99], ['coco', 1, -0.1], ['bong', 2, -0.15], ['question', 3, -0.1], ['maigre', 4, -0.1], ['veille', 5, -0.1], ['gargouille', 6, -0.1],
  ['gras', 7, -0.1], ['reveiller', 8, -0.1], ['dodo', 9, -0.1], ['indes', 10, -0.1], ['poule', 11, -0.1], ['rio', 12, -0.1], ['sylvestre', 13, -0.1],
  ['verdict', 14, -0.1], ['comment', 15, -0.1], ['share', 16, -0.1], ['cta', 17, -0.1]];
const RV_SHOTS = SHOTDEF.map(([n, i, o]) => [n, Math.max(0, typeof o === 'string' ? wordT(i, new RegExp('^' + o), 1.5) - 0.08 : LINES[i].a + o)]);
function rvFrame(t) {
  let i = RV_SHOTS.length - 1; while (i > 0 && t < RV_SHOTS[i][1]) i--;
  const [name, a] = RV_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  boxCard([['POURQUOI DIT-ON', '#FFFFFF', 66], ['« RÉVEILLON » ?', '#FFD93B', 78]], t, -99, 2.6, 'Énigme pirate n°13');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[17].a + 0.9, 99, 'Pose ta question en commentaire !');
  drawSubs(t);
  if (t > RV_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (RV_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
window.RV_SFX = (function () {
  const E = [], A = i => LINES[i].a, add = (k, t, g) => E.push([k, +Math.max(0, t).toFixed(3), g]);
  RV_SHOTS.slice(1).forEach(([n, t]) => add('whoosh', t, 0.13));
  add('whoosh', 0, 0.18); add('bells', 0.3, 0.05); add('flutter', 0.25, 0.1); add('squawk', SLAP - 0.05, 0.14); add('clang', SLAP, 0.1); add('thudbig', SLAP + 0.02, 0.18); add('swish', SLAP + 0.05, 0.12);
  add('squawk', A(1) + 0.05, 0.12); for (let d = 0; d < 1.6; d += 0.5) add('tick', A(1) + 0.2 + d, 0.12);
  add('boom', BONG(), 0.1); add('ding', BONG(), 0.3); add('ding', BONG() + 0.7, 0.2); add('thudbig', BONG() + 0.35, 0.2); add('cheer', BONG() + 0.4, 0.05);
  add('ding', A(3) + 0.05, 0.12);
  add('pop', wordT(4, /^soupe/, 2.6) - 0.1, 0.15); add('pop', wordT(4, /^poisson/, 3.2) - 0.1, 0.15); add('thudbig', wordT(4, /^viande/, 4.2) + 0.1, 0.2); add('trombone', wordT(4, /^viande/, 4.2) + 0.2, 0.06);
  [0, 0.4, 0.8, 1.2, 1.6, 2.0].forEach(d => add('step', A(5) + 0.2 + d, 0.08)); add('ding', wordT(5, /^minuit/, 2.2), 0.12);
  add('squawk', A(6) + 0.05, 0.1); add('boing', wordT(6, /^gargouille/, 1.3), 0.12); add('trombone', wordT(6, /^gargouille/, 1.3) + 0.1, 0.06);
  add('ding', A(7) + 0.1, 0.2); add('pop', wordT(7, /^gras/, 1.6) - 0.1, 0.2); add('cheer', wordT(7, /^viande/, 2.6), 0.06); add('sparkle', wordT(7, /^viande/, 2.6), 0.14);
  add('pop', wordT(8, /^réveillon/, 1.4) - 0.1, 0.16); const TR = wordT(8, /^(«\s)?réveiller/, 2.2); for (let d = 0; d < 1.0; d += 0.1) add('tick', TR + d, 0.1); add('ding', TR, 0.18);
  add('squawk', A(9) + 0.05, 0.06); add('pop', A(9) + 0.4, 0.12);
  add('gull', A(10) + 0.2, 0.08); add('pop', wordT(10, /^Indes/, 2.6) - 0.15, 0.16);
  add('pop', A(11) + 0.3, 0.16); add('squawk', A(11) + 0.4, 0.06); add('thudbig', wordT(11, /^(«\s)?poule/, 2.4) - 0.1, 0.16); add('ding', wordT(11, /^dinde/, 3.6), 0.2);
  add('squawk', A(12) + 0.05, 0.12); add('pop', wordT(12, /^Rio/, 1.2) - 0.1, 0.16);
  const T0 = wordT(13, /^Saint/, 3.2) - 0.4; for (let i = 0; i < 5; i++) { add('whiz', T0 + i * 0.35, 0.06); add('boom', T0 + i * 0.35 + 0.35, 0.05); } add('cheer', T0 + 0.6, 0.06);
  add('thudbig', A(14) + 0.1, 0.2); add('ding', wordT(14, /^faim/, 4.2) - 0.3, 0.14);
  add('pop', wordT(15, /^dinde/, 1.8) - 0.05, 0.16); add('pop', wordT(15, /^huîtres/, 2.3) - 0.05, 0.16); add('ding', wordT(15, /^emoji/, 3.6) - 0.1, 0.15);
  add('toss', A(16) + 0.4, 0.16); add('thudbig', wordT(16, /^pote/, 0.9), 0.18);
  add('whiz', A(17) + 0.2, 0.05); add('boom', A(17) + 0.55, 0.05); add('whiz', A(17) + 0.8, 0.05); add('boom', A(17) + 1.15, 0.05);
  add('ding', A(17) + 0.9, 0.18); add('bells', A(17) + 0.7, 0.07); add('cheer', LEND(17) + 0.1, 0.07);
  return { total: RV_TOTAL, off: 0, events: E, music: { from: 0, to: RV_TOTAL - 0.4, bpm: 104, gain: 0.035 } };
})();
