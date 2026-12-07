// ================= « Pourquoi on dit poser un lapin ? » : script, sous-titres, plans =================
// who : bob | coco | rosa | dandy | etudiant | forain        (Bob parle face caméra, lèvres animées)
const LINES = [
  { who: 'bob', d: 1.3, text: "On m'a posé un lapin ?!", keys: ['lapin'] },
  { who: 'coco', d: 1.4, text: 'Croâ ! Un lapin ! Un lapin !', keys: ['lapin'] },
  { who: 'bob', d: 4.6, text: "Mon rendez-vous n'est jamais venu… et la vraie origine n'a rien à voir avec les lapins !", keys: ['rendez-vous', 'rien à voir'] },
  { who: 'rosa', d: 1.3, text: 'Encore seul, Capitaine ?', keys: ['seul'] },
  { who: 'bob', d: 3.6, text: "Au XIXe siècle, en argot, « poser », c'était faire attendre.", keys: ['poser', 'faire attendre'] },
  { who: 'bob', d: 3.4, text: "Et un « lapin » ? C'était… ne pas payer ce qu'on doit !", keys: ['lapin', 'ne pas payer'] },
  { who: 'bob', d: 4.6, text: "Poser un lapin, c'était donc filer sans payer une dame, après un rendez-vous galant.", keys: ['sans payer'], pause: 0.45 },
  { who: 'dandy', d: 1.2, text: 'Au revoir, ma belle !', keys: ['revoir'] },
  { who: 'bob', d: 4.4, text: "Vers 1890, les étudiants l'utilisent pour un rendez-vous… où personne ne vient.", keys: ['1890', 'personne'], pause: 0.45 },
  { who: 'etudiant', d: 1.6, text: 'Elle viendra… elle viendra…', keys: ['viendra'] },
  { who: 'bob', d: 3.6, text: 'Une autre piste parle des fêtes foraines : on visait un lapin…', keys: ['fêtes foraines'], pause: 0.45 },
  { who: 'forain', d: 1.7, text: 'Touchez le lapin, gagnez un lot !', keys: ['lapin'] },
  { who: 'bob', d: 2.0, text: '…et on repartait souvent sans rien !', keys: ['sans rien'] },
  { who: 'bob', d: 3.2, text: "Mon verdict ? L'argot : faire attendre… pour rien !", keys: ['verdict', 'pour rien'], pause: 0.3 },
  { who: 'rosa', d: 3.2, text: 'Ton rendez-vous ? Il a bu ton rhum… et il est parti sans payer !', keys: ['sans payer'] },
  { who: 'bob', d: 2.0, text: "Il m'a posé un lapin… à l'ancienne !", keys: ["à l'ancienne"] },
  { who: 'bob', d: 3.4, text: 'Abonne-toi, moussaillon : toi, au moins, tu viens au rendez-vous !', keys: ['Abonne-toi'] },
];
// minutage : réel (window.LP_T, produit après les voix) ou estimé
(function () {
  if (window.LP_T) { LP_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = LP_T.words; return; }
  let t = 0.15;   // estimation : les vraies voix parlent ~12 % plus lentement que le texte estimé
  LINES.forEach((L, i) => { L.d *= 1.12; if (i) t += 0.3 + (L.pause || 0); L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const LP_TOTAL = window.LP_T ? LP_T.total : +(LEND(LINES.length - 1) + 2.3).toFixed(2);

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

// ---------- mise en scène ----------
const REST = pz([[-105, 95], [-122, 205]], [[105, 95], [122, 205]]);
const UP = pz([[-140, -125], [-190, -265]], [[140, -125], [190, -265]]);
const EXPLAIN = pz([[-150, 70], [-235, 20]], [[150, 70], [235, 20]]);
const POINT_UP = { ...pz([[-150, -95], [-245, -235]], [[105, 95], [122, 205]]), fL: 1 };
const SHRUG = pz([[-135, 50], [-215, -25]], [[135, 50], [215, -25]]);
const FISTS = pz([[-150, -20], [-90, -120]], [[150, -20], [90, -120]]);
const TABLE_Y = 1240;
function bobSeated(t, x, s, o = {}) {
  const [m, shape] = o.mute ? [0, undefined] : bobMouth(t);
  drawBobFigure(t, { x, y: o.y || 1010, s, pose: o.pose || REST, mood: o.mood || 'normal', m, shape, extra: o.extra });
}
function npcSt(t, who, x, y, s, o = {}) { drawNPC(t, who, { x, y, s, mood: o.mood, arms: o.arms, step: o.step, still: o.still, alpha: o.alpha }); }
function rabbitPop(t, t0, x, y, s) { const k = t < t0 ? 0 : 0.8 + 0.2 * backOut(clamp((t - t0) / 0.25, 0, 1)); if (k > 0) drawRabbit(t, x, y - Math.max(0, 1 - (t - t0) / 0.25) * 60, s * k); }
function stampX(t, t0, x, y, r) { const u = clamp((t - t0) / 0.15, 0, 1); if (u <= 0) return; ctx.save(); ctx.globalAlpha = 0.9; const s = lerp(1.8, 1, easeOut(u)); ctx.translate(x, y); ctx.scale(s, s); line(-r, -r, r, r, '#e0303a', 34); line(r, -r, -r, r, '#e0303a', 34); ctx.restore(); }
function stampText(t, t0, x, y, txt, w = 560) {
  const u = clamp((t - t0) / 0.16, 0, 1); if (u <= 0) return; const s = lerp(2.2, 1, easeOut(u));
  ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * u; ctx.translate(x, y); ctx.rotate(-0.18); ctx.scale(s, s);
  rr(-w / 2, -70, w, 140, 16); fs('rgba(255,255,255,.8)', '#d3202b', 12); ctx.fillStyle = '#d3202b'; ctx.font = '900 64px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 6, w - 40); ctx.restore();
}
const SH = {};
SH.hook = (t, lt) => { // 1re image : le lapin net au centre, zoom rapide + « boing »
  const z = lerp(1.75, 1.45, easeOut(lt / 0.5)); const [sx, sy] = abShake(lt, 0.0, 14, 0.25);
  abCam(540, 1020, z, sx, sy); tavern(t);
  bobSeated(t, 690, 1.0, { pose: UP, mood: 'shock' });
  tavernTable(540, TABLE_Y); mug(860, TABLE_Y, 0.9);
  const k = 0.82 + 0.18 * backOut(clamp(lt / 0.25, 0, 1)); drawRabbit(t, 400, TABLE_Y - 175, 0.95 * k, { earUp: 0.08 });
};
SH.coco = (t, lt) => { abCam(540, 960, 1.0); tavern(t, { noSign: true }); drawCocoTalk(t, 560, 1060, 1.7, npcMouth('coco', t)[0]); };
SH.wide = (t, lt) => {
  abCam(540, 980, 1.0); tavern(t);
  npcSt(t, 'rosa', 930, 900, 0.7, { arms: { L: [[-110, 90], [-120, 200]], R: [[140, 40], [80, 150]] } });
  bobSeated(t, 600, 0.95, { pose: EXPLAIN, mood: 'serious' });
  tavernTable(540, TABLE_Y); mug(780, TABLE_Y, 0.8); hourglass(890, TABLE_Y - 110, t, 0.9);
  drawRabbit(t, 330, TABLE_Y - 150, 0.75);
  stampX(t, LINES[2].a + LINES[2].d * 0.74, 330, TABLE_Y - 220, 150);
};
SH.rosa = (t, lt) => {
  abCam(560, 980, 1.08); tavern(t);
  bobSeated(t, 360, 0.95, { pose: SHRUG, mood: 'curious', mute: true });
  npcSt(t, 'rosa', 800, 880, 0.85, { mood: 'happy', arms: { L: [[-140, 40], [-60, 120]], R: [[140, 20], [200, -20]] } });
  tavernTable(540, TABLE_Y); drawRabbit(t, 560, TABLE_Y - 150, 0.7); mug(780, TABLE_Y, 0.8);
};
function signShot(t, lt, title, sub, pose) {
  abCam(540, 980, 1.0); tavern(t, { noSign: true });
  havSign(540, 330, { title, sub }, t);
  bobSeated(t, 540, 1.0, { pose, mood: 'mis' });
  tavernTable(540, TABLE_Y); drawRabbit(t, 250, TABLE_Y - 150, 0.7); hourglass(820, TABLE_Y - 110, t, 0.9);
}
SH.poser = (t, lt) => signShot(t, lt, 'POSER', '= FAIRE ATTENDRE', POINT_UP);
SH.lapin = (t, lt) => signShot(t, lt, 'LAPIN', '= NE PAS PAYER', EXPLAIN);
SH.cabaret = (t, lt) => { // Paris, vers 1880 : le dandy file sans payer
  abCam(540, 980, 1.0); parisStreet(t);
  cafeTable(380, 1150); npcSt(t, 'dame', 330, 900, 0.7, { mood: LINES[7].a < t ? 'shock' : 'happy' });
  rr(330, 1100, 120, 40, 4); fs('#ffffff', OUT, 3); ctx.fillStyle = '#3a2a1a'; ctx.font = '700 22px Pop'; ctx.textAlign = 'center'; ctx.fillText('ADDITION', 390, 1126);
  const leave = clamp((t - (LINES[6].a + 1.5)) / 3.4, 0, 1);
  npcSt(t, 'dandy', lerp(640, 1000, leave), 900, 0.72, { step: leave > 0 && leave < 1 ? Math.sin(t * 9) * 0.5 : 0, mood: 'happy', arms: { L: [[-110, 60], [-60, 120]], R: [[140, -40], [200, -150]] } });
  ctx.setTransform(1, 0, 0, 1, 0, 0); sepia('PARIS, VERS 1880');
};
SH.student = (t, lt) => { // vers 1890 : l'étudiant attend sous le réverbère
  abCam(540, 980, 1.0); parisStreet(t); bigClock(700, 520, t, 6.0); gasLamp(860);
  npcSt(t, 'etudiant', 480, 900, 0.78, { mood: t > LINES[9].a ? 'shock' : 'happy', arms: { L: [[-110, 90], [-120, 200]], R: [[140, 40], [180, -40]] } });
  // bouquet qui fane
  const wilt = clamp(lt / 6, 0, 1); ctx.save(); ctx.translate(480 + 180 * 0.78, 900 - 40 * 0.78); ctx.rotate(0.3 + wilt * 0.9);
  for (let i = 0; i < 5; i++) { line(0, 0, -20 + i * 10, -90, '#2e7d4f', 5); circle(-20 + i * 10, -95 + wilt * 30, 14, ['#e0303a', '#f2a93b', '#e9a6e0', '#e0303a', '#fff'][i], OUT, 3); }
  ctx.restore();
  for (let i = 0; i < 4; i++) { const u = (lt * 0.4 + i / 4) % 1; circle(560 + i * 20, 860 + u * 560, 8, '#e0303a'); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); sepia('PARIS, VERS 1890');
};
SH.fair = (t, lt) => { // fête foraine : on vise le lapin… et on rate
  abCam(540, 980, 1.0); fairStall(t);
  const sh = Math.sin(t * 2) * 60; for (let i = 0; i < 5; i++) rabbitTarget(220 + i * 160 + sh, 810, 1.0, false);
  npcSt(t, 'forain', 300, 1000, 0.7, { mood: 'happy', arms: { L: [[-110, 90], [-120, 200]], R: [[150, -60], [230, -200]] } });
  const th = LINES[12].a + 0.2; if (t > th && t < th + 0.6) { const u = (t - th) / 0.6; circle(lerp(900, 760, u), lerp(1500, 560, u), 22, '#c8202e', OUT, 4); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); sepia('FÊTE FORAINE, 1900');
};
SH.verdict = (t, lt) => {
  abCam(540, 920, 1.35); tavern(t);
  bobSeated(t, 540, 1.0, { pose: POINT_UP, mood: 'serious' });
  tavernTable(540, TABLE_Y); drawRabbit(t, 260, TABLE_Y - 150, 0.7);
  ctx.setTransform(1, 0, 0, 1, 0, 0); stampText(t, LINES[13].a + 0.9, 540, 560, "VERDICT : L'ARGOT");
};
SH.twist = (t, lt) => { // la note du rendez-vous qui a filé
  abCam(560, 980, 1.05); tavern(t);
  bobSeated(t, 340, 0.95, { pose: t > LINES[14].a + 1.5 ? FISTS : REST, mood: t > LINES[14].a + 1.5 ? 'shock' : 'curious', mute: true });
  npcSt(t, 'rosa', 790, 880, 0.85, { mood: 'happy', arms: { L: [[-110, 90], [-120, 200]], R: [[150, 0], [220, -40]] } });
  tavernTable(540, TABLE_Y);
  const un = clamp((t - (LINES[14].a + 0.8)) / 1.6, 0, 1); ctx.save(); ctx.translate(790 + 220 * 0.85 - 30, 880 - 40 * 0.85); rr(-60, 0, 120, 40 + un * 700, 4); fs('#fffbe9', OUT, 4);
  for (let y = 30; y < 40 + un * 700; y += 32) line(-40, y, 30, y, '#9b8c70', 4); ctx.restore();
};
SH.bobLapin = (t, lt) => {
  abCam(540, 900, 1.7); tavern(t);
  bobSeated(t, 560, 1.0, { pose: FISTS, mood: 'angry' });
  tavernTable(540, TABLE_Y); rabbitPop(t, LINES[15].a + 0.4, 290, TABLE_Y - 150, 0.8);
};
SH.cta = (t, lt) => {
  abCam(540, 980, 1.0 + 0.02 * lt); tavern(t);
  npcSt(t, 'rosa', 920, 900, 0.72, { mood: 'happy', arms: { L: [[-110, 90], [-120, 200]], R: [[140, -60], [190 + Math.sin(t * 10) * 20, -220]] } });
  bobSeated(t, 560, 0.95, { pose: pz([[-105, 95], [-122, 205]], [[150, -110], [200 + Math.sin(t * 14) * 30, -250]]), mood: 'happy' });
  tavernTable(540, TABLE_Y); drawRabbit(t, 300, TABLE_Y - 150, 0.72, { earUp: Math.abs(Math.sin(t * 6)) * 0.2 }); mug(780, TABLE_Y, 0.8);
};
// plans ancrés sur les répliques : [plan, réplique, décalage]
const SHOTDEF = [['hook', 0, -99], ['coco', 1, -0.1], ['wide', 2, -0.1], ['rosa', 3, -0.1], ['poser', 4, -0.1], ['lapin', 5, -0.1], ['cabaret', 6, -0.35], ['student', 8, -0.35],
  ['fair', 10, -0.35], ['verdict', 13, -0.2], ['twist', 14, -0.1], ['bobLapin', 15, -0.1], ['cta', 16, -0.2]];
const LP_SHOTS = SHOTDEF.map(([n, i, o]) => [n, Math.max(0, LINES[i].a + o)]);
const POPS = [[LEND(1) - 0.1, LEND(2) - 1.5, '', '', 0, 0, 0], [LEND(7) + 0.05, LEND(7) + 0.4, "ET L'ADDITION ?!", '#FFFFFF', 330, 520, 84], [LINES[12].a + 0.75, LEND(12) + 0.3, 'RATÉ !', '#FFD93B', 760, 480, 120], [LINES[15].a + 0.4, LINES[15].a + 1.2, 'BOING !', '#FFFFFF', 300, 520, 110]];
function lpFrame(t) {
  let i = LP_SHOTS.length - 1; while (i > 0 && t < LP_SHOTS[i][1]) i--;
  const [name, a] = LP_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  POPS.forEach(([a0, b0, txt, col, x, y, sz]) => { if (txt) abTitle(txt, col, x, y, sz, t, a0, b0); });
  boxCard([['POURQUOI « POSER UN LAPIN » ?', '#FFD93B', 60]], t, -99, 2.2, 'Énigme pirate n°5');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, LINES[16].a + 1.6, 99, 'Énigme pirate n°6 très bientôt…');
  drawSubs(t);
  if (t > LP_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (LP_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
