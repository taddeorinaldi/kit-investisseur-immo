// ================= « Pourquoi un sapin à Noël ? » (Énigme pirate n°11) : script, sous-titres, plans =================
// Décor : la cour d'un château enneigé. who : bob | coco. Durées estimées en attendant la voix.
const LINES = [
  { who: 'bob', d: 1.9, text: 'Ton sapin était décoré de pommes !', keys: ['sapin', 'pommes'] },
  { who: 'coco', d: 2.6, text: "Croâ ! Une pomme m'est tombée sur le crâne !", keys: ['pomme', 'crâne'] },
  { who: 'bob', d: 1.6, text: 'Et brrr… voilà la neige !', keys: ['brrr', 'neige'] },
  { who: 'bob', d: 2.0, text: 'Alors, pourquoi un sapin à Noël ?', keys: ['sapin', 'Noël'] },
  { who: 'bob', d: 5.0, text: "Au Moyen Âge, le 24 décembre, on joue devant les églises l'histoire d'Adam et Ève.", keys: ['Moyen', 'Âge', '24', 'Adam', 'Ève'] },
  { who: 'bob', d: 4.3, text: "Sur scène, un arbre toujours vert, couvert de pommes : l'arbre du paradis !", keys: ['scène', 'vert', 'pommes', 'paradis'] },
  { who: 'bob', d: 3.0, text: "Beaucoup d'historiens y voient l'ancêtre de ton sapin.", keys: ['historiens', 'ancêtre'] },
  { who: 'bob', d: 6.4, text: 'En 1521, en Alsace, la ville de Sélestat paie des gardes pour surveiller ses sapins de Noël !', keys: ['1521', 'Sélestat', 'gardes'] },
  { who: 'coco', d: 1.8, text: 'Croâ ! Des voleurs de sapins ?', keys: ['voleurs'] },
  { who: 'bob', d: 5.6, text: 'En 1605, à Strasbourg, on y accroche des roses en papier, des pommes et des sucreries.', keys: ['1605', 'Strasbourg', 'roses', 'sucreries'] },
  { who: 'bob', d: 8.6, text: "Et les boules ? La légende dit qu'en 1858, une sécheresse prive les Vosges de pommes. Alors un verrier les souffle en verre !", keys: ['boules', 'légende', '1858', 'sécheresse', 'verrier', 'verre'] },
  { who: 'bob', d: 2.1, text: 'Jolie histoire… mais pas prouvée !', keys: ['prouvée'] },
  { who: 'bob', d: 3.2, text: 'Mon verdict ? Ton sapin est né sur une scène de théâtre !', keys: ['verdict', 'théâtre'] },
  { who: 'bob', d: 2.6, text: 'Et toi, ton sapin : vrai ou faux ? Un mot !', keys: ['vrai', 'faux', 'mot'] },
  { who: 'bob', d: 3.4, text: 'Envoie ça au pote qui a déjà sorti son sapin en novembre !', keys: ['pote', 'novembre'] },
  { who: 'bob', d: 4.3, text: 'Abonne-toi, moussaillon, et pose-moi ta question pour la prochaine énigme !', keys: ['Abonne-toi', 'question'] },
];
// minutage : réel (window.SA_T, produit par sa_build.py) ou estimé
(function () {
  if (window.SA_T) { SA_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = SA_T.words; return; }
  let t = 0.08; LINES.forEach((L, i) => { if (i) t += 0.18; L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const SA_TOTAL = window.SA_T ? SA_T.total : +(LEND(LINES.length - 1) + 2.2).toFixed(2);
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
const HOOK_POP = 0.15;   // trois pommes surgissent sur le sapin
const HAND = (x, y, s, P) => [x + P.R[1][0] * s, y + P.R[1][1] * s];
const HOLD = pz([[-105, 95], [-122, 205]], [[150, 40], [235, 10]]);
SH.hook = (t, lt) => { // 1re image : gros plan Bob devant le sapin, des pommes surgissent (POP)
  const z = lerp(1.85, 1.6, easeOut(lt / 0.45)); const [sx, sy] = abShake(lt, HOOK_POP, 12, 0.3);
  abCam(520, 880, z, sx, sy); castleSnow(t, { noSun: true });
  firTree(t, 720, 1300, 1.05, { snow: true, apples: 0 });
  [[600, 760], [760, 700], [820, 960]].forEach(([x, y], i) => { const k = popScale(t, HOOK_POP + i * 0.07, 0.25); apple(x, y, 1.5, k); abFlash(x, y, t, HOOK_POP + i * 0.07, 0.6); });
  bob(t, 330, 1000, 1.0, POINT_R, 'shock');
};
SH.coco = (t, lt) => { // une pomme tombe sur la tête de Coco
  abCam(540, 960, 1.0); castleSnow(t);
  firTree(t, 380, 1560, 1.1, { snow: true, apples: 6 });
  const TC = wordT(1, /^crâne/, 1.8), u = clamp((t - (TC - 0.45)) / 0.45, 0, 1);
  drawCocoTalk(t, 760, 1120, 1.3, npcMouth('coco', t)[0]);
  if (u < 1) apple(800, lerp(250, 800, u * u), 1.4, 1); else { apple(lerp(800, 960, clamp((t - TC) / 0.6, 0, 1)), lerp(800, 1500, clamp((t - TC) / 0.6, 0, 1)), 1.2, 1); dizzy(t, 800, 790, 1.2); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t > TC) stampText(t, TC, 540, 640, 'BONK !', 380);
};
SH.snow = (t, lt) => { // brrr : la neige de la branche tombe sur Bob
  const TN = wordT(2, /^neige/, 1.0), k = clamp((t - (TN - 0.35)) / 0.3, 0, 1), [sx, sy] = abShake(t, TN - 0.05, 10, 0.3);
  abCam(540, 960, 1.0, sx, sy); castleSnow(t);
  firTree(t, 760, 1560, 1.1, { snow: k < 1, apples: 6 });
  bob(t, 380, 1150, 0.8, k >= 1 ? NERVOUS : SHRUG, k >= 1 ? 'shock' : 'happy', { still: false });
  snowDump(380, 1150 - 245 * 0.8 - 40, 1.0, k);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (k >= 1) abTitle('BRRR !', '#7cc8f2', 540, 560, 130, t, TN, LEND(2) + 0.3);
};
SH.question = (t, lt) => { // la question
  abCam(540, 960, 1.0); castleSnow(t);
  firTree(t, 780, 1560, 1.0, { snow: true, balls: 8, star: true });
  bob(t, 330, 1080, 0.82, POINT_UP, 'curious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('POURQUOI UN SAPIN À NOËL ?', '#FFD93B', 540, 330, 62, t, LINES[3].a + 0.05, LEND(3) + 0.2);
};
SH.moyenage = (t, lt) => { // Moyen Âge, 24 décembre : on joue Adam et Ève
  abCam(540, 1000, 1.0); castleSnow(t, { noCastle: true });
  mysteryStage(t, 540, 1560, 1.0, clamp((t - wordT(4, /^joue/, 2.6) + 0.2) / 0.8, 0, 1));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'MOYEN ÂGE', 'le 24 décembre', t, LINES[4].a + 0.1);
  abTitle("ADAM ET ÈVE", '#FFD93B', 540, 560, 96, t, wordT(4, /^Adam/, 4.0) - 0.1, LEND(4) + 0.3);
};
SH.paradis = (t, lt) => { // l'arbre du paradis
  abCam(560, 1150, 1.25 + 0.03 * lt); castleSnow(t, { noCastle: true });
  mysteryStage(t, 540, 1560, 1.0, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('TOUJOURS VERT', '#7CFC9A', 540, 420, 90, t, wordT(5, /^vert/, 1.4) - 0.1, wordT(5, /^paradis/, 3.6) - 0.2);
  abTitle("L'ARBRE DU PARADIS", '#FFD93B', 540, 420, 90, t, wordT(5, /^paradis/, 3.6) - 0.2, LEND(5) + 0.3);
};
SH.ancetre = (t, lt) => { // l'ancêtre de ton sapin
  abCam(540, 960, 1.0); castleSnow(t);
  firTree(t, 280, 1500, 0.7, { apples: 7 });
  const TA = wordT(6, /^ancêtre/, 1.8);
  if (t > TA - 0.2) { const k = popScale(t, TA - 0.2); ctx.save(); ctx.translate(540, 1180); ctx.scale(k, k); poly([[-80, -30], [40, -30], [40, -70], [110, 0], [40, 70], [40, 30], [-80, 30]], '#FFD93B', OUT, 6); ctx.restore(); firTree(t, 820, 1500, 0.75 * k, { balls: 8, star: true }); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, "L'ANCÊTRE ?", "selon beaucoup d'historiens", t, LINES[6].a + 0.1);
};
SH.selestat = (t, lt) => { // 1521, Sélestat : le livre de comptes
  abCam(540, 960, 1.0); castleSnow(t);
  ledger(t, 540, 980, 1.2, popScale(t, LINES[7].a + 0.1));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'ALSACE', '', t, wordT(7, /^Alsace/, 1.5) - 0.1);
};
SH.guards = (t, lt) => { // des gardes surveillent les sapins
  abCam(540, 1000, 1.0); castleSnow(t, { noCastle: true });
  [[150, 1560, 0.6], [440, 1600, 0.75], [900, 1540, 0.6]].forEach(([x, y, s]) => firTree(t, x, y, s, { snow: true }));
  forestGuard(t, 640, 1260, 1.0, 0); forestGuard(t, 300, 1300, 0.85, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(7, /^gardes/, 3.8) - 0.05, 540, 420, 'DES GARDES !', 560);
  coinRain(t, wordT(7, /^paie/, 3.4), 1.2, 10);
};
SH.thief = (t, lt) => { // Coco : des voleurs de sapins ?
  abCam(540, 1000, 1.0); castleSnow(t, { noCastle: true });
  const u = clamp((t - LINES[8].a) / 2.2, 0, 1);
  treeThief(t, lerp(1250, 200, u), 1280, 0.9);
  forestGuard(t, lerp(1600, 650, u), 1290, 0.85, 1);
  drawCocoTalk(t, 250, 900, 0.9, npcMouth('coco', t)[0]);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(8, /^voleurs/, 0.8) - 0.05, 600, 520, 'AU VOLEUR !', 520);
};
SH.strasbourg = (t, lt) => { // 1605, Strasbourg : roses en papier, pommes, sucreries
  abCam(540, 1000, 1.0); castleSnow(t, { noCastle: true });
  cathedral(200, 1300, 0.8);
  const TR = wordT(9, /^roses/, 2.6), TP = wordT(9, /^pommes/, 3.8), TS = wordT(9, /^sucreries/, 4.8);
  firTree(t, 700, 1620, 1.05, { apples: t > TP - 0.1 ? 4 : 0, pop: TP - 0.1, roses: t > TR - 0.1 ? 5 : 0, popR: TR - 0.1, sweets: t > TS - 0.1 ? 4 : 0, popS: TS - 0.1 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'STRASBOURG', '1605', t, LINES[9].a + 0.1);
};
SH.boules = (t, lt) => { // les boules : la légende, 1858, la sécheresse
  abCam(540, 1000, 1.0); castleSnow(t, { noSnow: true });
  const TS = wordT(10, /^sécheresse/, 3.6);
  if (t < TS - 0.1) { firTree(t, 540, 1580, 1.05, { balls: 8, pop: LINES[10].a + 0.2 }); }
  else { drought(t, 540, 1500, 1.2); ctx.save(); ctx.globalAlpha = 0.5; circle(860, 160, 160, '#ffcf4a'); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'LA LÉGENDE', '1858', t, wordT(10, /^légende/, 1.4) - 0.1);
  if (t > TS - 0.1) stampText(t, wordT(10, /^pommes/, 5.2) - 0.05, 540, 600, 'PLUS DE POMMES !', 700);
};
SH.glass = (t, lt) => { // un verrier souffle une boule
  abCam(540, 960, 1.0); castleSnow(t, { noCastle: true, noSnow: true });
  const TV = wordT(10, /^verre/, 8.0), k = clamp((t - (TV - 1.2)) / 1.4, 0, 1);
  forestGuard; // (personnage simple : Bob souffle lui-même)
  bob(t, 260, 1150, 0.75, HOLD, 'happy');
  const [hx, hy] = HAND(260, 1150, 0.75, HOLD); glassBlow(t, hx + 330, hy - 10, 1.0, k);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'UN VERRIER', '', t, wordT(10, /^verrier/, 7.0) - 0.08);
  if (k >= 1) abTitle('EN VERRE !', '#FFD93B', 540, 560, 110, t, TV, LEND(10) + 0.3);
};
SH.proof = (t, lt) => { // jolie histoire… pas prouvée
  abCam(540, 960, 1.0); castleSnow(t);
  firTree(t, 800, 1560, 0.9, { balls: 8, star: true });
  bob(t, 380, 1120, 0.85, SHRUG, 'curious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(11, /^prouvée/, 1.5) - 0.05, 540, 420, 'PAS PROUVÉ !', 560);
};
SH.verdict = (t, lt) => { // verdict : né sur une scène de théâtre
  abCam(540, 1000, 1.0); castleSnow(t, { noCastle: true });
  mysteryStage(t, 680, 1600, 0.8, 1);
  const TT = wordT(12, /^théâtre/, 2.6);
  bob(t, 240, 1180, 0.72, POINT_R, t > TT ? 'smug' : 'serious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < TT) stampText(t, LINES[12].a + 0.1, 540, 420, 'MON VERDICT', 600);
  abTitle('NÉ AU THÉÂTRE !', '#FF4B4B', 540, 420, 96, t, TT - 0.1, LEND(12) + 0.2);
};
SH.comment = (t, lt) => { // vrai ou faux ? (1 mot)
  abCam(540, 960, 1.0); castleSnow(t);
  bob(t, 540, 1180, 0.72, SHRUG, 'curious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const TA = wordT(13, /^vrai/, 1.2), TB = wordT(13, /^faux/, 1.6), TC = wordT(13, /^mot/, 2.3);
  imgCard(285, 700, popScale(t, TA - 0.05), 'VRAI', () => firTree(t, 0, 110, 0.32, { snow: true, apples: 4 }));
  imgCard(795, 700, popScale(t, TB - 0.05), 'FAUX', () => plasticTree(t, 0, 110, 0.32));
  abTitle('OU', '#FFFFFF', 540, 700, 90, t, TB - 0.05, LEND(13) + 0.3);
  abTitle('EN 1 MOT !', '#FFD93B', 540, 330, 110, t, TC - 0.1, LEND(13) + 0.3);
};
SH.share = (t, lt) => { // envoie ça au pote qui sort son sapin en novembre
  abCam(540, 960, 1.0); castleSnow(t);
  bob(t, 330, 1000, 0.9, THROW, 'happy');
  const u = clamp((lt - 0.4) / 1.2, 0, 1); if (u > 0) { const x = lerp(560, 1250, u), y = 720 - Math.sin(u * Math.PI) * 160; paperPlane(x, y, 1.2, -0.25 + u * 0.4); }
  const TN = wordT(14, /^novembre/, 2.8); if (t > TN - 0.1) calendarPage(820, 1250, popScale(t, TN - 0.1));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(14, /^pote/, 0.9), 600, 440, 'ENVOIE À UN POTE !', 760, '#1f6fd1');
};
SH.cta = (t, lt) => { // abonne-toi : Coco perché en haut du sapin comme une étoile
  abCam(540, 1000, 1.0 + 0.015 * lt); castleSnow(t);
  firTree(t, 820, 1600, 1.0, { snow: true, balls: 8 });
  drawCocoTalk(t, 820, 800, 0.45, 0);
  bob(t, 380, 1000, 0.95, WAVE(t), 'happy', { santa: true });
};
const SHOTDEF = [['hook', 0, -99], ['coco', 1, -0.1], ['snow', 2, -0.1], ['question', 3, -0.1], ['moyenage', 4, -0.1], ['paradis', 5, -0.1], ['ancetre', 6, -0.1],
  ['selestat', 7, -0.1], ['guards', 7, 'gardes'], ['thief', 8, -0.1], ['strasbourg', 9, -0.1], ['boules', 10, -0.1], ['glass', 10, 'verrier'],
  ['proof', 11, -0.1], ['verdict', 12, -0.1], ['comment', 13, -0.1], ['share', 14, -0.1], ['cta', 15, -0.1]];
const SA_SHOTS = SHOTDEF.map(([n, i, o]) => [n, Math.max(0, typeof o === 'string' ? wordT(i, new RegExp('^' + o), 1.5) - 0.08 : LINES[i].a + o)]);
function saFrame(t) {
  let i = SA_SHOTS.length - 1; while (i > 0 && t < SA_SHOTS[i][1]) i--;
  const [name, a] = SA_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  boxCard([['POURQUOI UN SAPIN À NOËL ?', '#FFD93B', 62]], t, -99, 2.5, 'Énigme pirate n°11');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[15].a + 1.2, 99, 'Pose ta question en commentaire !');
  drawSubs(t);
  if (t > SA_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (SA_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
window.SA_SFX = (function () {
  const E = [], A = i => LINES[i].a, add = (k, t, g) => E.push([k, +Math.max(0, t).toFixed(3), g]);
  SA_SHOTS.slice(1).forEach(([n, t]) => add('whoosh', t, 0.13));
  add('thudbig', 0, 0.15); [0, 0.07, 0.14].forEach(d => add('pop', HOOK_POP + d, 0.3)); add('sparkle', HOOK_POP + 0.1, 0.2); add('bells', 0.4, 0.06);
  const TC = wordT(1, /^crâne/, 1.8); add('squawk', A(1) + 0.05, 0.12); add('whiz', TC - 0.45, 0.1); add('knock', TC, 0.3); add('boing', TC + 0.05, 0.16);
  const TN = wordT(2, /^neige/, 1.0); add('thudbig', TN - 0.05, 0.22); add('swish', TN - 0.35, 0.14);
  add('ding', A(3) + 0.05, 0.12);
  add('pop', A(4) + 0.1, 0.12); add('swish', wordT(4, /^joue/, 2.6) - 0.2, 0.15); add('ding', wordT(4, /^Adam/, 4.0) - 0.1, 0.12);
  add('sparkle', wordT(5, /^paradis/, 3.6) - 0.2, 0.15);
  add('pop', A(6) + 0.1, 0.12); add('whoosh', wordT(6, /^ancêtre/, 1.8) - 0.2, 0.12); add('pop', wordT(6, /^ancêtre/, 1.8) - 0.15, 0.16);
  add('scrape', A(7) + 0.1, 0.1); add('clink', wordT(7, /^paie/, 3.4), 0.16); add('clink', wordT(7, /^paie/, 3.4) + 0.25, 0.14); add('thudbig', wordT(7, /^gardes/, 3.8) - 0.05, 0.2);
  add('squawk', A(8) + 0.05, 0.1); [0, 0.25, 0.5, 0.75, 1.0, 1.25].forEach(d => add('step', A(8) + 0.2 + d, 0.14)); add('thudbig', wordT(8, /^voleurs/, 0.8) - 0.05, 0.18);
  add('pop', A(9) + 0.1, 0.12); [0, 0.1, 0.2].forEach(d => { add('pop', wordT(9, /^roses/, 2.6) - 0.1 + d, 0.12); add('pop', wordT(9, /^pommes/, 3.8) - 0.1 + d, 0.12); add('pop', wordT(9, /^sucreries/, 4.8) - 0.1 + d, 0.12); });
  [0, 0.08, 0.16, 0.24].forEach(d => add('clink', A(10) + 0.2 + d, 0.1)); add('ding', wordT(10, /^légende/, 1.4) - 0.1, 0.12); add('thudbig', wordT(10, /^pommes/, 5.2) - 0.05, 0.18);
  add('hiss', wordT(10, /^verre/, 8.0) - 1.2, 0.025); add('sparkle', wordT(10, /^verre/, 8.0), 0.16);
  add('trombone', wordT(11, /^prouvée/, 1.5) - 0.05, 0.08);
  add('thudbig', A(12) + 0.1, 0.2); add('cheer', wordT(12, /^théâtre/, 2.6), 0.06);
  add('pop', wordT(13, /^vrai/, 1.2) - 0.05, 0.16); add('pop', wordT(13, /^faux/, 1.6) - 0.05, 0.16); add('ding', wordT(13, /^mot/, 2.3) - 0.1, 0.15);
  add('toss', A(14) + 0.4, 0.16); add('thudbig', wordT(14, /^pote/, 0.9), 0.18); add('pop', wordT(14, /^novembre/, 2.8) - 0.1, 0.14);
  add('squawk', A(15) + 0.3, 0.08); add('ding', A(15) + 1.2, 0.18); add('bells', A(15) + 1.0, 0.07); add('cheer', LEND(15) + 0.1, 0.07);
  return { total: SA_TOTAL, off: 0, events: E, music: { from: 0, to: SA_TOTAL - 0.4, bpm: 104, gain: 0.035 } };
})();
