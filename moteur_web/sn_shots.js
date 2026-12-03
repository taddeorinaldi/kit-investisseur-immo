// ================= « Les surnoms pirates » : script, sous-titres, plans =================
// who : vo (voix off de Bob, bouche fermée) | bob (Bob à l'écran) | teach | jack | olonnais | leclerc | anne | jacquotte
const LINES = [
  { who: 'vo', a: 0.15, d: 2.5, text: 'Ce pirate allumait des mèches sous son propre chapeau !', keys: ['mèches', 'chapeau'] },
  { who: 'vo', a: 2.85, d: 4.9, text: "À La Havane, chaque pirate a son surnom… et l'une d'eux n'a peut-être jamais existé !", keys: ['surnom', 'jamais existé'] },
  { who: 'vo', a: 7.95, d: 5.4, text: 'Barbe Noire, pour sa barbe noire tressée de rubans. Et la fumée ? Pour terroriser ses ennemis !', keys: ['rubans', 'terroriser'] },
  { who: 'teach', a: 13.45, d: 1.3, text: "T'as du feu, l'ami ?", keys: ['feu'] },
  { who: 'vo', a: 15.0, d: 4.6, text: 'Calico Jack, lui, doit son nom au calicot : le tissu coloré de ses habits.', keys: ['calicot'] },
  { who: 'jack', a: 19.75, d: 1.4, text: "Avoue… j'ai du style !", keys: ['style'] },
  { who: 'vo', a: 21.4, d: 3.9, text: "L'Olonnais ? Facile : il venait des Sables-d'Olonne, en Vendée.", keys: ["Sables-d'Olonne"] },
  { who: 'olonnais', a: 25.4, d: 1.1, text: "Et fier de l'être !", keys: ['fier'] },
  { who: 'vo', a: 26.8, d: 6.0, text: "François Le Clerc a perdu une jambe au combat. Les Espagnols l'ont surnommé Jambe de Bois… comme moi !", keys: ['Jambe de Bois'] },
  { who: 'leclerc', a: 32.95, d: 1.1, text: 'Toc toc, collègue !', keys: ['collègue'] },
  { who: 'vo', a: 34.3, d: 4.9, text: "Anne Dieu-le-Veut aurait défié un pirate en duel… et il l'a demandée en mariage !", keys: ['duel', 'mariage'] },
  { who: 'anne', a: 39.35, d: 1.6, text: 'Ce que je veux… Dieu le veut !', keys: ['Dieu le veut'] },
  { who: 'vo', a: 41.2, d: 3.9, text: 'Jacquotte Delahaye aurait simulé sa mort pour revenir encore plus forte…', keys: ['simulé sa mort'] },
  { who: 'jacquotte', a: 45.25, d: 1.5, text: 'Bouh ! Tu me croyais morte ?', keys: ['morte'] },
  { who: 'vo', a: 46.9, d: 4.0, text: "Mon verdict ? Aucune preuve qu'elle ait existé… c'est sûrement une légende !", keys: ['légende'] },
  { who: 'anne', a: 51.1, d: 1.4, text: 'Et toi, pourquoi « Bob » ?', keys: ['Bob'] },
  { who: 'bob', a: 52.7, d: 2.2, text: "Ça, matelot… c'est une autre histoire !", keys: ['autre histoire'] },
  { who: 'bob', a: 55.2, d: 3.0, text: 'Abonne-toi, moussaillon : la prochaine énigme arrive bientôt !', keys: ['Abonne-toi'] },
];
// minutage réel des voix (sn_timing.js, produit par sn_build.py) : il remplace l'estimation
if (window.SN_T) { SN_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); window.WORDS = SN_T.words; }
const SN_TOTAL = window.SN_T ? SN_T.total : 63.0;

