// ================= « D'où vient le mot boucanier ? » (Énigme pirate n°10) : script, sous-titres, plans =================
// Décor : une clairière de Saint-Domingue (île, boucan qui fume). who : bob | coco. Durées estimées en attendant la voix.
const LINES = [
  { who: 'bob', d: 1.7, text: 'Ton steak a créé les pirates !', keys: ['steak', 'pirates'] },
  { who: 'coco', d: 2.2, text: 'Croâ ! Cette fumée me pique les yeux !', keys: ['fumée', 'yeux'] },
  { who: 'bob', d: 1.9, text: 'Attention ! Un taureau sauvage !', keys: ['taureau', 'sauvage'] },
  { who: 'bob', d: 2.2, text: "Alors, d'où vient le mot boucanier ?", keys: ['boucanier'] },
  { who: 'bob', d: 3.8, text: "Pour toi, c'est un pirate. Mais au départ… c'était un chasseur !", keys: ['pirate', 'chasseur'] },
  { who: 'bob', d: 5.6, text: "Le mot vient du Brésil : chez les Tupis, le boucan, c'est un gril en bois pour fumer la viande.", keys: ['Brésil', 'Tupis', 'boucan', 'gril', 'fumer'] },
  { who: 'coco', d: 1.9, text: 'Croâ ! Moi, on me boucane pas !', keys: ['boucane'] },
  { who: 'bob', d: 4.9, text: 'Au XVIIe siècle, à Saint-Domingue, des bœufs et des cochons vivent en liberté.', keys: ['XVIIe', 'Saint-Domingue', 'bœufs', 'cochons', 'liberté'] },
  { who: 'bob', d: 3.3, text: 'Des bêtes amenées par les Espagnols, redevenues sauvages.', keys: ['Espagnols', 'sauvages'] },
  { who: 'bob', d: 5.0, text: 'Des Français les chassent et fument la viande sur le boucan : ce sont les boucaniers !', keys: ['chassent', 'fument', 'boucaniers'] },
  { who: 'bob', d: 2.2, text: 'Ils la vendent aux navires de passage.', keys: ['vendent', 'navires'] },
  { who: 'bob', d: 5.2, text: 'Mais les Espagnols les traquent. Alors beaucoup prennent la mer… et deviennent pirates !', keys: ['traquent', 'mer', 'pirates'] },
  { who: 'bob', d: 2.1, text: 'Même les Anglais disent buccaneer !', keys: ['Anglais', 'buccaneer'] },
  { who: 'coco', d: 2.0, text: 'Croâ ! Et faire du boucan, alors ?', keys: ['boucan'] },
  { who: 'bob', d: 2.2, text: 'Ça, les savants se disputent encore !', keys: ['savants', 'disputent'] },
  { who: 'bob', d: 2.7, text: "Mon verdict ? Le pirate est né d'un barbecue !", keys: ['verdict', 'barbecue'] },
  { who: 'bob', d: 2.9, text: "Et toi, t'aurais été chasseur ou pirate ? Un mot !", keys: ['chasseur', 'pirate', 'mot'] },
  { who: 'bob', d: 3.3, text: 'Envoie ça au pote qui fait toujours cramer les grillades !', keys: ['pote', 'grillades'] },
  { who: 'bob', d: 4.3, text: 'Abonne-toi, moussaillon, et pose-moi ta question pour la prochaine énigme !', keys: ['Abonne-toi', 'question'] },
];
// minutage : réel (window.BC_T, produit par bc_build.py) ou estimé
(function () {
  if (window.BC_T) { BC_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = BC_T.words; return; }
  let t = 0.08; LINES.forEach((L, i) => { if (i) t += 0.18; L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const BC_TOTAL = window.BC_T ? BC_T.total : +(LEND(LINES.length - 1) + 2.2).toFixed(2);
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
const HOOK_POP = 0.15;   // la viande flambe : flammes + POP
const HAND = (x, y, s, P) => [x + P.R[1][0] * s, y + P.R[1][1] * s];
const HOLD = pz([[-105, 95], [-122, 205]], [[150, 40], [235, 10]]);
const smoke = (t, x, y, s, n = 6, a = 0.6) => { for (let i = 0; i < n; i++) { const u = (t * 0.5 + i / n) % 1; ctx.save(); ctx.globalAlpha = a * (1 - u); circle(x + Math.sin(u * 5 + i * 2) * 120 * s, y - u * 500 * s, (50 + u * 90) * s, '#a9a9a9'); ctx.restore(); } };
function jolly(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-150, -100, 300, 200, 8); fs('#151515', OUT, 6); circle(0, -20, 46, '#fff'); circle(-16, -24, 11, '#151515'); circle(16, -24, 11, '#151515'); line(-80, 40, 80, 90, '#fff', 14); line(80, 40, -80, 90, '#fff', 14); ctx.restore(); }
SH.hook = (t, lt) => { // 1re image : gros plan Bob + viande boucanée qui flambe
  const z = lerp(1.85, 1.6, easeOut(lt / 0.45)); const [sx, sy] = abShake(lt, HOOK_POP, 14, 0.3);
  abCam(492, 880, z, sx, sy); campScene(t, { noPalms: true });
  bob(t, 300, 1000, 1.0, HOLD, 'shock');
  const [hx, hy] = HAND(300, 1000, 1.0, HOLD), mx = hx + 70, my = hy + 5;
  const fl = t > HOOK_POP ? Math.max(0.35, 1 - (t - HOOK_POP) / 1.4) : 0.25;
  fireBlaze(mx + 90, my + 120, 0.62 * fl + 0.06, t, 1);
  meatStick(t, mx, my, 1.0, -0.08, 1);
  abFlash(mx + 90, my, t, HOOK_POP, 1.0);
  for (let i = 0; i < 10; i++) { const v = clamp((t - HOOK_POP) / 0.9, 0, 1); if (v > 0 && v < 1) { const a = i * 0.63; circle(mx + 90 + Math.cos(a) * 260 * v, my - Math.sin(a) * 200 * v + 260 * v * v, 9 * (1 - v) + 3, '#ffb02e'); } }
};
SH.coco = (t, lt) => { // Coco dans la fumée du boucan : ça pique !
  abCam(540, 960, 1.0); campScene(t);
  boucan(t, 300, 1560, 1.0, { smoke: 1.4 });
  const T = wordT(1, /^fumée/, 0.8);
  drawCocoTalk(t, 720, 1060, 1.4, npcMouth('coco', t)[0]);
  if (t > T) tears(t, 790, 950, 1.4);
  smoke(t, 620, 1200, 1.1, 6, 0.55);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(1, /^yeux/, 1.6) - 0.1, 540, 660, 'ÇA PIQUE !', 460);
};
SH.bull = (t, lt) => { // un taureau sauvage charge : Bob saute
  const TT = wordT(2, /^taureau/, 0.9), u = clamp((t - TT + 0.25) / 1.3, 0, 1), [sx, sy] = abShake(t, TT + 0.25, 14, 0.5);
  abCam(540, 980, 1.0, sx, sy); campScene(t);
  boucan(t, 820, 1560, 0.8);
  const jump = Math.sin(clamp((t - TT) / 0.8, 0, 1) * Math.PI) * 300;
  bob(t, 300, 1150 - jump, 0.75, UP, 'shock');
  if (u > 0 && u < 1) { ctx.save(); ctx.globalAlpha = 0.7; abSpeedLines(t, 10, 0, 'rgba(255,255,255,.7)'); ctx.restore(); wildBull(t, lerp(1500, -600, u), 1500, 1.25, 1); }
  for (let i = 0; i < 6; i++) { const v = clamp((t - TT - 0.2 - i * 0.12) / 0.9, 0, 1); if (v > 0 && v < 1) { ctx.save(); ctx.globalAlpha = 0.6 * (1 - v); circle(lerp(1300, -300, i / 6), 1640 - v * 120, 40 + v * 60, '#d9c29a'); ctx.restore(); } }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('TAUREAU SAUVAGE !', '#FFD93B', 540, 560, 100, t, TT - 0.1, LEND(2) + 0.2);
};
SH.question = (t, lt) => { // la question
  abCam(540, 960, 1.0); campScene(t);
  boucan(t, 790, 1500, 0.85);
  bob(t, 330, 1080, 0.82, POINT_UP, 'curious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle("D'OÙ VIENT « BOUCANIER » ?", '#FFD93B', 540, 330, 62, t, LINES[3].a + 0.05, LEND(3) + 0.2);
};
SH.today = (t, lt) => { // pirate… ou chasseur ?
  abCam(540, 960, 1.0); campScene(t);
  const TC = wordT(4, /^chasseur/, 3.0);
  bob(t, 260, 1140, 0.7, EXPLAIN, t > TC ? 'smug' : 'serious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < TC - 0.05) imgCard(740, 820, popScale(t, wordT(4, /^pirate/, 1.0) - 0.1), 'PIRATE ?', () => jolly(0, -60, 0.9));
  else imgCard(740, 820, popScale(t, TC - 0.05), 'CHASSEUR !', () => wildBull(t, 30, 30, 0.42, 0));
  if (t > TC) stampText(t, TC, 540, 330, 'AU DÉPART…', 560, '#1f6fd1');
};
SH.bresil = (t, lt) => { // le mot vient du Brésil (Tupis)
  abCam(540, 960, 1.0); campScene(t, { noPalms: true });
  parchMap(t, 540, 960, 1.15, 'bresil', popScale(t, LINES[5].a));
  const TT = wordT(5, /^Tupis/, 2.0);
  if (t > TT - 0.1) { const k = popScale(t, TT - 0.1); ctx.save(); ctx.translate(800, 860); ctx.scale(k * 0.45, k * 0.45); boucan(t, 0, 0, 1, { meats: 3 }); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'BRÉSIL', 'chez les Tupis', t, LINES[5].a + 0.1);
};
SH.gril = (t, lt) => { // le boucan = gril de bois pour fumer la viande
  abCam(540, 1060, 1.05); campScene(t);
  boucan(t, 540, 1560, 1.35, { smoke: 1.2 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'LE BOUCAN', 'un gril en bois (mot tupi)', t, wordT(5, /^boucan/, 3.0) - 0.08);
  abTitle('POUR FUMER LA VIANDE', '#FFD93B', 540, 640, 78, t, wordT(5, /^fumer/, 4.6) - 0.1, LEND(5) + 0.3);
};
SH.coco2 = (t, lt) => { // Coco : moi, on me boucane pas !
  abCam(540, 960, 1.0); campScene(t);
  boucan(t, 280, 1560, 0.85);
  const u = clamp((t - wordT(6, /^boucane/, 1.2)) / 0.5, 0, 1);
  drawCocoTalk(t, lerp(720, 860, easeOut(u)), 1060 - Math.sin(u * Math.PI) * 80, 1.4, npcMouth('coco', t)[0]);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(6, /^boucane/, 1.2) - 0.05, 470, 520, 'NON MERCI !', 520);
};
SH.island = (t, lt) => { // XVIIe siècle, Saint-Domingue
  abCam(540, 960, 1.0); campScene(t, { noPalms: true });
  parchMap(t, 540, 980, 1.15, 'hispaniola', popScale(t, LINES[7].a));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'SAINT-DOMINGUE', 'XVIIe siècle', t, LINES[7].a + 0.1);
  if (t > wordT(7, /^Domingue|^Saint/, 1.8) + 0.4) caption('LA TORTUE', '#FFFFFF', 400, 640, 50, popScale(t, wordT(7, /^Saint/, 1.8) + 0.4), 1);
};
SH.herd = (t, lt) => { // des bœufs et des cochons en liberté
  abCam(540, 1000, 1.0); campScene(t);
  const TB = wordT(7, /^bœufs/, 3.0), TC = wordT(7, /^cochons/, 3.6);
  [[820, 1500, 0.8], [300, 1620, 0.9]].forEach(([x, y, s], i) => { const k = popScale(t, TB - 0.1 + i * 0.25); if (k > 0) wildBull(t * 0.3 + i, x - (t - TB) * 40, y, s * k, 0.15); });
  [[620, 1760, 0.8], [140, 1450, 0.6]].forEach(([x, y, s], i) => { const k = popScale(t, TC - 0.1 + i * 0.2); if (k > 0) wildPig(t * 0.4 + i, x + (t - TC) * 50, y, s * k, 0.2, true); });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('EN LIBERTÉ !', '#FFD93B', 540, 420, 110, t, wordT(7, /^liberté/, 4.3) - 0.1, LEND(7) + 0.3);
};
SH.spain = (t, lt) => { // amenées par les Espagnols, redevenues sauvages
  abCam(540, 1000, 1.0); campScene(t, { ship: 'corsair', shipX: 140, shipS: 0.55 });
  burgundyFlag(t, 140, 1560, 1.0);
  const TS = wordT(8, /^sauvages/, 2.6), wild = t > TS - 0.05;
  wildBull(t, 700 - (t - LINES[8].a) * 30, 1560, 1.0, wild ? 0.5 : 0.1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'BÊTES ESPAGNOLES', '', t, LINES[8].a + 0.1);
  if (wild) stampText(t, TS - 0.05, 560, 600, 'SAUVAGES !', 520);
};
SH.hunters = (t, lt) => { // les Français chassent et fument : les boucaniers !
  abCam(540, 1000, 1.0); campScene(t);
  boucan(t, 680, 1560, 1.0, { smoke: 1.2 });
  const TB = wordT(9, /^boucaniers/, 4.2);
  bob(t, 250, 1160, 0.72, t > TB ? UP : HOLD, t > TB ? 'happy' : 'smug');
  if (t < TB) { const [hx, hy] = HAND(250, 1160, 0.72, HOLD); meatStick(t, hx + 50, hy, 0.72, -0.1, 1); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'CHASSER + FUMER', '', t, LINES[9].a + 0.1);
  stampText(t, TB - 0.05, 540, 560, 'LES BOUCANIERS !', 760);
};
SH.trade = (t, lt) => { // ils vendent viande et peaux aux navires
  abCam(540, 1000, 1.0); campScene(t, { ship: 'innocent', shipX: 300, shipS: 0.7, noPalms: true });
  bundle(300, 1520, 1.0); bundle(420, 1600, 0.9); hide(700, 1500, 1.0, 0.1); hide(860, 1620, 0.8, -0.2);
  const TV = wordT(10, /^vendent/, 0.6);
  if (t > TV) coinRain(t, TV, 1.6, 14);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('VIANDE + PEAUX', '#FFD93B', 540, 420, 100, t, TV - 0.1, LEND(10) + 0.3);
};
SH.chase = (t, lt) => { // les Espagnols les traquent
  abCam(540, 1000, 1.0); campScene(t);
  const TT = wordT(11, /^traquent/, 1.6);
  for (let i = 0; i < 3; i++) spaniard(t, 1250 - (t - LINES[11].a) * 160 + i * 190, 1300 + (i % 2) * 30, 0.9, 1);
  bob(t, 300 - Math.max(0, t - TT) * 120, 1160, 0.7, NERVOUS, 'shock');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, TT - 0.05, 540, 420, 'TRAQUÉS !', 480);
};
SH.sea = (t, lt) => { // ils prennent la mer et deviennent pirates
  const TP = wordT(11, /^pirates/, 4.6);
  abCam(540, 1000, 1.0); abSky(t, 0, 1180); abSea(t, 1180, 60);
  drawShip(lerp(120, 260, clamp((t - LINES[11].a - 2.4) / 3, 0, 1)), 1220, 1.4, t, { flag: 'pirate', label: 'BOUCANIERS' });
  if (t > TP) { const k = popScale(t, TP - 0.05); ctx.save(); ctx.translate(820, 640); ctx.scale(k, k); jolly(0, 0, 1.1); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'EN MER !', '', t, wordT(11, /^mer/, 3.2) - 0.1);
  stampText(t, TP - 0.05, 540, 1560, 'PIRATES !', 460);
};
SH.english = (t, lt) => { // même les Anglais : buccaneer
  abCam(540, 960, 1.0); campScene(t, { ship: 'innocent', shipX: 640, shipS: 0.5 });
  bob(t, 300, 1120, 0.78, POINT_R, 'smug');
  const k = popScale(t, wordT(12, /^Anglais/, 0.7) - 0.1);
  if (k > 0) { ctx.save(); ctx.translate(800, 980); ctx.scale(k, k); rr(-180, -120, 360, 240, 10); fs('#ffffff', OUT, 7); ctx.fillStyle = '#c8202e'; ctx.fillRect(-180, -26, 360, 52); ctx.fillRect(-26, -120, 52, 240); rr(-180, -120, 360, 240, 10); fs(null, OUT, 7); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('« BUCCANEER »', '#FFD93B', 540, 560, 110, t, wordT(12, /^buccaneer/, 1.4) - 0.1, LEND(12) + 0.3);
};
SH.noise = (t, lt) => { // Coco : et faire du boucan ?
  const TB = wordT(13, /^boucan/, 1.4), [sx, sy] = abShake(t, TB, 12, 0.6);
  abCam(540, 960, 1.0, sx, sy); campScene(t);
  drawCocoTalk(t, 760, 1120, 1.3, npcMouth('coco', t)[0]);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t > TB - 0.1) noiseBurst(t, 420, 620, popScale(t, TB - 0.1) * 0.85, 'BOUCAN !');
};
SH.debate = (t, lt) => { // les savants se disputent encore
  abCam(540, 960, 1.0); campScene(t);
  bob(t, 540, 1150, 0.8, SHRUG, 'curious');
  qmarks(t, 540, 560, 1.0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'ORIGINE DISCUTÉE', '', t, wordT(14, /^savants/, 0.5) - 0.1);
};
SH.verdict = (t, lt) => { // verdict : le pirate est né d'un barbecue
  abCam(540, 960, 1.0); campScene(t);
  boucan(t, 820, 1560, 0.8);
  const TR = wordT(15, /^barbecue/, 2.0);
  bob(t, 330, 1080, 0.9, HOLD, t > TR ? 'smug' : 'serious');
  const [hx, hy] = HAND(330, 1080, 0.9, HOLD); meatStick(t, hx + 60, hy, 0.9, -0.1, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < TR) stampText(t, LINES[15].a + 0.1, 540, 420, 'MON VERDICT', 600);
  abTitle("NÉ D'UN BARBECUE !", '#FF4B4B', 540, 420, 92, t, TR - 0.1, LEND(15) + 0.2);
};
SH.comment = (t, lt) => { // chasseur ou pirate ? (1 mot)
  abCam(540, 960, 1.0); campScene(t);
  bob(t, 540, 1180, 0.72, SHRUG, 'curious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const TA = wordT(16, /^chasseur/, 1.2), TB = wordT(16, /^pirate/, 1.8), TC = wordT(16, /^mot/, 2.5);
  imgCard(285, 700, popScale(t, TA - 0.05), 'CHASSEUR', () => wildBull(t, 30, 40, 0.42, 0));
  imgCard(795, 700, popScale(t, TB - 0.05), 'PIRATE', () => jolly(0, -60, 0.9));
  abTitle('OU', '#FFFFFF', 540, 700, 90, t, TB - 0.05, LEND(16) + 0.3);
  abTitle('EN 1 MOT !', '#FFD93B', 540, 330, 110, t, TC - 0.1, LEND(16) + 0.3);
};
SH.share = (t, lt) => { // envoie ça à un pote
  abCam(540, 960, 1.0); campScene(t);
  bob(t, 330, 1000, 0.9, THROW, 'happy');
  const u = clamp((lt - 0.4) / 1.2, 0, 1); if (u > 0) { const x = lerp(560, 1250, u), y = 720 - Math.sin(u * Math.PI) * 160; paperPlane(x, y, 1.2, -0.25 + u * 0.4); smoke(t, x - 60, y, 0.3, 3, 0.7); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(17, /^pote/, 0.9), 600, 440, 'ENVOIE À UN POTE !', 760, '#1f6fd1');
};
SH.cta = (t, lt) => { // abonne-toi
  abCam(540, 1000, 1.0 + 0.015 * lt); campScene(t);
  boucan(t, 860, 1560, 0.7);
  bob(t, 480, 1000, 0.95, WAVE(t), 'happy');
  drawCocoTalk(t, 880, 1180, 0.6, npcMouth('coco', t)[0]);
};
const SHOTDEF = [['hook', 0, -99], ['coco', 1, -0.1], ['bull', 2, -0.1], ['question', 3, -0.1], ['today', 4, -0.1], ['bresil', 5, -0.1], ['gril', 5, 'boucan'],
  ['coco2', 6, -0.1], ['island', 7, -0.1], ['herd', 7, 'bœufs'], ['spain', 8, -0.1], ['hunters', 9, -0.1], ['trade', 10, -0.1], ['chase', 11, -0.1], ['sea', 11, 'mer'],
  ['english', 12, -0.1], ['noise', 13, -0.1], ['debate', 14, -0.1], ['verdict', 15, -0.1], ['comment', 16, -0.1], ['share', 17, -0.1], ['cta', 18, -0.1]];
const BC_SHOTS = SHOTDEF.map(([n, i, o]) => [n, Math.max(0, typeof o === 'string' ? wordT(i, new RegExp('^' + o), 1.5) - 0.08 : LINES[i].a + o)]);
function bcFrame(t) {
  let i = BC_SHOTS.length - 1; while (i > 0 && t < BC_SHOTS[i][1]) i--;
  const [name, a] = BC_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  boxCard([["D'OÙ VIENT « BOUCANIER » ?", '#FFD93B', 62]], t, -99, 2.5, 'Énigme pirate n°10');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[18].a + 1.2, 99, 'Pose ta question en commentaire !');
  drawSubs(t);
  if (t > BC_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (BC_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
// bruitages calés sur les plans et les répliques -> window.BC_SFX
window.BC_SFX = (function () {
  const E = [], A = i => LINES[i].a, add = (k, t, g) => E.push([k, +Math.max(0, t).toFixed(3), g]);
  BC_SHOTS.slice(1).forEach(([n, t]) => add('whoosh', t, 0.13));
  add('thudbig', 0, 0.15); add('fwoosh', HOOK_POP - 0.03, 0.3); add('pop', HOOK_POP, 0.35); add('crackle', 0.1, 0.12);
  add('cough', wordT(1, /^fumée/, 0.8), 0.18); add('squawk', A(1) + 0.05, 0.12); add('crackle', A(1), 0.08);
  const TT = wordT(2, /^taureau/, 0.9); [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72].forEach(d => add('thud', TT - 0.25 + d, 0.22)); add('boing', TT, 0.14); add('thudbig', TT + 0.25, 0.2); add('whiz', TT + 0.2, 0.12);
  add('ding', A(3) + 0.05, 0.12);
  add('pop', wordT(4, /^pirate/, 1.0) - 0.1, 0.14); add('thudbig', wordT(4, /^chasseur/, 3.0) - 0.05, 0.2);
  add('pop', A(5), 0.12); add('pop', wordT(5, /^Tupis/, 2.0) - 0.1, 0.14); add('crackle4', wordT(5, /^boucan/, 3.0), 0.1);
  add('squawk', A(6) + 0.05, 0.1); add('boing', wordT(6, /^boucane/, 1.2), 0.14);
  add('pop', A(7), 0.12); [0, 0.25].forEach(d => add('pop', wordT(7, /^bœufs/, 3.0) - 0.1 + d, 0.12)); [0, 0.2].forEach(d => add('poplow', wordT(7, /^cochons/, 3.6) - 0.1 + d, 0.14)); add('ding', wordT(7, /^liberté/, 4.3), 0.12);
  add('pop', A(8) + 0.1, 0.12); add('thudbig', wordT(8, /^sauvages/, 2.6) - 0.05, 0.2);
  add('crackle4', A(9), 0.1); add('thudbig', wordT(9, /^boucaniers/, 4.2) - 0.05, 0.22); add('cheer', wordT(9, /^boucaniers/, 4.2), 0.05);
  add('clink', wordT(10, /^vendent/, 0.6), 0.18); add('clink', wordT(10, /^vendent/, 0.6) + 0.3, 0.15);
  [0, 0.3, 0.6, 0.9, 1.2].forEach(d => add('step', A(11) + 0.2 + d, 0.15)); add('thudbig', wordT(11, /^traquent/, 1.6) - 0.05, 0.18);
  add('splash', wordT(11, /^mer/, 3.2), 0.12); add('thudbig', wordT(11, /^pirates/, 4.6) - 0.05, 0.2);
  add('ding', A(12) + 0.05, 0.12); add('pop', wordT(12, /^Anglais/, 0.7) - 0.1, 0.14); add('trombone', wordT(12, /^buccaneer/, 1.4), 0.08);
  add('squawk', A(13) + 0.05, 0.1); add('clang', wordT(13, /^boucan/, 1.4), 0.14);
  add('boing', wordT(14, /^savants/, 0.5), 0.12);
  add('thudbig', A(15) + 0.1, 0.2); add('fwoosh', wordT(15, /^barbecue/, 2.0) - 0.1, 0.18);
  add('pop', wordT(16, /^chasseur/, 1.2) - 0.05, 0.16); add('pop', wordT(16, /^pirate/, 1.8) - 0.05, 0.16); add('ding', wordT(16, /^mot/, 2.5) - 0.1, 0.15);
  add('toss', A(17) + 0.4, 0.16); add('thudbig', wordT(17, /^pote/, 0.9), 0.18);
  add('squawk', A(18) + 0.3, 0.08); add('ding', A(18) + 1.2, 0.18); add('cheer', LEND(18) + 0.1, 0.07);
  [6, 25, 44].forEach(t => add('gull', t, 0.04));
  return { total: BC_TOTAL, off: 0, events: E, music: { from: 0, to: BC_TOTAL - 0.4, bpm: 108, gain: 0.035 } };
})();
