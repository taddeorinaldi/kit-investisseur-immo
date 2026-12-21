// ================= Épisode spécial « Bob contre le Capitaine fantôme » (≈ 31 s, mode épique) =================
// Pont du Joli Rouge dans la tempête. Le Capitaine fantôme enlève Coco ; Bob réveille le pouvoir de la tempête.
const LINES = [
  { who: 'bob', d: 1.6, text: "Rends-moi Coco, sac d'os !", keys: ['Coco', "d'os"] },
  { who: 'bob', d: 0.6, text: 'Debout…', keys: ['Debout'] },
  { who: 'bob', d: 0.7, text: 'la tempête !', keys: ['tempête'] },
  { who: 'coco', d: 1.7, text: 'Croâ ! Frimeur !', keys: ['Frimeur'] },
  { who: 'bob', d: 3.5, text: 'Feu ou glace, le prochain pouvoir ? Abonne-toi, moussaillon !', keys: ['Feu', 'glace', 'Abonne-toi'] },
];
// minutage : réel (window.TP_T, produit par tp_build.py) ou estimé
(function () {
  if (window.TP_T) { TP_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = TP_T.words; return; }
  let t = 0.08; LINES.forEach((L, i) => { if (i) t += 0.18; L.a = t; t += L.d; });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const TP_TOTAL = window.TP_T ? TP_T.total : +(LEND(LINES.length - 1) + 2.2).toFixed(2);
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
function popScale(t, t0, d = 0.3) { return backOut(clamp((t - t0) / d, 0, 1)); }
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
// ---------- mise en scène ----------
function scr() { ctx.setTransform(1, 0, 0, 1, 0, 0); }
const easeIn = u => u * u * u;
const GUARD_P = pz([[-120, 60], [-60, 150]], [[150, 10], [230, -40]]);
const RAISE_P = pz([[-140, 40], [-215, -10]], [[130, -120], [95, -265]]);
const THRUST_P = pz([[-110, 80], [-150, 190]], [[170, -60], [310, -110]]);
const CATCH_P = pz([[-130, 40], [-205, 10]], [[165, -150], [230, -305]]);
const UPPER_P = pz([[-130, 60], [-215, 110]], [[150, -170], [165, -340]]);
const SLUMP_P = pz([[-105, 110], [-160, 235]], [[105, 110], [160, 235]]);
const FLUNG_P = pz([[-150, -80], [-235, -170]], [[150, -60], [245, -40]]);
const UP_P = pz([[-150, -130], [-215, -280]], [[150, -130], [215, -280]]);
const WAVE = (t) => pz([[-105, 95], [-122, 205]], [[150, -110], [200 + Math.sin(t * 14) * 30, -250]]);
function cocoM(t) { if (window.MOUTHS && MOUTHS.coco) return MOUTHS.coco.open[Math.round(t * 30)] || 0; return estMouth('coco', t)[0]; }
function greenLight(x, y, r, a = 0.5) { const g = ctx.createRadialGradient(x, y, 30, x, y, r); g.addColorStop(0, `rgba(99,255,134,${a})`); g.addColorStop(1, 'rgba(99,255,134,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
function cyanLight(x, y, r, a = 0.5) { const g = ctx.createRadialGradient(x, y, 30, x, y, r); g.addColorStop(0, `rgba(122,246,255,${a})`); g.addColorStop(1, 'rgba(122,246,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
function impact(lt, t0, n = 2) { if (lt >= t0 && lt < t0 + n / 30) invertFrame(); }
// minutage des plans (s) ; les instants liés à la voix viennent des mots datés
const BOLT = wordT(2, /^tempête/, 0.1);
const T = { reveal: 1.95, charge: 3.6, clash: 4.5, hitC: 4.52, snap: 4.9, swipe: 5.37, crash: 6.1, hitM: 6.16, loom: 7.15, black: 9.8, eye: 10.35,
  temp: LINES[2].a - 0.02, power: 13.4, catch: 15.3, upper: 16.0, hitU: 16.14, leap: 17.3, beam: 18.3, fire: 18.36, white: 19.34, shatter: 19.65,
  calm: 21.3, coco: LINES[3].a - 0.1, cta: LINES[4].a - 0.17 };
const SH = {};
SH.hook = (t, lt) => { // gros plan : le coup de faux passe devant Bob, éclair, « Rends-moi Coco, sac d'os ! »
  const z = lerp(1.14, 1.0, easeOut(clamp(lt / 0.5, 0, 1))) + 0.02 * lt, [sx, sy] = abShake(lt, 0, 24, 0.45);
  abCam(540, 960, z, sx, sy);
  tpSky(t, { dark: true });
  if (lt < 0.3) { ctx.save(); ctx.globalAlpha = 1 - lt / 0.3; ctx.fillStyle = '#ffffff'; ctx.fillRect(-400, -400, 1900, 1550); tpBolt(900, -200, 760, 1150, 3, 14, 1); ctx.restore(); }
  tpSea(t); ghostShip(t, 860, 1120, 0.8); tpFog(t, 1120, 0.6);
  ctx.fillStyle = TPC.rail; ctx.fillRect(-400, 1330, 1900, 80);
  tpRain(t, 1.1);
  greenLight(1250, 760, 900, 0.5);
  const [m, shp] = bobMouth(t);
  tpBob(t, { x: 470, y: 1300, s: 2.0, pose: GUARD_P, mood: 'angry', m, shape: shp, mode: 'col', sword: -0.75 });
  const u = clamp((lt + 0.1) / 0.4, 0, 1);
  if (u < 1) { ctx.save(); ctx.globalAlpha = 0.95 * (1 - u * u); smear(1560, 1350, 1020, -1.8, -1.8 - 1.35 * easeOut(Math.max(0.12, u)), 120, 'rgba(225,255,232,.9)', TPC.green); ctx.restore(); }
  greenLight(1150, 900, 600, 0.22);
};
SH.reveal = (t, lt) => { // le Capitaine fantôme surgit de la brume, Coco prisonnier de sa lanterne
  const [sx, sy] = abShake(lt, 0.3, 12, 0.5); abCam(540, 960, 1.0 + 0.035 * lt, sx, sy);
  tpBack(t, { noShip: true, dark: true });
  const up = easeOut(clamp(lt / 0.7, 0, 1)), laugh = lt > 0.15;
  ghostCap(t, 650, lerp(1750, 1010, up), 1.0, { lantern: true, eyes: clamp((lt - 0.3) / 0.12, 0, 1), jaw: laugh ? 0.35 + 0.45 * Math.abs(Math.sin(t * 15)) : 0.05,
    arm: [-120, -40, -190, 70], sa: -0.1, cocoM: 0.5 + 0.5 * Math.abs(Math.sin(t * 19)) });
  tpFront(t, {}); tpFog(t, 1480, 0.8);
  tpBob(t, { x: 160, y: 1440, s: 0.62, pose: GUARD_P, sword: -0.8, mode: 'red' });
  tpRain(t, 1);
  if (lt > 0.3 && lt < 0.45) screenFill('rgb(99,255,134)', 0.35 * (1 - (lt - 0.3) / 0.15));
};
SH.charge = (t, lt) => { // Bob charge, sabre levé (traînées de vitesse, images rémanentes)
  abCam(540, 960, 1.05);
  tpBack(t, { pan: lt * 900, dark: true }); tpFront(t, { pan: lt * 2200 });
  greenLight(1300, 800, 700, 0.45);
  streaks(t, 0, 'rgba(25,25,25,.45)', 30);
  const x = 360 + lt * 200;
  [3, 2, 1].forEach(k => { ctx.save(); ctx.globalAlpha = 0.16 * (4 - k); tpBob(t, { x: x - k * 120, y: 1060, s: 0.85, pose: RAISE_P, rot: 0.22, legs: 'run', step: Math.sin((lt - k * 0.03) * 26), sword: -2.5, mode: 'red' }); ctx.restore(); });
  tpBob(t, { x, y: 1060, s: 0.85, pose: RAISE_P, rot: 0.22, legs: 'run', step: Math.sin(lt * 26), sword: -2.5, mode: 'red' });
  tpRain(t, 0.8, 0.9);
};
SH.clash = (t, lt) => { // CLANG : le sabre contre la faux (image inversée, étincelles, onde de choc)
  const [sx, sy] = abShake(lt, 0.02, 30, 0.4); abCam(540, 960, 1.0 + 0.06 * lt, sx, sy);
  ctx.fillStyle = '#c9ccce'; ctx.fillRect(-300, -300, 1700, 2500);
  focusLines(560, 800, t, 'rgba(20,20,20,.85)', 54, 300);
  ghostCap(t, 900, 1060, 1.05, { mode: 'ink', arm: [-150, -60, -230, -120], sa: -1.95, eyes: 1, jaw: 0.2, glow: 0.8 });
  tpBob(t, { x: 230, y: 1260, s: 1.05, pose: THRUST_P, sword: -0.9, mode: 'red' });
  sparksFx(560, 800, t, LINES[0] ? T.hitC : 0, '#ffffff', 26, 1300); sparksFx(560, 800, t, T.hitC + 0.12, '#fff6a8', 14, 900);
  shockRing(560, 800, (t - T.hitC) / 0.35, '#ffffff', 600);
  if (t > T.hitC && t < T.hitC + 0.1) { ctx.save(); ctx.shadowColor = '#fff'; ctx.shadowBlur = 60; circle(560, 800, 90 * (1 - (t - T.hitC) / 0.1), '#ffffff'); ctx.restore(); }
  impact(t, T.hitC, 2);
};
SH.snap = (t, lt) => { // le sabre casse : la lame tourne dans les airs (ralenti)
  abCam(540, 960, 1.0);
  ctx.fillStyle = '#d3d5d7'; ctx.fillRect(-300, -300, 1700, 2500);
  focusLines(700, 500, t, 'rgba(30,30,30,.5)', 40, 420);
  tpBob(t, { x: 330, y: 1560, s: 1.55, pose: GUARD_P, mood: 'shock', m: 0, mode: 'col', sword: -0.75, broken: true });
  const u = lt / 0.47, bx = lerp(560, 930, u), by = lerp(900, 250, easeOut(u));
  ctx.save(); ctx.translate(bx, by); ctx.rotate(lt * 22); ctx.beginPath(); ctx.rect(85, -40, 160, 80); ctx.clip(); abSword(0, 0, 0, 1.6, '#e9eef2'); ctx.restore();
  sparksFx(560, 900, t, T.snap, '#ffffff', 16, 700);
  stampText(t, T.snap + 0.04, 760, 1180, 'CRAC !', 420, '#121212');
};
SH.swipe = (t, lt) => { // la faux balaie : Bob est projeté
  const [sx, sy] = abShake(lt, 0, 34, 0.5); abCam(540, 960, 1.0, sx, sy);
  tpBack(t, { dark: true, noShip: true }); tpFront(t, {});
  const u = clamp(lt / 0.22, 0, 1);
  ghostCap(t, 780, 1000, 1.0, { mode: 'ink', arm: [-130, -40, -200, 20], sa: lerp(-1.3, 1.5, easeOut(u)), eyes: 1, jaw: 0.5 });
  if (lt < 0.45) { ctx.save(); ctx.globalAlpha = 1 - lt / 0.45; smear(580, 1010, 520, -2.4, -2.4 - 2.6 * easeOut(Math.max(0.15, u)), 160, 'rgba(225,255,232,.95)', TPC.green); ctx.restore(); }
  const f = clamp((lt - 0.04) / 0.6, 0, 1);
  tpBob(t, { x: lerp(420, -260, f), y: 1080 - Math.sin(f * Math.PI) * 280, s: 0.8, pose: FLUNG_P, rot: -lt * 9, legs: 'swing', mode: 'red', sword: -0.5, broken: true });
  streaks(t, 0.15, 'rgba(20,20,20,.4)', 18);
  impact(lt, 0, 2);
};
SH.crash = (t, lt) => { // Bob s'écrase contre le grand mât
  const [sx, sy] = abShake(t, T.hitM, 30, 0.45); abCam(540, 960, 1.0, sx, sy);
  tpBack(t, { dark: true }); tpFront(t, { mast: 330 });
  greenLight(1250, 900, 800, 0.4 + 0.2 * lt);
  const f = clamp(lt / 0.06, 0, 1), sl = clamp((lt - 0.25) / 0.5, 0, 1);
  if (lt < 0.06) tpBob(t, { x: lerp(1100, 470, f), y: 900, s: 0.8, pose: FLUNG_P, rot: -2.4 - lt * 20, legs: 'swing', mode: 'red', sword: -0.5, broken: true });
  else tpBob(t, { x: 450, y: lerp(880, 1245, easeOut(sl)), s: 0.8, pose: SLUMP_P, rot: -0.12, legs: 'swing', mode: 'red', sword: 1.1, broken: true });
  splinters(400, 900, t, T.hitM, 16); shockRing(400, 900, (t - T.hitM) / 0.3, '#ffffff', 380);
  if (t > T.hitM && t < T.hitM + 0.6) { ctx.save(); ctx.globalAlpha = 0.5 * (1 - (t - T.hitM) / 0.6); for (let k = 0; k < 8; k++) circle(400 + Math.cos(k) * 120 * (1 + lt), 1500 - k * 10, 60 + 40 * lt, '#9a9da0'); ctx.restore(); }
  impact(t, T.hitM, 2);
};
SH.loom = (t, lt) => { // contre-plongée : le fantôme se dresse au-dessus de Bob, faux levée
  const z = 1.0 + 0.05 * lt; abCam(540, 960, z, ...abShake(lt, 0, 6, 2.6));
  tpSky(t, { dark: true });
  [0.45, 1.6].forEach(a => { if (lt > a && lt < a + 0.2) { ctx.save(); ctx.globalAlpha = 1 - (lt - a) / 0.2; ctx.fillStyle = '#ffffff'; ctx.fillRect(-300, -300, 1700, 1600); tpBolt(200 + a * 300, -200, 300 + a * 200, 900, 9 + a, 12, 1); ctx.restore(); } });
  const lift = easeOut(clamp(lt / 1.6, 0, 1)), down = clamp((lt - 2.3) / 0.35, 0, 1);
  ghostCap(t, 600, 1360, 1.25, { lantern: true, arm: [-120, -240, lerp(-120, -140, lift), lerp(-230, -340, lift)], sa: lerp(0.05, 0.3, lift) - 1.9 * down * down, eyes: 1,
    jaw: lt > 0.3 && lt < 1.6 ? 0.3 + 0.5 * Math.abs(Math.sin(t * 14)) : 0.1, cocoM: Math.abs(Math.sin(t * 11)) });
  tpRain(t, 1.2);
  tpBob(t, { x: 210, y: 2060, s: 1.35, pose: SLUMP_P, mode: 'red', mood: 'worried' });
  screenFill('#000000', 0.12 + 0.25 * lt / 2.65);
};
SH.black = (t, lt) => { // noir… silence… un œil s'allume : « Debout… »
  scr(); ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 1080, 1920);
  const e = clamp((t - T.eye) / 0.5, 0, 1);
  if (e > 0) {
    abCam(540, 960, 1.0);
    ctx.save(); ctx.globalAlpha = 0.18 + 0.25 * e; withFilter('brightness(0.25) saturate(0.4)', () => drawBobFigure(t, { x: 520, y: 1480, s: 2.6, pose: SLUMP_P, mood: 'serious', m: 0, still: true, coco: false })); ctx.restore();
    ctx.save(); ctx.translate(520 + 46 * 2.6, 1480 - 182 * 2.6); ctx.scale(2.6, 2.6 * (0.15 + 0.85 * e));
    ctx.shadowColor = TPC.cyan; ctx.shadowBlur = 50; ellipse(0, 0, 26, 18, 0, '#ffffff'); ellipse(0, 0, 40, 8, 0, 'rgba(122,246,255,.9)'); ctx.restore();
    if (t > LINES[1].a + 0.4) for (let k = 0; k < 3; k++) tpBolt(640, 1000, 640 + Math.cos(t * 9 + k * 2) * 260, 1000 + Math.sin(t * 7 + k * 2) * 220, Math.floor(t * 20) + k, 4, 0.8);
  }
};
SH.tempete = (t, lt) => { // « la tempête ! » : la foudre frappe Bob
  const [sx, sy] = abShake(t, BOLT, 30, 0.6); abCam(540, 960, 1.0 + 0.05 * lt, sx, sy);
  tpSky(t, { dark: true }); ctx.fillStyle = 'rgba(30,32,36,.55)'; ctx.fillRect(-300, -300, 1700, 2500);
  focusLines(560, 640, t, 'rgba(230,250,255,.6)', 40, 520);
  tpRain(t, 1.6, 0.5, 'rgba(200,230,240,.45)');
  const [m, shp] = bobMouth(t);
  tpBob(t, { x: 480, y: 1330, s: 2.0, pose: GUARD_P, mood: 'angry', m, shape: shp, mode: 'col', glow: t > BOLT ? 'cyan' : null, eye: 1, sword: -0.75, broken: true });
  if (t > BOLT - 0.03 && t < BOLT + 0.5) { const a = 1 - (t - BOLT) / 0.5; ctx.save(); ctx.globalAlpha = a; tpBolt(760, -200, 560, 650, Math.floor(t * 15), 22, 1.4); ctx.restore(); }
  if (t > BOLT && t < BOLT + 0.25) screenFill('#ffffff', 1 - (t - BOLT) / 0.25);
  impact(t, BOLT + 0.08, 2);
};
SH.power = (t, lt) => { // le pouvoir : foudre en colonne, vague géante, « LA TEMPÊTE ! »
  const [sx, sy] = [Math.sin(t * 61) * 7, Math.cos(t * 53) * 7]; abCam(540, 960, 1.0 + 0.04 * lt, sx, sy);
  tpSky(t, { dark: true });
  giantWave(t, 420, lerp(250, 1350, easeOut(clamp(lt / 1.9, 0, 1))), 0, '#3f4449');
  tpSea(t); tpFront(t, {});
  const sw = clamp((lt - 1.45) / 0.35, 0, 1);
  ghostCap(t, 850, 980, 0.85, { mode: 'ink', arm: [-120, -200, -150, -330], sa: lerp(-1.0, 0.6, sw * sw), eyes: 1, jaw: 0.6, lantern: true, cocoM: 0.6 });
  for (let k = 0; k < 2; k++) tpBolt(480 + k * 120, -300, 520, 640, Math.floor(t * 15) * 3 + k, 14 - k * 5, 1.2);
  tpBob(t, { x: 520, y: 1040 - 50 * easeOut(clamp(lt / 0.8, 0, 1)), s: 0.85, pose: UP_P, mood: 'angry', mode: 'red', glow: 'cyan', eye: 1, sword: null });
  cyanLight(520, 800, 700, 0.35);
  tpRain(t, 1.6, 0.9 - 0.3 * Math.sin(t * 3), 'rgba(40,44,48,.5)');
  scr(); stampText(t, T.power + 0.12, 540, 300, 'LA TEMPÊTE !', 700, '#1d7fd8');
};
SH.catch = (t, lt) => { // Bob attrape la faux à mains nues : elle se fissure
  const [sx, sy] = abShake(lt, 0, 26, 0.4); abCam(540, 960, 1.0, sx, sy);
  ctx.fillStyle = '#c4c7ca'; ctx.fillRect(-300, -300, 1700, 2500);
  focusLines(470, 640, t, 'rgba(20,20,20,.8)', 50, 360);
  ghostCap(t, 960, 980, 1.05, { mode: 'ink', arm: [-150, -150, -230, -260], sa: -1.65, eyes: 1, jaw: 0.1, scytheCrack: clamp(lt / 0.5, 0, 1) });
  tpBob(t, { x: 300, y: 1230, s: 1.0, pose: CATCH_P, mood: 'angry', mode: 'red', glow: 'cyan', eye: 1, spark: true });
  impact(lt, 0, 2);
};
SH.upper = (t, lt) => { // uppercut de foudre : la faux vole en éclats, le fantôme est projeté en l'air
  const [sx, sy] = abShake(t, T.hitU, 36, 0.5); abCam(540, 960, 1.0, sx, sy);
  tpBack(t, { dark: true, noShip: true }); tpFront(t, {});
  const d = clamp((t - T.upper) / 0.14, 0, 1), fly = clamp((t - T.hitU) / 0.9, 0, 1);
  ghostCap(t, 700 + 120 * fly, 1000 - 1500 * easeOut(fly), 0.95, { mode: 'ink', arm: [-120, -40, -200, 40], noScythe: t > T.hitU, rot: 1.2 * fly, eyes: 1, jaw: 0.8 });
  if (t > T.hitU) { const r = rng(5), u = t - T.hitU; for (let k = 0; k < 14; k++) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - u / 0.9); ctx.translate(560 + (r() - 0.5) * 900 * u * 2, 620 - (r() * 900) * u * 1.6 + 900 * u * u); ctx.rotate(u * 10 * (r() - 0.5)); poly([[0, -40], [30, 30], [-26, 20]], k % 2 ? '#d9dcd8' : TPC.green, OUT, 3); ctx.restore(); } }
  const bx = lerp(-100, 470, easeOut(d));
  if (d < 1) for (let k = 1; k <= 3; k++) { ctx.save(); ctx.globalAlpha = 0.25; tpBob(t, { x: bx - k * 140, y: 1100, s: 0.85, pose: GUARD_P, rot: 0.3, legs: 'run', step: 0.6, mode: 'white', glow: 'cyan' }); ctx.restore(); }
  tpBob(t, { x: bx, y: 1100 - 120 * Math.sin(Math.min(1, fly * 2) * Math.PI / 2), s: 0.85, pose: t > T.hitU - 0.05 ? UPPER_P : GUARD_P, rot: t > T.hitU ? -0.1 : 0.3, legs: t > T.hitU ? 'swing' : 'run', step: 0.6, mode: 'red', glow: 'cyan', eye: 1, spark: true });
  if (d < 1) streaks(t, 0, 'rgba(122,246,255,.8)', 24);
  shockRing(560, 640, (t - T.hitU) / 0.35, '#ffffff', 700);
  impact(t, T.hitU, 3);
};
SH.leap = (t, lt) => { // contre-jour blanc : Bob bondit, la mer s'enroule autour de son bras
  abCam(540, 960, 1.0 + 0.04 * lt);
  ctx.fillStyle = '#f4f6f7'; ctx.fillRect(-300, -300, 1700, 2500);
  focusLines(540, 700, t, 'rgba(160,166,172,.6)', 40, 300);
  giantWave(t, 300, 1550, clamp(lt, 0, 1), '#5c6268');
  const j = easeOut(clamp(lt / 0.6, 0, 1)), x = 540, y = lerp(1500, 900, j);
  ghostCap(t, 880, 260, 0.5, { mode: 'ink', noScythe: true, rot: 2.4 + lt * 2, glow: 0.6 });
  tpBob(t, { x, y, s: 0.85, pose: UP_P, legs: 'swing', mode: 'ink', glow: 'cyan', eye: 1 });
  ctx.save(); ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * 14 + t * 12 + k * 2.1, rad = 90 + 60 * u; ctx.lineTo(x + 180 * 0.85 + Math.cos(a) * rad, y - 280 * 0.85 - u * 500 + Math.sin(a) * rad * 0.35); } ctx.strokeStyle = k ? 'rgba(122,246,255,.85)' : '#ffffff'; ctx.lineWidth = 16 - k * 4; ctx.stroke(); } ctx.restore();
};
SH.beam = (t, lt) => { // le rayon de la tempête + la vague géante s'abattent sur le fantôme
  const [sx, sy] = [Math.sin(t * 71) * 18, Math.cos(t * 59) * 18]; abCam(540, 960, 1.0, sx, sy);
  ctx.fillStyle = '#b9bdc1'; ctx.fillRect(-300, -300, 1700, 2500);
  focusLines(820, 600, t, 'rgba(20,20,20,.75)', 50, 260);
  giantWave(t, -500 + 900 * easeIn(clamp(lt / 1.0, 0, 1)), 1700, 1, '#3f4449');
  const f = clamp((t - T.fire) / 0.12, 0, 1);
  ghostCap(t, 820 + 60 * lt, 620 - 40 * lt, 0.8, { mode: 'ink', noScythe: true, crack: clamp((lt - 0.2) / 0.8, 0, 1), eyes: 1, jaw: 0.9, lantern: true, cocoM: 0.8 });
  const R = -0.62, P = THRUST_P.R[1], hx = 260 + 0.9 * (P[0] * Math.cos(R) - P[1] * Math.sin(R)), hy = 1380 + 0.9 * (P[0] * Math.sin(R) + P[1] * Math.cos(R));
  tpBob(t, { x: 260, y: 1380, s: 0.9, pose: THRUST_P, rot: R, mode: 'red', glow: 'cyan', eye: 1 });
  if (f > 0) beam(hx, hy, hx + (840 - hx) * 2.4, hy + (600 - hy) * 2.4, 30 + 110 * f + 12 * Math.sin(t * 50), t);
  impact(t, T.fire, 2);
};
SH.white = (t, lt) => { // flash blanc : le fantôme se fissure de partout
  scr(); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1080, 1920);
  abCam(540, 960, 1.0 + 0.1 * lt);
  ghostCap(t, 560, 1000, 1.25, { mode: 'ink', noScythe: true, crack: 1, eyes: 1, jaw: 1, glow: 0 });
  for (let k = 0; k < 16; k++) { const a = k * 0.39 + lt; ctx.save(); ctx.globalAlpha = 0.12; poly([[560, 900], [560 + Math.cos(a - 0.05) * 2000, 900 + Math.sin(a - 0.05) * 2000], [560 + Math.cos(a + 0.05) * 2000, 900 + Math.sin(a + 0.05) * 2000]], '#000'); ctx.restore(); }
};
SH.shatter = (t, lt) => { // le fantôme vole en éclats, Coco s'échappe de la lanterne
  abCam(540, 960, 1.0);
  const br = clamp(lt / 1.6, 0, 1); ctx.fillStyle = `rgb(${210 + 40 * br},${213 + 38 * br},${216 + 36 * br})`; ctx.fillRect(-300, -300, 1700, 2500);
  tpSea(t);
  const u = easeOut(clamp(lt / 1.2, 0, 1));
  ghostShards(t, 600, 980, 1.0, u, { mode: 'ink', noScythe: true, eyes: 1 - u });
  ashFx(600, 900, t, T.shatter, 2.6, 120);
  const c = clamp((lt - 0.1) / 1.2, 0, 1);
  drawCocoTalk(t, lerp(780, 260, c), lerp(1080, 560, easeOut(c)) + Math.sin(t * 9) * 20, 0.28, 0.7);
  tpBob(t, { x: 170, y: 1500, s: 0.7, pose: GUARD_P, mood: 'serious', mode: 'red', glow: lt < 0.8 ? 'cyan' : null, eye: 1 - br });
};
SH.calm = (t, lt) => { // l'aube : les couleurs reviennent, Coco se pose sur l'épaule de Bob
  abCam(540, 960, 1.0 + 0.02 * lt);
  calmBack(t); tpFront(t, { calm: true });
  ashFx(800, 500, t, T.shatter, 3.6, 40);
  const land = clamp((lt - 0.2) / 1.0, 0, 1), landed = land >= 1;
  tpBob(t, { x: 520, y: 1000, s: 0.88, pose: landed ? pz([[-105, 95], [-122, 205]], [[140, 60], [200, 120]]) : pz([[-105, 95], [-122, 205]], [[150, -110], [200, -240]]), mood: landed ? 'happy' : 'smug', m: 0, mode: 'col', desat: false, coco: landed, eye: Math.max(0, 1 - lt / 0.5), sword: 0.9, broken: true });
  if (!landed) drawCocoTalk(t, lerp(940, 520 - 72 * 0.88, easeOut(land)), lerp(300, 1000 - 95 * 0.88, easeOut(land)) + Math.sin(t * 11) * 14, lerp(0.3, 0.2, land), 0.7);
  scr(); stampText(t, T.calm + 1.3, 560, 330, 'VICTOIRE !', 560, '#1d9e43');
};
SH.coco = (t, lt) => { // « Croâ ! Frimeur ! » — Coco, l'air blasé ; Bob vexé
  abCam(540, 960, 1.0 + 0.02 * lt);
  calmBack(t); tpFront(t, { calm: true });
  tpBob(t, { x: 250, y: 1150, s: 1.0, pose: SLUMP_P, mood: lt > 0.9 ? 'shock' : 'happy', m: 0, mode: 'col', desat: false, coco: false, sword: 0.9, broken: true });
  const x = 690, y = 900, s = 0.95; drawCocoTalk(t, x, y, s, cocoM(t));
  const by = Math.sin(t * 6) * 6; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(0, by);
  ctx.beginPath(); ctx.arc(50, -160, 28, Math.PI, 0); ctx.closePath(); fs('#2ea84e', OUT, 5); line(18, -160, 82, -160, OUT, 6); ctx.restore();
};
SH.cta = (t, lt) => { // « Feu ou glace, le prochain pouvoir ? Abonne-toi, moussaillon ! »
  abCam(540, 960, 1.0);
  calmBack(t); tpFront(t, { calm: true });
  const [m, shp] = bobMouth(t);
  tpBob(t, { x: 300, y: 1130, s: 0.95, pose: WAVE(t), mood: 'happy', m, shape: shp, mode: 'col', desat: false, coco: true, sword: null });
  const TA = wordT(4, /^Feu/, 0.1), TB = wordT(4, /^glace/, 0.4), TS = wordT(4, /^Abonne/, 2.4);
  const out = 1 - clamp((t - TS + 0.1) / 0.25, 0, 1);
  if (out > 0) { ctx.save(); ctx.translate(780, 900); ctx.scale(out, out); ctx.translate(-780, -900);
    imgCard(780, 700, popScale(t, TA - 0.05) * 0.8, 'FEU', () => { for (let k = 0; k < 5; k++) { const a = Math.sin(t * 9 + k) * 12; poly([[-120 + k * 60, 110], [-90 + k * 60 + a, -120 + (k % 2) * 60], [-60 + k * 60, 110]], k % 2 ? '#ffb22e' : '#e5402a'); } });
    imgCard(780, 1160, popScale(t, TB - 0.05) * 0.8, 'GLACE', () => { ctx.save(); ctx.translate(0, -20); for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); line(0, 0, 0, -120, '#2f8fd6', 16); line(0, -70, -30, -100, '#2f8fd6', 10); line(0, -70, 30, -100, '#2f8fd6', 10); } ctx.restore(); });
    ctx.restore(); }
  scr();
  abTitle('PROCHAIN POUVOIR ?', '#FFD93B', 540, 330, 84, t, TA + 0.5, TS - 0.15);
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, TS - 0.05, 99, 'Feu ou glace ? Réponds en 1 mot !');
};
const SHOTDEF = [['hook', 0], ['reveal', T.reveal], ['charge', T.charge], ['clash', T.clash], ['snap', T.snap], ['swipe', T.swipe], ['crash', T.crash], ['loom', T.loom],
  ['black', T.black], ['tempete', T.temp], ['power', T.power], ['catch', T.catch], ['upper', T.upper], ['leap', T.leap], ['beam', T.beam], ['white', T.white],
  ['shatter', T.shatter], ['calm', T.calm], ['coco', T.coco], ['cta', T.cta]];