// ---------- minutage des mots : réel (window.WORDS[i]) ou estimé depuis le texte ----------
const norm = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z'-]/g, '');
function lineWords(i) {
  const L = LINES[i];
  if (window.WORDS && window.WORDS[i]) return window.WORDS[i];
  const toks = L.text.replace(/«\s*/g, '«').replace(/\s*»/g, '»').split(/\s+/).filter(Boolean);
  const words = []; toks.forEach(tk => { if (/^[!?…:;,.»]+$/.test(tk) && words.length) words[words.length - 1].w += ' ' + tk; else words.push({ w: tk }); });
  const wt = words.map(o => o.w.replace(/[^A-Za-zÀ-ÿ]/g, '').length + 2 + (/[.!?…:]$/.test(o.w) ? 4 : /,$/.test(o.w) ? 2 : 0));
  const tot = wt.reduce((a, b) => a + b, 0); let acc = 0;
  return words.map((o, k) => { const s = L.a + L.d * 0.96 * acc / tot; acc += wt[k]; const e = L.a + L.d * 0.96 * (acc - (/[.!?…:,]$/.test(o.w) ? 3 : 0.6)) / tot; return { w: o.w, s, e }; });
}
const ALLW = LINES.map((L, i) => lineWords(i));
function isKey(L, w) { const n = norm(w); if (!n) return false; return L.keys.some(k => k.split(/[\s-]+/).map(norm).includes(n.replace(/-/g, '')) || norm(k) === n); }
// bouche estimée (aperçu sans voix) : une ouverture par syllabe
function estMouth(who, t) {
  for (let i = 0; i < LINES.length; i++) {
    if (LINES[i].who !== who || t < LINES[i].a - 0.05 || t > LINES[i].a + LINES[i].d + 0.05) continue;
    for (const w of (window.WORDS && window.WORDS[i]) || ALLW[i]) {
      if (t < w.s || t > w.e) continue;
      const g = w.w.toLowerCase().match(/[aàâeéèêiîoôuùûy]+/g) || ['a'], n = g.length, u = (t - w.s) / Math.max(0.05, w.e - w.s);
      const k = Math.min(n - 1, Math.floor(u * n)), v = g[k];
      return [0.3 + 0.7 * Math.abs(Math.sin(Math.PI * n * u)), /^(o|ô|u|ou|au)/.test(v) ? 'O' : /^(a|à|â)/.test(v) ? 'A' : 'E'];
    }
  }
  return [0, 'A'];
}
// Bob parle à l'écran pendant ses répliques ET pendant la voix off (il raconte face caméra)
let _realMouth = null;   // vraie voix chargée ? (une piste muette ne compte pas)
function bobMouth(t) { if (_realMouth === null) _realMouth = !!(window.MOUTH && window.MOUTH.some(v => v > 0)); if (_realMouth) return [mouthAt(t), undefined]; const a = estMouth('bob', t); return a[0] > 0 ? a : estMouth('vo', t); }
// ---------- sous-titres : 2–3 mots, tiers bas, mot clé en jaune ----------
const CHUNKS = [];
LINES.forEach((L, i) => {
  const W = (window.WORDS && window.WORDS[i]) || ALLW[i]; let cur = [];
  const push = () => { if (cur.length) CHUNKS.push({ line: i, words: cur, s: cur[0].s }); cur = []; };
  W.forEach(w => { cur.push(w); const chars = cur.map(x => x.w).join(' ').length; if (cur.length >= 3 || /[.!?…:,]$/.test(w.w) || chars > 16) push(); });
  push();
});
CHUNKS.forEach((c, k) => { const nx = CHUNKS[k + 1]; const L = LINES[c.line]; c.e = nx && nx.line === c.line ? nx.s : Math.min(L.a + L.d + 0.25, nx ? nx.s : 99); });
function drawSubs(t) {
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return;
  const L = LINES[c.line], k = backOut(clamp((t - c.s) / 0.12, 0, 1));
  ctx.save(); ctx.translate(540, 1640); ctx.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  ctx.font = '900 78px Pop'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const parts = c.words.map(w => ({ txt: w.w.toUpperCase(), key: isKey(L, w.w) }));
  const sp = ctx.measureText(' ').width, widths = parts.map(p => ctx.measureText(p.txt).width);
  let total = widths.reduce((a, b) => a + b, 0) + sp * (parts.length - 1), sc = Math.min(1, 980 / total);
  ctx.scale(sc, sc); let x = -total / 2;
  parts.forEach((p, j) => { ctx.textAlign = 'left'; ctx.strokeStyle = '#111'; ctx.lineWidth = 16; ctx.strokeText(p.txt, x, 0); ctx.fillStyle = p.key ? '#FFD93B' : '#FFFFFF'; ctx.fillText(p.txt, x, 0); x += widths[j] + sp; });
  ctx.restore();
}

// ---------- plans ----------
const ENC = { teach: 3, jack: 5, olonnais: 7, leclerc: 9, anne: 11, jacquotte: 13 };
const SIGNS = { 3: { title: 'BARBE NOIRE', sub: '= EDWARD TEACH' }, 5: { title: 'CALICO JACK', sub: '= JOHN RACKHAM' }, 7: { title: "L'OLONNAIS", sub: '= JEAN-DAVID NAU' },
  9: { title: 'JAMBE DE BOIS', sub: '= FRANÇOIS LE CLERC' }, 11: { title: 'DIEU-LE-VEUT', sub: '= ANNE DIEU-LE-VEUT' }, 13: { title: 'REVENUE DES MORTS', sub: '= JACQUOTTE DELAHAYE' } };
