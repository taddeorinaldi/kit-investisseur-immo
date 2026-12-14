// ================= « D'où vient le Père Noël ? » (Énigme pirate n°7) : script, sous-titres, plans =================
// who : bob | coco
const LINES = [
  { who: 'bob', d: 1.6, text: 'On a brûlé ton Père Noël !', keys: ['brûlé', 'Père Noël'] },
  { who: 'coco', d: 2.1, text: 'Croâ ! Barbecue de barbu !', keys: ['Barbecue'] },
  { who: 'bob', d: 5.9, text: 'Dijon, 1951. Des prêtres le pendent à la cathédrale… et le brûlent devant les enfants !', keys: ['Dijon', '1951', 'brûlent'] },
  { who: 'bob', d: 3.6, text: "Trop païen, disaient-ils. Mais tu sais d'où il vient vraiment ?", keys: ['païen', 'vraiment'] },
  { who: 'bob', d: 3.9, text: "D'un évêque ! Saint Nicolas, en Turquie, il y a 1 700 ans.", keys: ['évêque', 'Saint Nicolas', '1 700'] },
  { who: 'bob', d: 3.6, text: "La légende dit qu'il jetait de l'or par la fenêtre pour aider 3 filles pauvres.", keys: ['or', 'fenêtre'] },
  { who: 'bob', d: 1.8, text: "Et c'est le saint patron des marins !", keys: ['marins'] },
  { who: 'coco', d: 1.6, text: 'Croâ ! Pas des pirates !', keys: ['pirates'] },
  { who: 'bob', d: 4.5, text: 'En 1087, des marins de Bari volent même ses os ! Ils y sont toujours.', keys: ['1087', 'volent', 'os'] },
  { who: 'bob', d: 3.9, text: 'En Amérique, le Sinterklaas des Hollandais devient… Santa Claus !', keys: ['Sinterklaas', 'Santa Claus'] },
  { who: 'bob', d: 4.3, text: 'En 1823, un poème lui offre le traîneau, 8 rennes et la cheminée.', keys: ['1823', 'traîneau', 'rennes', 'cheminée'] },
  { who: 'bob', d: 4.8, text: 'Et le manteau rouge ? Pas Coca-Cola ! Il était déjà rouge bien avant 1931.', keys: ['rouge', 'Coca-Cola', '1931'] },
  { who: 'bob', d: 4.3, text: 'Et à Dijon ? Dès le lendemain, il réapparaît sur le toit de la mairie !', keys: ['lendemain', 'mairie'] },
  { who: 'bob', d: 5.4, text: "Mon verdict ? Ton Père Noël, c'est un évêque d'il y a 1 700 ans… relooké par les Américains !", keys: ['verdict', 'évêque', 'relooké'] },
  { who: 'bob', d: 3.5, text: "Chez toi, c'est Saint Nicolas ou Père Noël ? Dis-le en commentaire !", keys: ['Saint Nicolas', 'Père Noël', 'commentaire'] },
  { who: 'bob', d: 2.1, text: 'Et envoie ça à un pote qui y croit encore !', keys: ['pote', 'croit'] },
  { who: 'bob', d: 2.6, text: 'Abonne-toi, moussaillon, avant le passage du traîneau !', keys: ['Abonne-toi', 'traîneau'] },
];
// minutage : réel (window.PN_T, produit par pn_build.py) ou estimé
(function () {
  if (window.PN_T) { PN_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = PN_T.words; return; }
  let t = 0.08; LINES.forEach((L, i) => { if (i) t += 0.18; L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const PN_TOTAL = window.PN_T ? PN_T.total : +(LEND(LINES.length - 1) + 2.2).toFixed(2);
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
// mannequin de Père Noël (pendu ou sur un poteau) qui brûle
function effigy(t, x, feetY, s, burn, o = {}) {
  if (o.rope) line(x, o.rope, x, feetY - 566 * s - 230 * s, '#8a6a3a', 6);
  ctx.save(); ctx.translate(x, feetY - 566 * s); ctx.rotate(Math.sin(t * 2.3) * 0.05); ctx.translate(-x, -(feetY - 566 * s));
  npcAt(t, 'santa', x, feetY, s, { still: true, mood: 'shock', arms: { L: [[-100, 60], [-140, 180]], R: [[100, 60], [140, 180]] } });
  ctx.restore();
  if (burn > 0) { const gy = feetY - 200 * s, gr = 520 * s, g = ctx.createRadialGradient(x, gy, 10, x, gy, gr); g.addColorStop(0, `rgba(255,170,60,${0.55 * burn})`); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - gr, gy - gr, gr * 2, gr * 2); fireBlaze(x, feetY + 10 * s, s * 1.5, t, burn); }
}
function paperPlane(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); poly([[-70, -30], [80, 0], [-70, 34], [-40, 0]], '#ffffff', OUT, 5); line(-40, 0, 80, 0, OUT, 3); ctx.restore(); }
function choiceCard(x, y, k, title, who, t, sel) { // carte « A ou B » avec un portrait
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(x < 540 ? -0.05 : 0.05);
  rr(-215, -260, 430, 520, 30); fs('#fff8e6', sel || OUT, 9);
  ctx.save(); rr(-190, -235, 380, 360, 20); ctx.clip(); ctx.fillStyle = who === 'santa' ? '#bfe3ff' : '#ffe2a8'; ctx.fillRect(-200, -240, 400, 380);
  ctx.translate(0, 60); ctx.scale(0.85, 0.85); drawNPC(t, who, { x: 0, y: 40, s: 1, m: 0, still: true, mood: 'happy', noLegs: true, arms: { L: [[-110, 90], [-120, 200]], R: [[110, 90], [120, 200]] } }); ctx.restore();
  ctx.font = '900 54px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c8202e'; ctx.fillText(title, 0, 190, 400);
  ctx.restore();
}
const SH = {};
SH.hook = (t, lt) => { // 1re image : gros plan sur Bob, le mannequin de Père Noël s'embrase (FWOOSH), zoom rapide
  const z = lerp(2.0, 1.65, easeOut(lt / 0.45)); const [sx, sy] = abShake(lt, 0.04, 18, 0.35);
  abCam(560, 900, z, sx, sy); maloSnow(t, { noShip: true, noBollards: true });
  line(770, 1320, 770, 780, '#6b4a2a', 14);
  effigy(t, 770, 1150, 0.42, clamp(0.8 + lt / 0.35, 0, 1));
  bob(t, 470, 1010, 1.0, UP, 'shock');
  ctx.setTransform(1, 0, 0, 1, 0, 0); snowfall(t, 50);
};
SH.hook2 = (t, lt) => { // plan large : le quai enneigé, le bûcher
  abCam(540, 1000, 1.06 + 0.02 * lt); maloSnow(t);
  line(760, 1420, 760, 860, '#6b4a2a', 16); effigy(t, 760, 1200, 0.5, 1);
  bob(t, 330, 980, 0.92, SHRUG, 'shock');
  ctx.setTransform(1, 0, 0, 1, 0, 0); snowfall(t, 60);
};
SH.coco = (t, lt) => { // Coco en bonnet rouge : « Barbecue de barbu ! »
  abCam(540, 960, 1.0); maloSnow(t, { noShip: true });
  line(230, 1450, 230, 960, '#6b4a2a', 14); effigy(t, 230, 1250, 0.45, 1);
  const m = npcMouth('coco', t)[0];
  drawCocoTalk(t, 620, 1080, 1.7, m); ctx.save(); ctx.translate(620, 1080); ctx.scale(1.7, 1.7); ctx.translate(0, Math.sin(t * 6) * 6); santaHat(36, -205, 0.42, t, -0.18); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); snowfall(t, 60);
};
SH.dijon = (t, lt) => { // Dijon, 1951 : des prêtres pendent le mannequin aux grilles de la cathédrale
  abCam(540, 980, 1.0 + 0.02 * lt); dijonNight(t);
  effigy(t, 540, 1460, 0.36, 0, { rope: 1150 });
  npcAt(t, 'priest', 200, 1790, 0.62, { mood: 'angry', arms: NPC_UP });
  npcAt(t, 'priest', 880, 1800, 0.6, { mood: 'angry', flip: true, arms: { L: [[-110, 90], [-120, 200]], R: [[150, -10], [250, -60]] } });
  kid(t, 420, 1860 - 200 * 0.9, 0.9, { col: '#3f6fd8' }); kid(t, 650, 1870 - 200 * 0.85, 0.85, { col: '#2e9a5a', cap: '#2453b8', flip: true });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 330, 'DIJON', '23 DÉCEMBRE 1951', t, LINES[2].a + 0.05);
  snowfall(t, 40, 0.7);
};
SH.burn = (t, lt) => { // « … et le brûlent devant les enfants ! »
  const [sx, sy] = abShake(lt, 0.02, 14, 0.3);
  abCam(540, 1240, 1.45, sx, sy); dijonNight(t);
  effigy(t, 540, 1460, 0.36, clamp(lt / 0.25, 0, 1), { rope: 1150 });
  abFlash(540, 1330, t, wordT(2, /^brûlent/, 4.2), 1.4);
  kid(t, 330, 1700 - 200 * 0.75, 0.75, { cry: true, col: '#3f6fd8' }); kid(t, 760, 1710 - 200 * 0.72, 0.72, { cry: true, col: '#2e9a5a', cap: '#2453b8', flip: true });
  ctx.setTransform(1, 0, 0, 1, 0, 0); snowfall(t, 40, 0.7);
};
SH.paien = (t, lt) => { // prêtre furieux : « TROP PAÏEN ! »
  abCam(540, 900, 1.25 + 0.03 * lt); dijonNight(t, { noRail: true });
  npcAt(t, 'priest', 540, 1560, 1.05, { m: lt < 1.4 ? 0.35 + 0.35 * Math.abs(Math.sin(t * 11)) : 0, mood: 'angry', arms: { L: [[-110, 90], [-120, 200]], R: [[150, -60], [200 + Math.sin(t * 9) * 20, -200]] } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, LINES[3].a + 0.15, 540, 470, 'TROP PAÏEN !', 600);
};
SH.ask = (t, lt) => { // « Mais tu sais d'où il vient vraiment ? »
  abCam(540, 900, 1.5 - 0.06 * easeOut(lt / 0.5)); maloSnow(t, { noShip: true });
  bob(t, 540, 1000, 1.0, POINT_UP, 'curious');
  ctx.setTransform(1, 0, 0, 1, 0, 0); abTitle('?', '#FFD93B', 860, 560, 260, t, LINES[3].a + 1.9, LEND(3) + 0.3); snowfall(t, 50);
};
SH.myra = (t, lt) => { // saint Nicolas, évêque de Myre (Turquie)
  abCam(540, 960, 1.0); myra(t);
  const k = popScale(t, LINES[4].a + 0.05, 0.35);
  if (k > 0) { ctx.save(); ctx.translate(500, 1640); ctx.scale(k, k); ctx.translate(-500, -1640); npcAt(t, 'nicolas', 500, 1640, 0.95, { mood: 'happy', arms: { L: [[-140, 60], [-190, -30]], R: [[110, 90], [120, 200]] } }); ctx.restore(); }
  abSmoke(500, 1250, t, LINES[4].a + 0.05, 1.4);
  bob(t, 900, 1290, 0.5, EXPLAIN, 'happy');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 330, 'MYRE, TURQUIE', 'IL Y A 1 700 ANS', t, wordT(4, /^Turquie/, 1.6) - 0.1);
};
SH.gold = (t, lt) => { // la légende : des bourses d'or jetées par la fenêtre
  abCam(520, 900, 1.3); nightHouse(t);
  ctx.save(); rr(340, 560, 400, 420, 16); ctx.clip();
  [[410, 0.62, '#c8202e'], [540, 0.58, '#7b3fa0'], [670, 0.62, '#2e9a8a']].forEach(([x, s, c], i) => kid(t, x, 880, s, { col: c, cap: '#5a3416', happy: t > LINES[5].a + 1.0 + i * 0.8 }));
  ctx.restore();
  line(540, 560, 540, 980, OUT, 8); line(340, 770, 740, 770, OUT, 8); rr(340, 560, 400, 420, 16); fs(null, OUT, 8);
  npcAt(t, 'nicolas', 240, 1600, 0.72, { mood: 'happy', arms: NPC_THROW, still: true });
  for (let k = 0; k < 3; k++) {
    const t0 = LINES[5].a + 0.5 + k * 0.8, u = (t - t0) / 0.55; if (u < 0) continue;
    const uu = clamp(u, 0, 1), x = lerp(390, 440 + k * 100, uu), y = lerp(1060, 955, uu) - Math.sin(uu * Math.PI) * 260;
    goldBag(x, y, 0.8, uu * 6); if (u > 1 && u < 1.6) for (let c = 0; c < 6; c++) circle(x + Math.cos(c) * 60 * (u - 1) * 3, y - 40 + Math.sin(c * 2) * 40 * (u - 1) * 3, 12, GOLD, OUT, 3);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 300, 'LA LÉGENDE', '3 FILLES PAUVRES', t, LINES[5].a + 0.05);
};
SH.sailors = (t, lt) => { // patron des marins
  abCam(540, 960, 1.0); beach(t, { noPalms: true, shipX: 560 });
  halo(560, 520, 0.6, t); npcAt(t, 'nicolas', 560, 1090 + Math.sin(t * 2) * 10, 0.6, { mood: 'happy', noLegs: true, arms: NPC_UP });
  bob(t, 860, 1180, 0.62, POINT_UP, 'smug');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(6, /^patron/, 0.8), 540, 400, 'PATRON DES MARINS', 760, '#1f6fd1');
};
SH.coco2 = (t, lt) => { // Coco : « Pas des pirates ! » — Bob gêné
  abCam(540, 960, 1.0); beach(t, { noShip: true });
  bob(t, 330, 1000, 0.9, NERVOUS, 'worried', { coco: false });
  const m = npcMouth('coco', t)[0];
  drawCocoTalk(t, 790, 1000, 1.25, m); ctx.save(); ctx.translate(790, 1000); ctx.scale(1.25, 1.25); ctx.translate(0, Math.sin(t * 6) * 6); santaHat(36, -205, 0.42, t, -0.18); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); stampX(t, wordT(7, /^pirates/, 1.0), 330, 760, 120);
};
SH.bari = (t, lt) => { // 1087 : des marins de Bari emportent ses os
  abCam(540, 980, 1.0); bariNight(t, { ship: true, shipX: 700 });
  const x = lerp(140, 520, clamp(lt / 3.2, 0, 1)), st = Math.sin(t * 9) * 0.35, open = clamp((t - wordT(8, /^os/, 2.4)) / 0.3, 0, 1);
  npcAt(t, 'bari', x - 140, 1700, 0.62, { mood: 'happy', arms: NPC_CARRY, step: st, still: true });
  npcAt(t, 'bari', x + 170, 1700, 0.62, { mood: 'shock', arms: NPC_CARRY, step: -st, flip: true, still: true });
  boneChest(x + 15, 1560, 0.9, open);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 330, '1087', 'BARI, ITALIE', t, LINES[8].a + 0.05);
  stampText(t, wordT(8, /^volent/, 1.9), 540, 720, 'VOLÉS !', 440);
};
SH.basilica = (t, lt) => { // « Ils y sont toujours. »
  abCam(540, 960, 1.0 + 0.03 * lt);
  const g = ctx.createLinearGradient(0, -200, 0, 1200); g.addColorStop(0, '#3d9fe8'); g.addColorStop(1, '#d6efff'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2300);
  ctx.fillStyle = '#e3d3ae'; ctx.fillRect(-900, 1320, 2900, 1400); line(-900, 1320, 2000, 1320, OUT, 6);
  basilica(540, 1320, 1.05, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('TOUJOURS À BARI !', '#FFD93B', 540, 360, 96, t, LINES[8].a + LINES[8].d - 1.4, LEND(8) + 0.3);
};
SH.ny = (t, lt) => { // New York : Sinterklaas devient Santa Claus
  abCam(540, 960, 1.0); nySnow(t, { chimney: false });
  const T = wordT(9, /^Santa/, 3.0);
  if (t < T) npcAt(t, 'nicolas', 540, 1720, 0.9, { mood: 'happy', arms: { L: [[-140, 60], [-190, -30]], R: [[110, 90], [120, 200]] } });
  else { const k = popScale(t, T, 0.3); ctx.save(); ctx.translate(540, 1720); ctx.scale(k, k); ctx.translate(-540, -1720); npcAt(t, 'santa', 540, 1720, 0.9, { mood: 'happy', arms: NPC_WAVE(t) }); ctx.restore(); }
  abSmoke(540, 1300, t, T - 0.1, 2.2); abSmoke(540, 1300, t, T - 0.1, 2.2, -1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  sign(540, 330, 'AMÉRIQUE', 'LES HOLLANDAIS', t, LINES[9].a + 0.05);
  abTitle('SINTERKLAAS', '#FFFFFF', 540, 620, 84, t, wordT(9, /^Sinterklaas/, 1.2), T - 0.1);
  abTitle('SANTA CLAUS !', '#FFD93B', 540, 620, 110, t, T, LEND(9) + 0.2);
  snowfall(t, 60);
};
SH.poem = (t, lt) => { // 1823 : le poème
  abCam(540, 960, 1.0); nySnow(t, { night: true });
  ctx.fillStyle = 'rgba(8,14,40,.35)'; ctx.fillRect(-900, -900, 2900, 3700);
  const bars = []; for (let i = 0; i < 5; i++) bars.push(['~~~~~~~~~~~~~~~~~~', 34, 'rgba(58,42,26,.55)', 20 + i * 52]);
  scroll(540, 860, 800, 940, lt / 0.6, [['UN POÈME', 96, '#3a2a1a', -330], ['— 1823 —', 60, '#8b1a1a', -240], ['LA VISITE DE', 52, '#3a2a1a', -150], ['SAINT NICOLAS', 58, '#3a2a1a', -85], ...bars], t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); snowfall(t, 50);
};
SH.sleigh = (t, lt) => { // le traîneau et 8 rennes devant la lune
  abCam(540, 780, 1.0); nySnow(t, { night: true });
  const x = lerp(-750, 900, lt / 1.9), y = 250 - Math.sin(lt * 1.3) * 50;
  reindeerTeam(x, y, 1.05, t, 8);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('8 RENNES', '#FFD93B', 540, 1180, 110, t, wordT(10, /^8$|^huit/, 2.6), wordT(10, /^cheminée/, 3.6) - 0.1);
  snowfall(t, 60);
};
SH.chimney = (t, lt) => { // … et la cheminée
  abCam(540, 760, 1.4); nySnow(t, { night: true, chimney: false });
  const y = lerp(380, 640, easeOut(clamp((lt - 0.15) / 0.6, 0, 1)));
  npcAt(t, 'santa', 540, y + 566 * 0.45, 0.45, { mood: 'happy', arms: NPC_UP, noLegs: true, still: true });
  rr(420, 600, 240, 330, 6); fs('#7a3b2a', OUT, 7); for (let r = 0; r < 6; r++) line(420, 640 + r * 50, 660, 640 + r * 50, '#5a2a1a', 4);
  rr(400, 570, 280, 60, 8); fs('#6b3a2a', OUT, 6); snowCap(396, 572, 288, 22);
  ctx.setTransform(1, 0, 0, 1, 0, 0); snowfall(t, 60);
};
SH.coke = (t, lt) => { // le manteau rouge : pas une invention de la pub
  abCam(540, 960, 1.0); nySnow(t);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-900, -900, 2900, 3700);
  const TM = wordT(11, /^Il$/, 2.6);
  npcAt(t, 'santa', 330, 1760, 1.0, { mood: t > wordT(11, /^Coca/, 1.6) ? 'angry' : 'happy', arms: POINT_NPC });
  if (t < TM) { soda(820, 1050, 1.25); ctx.setTransform(1, 0, 0, 1, 0, 0); stampX(t, wordT(11, /^Coca/, 1.6) + 0.1, 820, 1050, 170); }
  else { const k = popScale(t, TM, 0.3); ctx.save(); ctx.translate(810, 1000); ctx.scale(k, k); magazine(0, 0, 0.95, t); ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); stampText(t, wordT(11, /^1931/, 4.0), 540, 420, 'ROUGE AVANT 1931 !', 720); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); abTitle('LE ROUGE ?', '#FFD93B', 540, 400, 110, t, LINES[11].a + 0.1, wordT(11, /^Pas$/, 1.2) - 0.05);
};
const POINT_NPC = { L: [[-110, 90], [-120, 200]], R: [[160, 20], [270, -30]] };
SH.dijonday = (t, lt) => { // le lendemain, le Père Noël réapparaît sur le toit de la mairie
  abCam(540, 760, 0.85); dijonDay(t);
  const T = wordT(12, /^réappara/, 2.0);
  if (t > T) { const k = popScale(t, T, 0.3); ctx.save(); ctx.translate(250, 170); ctx.scale(k, k); ctx.translate(-250, -170); npcAt(t, 'santa', 250, 175, 0.55, { mood: 'happy', arms: NPC_WAVE(t) }); ctx.restore(); }
  abSmoke(250, 0, t, T - 0.1, 1.6);
  [[60, '#3f6fd8'], [260, '#c8202e'], [470, '#2e9a5a'], [680, '#7b3fa0'], [900, '#f2a93b']].forEach(([x, c], i) => kid(t, x, 1620 - 200 * 1.05, 1.05, { col: c, happy: t > T, up: t > T, flip: i % 2 === 1 }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('LE LENDEMAIN', '#FFD93B', 540, 1180, 92, t, LINES[12].a + 1.1, T);
  snowfall(t, 40);
};
SH.verdict = (t, lt) => { // verdict : un évêque relooké
  abCam(540, 960, 1.0); maloSnow(t);
  const TE = wordT(13, /^évêque/, 2.4), TR = wordT(13, /^relook/, 4.0);
  if (t > TE) { const k = popScale(t, TE); ctx.save(); ctx.translate(180, 1500); ctx.scale(k, k); ctx.translate(-180, -1500); npcAt(t, 'nicolas', 180, 1500, 0.5, { mood: 'happy', arms: REST_NPC }); ctx.restore(); }
  if (t > TR) { const k = popScale(t, TR); ctx.save(); ctx.translate(900, 1500); ctx.scale(k, k); ctx.translate(-900, -1500); npcAt(t, 'santa', 900, 1500, 0.5, { mood: 'happy', arms: NPC_WAVE(t) }); ctx.restore(); }
  abSmoke(900, 1150, t, TR - 0.1, 1.3);
  bob(t, 540, 980, 0.9, t > TE ? EXPLAIN : POINT_UP, t > TE ? 'smug' : 'serious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < TE) stampText(t, LINES[13].a + 0.1, 540, 450, 'MON VERDICT', 600);
  abTitle('1 700 ANS', '#FFD93B', 300, 560, 90, t, wordT(13, /^700/, 3.0) - 0.15, TR - 0.1);
  abTitle('RELOOKÉ !', '#FFD93B', 760, 560, 100, t, TR, LEND(13) + 0.2);
  snowfall(t, 40);
};
const REST_NPC = { L: [[-110, 90], [-120, 200]], R: [[110, 90], [120, 200]] };
SH.comment = (t, lt) => { // Saint Nicolas ou Père Noël ? (réponse en 1 mot)
  abCam(540, 960, 1.0); maloSnow(t, { noShip: true });
  bob(t, 540, 1180, 0.72, SHRUG, 'curious');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const TA = wordT(14, /^Saint/, 0.9), TB = wordT(14, /^Père/, 1.9), TC = wordT(14, /^commentaire/, 3.0);
  choiceCard(285, 700, popScale(t, TA - 0.05), 'SAINT NICOLAS', 'nicolas', t);
  choiceCard(795, 700, popScale(t, TB - 0.05), 'PÈRE NOËL', 'santa', t);
  abTitle('OU', '#FFFFFF', 540, 700, 90, t, TB - 0.05, LEND(14) + 0.3);
  abTitle('EN COMMENTAIRE !', '#FFD93B', 540, 330, 96, t, TC - 0.1, LEND(14) + 0.3);
};
SH.share = (t, lt) => { // envoie ça à un pote
  abCam(540, 960, 1.0); maloSnow(t);
  bob(t, 330, 1000, 0.9, THROW, 'happy');
  const u = clamp((lt - 0.4) / 1.2, 0, 1); if (u > 0) paperPlane(lerp(560, 1250, u), 720 - Math.sin(u * Math.PI) * 160, 1.2, -0.25 + u * 0.4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stampText(t, wordT(15, /^pote/, 0.9), 600, 440, 'ENVOIE À UN POTE !', 760, '#1f6fd1');
  snowfall(t, 40);
};
SH.cta = (t, lt) => { // abonne-toi : Bob en bonnet de Père Noël, le traîneau passe
  abCam(540, 1000, 1.0 + 0.015 * lt); maloSnow(t);
  if (lt < 1.6) reindeerTeam(lerp(-1100, 1300, lt / 1.5), 430 - Math.sin(lt * 2) * 40, 0.6, t, 8);
  bob(t, 540, 1000, 0.95, WAVE(t), 'happy', { santa: true });
  ctx.setTransform(1, 0, 0, 1, 0, 0); snowfall(t, 60);
};
const SHOTDEF = [['hook', 0, -99], ['hook2', 0, 0.87], ['coco', 1, -0.1], ['dijon', 2, -0.1], ['burn', 2, 'brûlent'], ['paien', 3, -0.1], ['ask', 3, 'Mais'],
  ['myra', 4, -0.1], ['gold', 5, -0.1], ['sailors', 6, -0.1], ['coco2', 7, -0.1], ['bari', 8, -0.1], ['basilica', 8, 'Ils'], ['ny', 9, -0.1],
  ['poem', 10, -0.1], ['sleigh', 10, 'traîneau'], ['chimney', 10, 'cheminée'], ['coke', 11, -0.1], ['dijonday', 12, -0.1], ['verdict', 13, -0.1],
  ['comment', 14, -0.1], ['share', 15, -0.1], ['cta', 16, -0.1]];
const PN_SHOTS = SHOTDEF.map(([n, i, o]) => [n, Math.max(0, typeof o === 'string' ? wordT(i, new RegExp('^' + o), 1.5) - 0.08 : LINES[i].a + o)]);
function pnFrame(t) {
  let i = PN_SHOTS.length - 1; while (i > 0 && t < PN_SHOTS[i][1]) i--;
  const [name, a] = PN_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  boxCard([["D'OÙ VIENT LE PÈRE NOËL ?", '#FFD93B', 70]], t, -99, 2.5, 'Énigme pirate n°7');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[16].a + 1.3, 99, 'Énigme pirate n°8 très bientôt…');
  drawSubs(t);
  if (t > PN_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (PN_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
// bruitages calés sur les plans et les répliques -> window.PN_SFX
window.PN_SFX = (function () {
  const E = [], A = i => LINES[i].a, add = (k, t, g) => E.push([k, +Math.max(0, t).toFixed(3), g]);
  PN_SHOTS.slice(1).forEach(([n, t]) => add('whoosh', t, 0.13));
  add('fwoosh', 0, 0.5); add('thudbig', 0, 0.2); add('crackle4', 0.3, 0.12); add('squawk', A(1) + 0.05, 0.12); add('crackle', A(1) + 0.3, 0.1);
  add('ding', A(2) + 0.1, 0.12); add('rope', A(2) + 1.2, 0.12); add('fwoosh', wordT(2, /^brûlent/, 4.2), 0.4); add('crackle4', wordT(2, /^brûlent/, 4.2) + 0.2, 0.12);
  add('thudbig', A(3) + 0.15, 0.22); add('boing', wordT(3, /^Mais/, 1.6) + 0.1, 0.12);
  add('pop', A(4) + 0.05, 0.16); add('sparkle', A(4) + 0.1, 0.12); add('pop', wordT(4, /^Turquie/, 1.6), 0.12);
  for (let k = 0; k < 3; k++) { add('toss', A(5) + 0.5 + k * 0.8, 0.14); add('clink', A(5) + 1.05 + k * 0.8, 0.16); }
  add('ding', wordT(6, /^patron/, 0.8), 0.15); add('gull', A(6) + 0.2, 0.06);
  add('squawk', A(7) + 0.05, 0.12); add('thud', wordT(7, /^pirates/, 1.0), 0.25);
  for (let k = 0; k < 8; k++) add('step', A(8) + 0.2 + k * 0.4, 0.05); add('thudbig', wordT(8, /^volent/, 1.9), 0.22); add('pop', wordT(8, /^os/, 2.4), 0.16);
  add('ding', wordT(8, /^Ils/, 3.4) + 0.05, 0.12);
  add('poplow', wordT(9, /^Sinterklaas/, 1.2), 0.12); add('pop', wordT(9, /^Santa/, 3.0) - 0.1, 0.2); add('sparkle', wordT(9, /^Santa/, 3.0), 0.14);
  add('scrape', A(10) - 0.05, 0.1); add('bells', wordT(10, /^traîneau/, 1.6), 0.16); add('bells', wordT(10, /^traîneau/, 1.6) + 1.4, 0.12); add('swish', wordT(10, /^cheminée/, 3.6) + 0.15, 0.15); add('thud', wordT(10, /^cheminée/, 3.6) + 0.75, 0.2);
  add('thudbig', wordT(11, /^Coca/, 1.6) + 0.1, 0.22); add('pop', wordT(11, /^Il$/, 2.6), 0.14); add('thudbig', wordT(11, /^1931/, 4.0), 0.2);
  add('pop', wordT(12, /^réappara/, 2.0) - 0.1, 0.18); add('cheer', wordT(12, /^réappara/, 2.0), 0.08); add('bells', wordT(12, /^réappara/, 2.0) + 0.1, 0.1);
  add('thudbig', A(13) + 0.1, 0.2); add('pop', wordT(13, /^évêque/, 2.4), 0.14); add('pop', wordT(13, /^relook/, 4.0) - 0.1, 0.16); add('sparkle', wordT(13, /^relook/, 4.0), 0.12);
  add('pop', wordT(14, /^Saint/, 0.9) - 0.05, 0.16); add('pop', wordT(14, /^Père/, 1.9) - 0.05, 0.16); add('ding', wordT(14, /^commentaire/, 3.0) - 0.1, 0.15);
  add('toss', A(15) + 0.4, 0.16); add('thudbig', wordT(15, /^pote/, 0.9), 0.18);
  add('bells', A(16), 0.14); add('bells', A(16) + 1.6, 0.1); add('ding', A(16) + 1.3, 0.18); add('cheer', LEND(16) + 0.1, 0.07);
  return { total: PN_TOTAL, off: 0, events: E, music: { from: 0, to: PN_TOTAL - 0.4, bpm: 112, gain: 0.035 } };
})();