function tpFrame(t) {
  let i = SHOTDEF.length - 1; while (i > 0 && t < SHOTDEF[i][1]) i--;
  const [name, a] = SHOTDEF[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  scr();
  boxCard([['BOB CONTRE LE', '#FFD93B', 74], ['CAPITAINE FANTÔME', '#FFD93B', 74]], t, -99, 2.5, 'Épisode spécial');
  drawSubs(t);
  if (t > TP_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (TP_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
// ---------- sons : bruitages de synthèse (sfx_lib) + vrais bruitages ElevenLabs (real : fichier, début, gain, coupe, durée) ----------
window.TP_SFX = (function () {
  const E = [], R = [], add = (k, t, g) => E.push([k, +Math.max(0, t).toFixed(3), g]), real = (f, t, g, from = 0, dur = 99) => R.push({ f, t: +t.toFixed(3), g, from, dur });
  SHOTDEF.slice(1).forEach(([n, t]) => { if (!['black', 'white', 'clash', 'tempete'].includes(n)) add('whoosh', t, 0.12); });
  real('fx_thunder', 0.0, 0.9, 0, 3.2); add('swish', 0.02, 0.3);
  real('fx_laugh', 2.0, 0.95, 0, 3.0); add('squawk', 2.35, 0.09);
  [0, 0.2, 0.4, 0.6].forEach(d => add('step', T.charge + 0.05 + d, 0.16));
  real('fx_clash', T.hitC - 0.15, 1.0, 0, 2.2);
  add('crack', T.snap + 0.02, 0.22); add('whiz', T.snap + 0.1, 0.1);
  add('swish', T.swipe, 0.35); add('whoosh', T.swipe + 0.05, 0.25);
  add('thudbig', T.hitM, 0.33); add('crack', T.hitM + 0.01, 0.14);
  real('fx_laugh', T.loom + 0.35, 0.6, 0.2, 2.0); real('fx_thunder', T.loom + 0.45, 0.5, 0, 2.0); real('fx_thunder', T.loom + 1.6, 0.45, 0, 1.8);
  add('whoosh', T.black - 0.12, 0.25);
  [0.25, 0.9, 1.6].forEach(d => add('thud', T.black + d, 0.55));
  add('sparkle', T.eye + 0.1, 0.08);
  real('fx_thunder', BOLT - 0.02, 1.0, 0, 3.0); real('fx_power', BOLT + 0.15, 0.85, 0, 3.0);
  real('fx_wave', T.fire - 4.9, 0.75, 0, 7.5);
  real('fx_clash', T.catch - 0.15, 0.85, 0, 1.6);
  add('boom', T.hitU, 0.12); add('thudbig', T.hitU, 0.2); add('whoosh', T.upper, 0.3);
  add('whiz', T.leap + 0.05, 0.12);
  real('fx_thunder', T.fire - 0.04, 0.85, 0, 2.5); add('boom', T.fire, 0.16);
  real('fx_shatter', T.shatter - 0.2, 1.0, 0, 3.4);
  add('sparkle', T.calm + 0.1, 0.14); add('flutter', T.calm + 0.3, 0.22); add('squawk', T.calm + 1.25, 0.1); add('cheer', T.calm + 1.3, 0.06);
  add('trombone', T.coco + 0.95, 0.06);
  const TA = wordT(4, /^Feu/, 0.1), TB = wordT(4, /^glace/, 0.4), TS = wordT(4, /^Abonne/, 2.4);
  add('pop', TA - 0.05, 0.16); add('pop', TB - 0.05, 0.16); add('ding', TS - 0.05, 0.18);
  return { total: TP_TOTAL, off: 0, events: E, real: R };
})();
