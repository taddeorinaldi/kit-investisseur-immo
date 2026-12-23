// ================= « D'où vient la bûche de Noël ? » (Énigme pirate n°12) : script, sous-titres, plans =================
// Décor : taverne de Noël + grande cheminée ; flash-back sépia en Provence. who : bob | coco.
const LINES = [
  { who: 'bob', d: 1.6, text: 'Ta bûche, on la brûlait !', keys: ['bûche', 'brûlait'] },
  { who: 'coco', d: 1.8, text: 'Croâ ! Mon dessert brûle !', keys: ['dessert', 'brûle'] },
  { who: 'bob', d: 1.0, text: 'Vite, du vin !', keys: ['vin'] },
  { who: 'bob', d: 2.2, text: "Alors, d'où vient la bûche de Noël ?", keys: ['bûche', 'Noël'] },
  { who: 'bob', d: 3.8, text: "Avant, c'était un vrai tronc, brûlé dans la cheminée à Noël.", keys: ['tronc', 'cheminée'] },
  { who: 'bob', d: 5.2, text: 'En Provence, le plus vieux et le plus jeune le portent trois fois autour de la table.', keys: ['Provence', 'vieux', 'jeune', 'trois'] },
  { who: 'bob', d: 3.2, text: "Puis on l'arrose de vin… comme moi tout à l'heure !", keys: ['vin', 'moi'] },
  { who: 'coco', d: 2.3, text: "Croâ ! Toi, t'as cramé le dessert !", keys: ['cramé'] },
  { who: 'bob', d: 3.8, text: 'Il brûle des jours, et on garde ses cendres porte-bonheur.', keys: ['jours', 'cendres', 'porte-bonheur'] },
  { who: 'bob', d: 4.6, text: 'Mais au XIXe siècle, les cheminées laissent place aux poêles en fonte.', keys: ['XIXe', 'cheminées', 'poêles', 'fonte'] },
  { who: 'coco', d: 2.8, text: 'Croâ ! Un tronc dans un poêle ? Ça rentre pas !', keys: ['tronc', 'poêle', 'rentre'] },
  { who: 'bob', d: 2.9, text: 'Alors la bûche saute sur la table… en gâteau !', keys: ['saute', 'gâteau'] },
  { who: 'bob', d: 4.4, text: "Qui l'a inventée ? Paris, Lyon, Saint-Germain… tout le monde la réclame !", keys: ['inventée', 'Paris', 'Lyon', 'Saint-Germain', 'réclame'] },
  { who: 'bob', d: 5.0, text: 'Le nom le plus cité : Antoine Charabot, pâtissier à Paris, en 1879.', keys: ['Antoine', 'Charabot', '1879'] },
  { who: 'bob', d: 4.0, text: "Mon verdict ? L'idée est née à plusieurs endroits… et tant mieux !", keys: ['verdict', 'plusieurs', 'endroits'] },
  { who: 'bob', d: 3.2, text: 'Et toi, ta bûche : chocolat ou marrons ? Un mot !', keys: ['chocolat', 'marrons', 'mot'] },
  { who: 'bob', d: 3.4, text: 'Envoie ça au pote qui a toujours de la place pour la bûche !', keys: ['pote', 'place', 'bûche'] },
  { who: 'bob', d: 3.0, text: 'Abonne-toi, moussaillon, pour la prochaine énigme !', keys: ['Abonne-toi', 'énigme'] },
];
// minutage : réel (window.BU_T, produit par sa_build.py) ou estimé
(function () {
  if (window.BU_T) { BU_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = BU_T.words; return; }
  let t = 0.08; LINES.forEach((L, i) => { if (i) t += 0.18; L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const BU_TOTAL = window.BU_T ? BU_T.total : +(LEND(LINES.length - 1) + 2.2).toFixed(2);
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
const HOOK_POP = 0.15;   // la bûche s'embrase
const POUR = pz([[-105, 95], [-122, 205]], [[150, -30], [250, -40]]);
const HOLD = pz([[-105, 95], [-122, 205]], [[150, 40], [235, 10]]);
const EAT = pz([[-105, 95], [-122, 205]], [[120, -20], [70, -120]]);
const FLARE = () => wordT(2, /^vin/, 0.6) + 0.2;  // le vin fait flamber la bûche sur « vin ! »
SH.hook = (t, lt) => { // gros plan : la bûche-gâteau s'embrase devant Bob (0,15 s)
  const z = lerp(1.7, 1.45, easeOut(lt / 0.6)), [sx, sy] = abShake(t, HOOK_POP, 16, 0.35);
  abCam(560, 1000, z, sx, sy); xmasTavern(t);
  bob(t, 380, 1130, 0.95, NERVOUS, t > HOOK_POP ? 'shock' : 'happy', { coco: false });
  xmasTable(560, 1160, 900); buche(640, 1150, 0.95, t);
  fireBlaze(640, 1080, 0.75, t, backOut(clamp((t - HOOK_POP) / 0.25, 0, 1))); abFlash(640, 1050, t, HOOK_POP, 1.2);
};
SH.coco = (t, lt) => { // Coco affolé au-dessus des flammes
  const [sx, sy] = abShake(t, LINES[1].a, 8, 0.3); abCam(620, 960, 1.35, sx, sy); xmasTavern(t);
  xmasTable(560, 1160, 900); buche(640, 1150, 0.95, t); fireBlaze(640, 1080, 0.8, t, 1);
  const cx = 640 + Math.sin(t * 5) * 90, cy = 930 + Math.sin(t * 18) * 24; drawCocoTalk(t, cx, cy, 0.58, npcMouth('coco', t)[0]); smokeFeathers(t, cx, cy + 60, 0.7);
  ctx.setTransform(1, 0, 0, 1, 0, 0); stampText(t, wordT(1, /^dessert/, 0.9), 540, 1440, 'AU FEU !', 420);
};
SH.wine = (t, lt) => { // Bob verse du vin… et ça flambe jusqu'au plafond
  const F = FLARE(), [sx, sy] = abShake(t, F, 26, 0.5); abCam(560, 980, 1.2, sx, sy); xmasTavern(t);
  const burnt = t > F;
  bob(t, 330, 1130, 0.9, burnt ? NERVOUS : POUR, burnt ? 'shock' : 'worried', { coco: false });
  if (burnt) soot(330, 1130, 0.9);
  xmasTable(560, 1160, 900); buche(640, 1150, 0.95, t, burnt ? 1 : 0);
  if (!burnt) { const hx = 330 + 250 * 0.9, hy = 1130 - 40 * 0.9, a = lerp(0, 1.1, clamp((lt - 0.1) / 0.4, 0, 1)); pitcher(hx + 20, hy - 30, 0.9, a);
    if (lt > 0.45) { ctx.beginPath(); ctx.moveTo(hx + 80, hy - 90); ctx.quadraticCurveTo(hx + 160, hy - 100, 620, 1060); ctx.strokeStyle = '#7a1e2e'; ctx.lineWidth = 14; ctx.stroke(); } }
  const k = burnt ? lerp(2.6, 0.6, clamp((t - F) / 1.2, 0, 1)) : 0.8; fireBlaze(640, 1080, 0.8, t, k); abFlash(640, 900, t, F, 2.2);
  if (burnt) abSmoke(330, 900, t, F + 0.2, 1.2);
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (t > F + 0.15) stampText(t, F + 0.15, 540, 1440, 'BOUM !', 380);
};
SH.question = (t, lt) => { // la question : Bob noir de suie, bûche cramée
  abCam(560, 1000, 1.05 + 0.02 * lt); xmasTavern(t);
  bob(t, 360, 1130, 0.85, SHRUG, 'curious', { coco: false }); soot(360, 1130, 0.85);
  xmasTable(560, 1160, 900); buche(680, 1150, 0.85, t, 1); abSmoke(680, 1060, t, LINES[3].a + ((lt % 1.2) < 0.6 ? 0 : 0.6), 0.7);
  drawCocoTalk(t, 870, 1000, 0.55, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle("D'OÙ VIENT LA BÛCHE ?", '#FFD93B', 540, 330, 70, t, LINES[3].a + 0.05, LEND(3) + 0.2);
};
SH.avant = (t, lt) => { // sépia : un vrai tronc dans la grande cheminée
  abCam(540, 1000, 1.0 + 0.03 * lt); provenceRoom(t);
  hearth(t, 540, 1440, 1.0, clamp((t - wordT(4, /^brûlé/, 2.2)) / 0.4, 0, 1));
  ctx.setTransform(1, 0, 0, 1, 0, 0); sepia('AVANT…');
  abTitle('UN VRAI TRONC !', '#FFD93B', 540, 360, 96, t, wordT(4, /^tronc/, 1.4) - 0.1, LEND(4) + 0.2);
};
SH.provence = (t, lt) => { // Provence : le plus vieux et le plus jeune portent la bûche 3 fois autour de la table
  abCam(540, 1000, 1.0); provenceRoom(t);
  hearth(t, 900, 1440, 0.5, 0, { noLog: true });
  const T3 = wordT(5, /^trois/, 3.6), u = Math.max(0, t - (LINES[5].a + 0.3)), ang = Math.PI / 2 + u * 2.4;   // tour de table
  const cx = 540, cy = 1430, x = cx + Math.cos(ang) * 340, y = cy + Math.sin(ang) * 130, behind = Math.sin(ang) < 0, f = Math.sin(ang) > 0;
  const table = () => { rr(260, 1250, 560, 34, 8); fs('#7a4a22', OUT, 6); rr(290, 1284, 30, 150, 4); fs('#5d3a1d', OUT, 5); rr(760, 1284, 30, 150, 4); fs('#5d3a1d', OUT, 5);
    rr(250, 1240, 580, 18, 6); fs('#f6f0e4', OUT, 4); [380, 540, 700].forEach(xx => { rr(xx - 10, 1170, 20, 72, 4); fs('#fff8e6', OUT, 3); ellipse(xx, 1160, 10, 16, 0, '#ffb02e'); }); };
  const pair = () => { const d = f ? 1 : -1, sc = behind ? 0.6 : 0.72; oldMan(t, x - 120 * d, y, sc, { arms: NPC_CARRY, step: Math.sin(t * 9), flip: !f }); kid(t, x + 130 * d, y - 200 * sc, sc * 1.05, { happy: true, flip: !f }); const px = x - 120 * d + 70 * d * sc, py = y - 420 * sc, kx = x + 130 * d - 50 * d * sc, ky = y - 110 * sc; bigLog((px + kx) / 2, (py + ky) / 2, 0.5 * sc / 0.72, Math.atan2(ky - py, kx - px) + (d < 0 ? Math.PI : 0)); };
  if (behind) { pair(); table(); } else { table(); pair(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); sepia(); sign(540, 300, 'PROVENCE', 'le plus vieux + le plus jeune', t, LINES[5].a + 0.1);
  if (t > T3 - 0.1) { const n = 1 + Math.min(2, Math.floor((t - T3 + 0.1) / 0.45)); bigNum(t, T3 - 0.1 + (n - 1) * 0.45, 540, 620, n + ' !', '#FFD93B', 200); }
};
SH.arrose = (t, lt) => { // le grand-père arrose la bûche de vin
  abCam(540, 1000, 1.05); provenceRoom(t);
  const TV = wordT(6, /^vin/, 1.0);
  hearth(t, 640, 1440, 0.9, clamp((t - TV - 0.3) / 0.4, 0, 1));
  oldMan(t, 220, 1480, 0.75, { arms: NPC_THROW });
  if (t > TV - 0.3) { ctx.beginPath(); ctx.moveTo(400, 1020); ctx.quadraticCurveTo(520, 1000, 600, 1330); ctx.strokeStyle = '#7a1e2e'; ctx.lineWidth = 12; ctx.stroke(); }
  pitcher(360, 1040, 0.7, 1.0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); sepia(); bigNum(t, TV - 0.05, 540, 420, '× 3', '#FF6A6A', 170);
};
SH.moi = (t, lt) => { // « comme moi tout à l'heure ! » : Bob fier, noir de suie
  abCam(560, 980, 1.3); xmasTavern(t);
  bob(t, 420, 1130, 0.95, POINT_UP, 'smug', { coco: false }); soot(420, 1130, 0.95);
  xmasTable(560, 1160, 900); buche(760, 1150, 0.8, t, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0); abTitle('COMME MOI !', '#FFD93B', 540, 420, 110, t, wordT(6, /^comme/, 1.8) - 0.05, LEND(6) + 0.2);
};
SH.crame = (t, lt) => { // Coco se moque : t'as cramé le dessert
  abCam(560, 1000, 1.15); xmasTavern(t);
  bob(t, 300, 1130, 0.85, NERVOUS, 'worried', { coco: false }); soot(300, 1130, 0.85);
  xmasTable(560, 1160, 900); buche(620, 1150, 0.85, t, 1); abSmoke(620, 1060, t, LINES[7].a, 0.6);
  drawCocoTalk(t, 800, 1060, 0.75, npcMouth('coco', t)[0]);
  ctx.setTransform(1, 0, 0, 1, 0, 0); stampText(t, wordT(7, /^cramé/, 1.3) - 0.05, 540, 420, 'CRAMÉ !', 420);
};
SH.jours = (t, lt) => { // ça brûle des jours, on garde les cendres
  abCam(540, 1000, 1.0); provenceRoom(t);
  const TC = wordT(8, /^cendres/, 2.4);
  hearth(t, t < TC - 0.1 ? 540 : 760, 1440, t < TC - 0.1 ? 0.95 : 0.6, t < TC - 0.1 ? 1 : 0.3, { burnt: t > TC - 0.1 });
  if (t < TC - 0.1) daysSky(t, LINES[8].a, 860, 300, 0.8);
  else ashJar(t, 330, 1440, 1.1, popScale(t, TC - 0.1));
  ctx.setTransform(1, 0, 0, 1, 0, 0); sepia();
  if (t < TC - 0.1) { const d = 1 + Math.floor(Math.max(0, t - LINES[8].a) / 0.3); bigNum(t, LINES[8].a + 0.1, 400, 330, 'JOUR ' + Math.min(d, 12), '#FFD93B', 120); }
  abTitle('PORTE-BONHEUR !', '#FFD93B', 540, 360, 96, t, wordT(8, /^porte/, 3.0) - 0.1, LEND(8) + 0.2);
};
SH.siecle = (t, lt) => { // XIXe siècle : on mure la cheminée, place au poêle en fonte
  abCam(540, 1000, 1.0); provenceRoom(t);
  const TCh = wordT(9, /^cheminées/, 1.6), TP = wordT(9, /^poêles/, 3.4);
  hearth(t, 540, 1440, 0.9, t < TCh ? 0.8 : 0, { bricks: clamp((t - TCh) / 0.9, 0, 1) });
  castStove(t, 540, 1500, 0.85, popScale(t, TP - 0.1, 0.35)); abFlash(540, 1200, t, TP - 0.1, 1.2);
  ctx.setTransform(1, 0, 0, 1, 0, 0); sign(540, 300, 'XIXe SIÈCLE', 'fin des grands âtres', t, LINES[9].a + 0.1);
};
SH.rentre = (t, lt) => { // Coco pousse un tronc géant dans le petit poêle
  abCam(540, 1000, 1.0); xmasTavern(t);
  castStove(t, 840, 1480, 0.7, 1);
  const push = Math.sin(Math.max(0, lt) * 10) * 12, TR = wordT(10, /^rentre/, 2.2), bonk = t > TR;
  bigLog(500 + push, 1300, 0.75, bonk ? -0.08 : 0);
  drawCocoTalk(t, 250 + push, 1240, 0.62, npcMouth('coco', t)[0]);
  if (bonk) dizzy(t, 270, 1050, 1.0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); stampText(t, TR - 0.05, 540, 520, 'ÇA RENTRE PAS !', 640);
};
SH.saute = (t, lt) => { // la bûche saute sur la table… en gâteau
  abCam(560, 1000, 1.1); xmasTavern(t);
  const TG = wordT(11, /^gâteau/, 2.3), TS = wordT(11, /^saute/, 0.6), u = clamp((t - TS + 0.1) / 0.6, 0, 1);
  bob(t, 260, 1130, 0.8, SHRUG, t > TG ? 'happy' : 'curious', { coco: false });
  xmasTable(560, 1160, 900);
  const x = lerp(900, 640, u), y = lerp(1450, 1150, u) - Math.sin(u * Math.PI) * 380;
  if (t < TG - 0.05) bigLog(x, y - 60, 0.55, u * 6.28);
  else { buche(640, 1150, 0.95 * popScale(t, TG - 0.05, 0.25), t); abFlash(640, 1080, t, TG - 0.05, 1.4); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); abTitle('EN GÂTEAU !', '#FFD93B', 540, 420, 110, t, TG - 0.05, LEND(11) + 0.2);
};
SH.qui = (t, lt) => { // qui l'a inventée ? Paris, Lyon, Saint-Germain
  abCam(540, 960, 1.0); xmasTavern(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 0, 1080, 1920);
  franceMap(t, 540, 1000, 1.15, { paris: wordT(12, /^Paris/, 1.4) - 0.05, lyon: wordT(12, /^Lyon/, 1.9) - 0.05, sg: wordT(12, /^Saint/, 2.4) - 0.05 });
  abTitle("QUI L'A INVENTÉE ?", '#FFD93B', 540, 360, 84, t, LINES[12].a + 0.05, LEND(12) + 0.2);
};
SH.charabot = (t, lt) => { // Antoine Charabot, Paris, 1879
  abCam(540, 960, 1.0); xmasTavern(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 0, 1080, 1920);
  const TA = wordT(13, /^Antoine/, 1.6), TN = wordT(13, /^1879/, 4.0);
  sign(540, 300, 'LE PLUS CITÉ', '', t, LINES[13].a + 0.1);
  chefCard(t, 540, 1000, popScale(t, TA - 0.1), 'ANTOINE CHARABOT', 'pâtissier à Paris');
  bigNum(t, TN - 0.05, 540, 1420, '1879', '#FFD93B', 180);
};
SH.verdict = (t, lt) => { // mon verdict : né à plusieurs endroits… et tant mieux (Bob croque)
  abCam(560, 1000, 1.1); xmasTavern(t);
  const TM = wordT(14, /^tant/, 3.0), TP = wordT(14, /^plusieurs/, 1.8);
  bob(t, 330, 1130, 0.9, t > TM - 0.1 ? EAT : POINT_R, t > TM ? 'happy' : 'serious', { coco: false });
  xmasTable(560, 1160, 900); buche(700, 1150, 0.85, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < TP) stampText(t, LINES[14].a + 0.1, 540, 420, 'MON VERDICT', 600);
  else if (t < TM - 0.1) { ctx.save(); ctx.translate(540, 480); ctx.scale(0.45, 0.45); franceMap(t, 0, 0, 1, { paris: -9, lyon: -9, sg: -9 }); ctx.restore(); }
  abTitle('ET TANT MIEUX !', '#FFD93B', 540, 420, 100, t, TM - 0.1, LEND(14) + 0.2);
  if (t > TM) { for (let i = 0; i < 6; i++) { const u = ((t - TM) * 1.5 + i / 6) % 1; circle(700 + Math.cos(i * 2) * 140 * u, 1000 - u * 200, 10 * (1 - u) + 3, '#5b3417'); } }
};
SH.comment = (t, lt) => { // chocolat ou marrons ? (1 mot)
  abCam(560, 1000, 1.0); xmasTavern(t);
  bob(t, 540, 1180, 0.72, SHRUG, 'curious', { coco: false });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const TA = wordT(15, /^chocolat/, 1.2), TB = wordT(15, /^marrons/, 1.8), TC = wordT(15, /^mot/, 2.6);
  imgCard(285, 630, 0.88 * popScale(t, TA - 0.05), 'CHOCOLAT', () => { buche(0, 60, 0.75, t); chocoBar(110, -120, 0.55); });
  imgCard(795, 630, 0.88 * popScale(t, TB - 0.05), 'MARRONS', () => { buche(0, 60, 0.75, t); chestnut(-80, -110, 0.8); chestnut(60, -130, 0.7); });
  abTitle('OU', '#FFFFFF', 540, 630, 90, t, TB - 0.05, LEND(15) + 0.3);
  abTitle('EN 1 MOT !', '#FFD93B', 540, 250, 110, t, TC - 0.1, LEND(15) + 0.3);
};
SH.share = (t, lt) => { // envoie ça au pote qui a toujours de la place pour la bûche
  abCam(560, 1000, 1.0); xmasTavern(t);
  bob(t, 330, 1060, 0.9, THROW, 'happy', { coco: false });
  const u = clamp((lt - 0.4) / 1.2, 0, 1); if (u > 0) { const x = lerp(560, 1250, u), y = 760 - Math.sin(u * Math.PI) * 160; paperPlane(x, y, 1.2, -0.25 + u * 0.4); }
  const TP = wordT(16, /^place/, 2.2); xmasTable(640, 1250, 700); buche(760, 1240, 0.8 * popScale(t, TP - 0.1), t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(16, /^pote/, 0.9), 600, 440, 'ENVOIE À UN POTE !', 760, '#1f6fd1');
};
SH.cta = (t, lt) => { // abonne-toi
  abCam(560, 1000, 1.0 + 0.015 * lt); xmasTavern(t);
  xmasTable(760, 1250, 560); buche(800, 1240, 0.75, t);
  drawCocoTalk(t, 940, 1130, 0.5, 0);
  bob(t, 300, 1080, 0.95, WAVE(t), 'happy', { santa: true, coco: false });
};
const SHOTDEF = [['hook', 0, -99], ['coco', 1, -0.1], ['wine', 2, -0.1], ['question', 3, -0.1], ['avant', 4, -0.1], ['provence', 5, -0.1], ['arrose', 6, -0.1], ['moi', 6, 'comme'],
  ['crame', 7, -0.1], ['jours', 8, -0.1], ['siecle', 9, -0.1], ['rentre', 10, -0.1], ['saute', 11, -0.1], ['qui', 12, -0.1], ['charabot', 13, -0.1],
  ['verdict', 14, -0.1], ['comment', 15, -0.1], ['share', 16, -0.1], ['cta', 17, -0.1]];
const BU_SHOTS = SHOTDEF.map(([n, i, o]) => [n, Math.max(0, typeof o === 'string' ? wordT(i, new RegExp('^' + o), 1.5) - 0.08 : LINES[i].a + o)]);
function buFrame(t) {
  let i = BU_SHOTS.length - 1; while (i > 0 && t < BU_SHOTS[i][1]) i--;
  const [name, a] = BU_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  boxCard([["D'OÙ VIENT LA", '#FFFFFF', 66], ['BÛCHE DE NOËL ?', '#FFD93B', 74]], t, -99, 2.6, 'Énigme pirate n°12');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[17].a + 0.9, 99, 'Pose ta question en commentaire !');
  drawSubs(t);
  if (t > BU_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (BU_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
window.BU_SFX = (function () {
  const E = [], A = i => LINES[i].a, add = (k, t, g) => E.push([k, +Math.max(0, t).toFixed(3), g]);
  BU_SHOTS.slice(1).forEach(([n, t]) => add('whoosh', t, 0.13));
  add('thudbig', 0, 0.15); add('fwoosh', HOOK_POP - 0.05, 0.3); add('crackle', HOOK_POP + 0.2, 0.1); add('bells', 0.4, 0.05);
  add('squawk', A(1) + 0.05, 0.12); add('flutter', A(1) + 0.1, 0.08); add('crackle', A(1) + 0.3, 0.08); add('thudbig', wordT(1, /^dessert/, 0.9), 0.15);
  add('splashs', A(2) + 0.45, 0.18); add('fwoosh', FLARE() - 0.1, 0.34); add('boom', FLARE(), 0.1); add('thudbig', FLARE() + 0.15, 0.18); add('cough', FLARE() + 0.8, 0.16);
  add('ding', A(3) + 0.05, 0.12);
  add('scrape', A(4) + 0.3, 0.08); add('fwoosh', wordT(4, /^brûlé/, 2.2), 0.2); add('crackle', wordT(4, /^brûlé/, 2.2) + 0.3, 0.08);
  [0, 0.45, 0.9].forEach(d => add('thudbig', wordT(5, /^trois/, 3.6) - 0.1 + d, 0.16)); [0, 0.35, 0.7, 1.05, 1.4, 1.75].forEach(d => add('step', A(5) + 0.6 + d, 0.1));
  add('splashs', wordT(6, /^vin/, 1.0) - 0.3, 0.16); add('fwoosh', wordT(6, /^vin/, 1.0) + 0.3, 0.2); add('ding', wordT(6, /^comme/, 1.8), 0.12);
  add('squawk', A(7) + 0.05, 0.1); add('trombone', wordT(7, /^cramé/, 1.3) - 0.05, 0.07);
  for (let d = 0; d < 2.4; d += 0.3) add('tick', A(8) + 0.1 + d, 0.08); add('pop', wordT(8, /^cendres/, 2.4) - 0.1, 0.16); add('sparkle', wordT(8, /^porte/, 3.0) - 0.1, 0.15);
  add('ding', A(9) + 0.1, 0.12); for (let d = 0; d < 0.9; d += 0.15) add('knock', wordT(9, /^cheminées/, 1.6) + d, 0.1); add('thudbig', wordT(9, /^poêles/, 3.4) - 0.1, 0.2); add('clang', wordT(9, /^poêles/, 3.4) - 0.05, 0.08);
  add('squawk', A(10) + 0.05, 0.1); [0, 0.3, 0.6, 0.9].forEach(d => add('scrape', A(10) + 0.3 + d, 0.06)); add('knock', wordT(10, /^rentre/, 2.2), 0.3); add('boing', wordT(10, /^rentre/, 2.2) + 0.05, 0.16);
  add('swish', wordT(11, /^saute/, 0.6) - 0.1, 0.15); add('pop', wordT(11, /^gâteau/, 2.3) - 0.05, 0.25); add('sparkle', wordT(11, /^gâteau/, 2.3), 0.16);
  add('ding', A(12) + 0.05, 0.12); [/^Paris/, /^Lyon/, /^Saint/].forEach((r, j) => add('pop', wordT(12, r, 1.4 + j * 0.5) - 0.05, 0.16));
  add('pop', wordT(13, /^Antoine/, 1.6) - 0.1, 0.18); add('thudbig', wordT(13, /^1879/, 4.0) - 0.05, 0.2);
  add('thudbig', A(14) + 0.1, 0.2); add('cheer', wordT(14, /^tant/, 3.0), 0.06); add('clink', wordT(14, /^tant/, 3.0) + 0.1, 0.12);
  add('pop', wordT(15, /^chocolat/, 1.2) - 0.05, 0.16); add('pop', wordT(15, /^marrons/, 1.8) - 0.05, 0.16); add('ding', wordT(15, /^mot/, 2.6) - 0.1, 0.15);
  add('toss', A(16) + 0.4, 0.16); add('thudbig', wordT(16, /^pote/, 0.9), 0.18); add('pop', wordT(16, /^place/, 2.2) - 0.1, 0.14);
  add('squawk', A(17) + 0.3, 0.08); add('ding', A(17) + 0.9, 0.18); add('bells', A(17) + 0.7, 0.07); add('cheer', LEND(17) + 0.1, 0.07);
  return { total: BU_TOTAL, off: 0, events: E, music: { from: 0, to: BU_TOTAL - 0.4, bpm: 104, gain: 0.035 } };
})();
