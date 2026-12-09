// ================= « Les vraies règles d'un équipage pirate » : script, sous-titres, plans =================
// who : bob | coco | qm (le quartier-maître)
const LINES = [
  { who: 'bob', d: 1.9, text: 'Couvre-feu à 20 heures… chez les pirates ?!', keys: ['Couvre-feu', 'pirates'] },
  { who: 'coco', d: 1.5, text: 'Croâ ! Au lit, les pirates !', keys: ['au lit'] },
  { who: 'bob', d: 2.9, text: "Tu crois que les pirates n'avaient pas de règles ? Faux !", keys: ['règles', 'Faux'] },
  { who: 'bob', d: 3.9, text: 'Ils signaient un code. Le plus célèbre : celui de Bartholomew Roberts, en 1721.', keys: ['code', 'Roberts', '1721'] },
  { who: 'bob', d: 3.8, text: 'Article 1 : chacun vote. Même le capitaine est élu… et on peut le virer !', keys: ['vote', 'virer'], pause: 0.3 },
  { who: 'qm', d: 1.6, text: 'Qui veut un nouveau capitaine ?', keys: ['nouveau capitaine'] },
  { who: 'bob', d: 2.6, text: "Charles Vane s'est fait virer comme ça, en 1718 !", keys: ['Charles Vane', '1718'] },
  { who: 'bob', d: 2.8, text: "Article 3 : pas de cartes ni de dés pour de l'argent.", keys: ['cartes', 'dés'], pause: 0.3 },
  { who: 'bob', d: 2.4, text: 'Article 4 : extinction des feux à 20 heures !', keys: ['20 heures'] },
  { who: 'bob', d: 3.6, text: 'Article 8 : pas de bagarre à bord. Ça se règle à terre, au pistolet !', keys: ['bagarre', 'pistolet'], pause: 0.3 },
  { who: 'qm', d: 2.0, text: 'Dos à dos… tournez… feu !', keys: ['feu'] },
  { who: 'bob', d: 2.8, text: 'Article 9 : une jambe perdue au combat ? 800 piastres !', keys: ['800 piastres'], pause: 0.3 },
  { who: 'bob', d: 2.6, text: "Ma jambe de bois ? J'attends toujours mes piastres…", keys: ['jambe de bois'] },
  { who: 'bob', d: 5.0, text: "Mon verdict ? Ces codes ont bien existé… mais les pirates les jetaient souvent à la mer avant d'être pris !", keys: ['verdict', 'existé', 'à la mer'], pause: 0.45 },
  { who: 'bob', d: 2.6, text: 'Celui de Roberts, on le connaît par un livre de 1724.', keys: ['1724'] },
  { who: 'bob', d: 3.2, text: 'Et toi, quel article tu aurais enfreint ? Dis-le en commentaire !', keys: ['commentaire'], pause: 0.3 },
  { who: 'bob', d: 2.3, text: 'Abonne-toi, moussaillon… avant 20 heures !', keys: ['Abonne-toi', '20 heures'] },
];
// minutage : réel (window.RG_T, produit après les voix) ou estimé
(function () {
  if (window.RG_T) { RG_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = RG_T.words; return; }
  let t = 0.15;
  LINES.forEach((L, i) => { L.d *= 1.12; if (i) t += 0.3 + (L.pause || 0); L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const RG_TOTAL = window.RG_T ? RG_T.total : +(LEND(LINES.length - 1) + 2.3).toFixed(2);
// ---------- mots, bouches, sous-titres (même méthode que l'épisode 4) ----------
const norm = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9'-]/g, '');
function lineWords(i) {
  const L = LINES[i];
  if (window.WORDS && window.WORDS[i]) return window.WORDS[i];
  const toks = L.text.replace(/«\s*/g, '«').replace(/\s*»/g, '»').split(/\s+/).filter(Boolean);
  const words = []; toks.forEach(tk => { if (/^[!?…:;,.»]+$/.test(tk) && words.length) words[words.length - 1].w += ' ' + tk; else words.push({ w: tk }); });
  const wt = words.map(o => o.w.replace(/[^A-Za-zÀ-ÿ0-9]/g, '').length + 2 + (/[.!?…:]$/.test(o.w) ? 4 : /,$/.test(o.w) ? 2 : 0));
  const tot = wt.reduce((a, b) => a + b, 0); let acc = 0;
  return words.map((o, k) => { const s = L.a + L.d * 0.96 * acc / tot; acc += wt[k]; const e = L.a + L.d * 0.96 * (acc - (/[.!?…:,]$/.test(o.w) ? 3 : 0.6)) / tot; return { w: o.w, s, e }; });
}
const ALLW = LINES.map((L, i) => lineWords(i));
function isKey(L, w) { const n = norm(w); if (!n) return false; return L.keys.some(k => k.split(/[\s-]+/).map(norm).includes(n.replace(/-/g, '')) || norm(k) === n); }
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
const SHRUG = pz([[-135, 50], [-215, -25]], [[135, 50], [215, -25]]);
const NERVOUS = { ...pz([[-120, 60], [-60, 120]], [[120, 60], [60, 120]]), name: 'nervous' };
const LANTERN_UP = pz([[-140, -125], [-190, -265]], [[150, -60], [200, -190]]);
const POINT_PEG = pz([[-105, 95], [-122, 205]], [[130, 140], [90, 300]]);
const THROW = pz([[-105, 95], [-122, 205]], [[150, -120], [230, -250]]);
function bob(t, x, y, s, pose, mood, o = {}) { const [m, shape] = bobMouth(t); drawBobFigure(t, { x, y, s, pose, mood, m, shape, still: o.still }); }
function qm(t, x, y, s, o = {}) { drawNPC(t, 'qm', { x, y, s, mood: o.mood, arms: o.arms, step: o.step, flip: o.flip }); }
// pirate de l'équipage (drawPirate) avec bonnet de nuit éventuel
function crew(t, x, y, s, v, act, o = {}) {
  drawPirate(t, x, y, s, { v, act, flip: o.flip, phase: o.phase });
  if (o.cap) { const sc = v === 2 ? 0.85 : 1, hr = v === 0 ? 56 : 46, hy = -hr + 6; nightcap(x, y + s * sc * (hy - hr * 0.55), s * sc * 0.42, t, (o.flip ? 0.2 : -0.2)); }
}
function handOf(x, y, s, v, dir) { const sc = v === 2 ? 0.85 : 1, tw = v === 0 ? 62 : v === 1 ? 36 : 44; return [x + dir * s * sc * (tw + 110), y + s * sc * 20]; }
function pistolAt(x, y, dir, s) { ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); pistol(0, 0, 0, s); ctx.restore(); }
function stampX(t, t0, x, y, r) { const u = clamp((t - t0) / 0.15, 0, 1); if (u <= 0) return; ctx.save(); ctx.globalAlpha = 0.9; const s = lerp(1.8, 1, easeOut(u)); ctx.translate(x, y); ctx.scale(s, s); line(-r, -r, r, r, '#e0303a', 34); line(r, -r, -r, r, '#e0303a', 34); ctx.restore(); }
function stampText(t, t0, x, y, txt, w = 560) {
  const u = clamp((t - t0) / 0.16, 0, 1); if (u <= 0) return; const s = lerp(2.2, 1, easeOut(u));
  ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * u; ctx.translate(x, y); ctx.rotate(-0.12); ctx.scale(s, s);
  rr(-w / 2, -70, w, 140, 16); fs('rgba(255,255,255,.85)', '#d3202b', 12); ctx.fillStyle = '#d3202b'; ctx.font = '900 64px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 6, w - 40); ctx.restore();
}
const SH = {};
SH.hook = (t, lt) => { // 1re image : gros plan sur Bob, la lanterne s'éteint (pfft), zoom rapide
  const z = lerp(2.35, 1.9, easeOut(lt / 0.45)); const [sx, sy] = abShake(lt, 0.06, 16, 0.3);
  abCam(540, 870, z, sx, sy); beach(t, { noPalms: true });
  bob(t, 540, 1000, 1.0, LANTERN_UP, 'shock');
  lantern(740, 810 + 66, t, 1.0, lt < 0.07 ? 1 : 0); smokePuff(740, 920, t, 0.07, 1.2);
};
SH.hook2 = (t, lt) => { // l'équipage file au lit en bonnet de nuit
  abCam(540, 1000, 1.08 + 0.02 * lt); beach(t);
  crew(t, 820, 1090, 1.45, 1, 'idle', { cap: true, flip: true }); crew(t, 960, 1130, 1.3, 2, 'idle', { cap: true, flip: true });
  bob(t, 420, 980, 0.92, SHRUG, 'shock');
  lantern(250, 700, t, 0.9, 0); smokePuff(250, 760, t, 0.07, 1);
  zzz(900, 820, t);
};
SH.coco = (t, lt) => { abCam(540, 960, 1.0); beach(t, { noShip: true }); const m = npcMouth('coco', t)[0];
  drawCocoTalk(t, 560, 1080, 1.7, m); ctx.save(); ctx.translate(560, 1080); ctx.scale(1.7, 1.7); ctx.translate(0, Math.sin(t * 6) * 6); nightcap(40, -215, 0.85, t, -0.15); ctx.restore(); };
SH.wide = (t, lt) => { // « pas de règles ? » : l'équipage fait la fête… FAUX !
  abCam(540, 1000, 1.0); beach(t);
  const faux = t > wordT(2, /^Faux/, 2.4);
  crew(t, 170, 1090, 1.45, 0, faux ? 'idle' : 'cheer'); crew(t, 910, 1090, 1.45, 1, faux ? 'idle' : 'cheer', { flip: true });
  bob(t, 540, 970, 0.95, faux ? POINT_UP : EXPLAIN, faux ? 'serious' : 'smug');
  ctx.setTransform(1, 0, 0, 1, 0, 0); stampText(t, wordT(2, /^Faux/, 2.4), 540, 640, 'FAUX !', 420);
};
SH.scroll = (t, lt) => { // les articles de Roberts, 1721
  abCam(540, 960, 1.0); beach(t);
  const u = lt / 0.6, bars = [];
  for (let i = 0; i < 6; i++) bars.push(['~~~~~~~~~~~~~~~~~~~~', 34, 'rgba(58,42,26,.55)', -10 + i * 52]);
  scroll(540, 820, 780, 900, u, [['ARTICLES', 100, '#3a2a1a', -330], ['DU CAPITAINE', 46, '#3a2a1a', -250], ['BARTHOLOMEW ROBERTS', 56, '#8b1a1a', -190], ['— 1721 —', 52, '#3a2a1a', -120], ...bars, ['X   X   X   X', 52, '#3a2a1a', 340]], t);
  if (u > 0.9) { ctx.save(); ctx.translate(540, 820); skullMark(260, 300, 0.8); ctx.restore(); }
  bob(t, 900, 1190, 0.62, POINT_UP, 'happy');
};
SH.vote = (t, lt) => { // article 1 : on vote
  abCam(540, 1000, 1.0); beach(t);
  signBoard(540, 430, 'ARTICLE 1', 'CHACUN VOTE !', t, LINES[4].a + 0.1);
  crew(t, 160, 1110, 1.35, 2, 'idle'); crew(t, 930, 1090, 1.4, 0, 'idle', { flip: true });
  bob(t, 540, 990, 0.92, t > LEND(4) - 1.2 ? SHRUG : EXPLAIN, t > LEND(4) - 1.2 ? 'worried' : 'happy');
};
SH.qm = (t, lt) => { // « Qui veut un nouveau capitaine ? » : les mains se lèvent
  abCam(520, 990, 1.06); beach(t);
  const up = t > LINES[5].a + 0.7;
  qm(t, 300, 900, 0.75, { mood: 'happy', arms: { L: [[-110, 90], [-120, 200]], R: [[150, -60], [200, -220]] } });
  crew(t, 650, 1110, 1.35, 0, up ? 'cheer' : 'idle', { flip: true }); crew(t, 880, 1100, 1.4, 1, up ? 'cheer' : 'idle', { flip: true, phase: 1 }); crew(t, 1040, 1140, 1.3, 2, up ? 'cheer' : 'idle', { flip: true, phase: 2 });
};
SH.vane = (t, lt) => { // Bob transpire : Charles Vane, viré en 1718
  abCam(540, 900, 1.5); beach(t);
  bob(t, 540, 990, 0.95, NERVOUS, 'worried');
  const d = ((lt * 1.3) % 1); ellipse(700, 760 + d * 120, 10, 16, 0, '#7cc8f2', OUT, 3);
  ctx.setTransform(1, 0, 0, 1, 0, 0); stampText(t, LINES[6].a + 1.0, 540, 560, 'CHARLES VANE : VIRÉ !', 780);
};
SH.dice = (t, lt) => { // article 3 : pas de jeux d'argent
  abCam(540, 1000, 1.0); beach(t);
  signBoard(540, 430, 'ARTICLE 3', "PAS DE JEU D'ARGENT", t, LINES[7].a + 0.1);
  barrelTop(540, 1180, 1.0);
  const r = clamp(lt / 0.55, 0, 1), hop = Math.abs(Math.sin(r * Math.PI * 3)) * (1 - r) * 120;
  die(430, 1150 - hop, 0.9, 0.3 + (1 - r) * 8, 5); die(540, 1140 - hop * 0.7, 0.9, -0.2 - (1 - r) * 6, 3);
  card(670, 1150, 0.9, 0.4, 'c'); card(760, 1160, 0.9, -0.3, 's'); coin(330, 1170, 0.9, 0.3); coin(360, 1150, 0.9, 1.0);
  crew(t, 120, 1180, 1.2, 2, t > wordT(7, /^dés/, 1.6) ? 'idle' : 'laugh'); crew(t, 970, 1170, 1.2, 0, 'idle', { flip: true });
  ctx.setTransform(1, 0, 0, 1, 0, 0); abCam(540, 1000, 1.0); stampX(t, wordT(7, /^dés/, 1.6), 560, 1150, 170);
};
SH.night = (t, lt) => { // article 4 : extinction des feux à 20 h
  abCam(540, 1000, 1.0); beach(t, { night: true });
  line(-40, 640, 1120, 640, '#2b2b2b', 5);
  [260, 540, 820].forEach((x, i) => { const off = wordT(8, /^feux/, 1.1) + i * 0.3; lantern(x, 640 + 66, t, 0.8, t < off ? 1 : 0); smokePuff(x, 750, t, off, 0.8); });
  signBoard(540, 420, 'ARTICLE 4', 'FEUX ÉTEINTS À 20 H', t, LINES[8].a + 0.1);
  crew(t, 170, 1110, 1.35, 1, 'idle', { cap: true }); crew(t, 930, 1120, 1.3, 0, 'idle', { cap: true, flip: true });
  bob(t, 540, 990, 0.92, SHRUG, 'shock');
  if (t > wordT(8, /^feux/, 1.1) + 0.8) { zzz(230, 950, t); zzz(980, 960, t + 0.5); }
};
SH.duel = (t, lt) => { // article 8 : pas de bagarre à bord
  abCam(540, 1000, 1.0); beach(t, { shipX: 600 });
  signBoard(540, 430, 'ARTICLE 8', 'PAS DE BAGARRE À BORD', t, LINES[9].a + 0.1);
  crew(t, 400, 1100, 1.4, 1, 'point', { phase: 0 }); crew(t, 700, 1120, 1.4, 2, 'point', { flip: true, phase: 1 });
  if (Math.sin(t * 9) > 0) { abTitle('!!', '#FFFFFF', 550, 920, 90, t, LINES[9].a, LEND(9)); }
};
SH.duel2 = (t, lt) => { // « Dos à dos… tournez… feu ! »
  abCam(540, 1010, 1.08); beach(t, { shipX: 640 });
  const tf = wordT(10, /^feu/, 1.8), sep = clamp((t - (LINES[10].a + 0.5)) / 1.1, 0, 1), turned = t > tf - 0.25;
  qm(t, 540, 880, 0.6, { mood: t > tf ? 'shock' : 'normal', arms: { L: [[-110, 90], [-120, 200]], R: [[150, -60], [200, -220]] } });
  const x1 = lerp(470, 250, ease(sep)), x2 = lerp(640, 850, ease(sep)), st = sep > 0 && sep < 1 ? Math.sin(t * 12) * 0.4 : 0;
  const d1 = turned ? 1 : -1, d2 = turned ? -1 : 1;
  crew(t, x1, 1110, 1.4, 1, 'point', { flip: d1 < 0 }); crew(t, x2, 1130, 1.4, 2, 'point', { flip: d2 < 0 });
  const [h1x, h1y] = handOf(x1, 1110, 1.4, 1, d1), [h2x, h2y] = handOf(x2, 1130, 1.4, 2, d2);
  pistolAt(h1x - d1 * 10, h1y - 10, d1, 0.9); pistolAt(h2x - d2 * 10, h2y - 10, d2, 0.9);
  if (t > tf) { abFlash(h1x + d1 * 100, h1y - 6, t, tf, 0.8); abFlash(h2x + d2 * 100, h2y - 6, t, tf + 0.08, 0.8); abSmoke(h1x + d1 * 100, h1y, t, tf, 0.8, d1); abSmoke(h2x + d2 * 100, h2y, t, tf + 0.08, 0.8, d2); }
  void st;
};
SH.coins = (t, lt) => { // article 9 : 800 piastres
  abCam(540, 1000, 1.0); beach(t);
  signBoard(540, 430, 'ARTICLE 9', 'UN MEMBRE PERDU = 800 PIASTRES', t, LINES[11].a + 0.1);
  const rich = t > wordT(11, /^800/, 1.8);
  bob(t, 540, 990, 0.92, rich ? UP : EXPLAIN, rich ? 'happy' : 'serious');
  ctx.setTransform(1, 0, 0, 1, 0, 0); coinRain(t, wordT(11, /^800/, 1.8), 2.2);
};
SH.peg = (t, lt) => { // « Ma jambe de bois ? J'attends toujours… »
  abCam(540, 1170, 1.35); beach(t);
  bob(t, 540, 960, 0.95, POINT_PEG, 'mis');
  ctx.setTransform(1, 0, 0, 1, 0, 0); stampText(t, wordT(12, /^J'attends/, 1.5), 540, 560, 'IMPAYÉ !', 440);
};
SH.verdict = (t, lt) => {
  abCam(540, 900, 1.45); beach(t);
  bob(t, 540, 990, 0.95, POINT_UP, 'serious');
  ctx.setTransform(1, 0, 0, 1, 0, 0); stampText(t, wordT(13, /^existé/, 1.0), 540, 560, 'VERDICT : ILS ONT EXISTÉ', 840);
};
SH.sea = (t, lt) => { // … jetés à la mer avant la capture
  abCam(540, 1000, 1.0); beach(t, { shipX: 700 });
  bob(t, 300, 980, 0.85, lt < 0.5 ? THROW : REST, 'mis');
  const u = clamp((lt - 0.35) / 0.8, 0, 1), land = 0.35 + 0.8;
  if (u > 0 && u < 1) { const x = lerp(470, 800, u), y = lerp(720, 1180, u) - Math.sin(u * Math.PI) * 300; ctx.save(); ctx.translate(x, y); ctx.rotate(u * 12); rr(-60, -24, 120, 48, 20); fs('#f3e2b8', OUT, 5); ctx.restore(); }
  if (lt > land) drawSplash(t, 800, 1190, t - lt + land, 1.2);
  abTitle('PLOUF !', '#FFFFFF', 800, 980, 96, lt, land, land + 0.9);
};
SH.book = (t, lt) => { // un seul livre, 1724
  abCam(540, 960, 1.0); beach(t);
  const k = backOut(clamp(lt / 0.35, 0, 1)); if (k > 0) bigBook(500, 880, 1.0 * k, t);
  bob(t, 880, 1130, 0.66, POINT_UP, 'curious');
};
SH.comment = (t, lt) => {
  abCam(540, 900, 1.45); beach(t);
  bob(t, 540, 990, 0.95, EXPLAIN, 'smug');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('TON ARTICLE ?', '#FFD93B', 540, 560, 110, t, LINES[15].a + 0.2, LINES[15].a + 1.6);
  abTitle('EN COMMENTAIRE !', '#FFFFFF', 540, 560, 96, t, LINES[15].a + 1.7, LEND(15) + 0.2);
};
SH.cta = (t, lt) => { // fin : abonne-toi… et le quartier-maître souffle la lanterne
  abCam(540, 1000, 1.0 + 0.015 * lt); beach(t);
  const off = LEND(16) + 0.5;
  qm(t, 860, 900, 0.68, { mood: 'happy', arms: { L: [[-110, 90], [-120, 200]], R: [[140, -40], [190, -170]] } });
  lantern(860 + 190 * 0.68, 900 - 170 * 0.68 + 66 * 0.8, t, 0.8, t < off ? 1 : 0); smokePuff(860 + 190 * 0.68, 900 - 60, t, off, 0.8);
  crew(t, 150, 1110, 1.35, 0, 'cheer');
  bob(t, 500, 990, 0.92, pz([[-105, 95], [-122, 205]], [[150, -110], [200 + Math.sin(t * 14) * 30, -250]]), 'happy');
  if (t > off) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(8,14,40,${Math.min(0.55, (t - off) / 0.4 * 0.55)})`; ctx.fillRect(0, 0, 1080, 1920); }
};
// plans ancrés sur les répliques : [plan, réplique, décalage]
const SHOTDEF = [['hook', 0, -99], ['hook2', 0, 0.95], ['coco', 1, -0.1], ['wide', 2, -0.1], ['scroll', 3, -0.1], ['vote', 4, -0.1], ['qm', 5, -0.1], ['vane', 6, -0.1],
  ['dice', 7, -0.2], ['night', 8, -0.1], ['duel', 9, -0.2], ['duel2', 10, -0.1], ['coins', 11, -0.2], ['peg', 12, -0.1], ['verdict', 13, -0.2], ['sea', 13, 2.4], ['book', 14, -0.1], ['comment', 15, -0.2], ['cta', 16, -0.2]];
const RG_SHOTS = SHOTDEF.map(([n, i, o]) => [n, Math.max(0, n === 'sea' ? wordT(13, /^mais/, 2.4) - 0.05 : LINES[i].a + o)]);
const TF = wordT(10, /^feu/, 1.8);
const POPS = [[TF, TF + 0.8, 'PAN !', '#FFD93B', 300, 720, 120], [TF + 0.08, TF + 0.8, 'PAN !', '#FFFFFF', 790, 820, 120]];
function rgFrame(t) {
  let i = RG_SHOTS.length - 1; while (i > 0 && t < RG_SHOTS[i][1]) i--;
  const [name, a] = RG_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  POPS.forEach(([a0, b0, txt, col, x, y, sz]) => abTitle(txt, col, x, y, sz, t, a0, b0));
  boxCard([['LE CODE DES PIRATES ?', '#FFD93B', 74]], t, -99, 2.4, 'Énigme pirate n°6');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[16].a + 1.3, 99, 'Énigme pirate n°7 très bientôt…');
  drawSubs(t);
  if (t > RG_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (RG_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
// bruitages calés sur les plans et les répliques -> window.RG_SFX (lu par rg_sfx.js)
window.RG_SFX = (function () {
  const E = [], L = LINES, A = i => L[i].a, add = (k, t, g) => E.push([k, +t.toFixed(3), g]);
  RG_SHOTS.slice(1).forEach(([n, t]) => add('whoosh', t, 0.14));
  add('thudbig', 0, 0.15); add('hiss', 0.07, 0.3); add('squawk', A(1) + 0.05, 0.12);
  add('thudbig', wordT(2, /^Faux/, 2.4), 0.22); add('scrape', A(3) - 0.05, 0.1);
  [4, 7, 8, 9, 11].forEach(i => add('pop', A(i) + 0.1, 0.14));
  add('cheer', A(5) + 0.7, 0.08); add('trombone', A(6) + 0.9, 0.13); add('thudbig', A(6) + 1.0, 0.2);
  [0, 0.18, 0.33].forEach(d => add('knock', A(7) - 0.15 + d, 0.2)); add('thudbig', wordT(7, /^dés/, 1.6), 0.22);
  [0, 0.3, 0.6].forEach(d => add('hiss', wordT(8, /^feux/, 1.1) + d, 0.1));
  for (let k = 0; k < 6; k++) add('step', A(10) + 0.5 + k * 0.2, 0.05);
  add('crack', TF, 0.35); add('crack', TF + 0.08, 0.3);
  for (let k = 0; k < 10; k++) add('clink', wordT(11, /^800/, 1.8) + 0.2 + k * 0.17, 0.12); add('sparkle', wordT(11, /^800/, 1.8), 0.1);
  add('knock', A(12) + 0.3, 0.2); add('knock', A(12) + 0.6, 0.2); add('thudbig', wordT(12, /^J'attends/, 1.5), 0.22);
  const SEA = wordT(13, /^mais/, 2.4) - 0.05; add('thudbig', wordT(13, /^existé/, 1.0), 0.22); add('ding', wordT(13, /^existé/, 1.0) + 0.05, 0.15); add('toss', SEA + 0.35, 0.2); add('splash', SEA + 1.15, 0.25);
  add('thud', A(14) - 0.05, 0.25); add('pop', A(15) + 0.2, 0.14); add('pop', A(15) + 1.7, 0.14);
  add('cheer', A(16), 0.08); add('ding', A(16) + 1.3, 0.18); add('hiss', LEND(16) + 0.5, 0.25);
  [2.6, 17, 31, 46].forEach(t => add('gull', t, 0.05));
  return { total: RG_TOTAL, off: 0, events: E, music: { from: 0, to: RG_TOTAL - 0.4, bpm: 112, gain: 0.035 } };
})();