const doorX = b => b * BW + (BW - 40) / 2;
const REST = pz([[-105, 95], [-122, 205]], [[105, 95], [122, 205]]);
const POINT_R = { ...pz([[-105, 95], [-122, 205]], [[150, 40], [240, 60]]), fR: 1 };
const HIPS = pz([[-150, 85], [-82, 190]], [[150, 85], [82, 190]]);
const SHRUG = pz([[-135, 50], [-215, -25]], [[135, 50], [215, -25]]);
const BOBY = GROUND + 10 - 568 * 0.95;
function bobAt(t, x, o = {}) {
  const [m, shape] = o.mute ? [0, undefined] : bobMouth(t);
  drawBobFigure(t, { x, y: o.y || BOBY, s: o.s || 0.95, pose: o.pose || REST, mood: o.mood || 'happy', m, shape, legs: o.walk ? 'run' : 'stand', step: o.walk ? Math.sin(t * 9) * 0.45 : 0, still: !!o.walk, extra: o.extra });
}
const NPCY = GROUND + 10 - 566 * 0.92;
const NPC_ARMS = {
  teach: { L: [[-130, 60], [-60, 150]], R: [[130, 60], [60, 150]] },
  jack: { L: [[-150, 85], [-82, 190]], R: [[160, -20], [230, -80]] },
  olonnais: { L: [[-150, 85], [-82, 190]], R: [[150, 85], [82, 190]] },
  leclerc: { L: [[-110, 90], [-120, 200]], R: [[140, 160], [70, 300]] },
  anne: { L: [[-150, 85], [-82, 190]], R: [[150, 20], [240, 0]] },
  jacquotte: { L: [[-130, 60], [-50, 150]], R: [[130, 60], [50, 150]] },
};
function npcAt(t, who, x, o = {}) { drawNPC(t, who, { x, y: NPCY - (o.float || 0), s: o.s || 0.92, flip: o.flip, arms: o.arms || NPC_ARMS[who], mood: o.mood, alpha: o.alpha, pistol: who === 'anne', m: o.m }); }
function encounter(t, lt, who, o = {}) {   // plan à deux : Bob arrive à pied, l'enseigne au-dessus
  const b = ENC[who], cx = doorX(b);
  abCam(cx, 960, o.z || 1.0);
  havScene(t, cx, { [b]: SIGNS[b] });
  npcAt(t, who, cx + 210, o.npc || {});
  const walkIn = clamp(lt / 0.8, 0, 1), bx = lerp(cx - 640, cx - 250, easeOut(walkIn));
  bobAt(t, bx, { walk: walkIn < 1, pose: walkIn < 1 ? REST : (o.bobPose || POINT_R), mood: o.bobMood || 'happy' });
}
function closeUp(t, who, o = {}) {
  const b = ENC[who], cx = doorX(b);
  abCam(cx + 210, NPCY - 130, o.z || 1.9);
  havScene(t, cx, { [b]: SIGNS[b] });
  npcAt(t, who, cx + 210, o.npc || {});
}
const SH = {};
SH.hookA = (t, lt) => { // Barbe Noire en gros plan, zoom rapide, mèches qui fument
  const b = ENC.teach, cx = doorX(b), z = lerp(3.4, 2.3, easeOut(lt / 0.5)); const [sx, sy] = abShake(lt, 0.0, 18, 0.3);
  abCam(cx + 210, NPCY - 200, z, sx, sy); havScene(t, cx, { [b]: SIGNS[b] }); npcAt(t, 'teach', cx + 210, { mood: 'angry' });
};
SH.hookB = (t, lt) => { // Bob tousse dans la fumée
  const b = ENC.teach, cx = doorX(b); abCam(cx - 250, BOBY - 160, 2.0);
  havScene(t, cx, { [b]: SIGNS[b] });
  bobAt(t, cx - 250, { pose: pz([[-120, 30], [-15, -70]], [[105, 95], [122, 205]]), mood: 'shock' });
  for (let j = 0; j < 7; j++) { const u = (lt * 0.7 + j / 7) % 1; ctx.save(); ctx.globalAlpha = 0.75 * (1 - u); circle(cx - 250 + Math.sin(j * 2.3 + lt) * 160, BOBY - 120 - u * 300, 40 + u * 70, '#d9d9d9'); ctx.restore(); }
};
SH.walk = (t, lt) => {
  const wd = window.SN_T ? (SN_T.shots[3][1] - SN_T.shots[2][1]) : 5.1, camx = lerp(500, 1650, lt / wd); abCam(camx, 960, 1.0);
  havScene(t, camx, {}); bobAt(t, camx - 60, { walk: true });
};
SH.teach2 = (t, lt) => encounter(t, lt, 'teach', { npc: { mood: 'angry' } });
SH.teachCU = (t, lt) => { closeUp(t, 'teach', { npc: { mood: 'happy', arms: { L: [[-130, 60], [-60, 150]], R: [[160, -20], [250, -40]] } } }); };
SH.jack2 = (t, lt) => encounter(t, lt, 'jack', { npc: { mood: 'happy' } });
SH.jackCU = (t, lt) => closeUp(t, 'jack', { npc: { mood: 'happy', arms: { L: [[-150, 85], [-82, 190]], R: [[150, -60], [120, -230]] } } });
SH.olon2 = (t, lt) => encounter(t, lt, 'olonnais', { npc: { mood: 'happy' } });
SH.olonCU = (t, lt) => closeUp(t, 'olonnais', { npc: { mood: 'happy' } });
SH.clerc2 = (t, lt) => encounter(t, lt, 'leclerc', { npc: { mood: 'happy' }, bobPose: lt > (window.SN_T ? SN_T.clercPoint : 4.6) ? pz([[-105, 95], [-122, 205]], [[140, 160], [70, 300]]) : POINT_R });
SH.knock = (t, lt) => { // les deux jambes de bois se cognent
  const b = ENC.leclerc, cx = doorX(b), [sx, sy] = [0.12, 0.42].reduce((a, f) => { const s2 = abShake(lt, f, 10, 0.2); return [a[0] + s2[0], a[1] + s2[1]]; }, [0, 0]);
  abCam(cx - 20, 1150, 1.25, sx, sy); havScene(t, cx, { [b]: SIGNS[b] });
  const hop = f => (lt > f && lt < f + 0.25) ? Math.sin(Math.PI * (lt - f) / 0.25) * 30 : 0;
  npcAt(t, 'leclerc', cx + 90, { mood: 'happy', float: hop(0.12) + hop(0.42) });
  bobAt(t, cx - 150, { pose: HIPS, mood: 'happy', y: BOBY - hop(0.12) - hop(0.42) });
};
SH.anne2 = (t, lt) => encounter(t, lt, 'anne', { npc: { mood: 'happy' } });
SH.anneCU = (t, lt) => closeUp(t, 'anne', { npc: { mood: 'happy', arms: { L: [[-150, 85], [-82, 190]], R: [[150, -40], [230, -120]] } } });
SH.jacq2 = (t, lt) => encounter(t, lt, 'jacquotte', { npc: { mood: 'happy' } });
SH.jacqCU = (t, lt) => closeUp(t, 'jacquotte', { npc: { mood: 'happy', arms: { L: [[-140, -60], [-185, -200]], R: [[140, -60], [185, -200]] } } });
SH.jacqGhost = (t, lt) => { // verdict : elle s'efface comme un fantôme
  const b = ENC.jacquotte, cx = doorX(b); abCam(cx, 960, 1.0); havScene(t, cx, { [b]: SIGNS[b] });
  const u = clamp((lt - 0.8) / 2.4, 0, 1);
  npcAt(t, 'jacquotte', cx + 210, { mood: 'happy', alpha: 1 - 0.85 * u, float: u * 160 + Math.sin(t * 3) * 10 * u });
  bobAt(t, cx - 250, { pose: u > 0.3 ? SHRUG : POINT_R, mood: u > 0.3 ? 'mis' : 'curious' });
};
function cathedral(t) {
  havSky(t); ctx.fillStyle = '#e8d6b0'; rr(140, 160, 800, 1300, 6); fs('#e8d6b0', OUT, 6);
  [[140, 60], [790, 60]].forEach(([x, y]) => { rr(x, y, 150, 1400, 6); fs('#dcc69a', OUT, 6); ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + 75, y - 120); ctx.lineTo(x + 160, y); ctx.closePath(); fs('#c2643a', OUT, 5); rr(x + 40, y + 120, 70, 120, 35); fs('#3a2a1a', OUT, 4); });
  ctx.beginPath(); ctx.moveTo(380, 160); ctx.quadraticCurveTo(540, -30, 700, 160); fs('#dcc69a', OUT, 6);
  ctx.beginPath(); ctx.moveTo(440, 1440); ctx.lineTo(440, 1060); ctx.arc(540, 1060, 100, Math.PI, 0); ctx.lineTo(640, 1440); ctx.closePath(); fs('#5a3a1e', OUT, 6);
  for (const x of [300, 720]) { rr(x - 50, 600, 100, 180, 50); fs('#3a2a1a', OUT, 5); }
  ctx.fillStyle = '#d9c7a8'; ctx.fillRect(-400, GROUND - 60, 1900, 120); havStreet(t, 540);
}
SH.group = (t, lt) => {
  abCam(540, 1000, 1.0); cathedral(t);
  [['teach', 120, 0.62], ['jack', 300, 0.6], ['olonnais', 790, 0.6], ['leclerc', 960, 0.62]].forEach(([w, x, s]) => drawNPC(t, w, { x, y: GROUND - 90 - 566 * s, s, mood: 'curious', arms: NPC_ARMS[w] }));
  drawNPC(t, 'jacquotte', { x: 900, y: GROUND - 260 - 566 * 0.55, s: 0.55, alpha: 0.35, mood: 'happy', arms: NPC_ARMS.jacquotte });
  npcAt(t, 'anne', 720, { s: 0.85, arms: { L: [[-150, 85], [-82, 190]], R: [[150, 20], [230, -20]] } });
  bobAt(t, 380, { s: 0.88, pose: HIPS, mood: 'curious' });
};
SH.bobCU = (t, lt) => {
  abCam(540, 820, 1.9); cathedral(t);
  bobAt(t, 540, { speak: true, pose: pz([[-105, 95], [-122, 205]], [[150, -60], [120, -215]]), mood: 'mis' });
};
SH.cta = (t, lt) => {
  abCam(540, 1000, 1.0 + 0.03 * lt); cathedral(t);
  [['teach', 130], ['jack', 290], ['leclerc', 790], ['olonnais', 950]].forEach(([w, x]) => drawNPC(t, w, { x, y: GROUND - 90 - 566 * 0.58, s: 0.58, mood: 'happy', arms: { L: [[-140, -60], [-190 + Math.sin(t * 8) * 20, -230]], R: [[140, -60], [190, -230]] } }));
  npcAt(t, 'anne', 760, { s: 0.8, mood: 'happy' });
  bobAt(t, 420, { speak: true, s: 0.92, pose: pz([[-105, 95], [-122, 205]], [[150, -110], [200 + Math.sin(t * 14) * 30, -250]]), mood: 'happy' });
};
const SN_SHOTS = window.SN_T ? SN_T.shots : [['hookA', 0], ['hookB', 1.45], ['walk', 2.75], ['teach2', 7.85], ['teachCU', 13.35], ['jack2', 14.9], ['jackCU', 19.65], ['olon2', 21.3], ['olonCU', 25.3],
  ['clerc2', 26.7], ['knock', 32.85], ['anne2', 34.2], ['anneCU', 39.25], ['jacq2', 41.1], ['jacqCU', 45.15], ['jacqGhost', 46.8], ['group', 50.9], ['bobCU', 52.6], ['cta', 55.0]];
// petits textes de réaction (relances toutes les 3–5 s)
const POPS = window.SN_T ? SN_T.pops : [[13.9, 14.85, 'KOF ! KOF !', '#FFFFFF', 330, 520, 96], [33.05, 34.1, 'TOC ! TOC !', '#FFD93B', 540, 480, 110], [48.2, 50.7, 'OUUUH…', '#FFFFFF', 760, 480, 100], [51.9, 52.55, '?!', '#FFFFFF', 400, 520, 120]];
function snFrame(t) {
  let i = SN_SHOTS.length - 1; while (i > 0 && t < SN_SHOTS[i][1]) i--;
  const [name, a] = SN_SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1080, 1920); }
  POPS.forEach(([a0, b0, txt, col, x, y, sz]) => abTitle(txt, col, x, y, sz, t, a0, b0));
  boxCard([["D'OÙ VIENNENT", '#FFFFFF'], ['LES SURNOMS PIRATES ?', '#FFD93B', 72]], t, -99, 2.6, 'Énigme pirate n°4');
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], t, window.SN_T ? SN_T.endcard : 58.4, 99, 'Énigme pirate n°5 très bientôt…');
  drawSubs(t);
  if (t > SN_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (SN_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
