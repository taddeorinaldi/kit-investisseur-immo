// ================= « Pourquoi dit-on avoir le cerveau en compote ? » (Énigme pirate n°8) : script, sous-titres, plans =================
// who : bob | coco
const LINES = [
  { who: 'bob', d: 2.0, text: "Ta compote, c'était du pigeon !", keys: ['compote', 'pigeon'] },
  { who: 'coco', d: 2.1, text: 'Croâ ! Moi, je suis pas un pigeon !', keys: ['pigeon'] },
  { who: 'bob', d: 3.9, text: "Une abonnée m'a demandé : pourquoi on dit avoir le cerveau en compote ?", keys: ['abonnée', 'cerveau', 'compote'] },
  { who: 'bob', d: 3.2, text: "Tu le dis quand t'es crevé… mais tu sais ce que tu dis vraiment ?", keys: ['crevé', 'vraiment'] },
  { who: 'bob', d: 6.4, text: 'Le mot compote a plus de 900 ans. Il vient du latin composita : un plat composé de plein de choses.', keys: ['900', 'composita', 'composé'] },
  { who: 'bob', d: 3.6, text: "Et au début, pas de pommes ! La compote, c'était de la viande.", keys: ['pommes', 'viande'] },
  { who: 'bob', d: 8.0, text: 'Des pigeons, mijotés des heures avec du lard et des épices… si longtemps que la viande tombait en morceaux. Écrasée. En bouillie.', keys: ['pigeons', 'heures', 'lard', 'épices', 'bouillie'] },
  { who: 'coco', d: 1.8, text: 'Croâ ! Pauvres pigeons !', keys: ['pigeons'] },
  { who: 'bob', d: 4.1, text: 'Alors en compote, ça veut dire : tout écrasé, tout cabossé.', keys: ['écrasé', 'cabossé'] },
  { who: 'bob', d: 3.0, text: "Même Voltaire se plaignait d'avoir les yeux en compote !", keys: ['Voltaire', 'yeux'] },
  { who: 'bob', d: 5.0, text: "Le cerveau en compote, c'est pareil : une tête qui a trop mijoté… et qui ne pense plus droit.", keys: ['cerveau', 'mijoté', 'droit'] },
  { who: 'bob', d: 4.2, text: 'Puis la compote est devenue sucrée, avec des fruits… mais le mot est resté.', keys: ['sucrée', 'fruits', 'resté'] },
  { who: 'bob', d: 3.6, text: "Mon verdict ? Ton cerveau en compote, c'est un pigeon trop cuit !", keys: ['verdict', 'pigeon', 'cuit'] },
  { who: 'bob', d: 4.1, text: 'Et toi, ce soir : plutôt compote ou purée ? Réponds en un mot !', keys: ['compote', 'purée', 'mot'] },
  { who: 'bob', d: 2.3, text: 'Envoie ça à un pote qui a le cerveau en compote !', keys: ['pote'] },
  { who: 'bob', d: 3.5, text: 'Abonne-toi, moussaillon, et pose-moi ta question pour la prochaine énigme !', keys: ['Abonne-toi', 'question'] },
];
// minutage : réel (window.CC_T, produit par pn_build.py) ou estimé
(function () {
  if (window.CC_T) { CC_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = CC_T.words; return; }
  let t = 0.08; LINES.forEach((L, i) => { if (i) t += 0.18; L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const CC_TOTAL = window.CC_T ? CC_T.total : +(LEND(LINES.length - 1) + 2.2).toFixed(2);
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
function cocoHat(x, y, s) { /* Coco sans accessoire dans cet épisode */ }
const SH = {};
const HOOK_POP = 0.18;   // le couvercle saute, le pigeon jaillit
SH.hook = (t, lt) => { // 1re image : gros plan Bob, bocal de compote d'où jaillit un pigeon (POP)
  const z = lerp(2.0, 1.65, easeOut(lt / 0.45)); const [sx, sy] = abShake(lt, HOOK_POP, 14, 0.3);
  abCam(560, 860, z, sx, sy); galley(t, { noStove: true });
  bob(t, 450, 1010, 1.0, pz([[-140, -125], [-190, -265]], [[150, 70], [230, 40]]), 'shock');
  const u = clamp((t - HOOK_POP) / 0.3, 0, 1);
  if (t > HOOK_POP) pigeon(t, 700 + 20 * u, lerp(1000, 790, backOut(u)), 0.85, { flap: true, mood: 'angry' });
  jar(690, 1150, 0.95, '#f2a33a', 'COMPOTE', t > HOOK_POP);
  if (t > HOOK_POP) { const v = clamp((t - HOOK_POP) / 0.6, 0, 1); ctx.save(); ctx.translate(690 + 160 * v, 930 - 380 * v + 300 * v * v); ctx.rotate(v * 8); rr(-76, -20, 152, 40, 10); fs('#d3202b', OUT, 5); ctx.restore(); }
  abFlash(700, 960, t, HOOK_POP, 1.0);
  for (let i = 0; i < 6; i++) { const v = clamp((t - HOOK_POP - 0.05) / 0.8, 0, 1); if (v > 0 && v < 1) { const a = i * 1.1 + 0.4; ctx.save(); ctx.globalAlpha = 1 - v; ctx.translate(700 + Math.cos(a) * 200 * v, 880 - Math.sin(a) * 150 * v + 200 * v * v); ctx.rotate(a + v * 4); ellipse(0, 0, 26, 10, 0, '#c2c9d6', OUT, 3); ctx.restore(); } }
};
SH.hook2 = (t, lt) => { // plan large : le pigeon vole dans la cambuse
  abCam(540, 1000, 1.06 + 0.02 * lt); galley(t);
  bob(t, 470, 1000, 0.92, SHRUG, 'shock');
  const a = lt * 3.2; pigeon(t, 560 + Math.cos(a) * 300, 640 + Math.sin(a * 2) * 70, 0.7, { flap: true, mood: 'angry', flip: Math.sin(a) > 0 });
  jar(820, 1500, 0.8, '#f2a33a', 'COMPOTE', true);
};
SH.coco = (t, lt) => { // Coco vexé : « Je suis pas un pigeon ! »
  abCam(540, 960, 1.0); galley(t, { noStove: true });
  pigeon(t, 230, 1180, 1.0, { mood: 'angry' });
  drawCocoTalk(t, 680, 1080, 1.6, npcMouth('coco', t)[0]);
};
SH.question = (t, lt) => { // la question d'une abonnée
  abCam(540, 960, 1.0); galley(t);
  bob(t, 300, 1080, 0.8, POINT_UP, 'curious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle("QUESTION D'UNE ABONNÉE", '#FFD93B', 540, 290, 72, t, LINES[2].a + 0.05, LEND(2) + 0.2);
  chatBubble(600, 640, 860, [['Pourquoi on dit'], ['« avoir le cerveau'], ['en compote » ?', '#d3202b']], t, wordT(2, /^pourquoi/, 1.2) - 0.1);
};
SH.tired = (t, lt) => { // « Tu le dis quand t'es crevé… »
  abCam(540, 900, 1.4 - 0.05 * lt); galley(t, { noStove: true });
  bob(t, 540, 1000, 1.0, NERVOUS, 'worried');
  brain(t, 760, 560 + Math.sin(t * 3) * 10, 0.55, { face: true, mush: true });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('?', '#FFD93B', 860, 600, 260, t, wordT(3, /^vraiment/, 2.6), LEND(3) + 0.3);
};
SH.latin = (t, lt) => { // compote : plus de 900 ans, du latin composita
  abCam(540, 960, 1.0); galley(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(40,25,10,.35)'; ctx.fillRect(0, 0, 1080, 1920);
  const TL = wordT(4, /^latin/, 3.0);
  sign(540, 330, 'PLUS DE 900 ANS', 'XIe SIÈCLE', t, wordT(4, /^900/, 1.2) - 0.1);
  if (t > TL - 0.1) scroll(540, 900, 820, 520, (t - TL + 0.1) / 0.5, [['LATIN', 64, '#8b1a1a', -150], ['COMPOSITA', 110, '#3a2a1a', -40], ['« MÉLANGE »', 56, '#3a2a1a', 80]], t);
  else bob(t, 540, 1030, 0.9, EXPLAIN, 'smug');
};
SH.dish = (t, lt) => { // un plat composé de plein de choses
  abCam(540, 1000, 1.0); galley(t, { noStove: true, noShelf: true });
  pot(t, 540, 1480, 1.7);
  [['drum', 0.0], ['apple', 0.35], ['lard', 0.7], ['spice', 1.0]].forEach(([k, d], i) => {
    const u = clamp((lt - d) / 0.5, 0, 1); if (u <= 0 || u >= 1) return;
    const x = lerp(i % 2 ? 980 : 100, 540, u), y = lerp(500, 1180, u) - Math.sin(u * Math.PI) * 300;
    if (k === 'drum') drumstick(x, y, 0.8, u * 5); else if (k === 'apple') apple(x, y, 0.9); else if (k === 'lard') lard(x, y, 0.9); else spiceJar(x, y, 1.1, '#e0ad2e');
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0); abTitle('UN PLAT COMPOSÉ', '#FFD93B', 540, 420, 100, t, wordT(4, /^plat/, 4.4) - 0.05, LEND(4) + 0.2);
};
SH.meat = (t, lt) => { // pas de pommes… de la viande !
  abCam(540, 960, 1.0); galley(t);
  const TV = wordT(5, /^viande/, 3.0);
  bob(t, 540, 1000, 0.92, t > TV ? EXPLAIN : SHRUG, t > TV ? 'smug' : 'shock');
  apple(860, 760, 1.3); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); stampX(t, wordT(5, /^pommes/, 1.2), 860, 760, 120); ctx.restore();
  if (t > TV) { const k = popScale(t, TV - 0.05); ctx.save(); ctx.translate(220, 760); ctx.scale(k, k); drumstick(0, 0, 1.4, -0.4); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); stampText(t, TV - 0.05, 540, 400, 'DE LA VIANDE !', 600);
};
SH.pigeons = (t, lt) => { // des pigeons mijotés des heures
  abCam(540, 1000, 1.0); castleKitchen(t);
  fireBlaze(540, 1490, 0.9, t, 1);
  const TE = wordT(6, /^morceaux/, 6.2);
  if (t < TE) pigeon(t, 540, 1080 + Math.sin(t * 5) * 8, 0.85, { mood: 'angry', noLegs: true, steam: true });
  pot(t, 540, 1420, 1.5, { soup: '#c98a4a', bubble: '#e0a86a' });
  if (t >= TE) { const u = clamp((t - TE) / 0.6, 0, 1); pigeon(t, lerp(540, 880, u), lerp(1080, 1380, u) - Math.sin(u * Math.PI) * 380, 0.8, { flap: u < 1, dizzy: true }); }
  const TL = wordT(6, /^lard/, 3.6), TS = wordT(6, /^épices/, 4.2);
  [[TL, 'lard'], [TS, 'spice']].forEach(([t0, k], i) => { const u = clamp((t - t0 + 0.3) / 0.45, 0, 1); if (u <= 0 || u >= 1) return; const x = lerp(i ? 960 : 120, 540, u), y = lerp(700, 1220, u) - Math.sin(u * Math.PI) * 260; if (k === 'lard') lard(x, y, 0.9); else spiceJar(x, y, 1.1, '#c8553b'); });
  hourglass(170, 470, 0.9, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('DES HEURES !', '#FFD93B', 640, 360, 100, t, wordT(6, /^heures/, 2.0) - 0.1, TL - 0.2);
};
SH.mush = (t, lt) => { // « Écrasée. En bouillie. »
  const [sx, sy] = abShake(lt, 0.02, 12, 0.25);
  abCam(540, 1180, 1.6, sx, sy); castleKitchen(t); fireBlaze(540, 1490, 0.9, t, 1);
  pot(t, 540, 1420, 1.5, { soup: '#a8703a', bubble: '#c98a4a' });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(6, /^Écrasée/, 7.0), 540, 460, 'ÉCRASÉE !', 520);
  abTitle('EN BOUILLIE !', '#FFD93B', 540, 700, 110, t, wordT(6, /^bouillie/, 7.6) - 0.1, LEND(6) + 0.2);
};
SH.coco2 = (t, lt) => { // Coco : « Pauvres pigeons ! »
  abCam(540, 960, 1.0); castleKitchen(t);
  pigeon(t, 260, 1380, 0.95, { dizzy: true });
  drawCocoTalk(t, 700, 1060, 1.45, npcMouth('coco', t)[0]);
};
const CAB = () => wordT(8, /^cabossé/, 3.4);
SH.meaning = (t, lt) => { // en compote = écrasé, cabossé
  abCam(540, 960, 1.0); galley(t, { noPots: true });
  const T = CAB(), u = clamp((t - (T - 0.3)) / 0.3, 0, 1), hit = t > T;
  bob(t, 540, 1000, 0.92, hit ? NERVOUS : EXPLAIN, hit ? 'shock' : 'smug', { santa: false });
  if (u > 0) { // une casserole tombe du plafond et se cabosse sur son chapeau
    const y = lerp(-100, 1000 - 0.92 * 330, u * u);
    ctx.save(); ctx.translate(540, y); ctx.scale(hit ? 1.25 : 1, hit ? 0.7 : 1);
    ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(-120, -110, 0, -120); ctx.quadraticCurveTo(120, -110, 110, 0); ctx.closePath(); fs('#e08a4a', OUT, 6);
    if (hit) { line(-40, -100, -10, -60, OUT, 5); line(30, -110, 50, -70, OUT, 5); }
    rr(100, -40, 150, 26, 10); fs('#8c5a2b', OUT, 4); ctx.restore();
    if (hit) for (let k = 0; k < 3; k++) { const a = t * 6 + k * 2.1; star(540 + Math.cos(a) * 150, 620 + Math.sin(a) * 30, 22); }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'EN COMPOTE =', 'ÉCRASÉ, CABOSSÉ', t, LINES[8].a + 0.1);
  stampText(t, T, 540, 1330, 'CABOSSÉ !', 480);
};
SH.voltaire = (t, lt) => { // Voltaire et ses yeux en compote
  abCam(540, 960, 1.0); study(t);
  const TY = wordT(9, /^yeux/, 2.2);
  drawNPC(t, 'voltaire', { x: 520, y: 1560 - 566 * 0.95, s: 0.95, m: 0, still: true, mood: t > TY ? 'worried' : 'normal', puffy: t > TY, arms: { L: [[-110, 90], [-60, 210]], R: [[120, 60], [190, 180]] } });
  desk(t, 540, 1250);
  bob(t, 965, 1300, 0.5, pz([[-105, 95], [-122, 205]], [[105, 95], [122, 205]]), 'happy');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'VOLTAIRE', 'XVIIIe SIÈCLE', t, LINES[9].a + 0.05);
  abTitle('LES YEUX EN COMPOTE !', '#FFD93B', 540, 560, 84, t, TY - 0.05, LEND(9) + 0.2);
};
SH.brainpot = (t, lt) => { // un cerveau qui a trop mijoté
  abCam(540, 1000, 1.0); galley(t, { noStove: true });
  const TM = wordT(10, /^mijoté/, 2.8), TP = wordT(10, /^pense/, 4.0);
  brain(t, 600, 985 + (t > TM ? 20 : 0), 0.85, { face: true, mush: t > TM, spin: t > TP });
  stove(t, 600, 1500, 1.15);
  bob(t, 200, 1150, 0.62, EXPLAIN, t > TP ? 'smug' : 'happy');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('TROP MIJOTÉ !', '#FFD93B', 540, 380, 110, t, TM - 0.05, TP - 0.1);
  abTitle('PLUS DROIT !', '#FFFFFF', 540, 380, 110, t, TP, LEND(10) + 0.2);
};
SH.fruits = (t, lt) => { // puis la compote devient sucrée
  abCam(540, 960, 1.0); galley(t, { noStove: true });
  const TF = wordT(11, /^fruits/, 2.0), TR = wordT(11, /^resté/, 3.6);
  const k = popScale(t, LINES[11].a + 0.1); ctx.save(); ctx.translate(540, 1420); ctx.scale(k, k); jar(0, 0, 1.7, '#f2a33a', 'COMPOTE'); ctx.restore();
  [[200, 820, '#e2343b'], [880, 800, '#8fbf3f'], [300, 1150, '#f2c94c'], [800, 1180, '#e2343b']].forEach(([x, y, c], i) => { const kk = popScale(t, TF + i * 0.12, 0.3); if (kk > 0) apple(x, y + Math.sin(t * 3 + i) * 10, 0.9 * kk, c); });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'PLUS TARD', 'SUCRÉE, AVEC DES FRUITS', t, wordT(11, /^sucrée/, 1.4) - 0.1);
  stampText(t, TR - 0.1, 540, 560, 'LE MOT EST RESTÉ !', 700, '#1f6fd1');
};
SH.verdict = (t, lt) => { // verdict : un pigeon trop cuit
  abCam(540, 960, 1.0); galley(t);
  const TT = wordT(12, /^Ton$/, 1.2), TC = wordT(12, /^pigeon/, 2.4);
  bob(t, t > TT ? 400 : 540, 1000, 0.92, t > TT ? POINT_R : POINT_UP, t > TT ? 'smug' : 'serious');
  if (t > TC - 0.1) { const k = popScale(t, TC - 0.1); ctx.save(); ctx.translate(830, 1050); ctx.scale(k, k); pigeon(t, 0, 0, 1.1, { dizzy: true, steam: true }); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < TT) stampText(t, LINES[12].a + 0.1, 540, 450, 'MON VERDICT', 600);
  abTitle('TROP CUIT !', '#FFD93B', 760, 560, 110, t, wordT(12, /^trop/, 2.8) - 0.05, LEND(12) + 0.2);
};
SH.comment = (t, lt) => { // compote ou purée ? (réponse en 1 mot)
  abCam(540, 960, 1.0); galley(t, { noStove: true });
  bob(t, 540, 1180, 0.72, SHRUG, 'curious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const TA = wordT(13, /^compote/, 1.6), TB = wordT(13, /^purée/, 2.2), TC = wordT(13, /^Réponds/, 2.6);
  imgCard(285, 700, popScale(t, TA - 0.05), 'COMPOTE', () => jar(0, 90, 1.25, '#f2a33a'));
  imgCard(795, 700, popScale(t, TB - 0.05), 'PURÉE', () => mash(0, -20, 1.2));
  abTitle('OU', '#FFFFFF', 540, 700, 90, t, TB - 0.05, LEND(13) + 0.3);
  abTitle('EN 1 MOT !', '#FFD93B', 540, 330, 110, t, TC - 0.1, LEND(13) + 0.3);
};
SH.share = (t, lt) => { // envoie ça à un pote
  abCam(540, 960, 1.0); galley(t);
  bob(t, 330, 1000, 0.9, THROW, 'happy');
  const u = clamp((lt - 0.4) / 1.2, 0, 1); if (u > 0) paperPlane(lerp(560, 1250, u), 720 - Math.sin(u * Math.PI) * 160, 1.2, -0.25 + u * 0.4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(14, /^pote/, 0.9), 600, 440, 'ENVOIE À UN POTE !', 760, '#1f6fd1');
};
SH.cta = (t, lt) => { // abonne-toi + pose ta question
  abCam(540, 1000, 1.0 + 0.015 * lt); galley(t);
  bob(t, 540, 1000, 0.95, WAVE(t), 'happy');
  const u = clamp(lt / 3.0, 0, 1); if (u < 1) { const x = lerp(-200, 1300, u), y = 760 - Math.sin(u * Math.PI) * 120; pigeon(t, x, y, 0.6, { flap: true }); ctx.save(); ctx.translate(x - 10, y + 70); rr(-50, -32, 100, 64, 6); fs('#ffffff', OUT, 4); ctx.fillStyle = '#d3202b'; ctx.font = '900 44px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 2); ctx.restore(); }
};
const SHOTDEF = [['hook', 0, -99], ['hook2', 0, 0.95], ['coco', 1, -0.1], ['question', 2, -0.1], ['tired', 3, -0.1], ['latin', 4, -0.1], ['dish', 4, 'plat'],
  ['meat', 5, -0.1], ['pigeons', 6, -0.1], ['mush', 6, 'Écrasée'], ['coco2', 7, -0.1], ['meaning', 8, -0.1], ['voltaire', 9, -0.1], ['brainpot', 10, -0.1],
  ['fruits', 11, -0.1], ['verdict', 12, -0.1], ['comment', 13, -0.1], ['share', 14, -0.1], ['cta', 15, -0.1]];
const CC_SHOTS = SHOTDEF.map(([n, i, o]) => [n, Math.max(0, typeof o === 'string' ? wordT(i, new RegExp('^' + o), 1.5) - 0.08 : LINES[i].a + o)]);
function ccFrame(t) {
  let i = CC_SHOTS.length - 1; while (i > 0 && t < CC_SHOTS[i][1]) i--;
  const [name, a] = CC_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  boxCard([['LE CERVEAU EN COMPOTE ?', '#FFD93B', 70]], t, -99, 2.5, 'Énigme pirate n°8');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[15].a + 1.2, 99, 'Pose ta question en commentaire !');
  drawSubs(t);
  if (t > CC_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (CC_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
// bruitages calés sur les plans et les répliques -> window.CC_SFX
window.CC_SFX = (function () {
  const E = [], A = i => LINES[i].a, add = (k, t, g) => E.push([k, +Math.max(0, t).toFixed(3), g]);
  CC_SHOTS.slice(1).forEach(([n, t]) => add('whoosh', t, 0.13));
  add('thudbig', 0, 0.15); add('pop', HOOK_POP, 0.35); add('boing', HOOK_POP + 0.05, 0.14); add('flutter', HOOK_POP + 0.1, 0.25); add('flutter', 1.1, 0.18);
  add('squawk', A(1) + 0.05, 0.12); add('ding', A(2) + 0.05, 0.12); add('pop', wordT(2, /^pourquoi/, 1.2) - 0.1, 0.16);
  add('boing', wordT(3, /^vraiment/, 2.6), 0.12);
  add('pop', wordT(4, /^900/, 1.2) - 0.1, 0.14); add('scrape', wordT(4, /^latin/, 3.0) - 0.1, 0.12);
  ['plat', 'composé', 'plein', 'choses'].forEach((w, i) => add('splashs', wordT(4, /^plat/, 4.4) + 0.45 + i * 0.35, 0.07));
  add('thudbig', wordT(5, /^pommes/, 1.2), 0.22); add('pop', wordT(5, /^viande/, 3.0) - 0.05, 0.18);
  add('crackle4', A(6), 0.08); add('tick', wordT(6, /^heures/, 2.0), 0.2); add('tick', wordT(6, /^heures/, 2.0) + 0.25, 0.2);
  add('toss', wordT(6, /^lard/, 3.6) - 0.3, 0.14); add('splashs', wordT(6, /^lard/, 3.6) + 0.15, 0.08); add('toss', wordT(6, /^épices/, 4.2) - 0.3, 0.14); add('splashs', wordT(6, /^épices/, 4.2) + 0.15, 0.08);
  add('boing', wordT(6, /^morceaux/, 6.2), 0.14); add('flutter', wordT(6, /^morceaux/, 6.2) + 0.05, 0.16);
  add('thudbig', wordT(6, /^Écrasée/, 7.0), 0.22); add('splash', wordT(6, /^bouillie/, 7.6) - 0.05, 0.12);
  add('squawk', A(7) + 0.05, 0.1);
  add('ding', A(8) + 0.1, 0.12); add('whiz', CAB() - 0.3, 0.12); add('clang', CAB(), 0.3);
  add('pop', A(9) + 0.05, 0.12); add('trombone', wordT(9, /^yeux/, 2.2), 0.1);
  add('splashs', wordT(10, /^mijoté/, 2.8), 0.1); add('boing', wordT(10, /^pense/, 4.0), 0.14); add('sparkle', wordT(10, /^pense/, 4.0) + 0.1, 0.1);
  add('pop', A(11) + 0.1, 0.16); [0, 0.12, 0.24, 0.36].forEach(d => add('pop', wordT(11, /^fruits/, 2.0) + d, 0.1)); add('thudbig', wordT(11, /^resté/, 3.6) - 0.1, 0.18);
  add('thudbig', A(12) + 0.1, 0.2); add('pop', wordT(12, /^pigeon/, 2.4) - 0.1, 0.16); add('boing', wordT(12, /^trop/, 2.8), 0.12);
  add('pop', wordT(13, /^compote/, 1.6) - 0.05, 0.16); add('pop', wordT(13, /^purée/, 2.2) - 0.05, 0.16); add('ding', wordT(13, /^Réponds/, 2.6) - 0.1, 0.15);
  add('toss', A(14) + 0.4, 0.16); add('thudbig', wordT(14, /^pote/, 0.9), 0.18);
  add('flutter', A(15) + 0.2, 0.14); add('ding', A(15) + 1.2, 0.18); add('cheer', LEND(15) + 0.1, 0.07);
  [4, 20, 37, 52].forEach(t => add('gull', t, 0.04));
  return { total: CC_TOTAL, off: 0, events: E, music: { from: 0, to: CC_TOTAL - 0.4, bpm: 112, gain: 0.035 } };
})();
