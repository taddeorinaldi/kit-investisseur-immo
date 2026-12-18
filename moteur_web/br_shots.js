// ================= « Pourquoi dit-on tirer à boulets rouges ? » (Énigme pirate n°9) : script, sous-titres, plans =================
// Décor : un fort en bord de mer. who : bob | coco. Durées estimées (17,3 caractères/s) en attendant la voix.
const LINES = [
  { who: 'bob', d: 2.2, text: 'Ce boulet rouge va cramer ton bateau !', keys: ['boulet', 'rouge', 'bateau'] },
  { who: 'coco', d: 1.9, text: "Croâ ! Il m'a grillé les plumes !", keys: ['grillé', 'plumes'] },
  { who: 'bob', d: 2.4, text: 'Boum ! Regarde, la voile prend déjà feu !', keys: ['Boum', 'feu'] },
  { who: 'bob', d: 2.7, text: 'Alors pourquoi on dit tirer à boulets rouges ?', keys: ['boulets', 'rouges'] },
  { who: 'bob', d: 2.7, text: "Aujourd'hui : critiquer très fort, sans pitié.", keys: ['critiquer', 'pitié'] },
  { who: 'bob', d: 4.1, text: "Mais avant, c'était pas une image : on chauffait vraiment les boulets !", keys: ['image', 'vraiment', 'boulets'] },
  { who: 'bob', d: 3.0, text: "Dans un four, une demi-heure, jusqu'au rouge cerise.", keys: ['four', 'demi-heure', 'cerise'] },
  { who: 'coco', d: 1.8, text: 'Croâ ! Un barbecue de pirates !', keys: ['barbecue'] },
  { who: 'bob', d: 5.2, text: 'Pourquoi ? Les navires étaient en bois. Le boulet se plante dans la coque… et tout brûle !', keys: ['bois', 'coque', 'brûle'] },
  { who: 'bob', d: 4.7, text: 'Le piège : la poudre du canon ! Alors on tassait un tampon mouillé entre les deux.', keys: ['piège', 'poudre', 'tampon', 'mouillé'] },
  { who: 'bob', d: 2.8, text: 'Et vite, avant que la vapeur mouille la poudre !', keys: ['vite', 'vapeur'] },
  { who: 'bob', d: 6.6, text: "En 1782, à Gibraltar, des boulets rouges ont incendié d'énormes batteries flottantes.", keys: ['1782', 'Gibraltar', 'incendié'] },
  { who: 'bob', d: 4.3, text: "Puis l'expression est passée des canons aux mots : des critiques brûlantes.", keys: ['canons', 'mots', 'brûlantes'] },
  { who: 'bob', d: 2.9, text: 'Mon verdict ? Ce sont des mots chauffés au rouge !', keys: ['verdict', 'rouge'] },
  { who: 'bob', d: 3.8, text: 'Et toi, quand on te critique : tu boudes ou tu ripostes ? Un mot !', keys: ['boudes', 'ripostes', 'mot'] },
  { who: 'bob', d: 3.6, text: 'Envoie ça au pote qui tire à boulets rouges sur tout le monde !', keys: ['pote'] },
  { who: 'bob', d: 4.3, text: 'Abonne-toi, moussaillon, et pose-moi ta question pour la prochaine énigme !', keys: ['Abonne-toi', 'question'] },
];
// minutage : réel (window.BR_T, produit par br_build.py) ou estimé
(function () {
  if (window.BR_T) { BR_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = BR_T.words; return; }
  let t = 0.08; LINES.forEach((L, i) => { if (i) t += 0.18; L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const BR_TOTAL = window.BR_T ? BR_T.total : +(LEND(LINES.length - 1) + 2.2).toFixed(2);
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
const HOOK_POP = 0.15;   // le boulet sort du four : étincelles + POP
const HAND = (x, y, s, P) => [x + P.R[1][0] * s, y + P.R[1][1] * s];
const HOLD = pz([[-105, 95], [-122, 205]], [[150, 40], [235, 10]]);
SH.hook = (t, lt) => { // 1re image : gros plan Bob, pince + boulet rouge brûlant, étincelles
  const z = lerp(1.85, 1.6, easeOut(lt / 0.45)); const [sx, sy] = abShake(lt, HOOK_POP, 14, 0.3);
  abCam(492, 880, z, sx, sy); fortScene(t, { noShip: true });
  bob(t, 300, 1000, 1.0, HOLD, 'shock');
  const [hx, hy] = HAND(300, 1000, 1.0, HOLD), bx = hx + 200, by = hy + 15 - (t > HOOK_POP ? backOut(clamp((t - HOOK_POP) / 0.3, 0, 1)) * 40 : 0);
  tongs(hx - 20, hy + 10, 0.02, 1.0);
  redBall(bx, by, 62, t, t > HOOK_POP ? 1 : 0.7);
  abFlash(bx, by, t, HOOK_POP, 1.0);
  for (let i = 0; i < 10; i++) { const v = clamp((t - HOOK_POP) / 0.9, 0, 1); if (v > 0 && v < 1) { const a = i * 0.63; circle(bx + Math.cos(a) * 260 * v, by - Math.sin(a) * 200 * v + 260 * v * v, 9 * (1 - v) + 3, '#ffb02e'); } }
};
SH.coco = (t, lt) => { // Coco se pose sur le boulet… et saute, plumes fumantes
  abCam(540, 960, 1.0); fortScene(t, { noShip: true });
  redBall(330, 1300, 110, t, 1);
  const T = LINES[1].a + 0.1, u = clamp((t - T) / 0.35, 0, 1);
  const y = lerp(1020, 1080, u) - Math.sin(u * Math.PI) * 120;
  smokeFeathers(t, 680, y - 120, 1.4);
  drawCocoTalk(t, 680, y, 1.5, npcMouth('coco', t)[0]);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(1, /^grillé/, 0.9) - 0.05, 540, 520, 'AÏE !', 380);
};
SH.fire = (t, lt) => { // BOUM : le canon du fort tire, la voile du navire prend feu
  const TB = wordT(2, /^Boum/, 0.05), u = clamp((t - TB) / 0.55, 0, 1), fire = clamp((t - TB - 0.55) / 0.5, 0, 1);
  const [sx, sy] = abShake(t, TB, 16, 0.35);
  abCam(540, 980, 1.0, sx, sy); fortScene(t, { fire, shipX: 780, shipS: 0.9 });
  bigCannon(t, 220, 1340, 1.0, -0.18, TB);
  bob(t, 560, 1180, 0.62, POINT_R, fire > 0 ? 'happy' : 'shock');
  abSmoke(500, 1240, t, TB, 1.3); abFlash(480, 1250, t, TB, 1.3);
  if (u > 0 && u < 1) { const x = lerp(480, 780, u), y = lerp(1250, 1000, u) - Math.sin(u * Math.PI) * 260; redBall(x, y, 30 * (1 - u * 0.4), t, 1); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('BOUM !', '#FFD93B', 330, 620, 150, t, TB, TB + 0.9);
  abTitle('LA VOILE BRÛLE !', '#FFFFFF', 540, 520, 96, t, wordT(2, /^feu/, 2.0) - 0.1, LEND(2) + 0.2);
};
SH.question = (t, lt) => { // la question
  abCam(540, 960, 1.0); fortScene(t, { fire: 1, shipX: 840, shipS: 0.7 });
  bob(t, 380, 1080, 0.82, POINT_UP, 'curious');
  [0, 1, 2].forEach(i => { const k = popScale(t, wordT(3, /^boulets/, 1.4) + i * 0.1); if (k > 0) { ctx.save(); ctx.translate(760 + i * 110, 1260); ctx.scale(k, k); redBall(0, 0, 46, t + i, 1); ctx.restore(); } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('TIRER À BOULETS ROUGES ?', '#FFD93B', 540, 320, 64, t, LINES[3].a + 0.05, LEND(3) + 0.2);
};
SH.today = (t, lt) => { // aujourd'hui : critiquer très fort (des mots brûlants pleuvent sur Bob)
  abCam(540, 960, 1.0); fortScene(t, { noShip: true });
  const TC = wordT(4, /^critiquer/, 0.8);
  bob(t, 540, 1060, 0.88, NERVOUS, t > TC ? 'worried' : 'curious');
  [['NUL !', 0], ['RATÉ !', 0.35], ['HONTE !', 0.7]].forEach(([w, d], i) => { const u = clamp((t - TC - d) / 0.5, 0, 1); if (u > 0) hotWord(lerp(i === 1 ? -200 : 1280, [300, 820, 260][i], easeOut(u)), [560, 760, 960][i], w, t, 0.9); });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, "AUJOURD'HUI", 'CRITIQUER TRÈS FORT', t, LINES[4].a + 0.05);
  stampText(t, wordT(4, /^pitié/, 2.2) - 0.05, 540, 1330, 'SANS PITIÉ !', 520);
};
SH.furnace = (t, lt) => { // on chauffait vraiment les boulets
  abCam(540, 980, 1.0); fortScene(t, { noShip: true, wallY: 1500 });
  const TV = wordT(5, /^vraiment/, 2.6), heat = clamp((t - LINES[5].a - 1.2) / 2.5, 0.1, 1);
  furnace(t, 640, 1520, 1.0, heat);
  bob(t, 200, 1100, 0.7, EXPLAIN, t > TV ? 'smug' : 'serious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < TV) sign(540, 300, 'AVANT', "PAS UNE IMAGE", t, wordT(5, /^image/, 1.6) - 0.2);
  stampText(t, TV - 0.05, 540, 340, 'POUR DE VRAI !', 620);
};
SH.cherry = (t, lt) => { // un four, une demi-heure, rouge cerise
  abCam(540, 1000, 1.15); fortScene(t, { noShip: true, wallY: 1500 });
  const TH = wordT(6, /^demi/, 0.9), TC = wordT(6, /^cerise/, 2.4);
  furnace(t, 560, 1520, 1.0, 1);
  heatGauge(930, 1160, 1.0, clamp((t - TH) / (TC - TH), 0.1, 1));
  if (t > TC - 0.1) { const k = popScale(t, TC - 0.1); ctx.save(); ctx.translate(930, 620); ctx.scale(k, k); cherry(0, 0, 1.6); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'LE FOUR À BOULETS', '', t, LINES[6].a + 0.05);
  abTitle('30 MINUTES', '#FFD93B', 330, 560, 100, t, TH - 0.1, TC - 0.2);
  abTitle('ROUGE CERISE !', '#FF4B4B', 400, 560, 100, t, TC - 0.1, LEND(6) + 0.2);
};
SH.coco2 = (t, lt) => { // Coco : un barbecue de pirates !
  abCam(540, 960, 1.0); fortScene(t, { noShip: true, wallY: 1500 });
  furnace(t, 260, 1560, 0.8, 1);
  drawCocoTalk(t, 760, 1060, 1.45, npcMouth('coco', t)[0]);
  // brochette de saucisses
  ctx.save(); ctx.translate(560, 1180); ctx.rotate(-0.5); line(0, 0, 260, 0, '#6b4a2a', 8); [40, 110, 180].forEach(x => { ellipse(x, 0, 32, 18, 0, '#c9503a', OUT, 4); }); ctx.restore();
};
SH.wood = (t, lt) => { // navires en bois : le boulet se plante dans la coque… et tout brûle
  abCam(560, 900, 1.35); fortScene(t, { noWall: true, shipX: 560, shipS: 1.6, fire: clamp((t - wordT(8, /^brûle/, 4.6) + 0.2) / 0.6, 0, 1) });
  const TQ = wordT(8, /^coque/, 3.2), u = clamp((t - (TQ - 0.5)) / 0.5, 0, 1);
  if (u > 0) redBall(u < 1 ? lerp(-100, 540, u) : 540, u < 1 ? lerp(700, 1080, u) : 1080, 40, t, 1);
  if (t > TQ) { ctx.save(); ctx.globalAlpha = 0.8; for (let i = 0; i < 3; i++) { const v = (t * 1.2 + i / 3) % 1; circle(540 + Math.sin(v * 5 + i) * 16, 1060 - v * 120, 10 + v * 20, '#9a9a9a'); } ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'NAVIRES EN BOIS', '', t, wordT(8, /^bois/, 1.8) - 0.4);
  stampText(t, wordT(8, /^brûle/, 4.6) - 0.05, 540, 560, 'TOUT BRÛLE !', 560);
};
SH.cut = (t, lt) => { // le piège : poudre + tampon mouillé
  abCam(540, 960, 1.0); fortScene(t, { noShip: true });
  const TT = wordT(9, /^tampon/, 3.0), k = clamp((t - TT + 0.2) / 0.6, 0, 1);
  cannonCut(t, 540, 1000, 1.05, k, 1, 0);
  const bx = lerp(1260, 640, easeOut(clamp((t - TT - 0.6) / 0.5, 0, 1)));
  redBall(bx, 1000, 80, t, 1);
  bob(t, 170, 1290, 0.55, t > TT ? EXPLAIN : NERVOUS, t > TT ? 'smug' : 'shock');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, LINES[9].a + 0.1, 540, 400, 'LE PIÈGE !', 520);
  if (t > TT) abTitle('TAMPON MOUILLÉ', '#7cc8f2', 540, 1300, 84, t, TT, LEND(9) + 0.2);
};
SH.fast = (t, lt) => { // vite, avant que la vapeur mouille la poudre
  abCam(540, 960, 1.0); fortScene(t, { noShip: true });
  cannonCut(t, 540, 1000, 1.05, 1, 1, clamp((t - wordT(10, /^vapeur/, 1.6) + 0.2) / 0.5, 0, 1));
  redBall(640, 1000, 80, t, 1);
  hourglass(880, 600, 0.8, t * 3);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, LINES[10].a + 0.05, 540, 400, 'VITE !', 380, '#1f6fd1');
  abTitle('LA VAPEUR !', '#FFFFFF', 540, 1320, 90, t, wordT(10, /^vapeur/, 1.6) - 0.1, LEND(10) + 0.2);
};
SH.gibraltar = (t, lt) => { // Gibraltar 1782 : batteries flottantes incendiées
  abCam(540, 980, 1.0); abSky(t, 0, 1150); abSea(t, 1150, 30);
  ctx.beginPath(); ctx.moveTo(-200, 1150); ctx.lineTo(80, 560); ctx.quadraticCurveTo(200, 430, 330, 520); ctx.lineTo(520, 1150); ctx.closePath(); fs('#b9ad93', OUT, 6); // le Rocher
  for (let i = 0; i < 5; i++) { const x = 180 + i * 60, y = 900 + i * 40; const fl = t > LINES[11].a + 2 + i * 0.4; if (fl) circle(x, y, 10, '#ffb02e'); }
  const TI = wordT(11, /^incendié/, 4.6);
  [[640, 1260, 0.55], [880, 1300, 0.6], [760, 1420, 0.7]].forEach(([x, y, s], i) => floatBattery(t, x, y, s, clamp((t - TI - i * 0.4) / 0.5, 0, 1)));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'GIBRALTAR', '1782', t, LINES[11].a + 0.05);
  abTitle('BATTERIES FLOTTANTES', '#FFD93B', 540, 560, 76, t, wordT(11, /^batteries/, 5.4) - 0.1, LEND(11) + 0.2);
};
SH.words = (t, lt) => { // des canons aux mots
  abCam(540, 980, 1.0); fortScene(t, { noShip: true });
  const TM = wordT(12, /^mots/, 2.6);
  bigCannon(t, 260, 1340, 1.0, -0.25, TM);
  abSmoke(520, 1210, t, TM, 1.1);
  ['CRITIQUE !', 'FAUX !', 'NUL !'].forEach((w, i) => { const u = clamp((t - TM - i * 0.35) / 0.8, 0, 1); if (u > 0 && u < 1) hotWord(lerp(520, 1250, u), lerp(1200, 500, u) - Math.sin(u * Math.PI) * 200, w, t, 0.9); });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'DES CANONS…', '…AUX MOTS', t, LINES[12].a + 0.05);
  abTitle('CRITIQUES BRÛLANTES', '#FF4B4B', 540, 600, 80, t, wordT(12, /^brûlantes/, 3.6) - 0.3, LEND(12) + 0.2);
};
SH.verdict = (t, lt) => { // verdict : des mots chauffés au rouge
  abCam(540, 960, 1.0); fortScene(t, { fire: 0.8, shipX: 860, shipS: 0.6 });
  const TR = wordT(13, /^chauffés/, 1.6);
  bob(t, 380, 1060, 0.9, HOLD, t > TR ? 'smug' : 'serious');
  const [hx, hy] = HAND(380, 1060, 0.9, HOLD); tongs(hx - 18, hy + 9, 0.02, 0.9);
  if (t > TR - 0.1) hotWord(hx + 260, hy + 10, 'MOTS', t, popScale(t, TR - 0.1) * 0.9);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < TR) stampText(t, LINES[13].a + 0.1, 540, 420, 'MON VERDICT', 600);
  abTitle('CHAUFFÉS AU ROUGE !', '#FF4B4B', 540, 420, 90, t, TR, LEND(13) + 0.2);
};
SH.comment = (t, lt) => { // tu boudes ou tu ripostes ? (1 mot)
  abCam(540, 960, 1.0); fortScene(t, { noShip: true });
  bob(t, 540, 1180, 0.72, SHRUG, 'curious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const TA = wordT(14, /^boudes/, 2.0), TB = wordT(14, /^ripostes/, 2.6), TC = wordT(14, /^mot/, 3.4);
  imgCard(285, 700, popScale(t, TA - 0.05), 'BOUDER', () => { circle(0, -60, 110, '#f7ecdc', OUT, 6); line(-50, -90, -20, -80, OUT, 7); line(50, -90, 20, -80, OUT, 7); ctx.beginPath(); ctx.arc(0, 10, 40, Math.PI * 1.15, Math.PI * 1.85); ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.stroke(); ellipse(-70, -30, 18, 10, 0, '#f2a0b0'); ellipse(70, -30, 18, 10, 0, '#f2a0b0'); });
  imgCard(795, 700, popScale(t, TB - 0.05), 'RIPOSTER', () => { bigCannon(t, -10, -20, 0.42, -0.3); redBall(120, -150, 30, t, 1); });
  abTitle('OU', '#FFFFFF', 540, 700, 90, t, TB - 0.05, LEND(14) + 0.3);
  abTitle('EN 1 MOT !', '#FFD93B', 540, 330, 110, t, TC - 0.1, LEND(14) + 0.3);
};
SH.share = (t, lt) => { // envoie ça à un pote
  abCam(540, 960, 1.0); fortScene(t, { noShip: true });
  bob(t, 330, 1000, 0.9, THROW, 'happy');
  const u = clamp((lt - 0.4) / 1.2, 0, 1); if (u > 0) { const x = lerp(560, 1250, u), y = 720 - Math.sin(u * Math.PI) * 160; paperPlane(x, y, 1.2, -0.25 + u * 0.4); fireBlaze(x - 60, y, 0.12, t, 1); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(15, /^pote/, 0.9), 600, 440, 'ENVOIE À UN POTE !', 760, '#1f6fd1');
};
SH.cta = (t, lt) => { // abonne-toi
  abCam(540, 1000, 1.0 + 0.015 * lt); fortScene(t, { fire: 0, shipX: 820, shipS: 0.6 });
  bob(t, 540, 1000, 0.95, WAVE(t), 'happy');
  drawCocoTalk(t, 900, 1250, 0.7, npcMouth('coco', t)[0]);
};
const SHOTDEF = [['hook', 0, -99], ['coco', 1, -0.1], ['fire', 2, -0.1], ['question', 3, -0.1], ['today', 4, -0.1], ['furnace', 5, -0.1], ['cherry', 6, -0.1],
  ['coco2', 7, -0.1], ['wood', 8, -0.1], ['cut', 9, -0.1], ['fast', 10, -0.1], ['gibraltar', 11, -0.1], ['words', 12, -0.1], ['verdict', 13, -0.1],
  ['comment', 14, -0.1], ['share', 15, -0.1], ['cta', 16, -0.1]];
const BR_SHOTS = SHOTDEF.map(([n, i, o]) => [n, Math.max(0, typeof o === 'string' ? wordT(i, new RegExp('^' + o), 1.5) - 0.08 : LINES[i].a + o)]);
function brFrame(t) {
  let i = BR_SHOTS.length - 1; while (i > 0 && t < BR_SHOTS[i][1]) i--;
  const [name, a] = BR_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  boxCard([['TIRER À BOULETS ROUGES ?', '#FFD93B', 66]], t, -99, 2.5, 'Énigme pirate n°9');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[16].a + 1.2, 99, 'Pose ta question en commentaire !');
  drawSubs(t);
  if (t > BR_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (BR_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
// bruitages calés sur les plans et les répliques -> window.BR_SFX
window.BR_SFX = (function () {
  const E = [], A = i => LINES[i].a, add = (k, t, g) => E.push([k, +Math.max(0, t).toFixed(3), g]);
  BR_SHOTS.slice(1).forEach(([n, t]) => add('whoosh', t, 0.13));
  add('thudbig', 0, 0.15); add('hiss', 0.02, 0.03); add('pop', HOOK_POP, 0.35); add('crack', HOOK_POP + 0.02, 0.18); add('crackle', 0.3, 0.1);
  add('hiss', A(1) + 0.15, 0.035); add('squawk', A(1) + 0.05, 0.12); add('boing', wordT(1, /^grillé/, 0.9), 0.14);
  add('boom', wordT(2, /^Boum/, 0.05), 0.2); add('whiz', wordT(2, /^Boum/, 0.05) + 0.1, 0.12); add('fwoosh', wordT(2, /^Boum/, 0.05) + 0.55, 0.25);
  add('ding', A(3) + 0.05, 0.12); [0, 0.1, 0.2].forEach(d => add('pop', wordT(3, /^boulets/, 1.4) + d, 0.12));
  ['NUL', 'RATÉ', 'HONTE'].forEach((w, i) => add('whiz', wordT(4, /^critiquer/, 0.8) + i * 0.35, 0.12)); add('thudbig', wordT(4, /^pitié/, 2.2) - 0.05, 0.2);
  add('crackle4', A(5), 0.1); add('thudbig', wordT(5, /^vraiment/, 2.6) - 0.05, 0.22);
  add('pop', A(6) + 0.05, 0.12); add('tick', wordT(6, /^demi/, 0.9), 0.2); add('tick', wordT(6, /^demi/, 0.9) + 0.25, 0.2); add('pop', wordT(6, /^cerise/, 2.4) - 0.1, 0.18);
  add('squawk', A(7) + 0.05, 0.1); add('crackle', A(7), 0.1);
  add('pop', wordT(8, /^bois/, 1.8) - 0.4, 0.12); add('whiz', wordT(8, /^coque/, 3.2) - 0.5, 0.14); add('thud', wordT(8, /^coque/, 3.2), 0.3); add('fwoosh', wordT(8, /^brûle/, 4.6) - 0.2, 0.3);
  add('thudbig', A(9) + 0.1, 0.2); add('scrape', wordT(9, /^tampon/, 3.0) - 0.2, 0.14); add('splashs', wordT(9, /^mouillé/, 3.6), 0.12); add('clang', wordT(9, /^tampon/, 3.0) + 0.9, 0.18);
  add('thudbig', A(10) + 0.05, 0.18); add('hiss', wordT(10, /^vapeur/, 1.6) - 0.2, 0.035);
  add('ding', A(11) + 0.05, 0.12); add('boom', wordT(11, /^incendié/, 4.6) - 0.4, 0.13); [0, 0.4, 0.8].forEach(d => add('fwoosh', wordT(11, /^incendié/, 4.6) + d, 0.18));
  add('pop', A(12) + 0.05, 0.12); add('boom', wordT(12, /^mots/, 2.6), 0.14); [0, 0.35, 0.7].forEach(d => add('whiz', wordT(12, /^mots/, 2.6) + d, 0.1));
  add('thudbig', A(13) + 0.1, 0.2); add('pop', wordT(13, /^chauffés/, 1.6) - 0.1, 0.16); add('fwoosh', wordT(13, /^chauffés/, 1.6), 0.15);
  add('pop', wordT(14, /^boudes/, 2.0) - 0.05, 0.16); add('pop', wordT(14, /^ripostes/, 2.6) - 0.05, 0.16); add('ding', wordT(14, /^mot/, 3.4) - 0.1, 0.15);
  add('toss', A(15) + 0.4, 0.16); add('thudbig', wordT(15, /^pote/, 0.9), 0.18);
  add('squawk', A(16) + 0.3, 0.08); add('ding', A(16) + 1.2, 0.18); add('cheer', LEND(16) + 0.1, 0.07);
  [5, 22, 40, 55].forEach(t => add('gull', t, 0.05));
  return { total: BR_TOTAL, off: 0, events: E, music: { from: 0, to: BR_TOTAL - 0.4, bpm: 112, gain: 0.035 } };
})();
