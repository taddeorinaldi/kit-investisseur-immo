// « La dernière bataille de Barbe Noire » — plans (16:9)
// ---------- mots, bouches ----------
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
const A = id => LINES[LID[id]].a, E = id => LEND(LID[id]);
function wordT(id, re, dflt = 0.5) { const i = LID[id], w = ALLW[i].find(o => re.test(o.w)); return w ? w.s : LINES[i].a + dflt; }
// ---------- poses, raccourcis ----------
const PO = n => ({ ...P[n], fL: P[n].fL || 0, fR: P[n].fR || 0, hookR: P[n].hookR || 0, name: n });
const ARMS = { up: { L: [[-140, -125], [-190, -265]], R: [[140, -125], [190, -265]] }, toast: { L: [[-110, 90], [-120, 200]], R: [[150, -60], [190, -200]] },
  point: { L: [[-110, 90], [-120, 200]], R: [[170, 20], [300, -10]] }, pray: { L: [[-90, 60], [-20, 40]], R: [[90, 60], [20, 40]] }, fist: { L: [[-110, 90], [-120, 200]], R: [[150, 60], [230, 160]] },
  cross: { L: [[-80, 80], [60, 100]], R: [[80, 80], [-60, 110]] }, give: { L: [[-110, 90], [-120, 200]], R: [[160, 60], [260, 60]] }, sword: { L: [[-110, 90], [-140, 180]], R: [[160, -20], [240, -120]] },
  pistol: { L: [[-110, 90], [-120, 200]], R: [[170, 0], [290, -20]] }, knee: { L: [[-90, 120], [-30, 300]], R: [[90, 120], [30, 300]] }, spy: { L: [[-80, -20], [20, -130]], R: [[90, -20], [40, -140]] } };
function bob(t, x, y, s, pose, mood, o = {}) { const [m, shape] = bobMouth(t); drawBobFigure(t, { x, y, s, pose: typeof pose === 'string' ? PO(pose) : pose, mood, m, shape, flip: o.flip }); }
function cam(z = 1, cx = 960, cy = 540, sx = 0, sy = 0) { abCam(cx, cy, z, sx, sy); }
function scr() { ctx.setTransform(1, 0, 0, 1, 0, 0); }
function shake(t, t0, amp = 18, dur = 0.4) { return abShake(t, t0, amp, dur); }
// pavillons supplémentaires : 'fr' (blanc) et 'uk' (red ensign)
let _smallFlag = null;
function patchFlags() { if (_smallFlag) return; _smallFlag = smallFlag; smallFlag = ocFlag; }
function ocFlag(fx, fy, kind) {
  if (kind === 'fr') { ctx.fillStyle = '#f7f7f2'; ctx.fillRect(fx, fy - 2, 40, 27); ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.strokeRect(fx, fy - 2, 40, 27); [[10, 6], [26, 6], [18, 16]].forEach(([a, b]) => circle(fx + a, fy + b, 3, GOLD)); return; }
  if (kind === 'uk') { ctx.fillStyle = '#c8202e'; ctx.fillRect(fx, fy - 2, 40, 27); ctx.fillStyle = '#20449a'; ctx.fillRect(fx, fy - 2, 18, 13); line(fx, fy - 2, fx + 18, fy + 11, '#fff', 2.5); line(fx + 18, fy - 2, fx, fy + 11, '#fff', 2.5); line(fx + 9, fy - 2, fx + 9, fy + 11, '#c8202e', 3); return; }
  if (kind === 'surrender') { ctx.fillStyle = '#ffffff'; ctx.fillRect(fx, fy - 2, 40, 27); ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.strokeRect(fx, fy - 2, 40, 27); return; }
  _smallFlag(fx, fy, kind);
}
// ---------- décors de fond réutilisés ----------
function beachL(t, o = {}) { // plage de Nassau / d'Ocracoke (sable à y = 820)
  const mood = o.mood || 'day'; skyL(t, mood, 560); seaL(t, mood, 560, 900, 25);
  if (o.ship) bigShip(o.shipX || 1250, 600, 1.3, t, { flag: 'pirate', label: o.ship });
  const sand = MOOD[mood].sand, fo = Math.sin(t * 1.3) * 10;
  ctx.beginPath(); ctx.moveTo(-700, 800 + fo); for (let x = -700; x <= 2620; x += 60) ctx.lineTo(x, 800 + fo + Math.sin(x * 0.012 + t) * 10); ctx.lineTo(2620, 1700); ctx.lineTo(-700, 1700); ctx.closePath(); fs(sand, OUT, 6);
  ctx.beginPath(); for (let x = -700; x <= 2620; x += 60) ctx.lineTo(x, 810 + fo + Math.sin(x * 0.012 + t) * 10); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 9; ctx.stroke();
  if (o.huts) [[180, 830], [1720, 840]].forEach(([hx, hy]) => { rr(hx - 130, hy - 200, 260, 200, 6); fs('#b88a4a', OUT, 5); poly([[hx - 170, hy - 190], [hx, hy - 330], [hx + 170, hy - 190]], '#d9b25a', OUT, 5); rr(hx - 34, hy - 120, 68, 120, 6); fs('#5d3a1d', OUT, 4); });
  if (o.palms !== false) { palm(-60, 900, t, 0.8); palm(1990, 920, t, 0.78, true); }
  if (mood === 'night') { ctx.fillStyle = 'rgba(10,20,60,.25)'; ctx.fillRect(-700, -500, 3320, 2200); }
}
function harbor(t, o = {}) { // port de Charleston / Hampton : rive lointaine avec maisons
  const mood = o.mood || 'day'; skyL(t, mood, 520);
  ctx.fillStyle = '#7fa35a'; ctx.fillRect(-700, 470, 3320, 60);
  for (let i = 0; i < 14; i++) { const x = 300 + i * 100, h = 50 + (i * 37) % 50; rr(x, 520 - h, 80, h, 3); fs(['#e8d3b0', '#d9a07a', '#f0e2c4', '#c98a6a'][i % 4], OUT, 3); poly([[x - 6, 520 - h], [x + 40, 490 - h], [x + 86, 520 - h]], '#8b3a2a', OUT, 3); }
  rr(820, 330, 30, 160, 3); fs('#f0e2c4', OUT, 3); poly([[815, 330], [835, 270], [855, 330]], '#8b3a2a', OUT, 3);
  seaL(t, mood, 530, 1500, 25);
  if (o.label) nameTag(o.label, 960, 250, t, -99, '#ffffff', 44);
}
function bathTown(t, o = {}) { // la petite ville de Bath
  skyL(t, 'day', 700); ctx.fillStyle = '#8cc06a'; ctx.fillRect(-700, 700, 3320, 1000);
  [[160, '#e8d3b0'], [520, '#d9a07a'], [1400, '#f0e2c4'], [1760, '#c98a6a']].forEach(([x, col]) => { rr(x - 150, 420, 300, 300, 6); fs(col, OUT, 6); poly([[x - 180, 430], [x, 300], [x + 180, 430]], '#8b3a2a', OUT, 6); rr(x - 40, 600, 80, 120, 4); fs('#5d3a1d', OUT, 4); rr(x - 120, 480, 70, 70, 4); fs('#9fd4f5', OUT, 4); rr(x + 50, 480, 70, 70, 4); fs('#9fd4f5', OUT, 4); });
  ctx.fillStyle = '#d9c48a'; ctx.fillRect(-700, 760, 3320, 1000); line(-700, 760, 2620, 760, OUT, 5);
  if (o.sign !== false) { ctx.save(); ctx.translate(960, 150); ctx.scale(0.6, 0.6); ctx.beginPath(); ctx.rect(-800, -200, 1600, 360); ctx.clip(); signBoard(0, 0, 'BATH', 'CAROLINE DU NORD', t); ctx.restore(); }
}
function talk(t, bg, o = {}) { // Bob narrateur, plan moyen
  if (bg === 'dune') { skyL(t, o.mood || 'day', 640); seaL(t, o.mood || 'day', 640, 900); islandFar(1500, 660, 600, o.mood || 'day'); duneL(t, 880, o.mood || 'day'); }
  else if (bg === 'beach') beachL(t, { mood: o.mood || 'day' });
  else if (bg === 'office') office(t, { night: o.night });
  else if (bg === 'cabin') cabinL(t);
  else if (bg === 'map') { mapL(t, {}); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(-700, -500, 3320, 2200); }
}
// ---------- plans ----------
const SH = {};
// --- ouverture
SH.o_deck = (t, lt) => { const [sx, sy] = shake(lt, 0, 14, 0.35); cam(lerp(1.25, 1.04, easeOut(lt / 0.6)) + 0.01 * lt, 960, 560, sx, sy); deckL(t, { mood: 'dawn', hatch: 0, enemy: true, enemyX: 1650 }); fogL(t, 0.35, 300, 900); };
SH.o_jump = (t, lt) => {
  const T0 = wordT('l1', /^sauté/, 2.6) - A('l1'), u = clamp((lt - T0 + 0.5) / 0.7, 0, 1);
  cam(1.0 + 0.01 * lt, 960, 560, ...shake(lt, T0 + 0.2, 16, 0.35)); deckL(t, { mood: 'dawn', hatch: 0 }); fogL(t, 0.25, 300, 900);
  const x = lerp(1900, 1150, u), y = 420 - Math.sin(u * Math.PI) * 110;
  npc(t, 'teach', x, u < 1 ? y : 420, 0.82, { mood: 'happy', arms: u < 1 ? ARMS.up : ARMS.sword, flip: true, m: 0.5 + 0.4 * Math.sin(t * 18) });
  if (u >= 1) abSword(1150 - 0.82 * 240, 420 - 0.82 * 120, -2.2, 1.0);
};
SH.o_grin = (t, lt) => { cam(1.0 + 0.04 * lt, 960, 520); skyL(t, 'dawn', 640); seaL(t, 'dawn', 640, 1200); fogL(t, 0.3);
  npc(t, 'teach', 960, 470, 1.25, { mood: 'happy', m: 0, arms: ARMS.cross }); };
SH.o_eyes = (t, lt) => { cam(1.0 + 0.05 * lt); ctx.fillStyle = '#0b0805'; ctx.fillRect(-700, -500, 3320, 2200);
  for (let i = 0; i < 9; i++) { const x = 340 + i * 160 + (i % 2) * 40, y = 480 + (i % 3) * 70, bl = ((t + i * 0.7) % 3.1) < 0.12 ? 0.15 : 1, k = clamp((lt - i * 0.08) / 0.3, 0, 1);
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; ellipse(x - 22, y, 16, 12 * bl, 0, '#fff6c0'); ellipse(x + 22, y, 16, 12 * bl, 0, '#fff6c0'); circle(x - 22, y, 6 * bl, '#111'); circle(x + 22, y, 6 * bl, '#111'); ctx.restore(); } }
  ctx.fillStyle = 'rgba(255,214,140,.15)'; ctx.fillRect(-700, 120, 3320, 30); scr(); abTitle('?', '#FFD93B', 960, 830, 200, t, A('l2') + 2.2, 999); };
SH.coco = (t, lt, o = {}) => { const mood = o.mood || 'day';
  cam(1.0); if (o.bg === 'map') talk(t, 'map'); else if (o.bg === 'office') office(t, { night: true }); else if (o.bg === 'cabin') cabinL(t); else if (o.bg === 'hold') holdL(t); else { skyL(t, mood, 700); seaL(t, mood, 700, 1200); }
  if (mood === 'red') { ctx.fillStyle = 'rgba(120,10,10,.35)'; ctx.fillRect(-700, -500, 3320, 2200); }
  const m = npcMouth('coco', t)[0], sh = o.shiver ? Math.sin(t * 60) * 6 : 0; drawCocoTalk(t, 960 + sh, 600, 1.55, m);
  if (o.coins) coinRain(t, A(o.line) - 0.1, 2.0, 30);
  if (o.q) { scr(); abTitle('?', '#FFD93B', 1300, 260, 200, t, A(o.line) + 0.1, 999); }
};
SH.o_map = (t, lt) => { const z = lerp(1.0, 2.1, ease((lt - 0.4) / 2.2)); cam(z, lerp(960, 1312, ease((lt - 0.4) / 2.2)), lerp(540, 330, ease((lt - 0.4) / 2.2)));
  mapL(t, { places: ['ocracoke', 'virginie'], focus: 'ocracoke' }); scr(); stampL(t, A('l4') + 0.2, 960, 900, '22 NOVEMBRE 1718', 780); };
SH.o_bob = (t, lt) => { cam(1.0 + 0.015 * lt); talk(t, 'dune'); bob(t, 960, 470, 0.92, 'hips', 'smug'); scr(); nameTag("J'Y ÉTAIS !", 1420, 300, t, A('l5') + 0.3, '#FFD93B', 60); };
SH.o_bob2 = (t, lt) => { cam(1.0 + 0.015 * lt); talk(t, 'dune'); const fo = t > wordT('l6', /^vérité/, 3); bob(t, 960, 470, 0.92, fo ? 'pointUp' : 'pointViewer', fo ? 'serious' : 'happy');
  scr(); stampL(t, wordT('l6', /^folle/, 4), 1440, 330, 'VÉRITÉ > LÉGENDE', 640); };
SH.card = (t, lt, o) => {
  if (o.n === 0) { // titre de l'épisode
    cam(1.0 + 0.02 * lt); skyL(t, 'sunset', 640); seaL(t, 'sunset', 640, 1200); islandFar(1450, 660, 700, 'sunset'); sloop(700, 760, 0.9, t, { flag: 'pirate', label: 'ADVENTURE', guns: 4 });
    scr(); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 0, 1920, 1080);
    const k = backOut(clamp(lt / 0.5, 0, 1)); ctx.save(); ctx.translate(960, 420); ctx.scale(k, k); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '900 54px Pop'; ctx.strokeStyle = '#111'; ctx.lineWidth = 12; ctx.strokeText('HISTOIRES DE BOB PRÉSENTE', 0, -120); ctx.fillStyle = '#fff'; ctx.fillText('HISTOIRES DE BOB PRÉSENTE', 0, -120);
    ctx.font = '900 110px Pop'; ctx.lineWidth = 20; ['LA DERNIÈRE BATAILLE', 'DE BARBE NOIRE'].forEach((s, i) => { ctx.strokeText(s, 0, 10 + i * 125, 1700); ctx.fillStyle = '#FFD93B'; ctx.fillText(s, 0, 10 + i * 125, 1700); });
    ctx.restore(); return;
  }
  chapterCard(t, lt, o.n, o.title);
};
// --- 1. L'homme qui faisait peur
SH.c1_bob = (t, lt) => { cam(1.0 + 0.015 * lt); talk(t, 'dune'); bob(t, 620, 470, 0.92, 'explain', 'curious');
  ctx.save(); ctx.globalAlpha = clamp(lt / 0.4, 0, 1); rr(1130, 160, 520, 640, 20); fs('#2a2a30', GOLD, 10); ctx.save(); rr(1130, 160, 520, 640, 20); ctx.clip(); ctx.globalAlpha = 0.95; drawNPC(t, 'teach', { x: 1390, y: 560, s: 1.05, m: 0, still: true }); ctx.fillStyle = 'rgba(10,10,14,.85)'; ctx.fillRect(1130, 160, 520, 640); ctx.restore(); ctx.restore();
  scr(); abTitle('?', '#FFD93B', 1390, 480, 260, t, A('l7') + 0.4, 999); };
SH.c1_name = (t, lt) => { cam(1.0 + 0.02 * lt); skyL(t, 'day', 900); ctx.fillStyle = '#e9d39a'; ctx.fillRect(-700, -500, 3320, 2200); ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 30; i++) circle((i * 397) % 1920, (i * 263) % 1080, 40, '#c9a46a'); ctx.restore();
  const shrug = t > wordT('l8', /^Même/, 3); npc(t, 'teach', 700, 420, 1.0, { mood: shrug ? 'normal' : 'angry', arms: shrug ? { L: [[-135, 50], [-215, -25]], R: [[135, 50], [215, -25]] } : undefined });
  scr(); nameTag('EDWARD TEACH', 1320, 380, t, wordT('l8', /^Edward/, 1), '#FFD93B', 70); nameTag('… OU THATCH ?', 1320, 540, t, wordT('l8', /^Thatch/, 2), '#ffffff', 60);
  if (shrug) stampL(t, wordT('l8', /^Même/, 3) + 0.2, 1320, 760, 'ORTHOGRAPHE ?', 560, '#2457c5'); };
SH.c1_nassau = (t, lt) => { cam(1.0 + 0.012 * lt); beachL(t, { huts: true, ship: 'NASSAU' });
  crew(t, 520, 640, 1.15, 0, 'cheer'); crew(t, 1380, 650, 1.15, 1, 'cheer', { flip: true }); crew(t, 980, 700, 1.0, 2, 'laugh');
  scr(); nameTag('NASSAU · BAHAMAS', 960, 110, t, A('l9') + 0.6, '#FFD93B', 56); stampL(t, wordT('l9', /^république/, 3), 960, 300, 'LA RÉPUBLIQUE DES PIRATES', 980); };
function crew(t, x, y, s, v, act, o = {}) { drawPirate(t, x, y, s, { v, act, flip: o.flip, phase: o.phase }); }
SH.c1_meet = (t, lt) => { const beard = t > wordT('l10', /^barbe/, 4); cam(beard ? lerp(1.0, 1.5, ease((t - wordT('l10', /^barbe/, 4)) / 0.6)) : 1.0, beard ? lerp(960, 1220, ease((t - wordT('l10', /^barbe/, 4)) / 0.6)) : 960, beard ? 420 : 540);
  beachL(t, { huts: true }); bobYoung(t, 700, 420, 0.75, PO('wave'), 'happy'); npc(t, 'teach', 1220, 420, 0.8, { mood: 'normal', flip: true });
  scr(); nameTag('BOB · 20 ANS', 700, 170, t, wordT('l10', /^vingt/, 2.5), '#ffffff', 46); };
SH.c1_mapM = (t, lt) => { cam(1.0); mapL(t, { places: ['nassau', 'martinique', 'charleston'], route: ['nassau', 'martinique'], u: ease(lt / 2.2), focus: 'martinique' }); scr(); stampL(t, A('l11') + 0.3, 520, 880, 'NOVEMBRE 1717', 600); };
SH.c1_capture = (t, lt) => { cam(1.0 + 0.012 * lt); skyL(t, 'day', 600); seaL(t, 'day', 600, 1200);
  const k = clamp((lt - 0.8) / 1.2, 0, 1); bigShip(1100, 620, 2.0, t, { flag: lt > 1.4 ? 'pirate' : 'fr', label: 'LA CONCORDE' }); bigShip(lerp(-200, 260, ease(lt / 1.2)), 660, 1.5, t, { flag: 'pirate' });
  if (lt > 0.9) { abSmoke(800, 560, t, t - lt + 0.9, 1.2); abFlash(700, 600, t, t - lt + 0.9, 1); }
  scr(); nameTag('LA CONCORDE · NANTES', 1480, 200, t, wordT('l11', /^Concorde/, 5), '#ffffff', 46); };
SH.c1_rename = (t, lt) => { cam(1.0 + 0.01 * lt); skyL(t, 'day', 600); seaL(t, 'day', 600, 1200);
  ctx.save(); ctx.translate(960, 470); rr(-620, -150, 1240, 300, 30); fs('#8a5527', OUT, 10); rr(-580, -110, 1160, 220, 20); fs('#6b3f1b', GOLD, 6);
  const sw = wordT('l12', /^Queen/, 1) - 0.1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = GOLD;
  if (t < sw + 0.2) { ctx.font = '900 110px SignSC'; ctx.fillText('LA CONCORDE', 0, 10); } else { const k = backOut(clamp((t - sw - 0.2) / 0.35, 0, 1)); ctx.scale(k, k); ctx.font = '900 92px SignSC'; ctx.fillText("QUEEN ANNE'S REVENGE", 0, 10, 1100); }
  ctx.restore(); if (t > sw - 0.2 && t < sw + 0.25) { scr(); stampX(t, sw - 0.2, 960, 470, 200); }
  scr(); nameTag('« LA REVANCHE DE LA REINE ANNE »', 960, 760, t, wordT('l12', /^Revanche/, 2.5), '#ffffff', 50); };
function stampX(t, t0, x, y, r) { const u = clamp((t - t0) / 0.15, 0, 1); if (u <= 0) return; ctx.save(); ctx.globalAlpha = 0.9; const s = lerp(1.8, 1, easeOut(u)); ctx.translate(x, y); ctx.scale(s, s); line(-r, -r, r, r, '#e0303a', 34); line(r, -r, -r, r, '#e0303a', 34); ctx.restore(); }
SH.c1_guns = (t, lt) => { cam(1.0); skyL(t, 'day', 600); seaL(t, 'day', 600, 1200); bigShip(240, 700, 3.6, t, { flag: 'pirate', label: "QUEEN ANNE'S REVENGE" });
  const n = Math.min(40, Math.floor(lt * 30)); scr(); for (let i = 0; i < Math.min(n, 12); i++) { const x = 330 + i * 105; abBall(x, 690, 18); }
  abTitle(n + ' CANONS', '#FFD93B', 960, 260, 130, t, A('l12') + 0.01, 999); };
SH.c1_fuses = (t, lt) => { const on = t > wordT('l13', /^mèches/, 3.2); cam(1.0 + 0.04 * lt, 960, 500); skyL(t, 'dusk', 700); seaL(t, 'dusk', 700, 1200);
  npc(t, on ? 'teach' : 'teachCalm', 960, 470, 1.3, { mood: 'angry' }); if (on) { scr(); abTitle('PSSSHHH…', '#ffffff', 1500, 300, 70, t, wordT('l13', /^mèches/, 3.2), 999); } };
SH.c1_devil = (t, lt) => { cam(1.0 + 0.03 * lt, 960, 540, ...shake(lt, 0.1, 6, 2)); skyL(t, 'red', 700); seaL(t, 'red', 700, 1200);
  sailor(t, 380, 620, 1.1, { panic: true }); sailor(t, 1560, 640, 1.1, { panic: true, flip: true }); npc(t, 'teach', 960, 470, 1.15, { mood: 'angry', arms: ARMS.up });
  scr(); ctx.fillStyle = 'rgba(120,0,0,.18)'; ctx.fillRect(0, 0, 1920, 1080); stampL(t, wordT('l14', /^diable/, 3), 960, 900, 'LE DIABLE EN PERSONNE', 900); };
SH.c1_surprise = (t, lt) => { cam(lerp(1.0, 1.18, ease(lt / 1.5))); talk(t, 'dune'); bob(t, 960, 470, 0.92, t > wordT('l16', /^aucune/, 2.5) ? 'pointUp' : 'shrug', t > wordT('l16', /^aucune/, 2.5) ? 'shock' : 'curious');
  scr(); stampL(t, wordT('l16', /^aucune/, 2.5), 1450, 330, 'AUCUNE PREUVE !', 640); };
SH.c1_surrender = (t, lt) => { cam(1.0 + 0.01 * lt); skyL(t, 'day', 600); seaL(t, 'day', 600, 1200); const fl = t > wordT('l17', /^rendaient/, 1.2);
  bigShip(lerp(-300, 150, ease(lt / 1.5)), 680, 2.0, t, { flag: 'pirate', label: "QUEEN ANNE'S REVENGE" }); bigShip(1150, 650, 1.6, t, { flag: fl ? 'surrender' : 'innocent', flip: true });
  scr(); if (fl) stampL(t, wordT('l17', /^rendaient/, 1.2) + 0.1, 1350, 260, 'ON SE REND !', 520, '#2e7d4f'); };
// --- 2. Charleston
SH.c2_map = (t, lt) => { cam(1.0); mapL(t, { places: ['nassau', 'charleston', 'ocracoke'], route: ['nassau', 'charleston'], u: ease(lt / 2.0), focus: 'charleston' });
  scr(); stampL(t, A('l18') + 0.2, 480, 880, 'MAI 1718', 420); nameTag('4 NAVIRES · 300+ HOMMES', 1300, 940, t, wordT('l18', /^quatre/, 3), '#FFD93B', 50); };
SH.c2_block = (t, lt) => { cam(1.0 + 0.01 * lt); harbor(t, { label: 'CHARLESTON' });
  [[220, 1.1], [620, 1.2], [1050, 1.2], [1460, 1.1]].forEach(([x, s], i) => bigShip(x, 760 + (i % 2) * 30, s, t + i, { flag: 'pirate' }));
  const bt = clamp((lt - 1.0) / 2.5, 0, 1); sloop(lerp(960, 1000, bt), 640, 0.25, t, { flag: 'uk', flip: bt > 0.5 });
  const wk = wordT('l19', /^semaine/, 4); if (t > wk) { scr(); abTitle('JOUR ' + Math.min(6, 1 + Math.floor((t - wk) * 3)), '#FFD93B', 960, 200, 110, t, wk, 999); } };
SH.c2_hostage = (t, lt) => { cam(1.0 + 0.015 * lt); deckL(t, { mood: 'day', ropes: false });
  npc(t, 'wragg', 700, 380, 0.85, { mood: 'shock' }); ctx.save(); for (let i = 0; i < 3; i++) ellipse(700, 470 + i * 50, 140, 22, 0, null, '#c9a46a', 9); ctx.restore();
  npc(t, 'teach', 1300, 380, 0.85, { mood: 'happy', flip: true, arms: ARMS.cross });
  scr(); nameTag('SAMUEL WRAGG', 700, 980, t, wordT('l20', /^Samuel/, 4), '#ffffff', 50); nameTag('OTAGES', 1300, 980, t, wordT('l20', /^otages/, 2), '#FFD93B', 50); };
SH.c2_letter = (t, lt) => { cam(1.0 + 0.012 * lt); office(t, { night: false }); npc(t, 'gov', 1500, 420, 0.8, { mood: lt > 2 ? 'shock' : 'normal', flip: true });
  scroll(700, 470, 900, 600, lt / 0.6, [['MESSAGE', 70, '#8b1a1a', -200], ['DONNE-MOI CE', 54, '#3a2a1a', -80], ['QUE JE VEUX…', 54, '#3a2a1a', 0], ['OU JE T\'ENVOIE', 54, '#3a2a1a', 80], ['LEURS TÊTES.', 60, '#8b1a1a', 170], ['— B. N.', 40, '#3a2a1a', 250]], t);
  scr(); nameTag('LE GOUVERNEUR', 1500, 120, t, wordT('l21', /^gouverneur/, 1.5), '#ffffff', 46); };
SH.c2_chest = (t, lt) => { cam(1.0 + 0.012 * lt); talk(t, 'beach'); const op = clamp((t - wordT('l23', /^coffre/, 1.5)) / 0.6, 0, 1);
  bob(t, 520, 470, 0.88, 'pointL', 'smug', { flip: true }); medChest(1300, 860, 1.4, op, t); if (op > 0.5) { scr(); abTitle('MÉDICAMENTS !', '#7CE36A', 1300, 250, 100, t, wordT('l23', /^coffre/, 1.5) + 0.35, 999); } };
SH.c2_sick = (t, lt) => { cam(1.0 + 0.01 * lt); deckL(t, { mood: 'day' });
  [[420, 0], [960, 1], [1480, 2]].forEach(([x, v], i) => { const c = Math.sin(t * 9 + i * 2) > 0.6 ? 6 : 0; crew(t, x + c, 520, 1.2, v, 'idle', { flip: i === 2 }); ctx.save(); ctx.globalAlpha = 0.35; circle(x, 470 - (v === 0 ? 50 : 40) * 1.2, 50, '#7CE36A'); ctx.restore(); });
  scr(); abTitle('KOF ! KOF !', '#7CE36A', 960, 220, 100, t, A('l25') + 0.6, wordT('l25', /^gouverneur/, 2.5)); };
SH.c2_naked = (t, lt) => { cam(1.0 + 0.01 * lt); harbor(t, { label: 'CHARLESTON' }); const x = lerp(1500, 900, ease(lt / 2.5));
  ctx.save(); ctx.translate(x, 780); rr(-320, -40, 640, 90, 40); fs('#8a5527', OUT, 6); ctx.restore();
  [[-200, '#f4efe4'], [0, '#f4efe4'], [200, '#f4efe4']].forEach(([dx], i) => { const xx = x + dx; keg(xx, 790, 0.9); ctx.save(); ctx.translate(xx, 600); circle(0, -20, 60, SKIN, OUT, 5); for (let k = -1; k <= 1; k += 2) circle(k * 58, -30, 24, '#f2f0ea', OUT, 3); circle(-20, -30, 7, OUT); circle(20, -30, 7, OUT); ellipse(0, 6, 10, 12, 0, '#6a0f14', OUT, 3); ctx.restore(); });
  scr(); stampL(t, wordT('l25', /^nus/, 4), 960, 230, 'PRESQUE TOUT NUS !', 760, '#2457c5'); };
SH.c2_wreck = (t, lt) => { cam(1.0 + 0.02 * lt); underwater(t);
  ctx.save(); ctx.translate(960, 860); ctx.rotate(-0.12); ctx.beginPath(); ctx.moveTo(-600, -60); ctx.lineTo(500, -60); ctx.lineTo(420, 80); ctx.quadraticCurveTo(0, 110, -540, 80); ctx.closePath(); fs('#5d3a1d', OUT, 6); for (let i = -5; i < 5; i++) line(i * 100, -60, i * 100 + 20, 90, '#3a2512', 6); ctx.restore();
  [[600, 880], [1200, 900]].forEach(([x, y]) => { rr(x - 80, y - 30, 160, 50, 20); fs('#3a3d42', OUT, 5); }); ctx.save(); ctx.translate(1450, 820); rr(-30, -40, 60, 80, 6); fs('#c9a24a', OUT, 4); ctx.restore();
  // plongeur
  const dx = lerp(1700, 1250, ease(lt / 3)); ctx.save(); ctx.translate(dx, 380 + Math.sin(t * 2) * 20); circle(0, 0, 60, '#f2a93b', OUT, 6); circle(0, 0, 36, '#bfe3ff', OUT, 4); rr(30, 30, 160, 60, 20); fs('#2b2b2b', OUT, 5); ctx.restore();
  scr(); stampL(t, wordT('l26', /^mille/, 2), 960, 200, '1996 : ÉPAVE RETROUVÉE', 860, '#2457c5'); };
SH.c2_syr = (t, lt) => { cam(1.0); underwater(t); const k = backOut(clamp((t - wordT('l27', /^seringue/, 3.2)) / 0.4, 0, 1));
  medChest(960, 880, 1.0, 1, t); if (k > 0) { syringe(960, 430, 1.3 * k, -0.15); ctx.save(); ctx.globalAlpha = 0.6; for (let i = 0; i < 8; i++) { const a = i / 8 * 7 + t; line(960 + Math.cos(a) * 280, 430 + Math.sin(a) * 160, 960 + Math.cos(a) * 340, 430 + Math.sin(a) * 200, '#fff6a8', 8); } ctx.restore(); }
  scr(); if (k > 0) nameTag('UNE SERINGUE DE 1718', 960, 160, t, wordT('l27', /^seringue/, 3.2) + 0.2, '#FFD93B', 56); };
// --- 3. naufrage et pardon
SH.c3_ground = (t, lt) => { const hit = wordT('l28', /^s'échoue/, 4.5); const k = ease((t - hit + 0.6) / 0.7); cam(1.0, 960, 540, ...shake(t, hit, 20, 0.5)); skyL(t, 'day', 600); seaL(t, 'day', 600, 1200);
  ellipse(1000, 780, 700, 60, 0, '#e9d39a'); ellipse(1000, 780, 640, 44, 0, '#f3dba0');
  ctx.save(); ctx.translate(lerp(-200, 1000, ease((t - A('l28')) / Math.max(0.5, hit - A('l28')))), 0); bigShip(-380, 760, 2.0, t, { flag: 'pirate', label: "QUEEN ANNE'S REVENGE", }); ctx.restore();
  scr(); if (t > hit) { abTitle('CRAC !', '#FFD93B', 960, 300, 150, t, hit, hit + 1.0); stampL(t, hit + 1.0, 960, 300, 'ÉCHOUÉE !', 520); } };
SH.c3_sus = (t, lt) => { cam(lerp(1.0, 1.35, ease(lt / 1.2)), 960, 420); talk(t, 'dune'); bob(t, 960, 470, 0.92, 'pointViewer', 'mis'); scr(); abTitle('HMMM…', '#ffffff', 1450, 250, 90, t, A('l29') + 0.6, 999); };
SH.c3_ditch = (t, lt) => { cam(1.0 + 0.01 * lt); skyL(t, 'day', 600); seaL(t, 'day', 600, 1200); ellipse(560, 780, 520, 50, 0, '#f3dba0');
  ctx.save(); ctx.translate(560, 0); ctx.rotate(0.06); bigShip(-330, 740, 1.7, t, { flag: 'pirate', label: "Q. A. R." }); ctx.restore();
  crew(t, 330, 560, 0.62, 0, 'fight'); crew(t, 560, 560, 0.62, 1, 'fight');
  const x = lerp(1250, 1600, ease(lt / 4)); sloop(x, 760, 0.75, t, { flag: 'pirate', label: 'ADVENTURE' }); npc(t, 'teach', x + 40, 480, 0.42, { mood: 'happy', arms: { L: [[-110, 90], [-120, 200]], R: [[150, -110], [200 + Math.sin(t * 14) * 30, -250]] } });
  abChest(t, x - 110, 690, 0.32, 0.6, 0.5);
  scr(); stampL(t, wordT('l30', /^exprès/, 2.5), 960, 200, 'EXPRÈS ?!', 460); if (t > wordT('l30', /^butin/, 6)) nameTag('MOINS DE MONDE = PLUS DE BUTIN', 1350, 960, t, wordT('l30', /^butin/, 6), '#FFD93B', 44); };
SH.c3_map = (t, lt) => { cam(lerp(1.0, 1.8, ease((lt - 0.3) / 1.6)), lerp(960, 1240, ease((lt - 0.3) / 1.6)), lerp(540, 330, ease((lt - 0.3) / 1.6))); mapL(t, { places: ['beaufort', 'bath', 'ocracoke'], route: ['beaufort', 'ocracoke', 'bath'], u: ease(lt / 2.6), focus: 'bath', flag: 'pirate' }); };
SH.c3_pardon = (t, lt) => { cam(1.0 + 0.012 * lt); bathTown(t); const give = t > wordT('l33', /^accorde/, 4);
  npc(t, 'eden', 650, 420, 0.75, { arms: give ? ARMS.give : undefined }); npc(t, 'teachCalm', 1300, 420, 0.75, { flip: true, mood: 'happy', arms: give ? { L: [[-110, 90], [-120, 200]], R: [[150, 60], [250, 60]] } : undefined });
  if (give) scroll(975, 470, 260, 160, (t - wordT('l33', /^accorde/, 4)) / 0.4, [['PARDON', 34, '#8b1a1a', -30], ['DU ROI', 30, '#3a2a1a', 20]], t);
  scr(); nameTag('LE PARDON DU ROI', 960, 120, t, wordT('l33', /^pardon/, 1.2), '#FFD93B', 54); nameTag('CHARLES EDEN', 650, 960, t, wordT('l33', /^Charles/, 3), '#ffffff', 44); };
SH.c3_honest = (t, lt) => { cam(1.0 + 0.03 * lt, 960, 480); bathTown(t, { sign: false }); npc(t, 'teachCalm', 960, 440, 1.0, { mood: 'happy', arms: ARMS.pray }); halo(960, 120, 1.2, t);
  scr(); stampL(t, wordT('l34', /^honnête/, 1.5), 960, 900, 'UN HONNÊTE HOMME ?', 760, '#2457c5'); };
SH.c3_back = (t, lt) => { cam(1.0 + 0.01 * lt); skyL(t, 'day', 600); seaL(t, 'day', 600, 1200); const x = lerp(700, 1300, ease(lt / 3)); sloop(x, 760, 0.95, t, { flag: 'pirate', label: 'ADVENTURE', guns: 4 });
  const hf = clamp((lt - 0.4) / 0.7, 0, 1); if (hf < 1) halo(x + 20, lerp(200, 760, hf * hf), 0.8, t); else drawSplash(t, x + 20, 770, t - lt + 1.1, 1);
  if (t > wordT('l36', /^français/, 3.5)) { bigShip(1650, 660, 1.2, t, { flag: 'fr', flip: true }); abFlash(1300, 700, t, wordT('l36', /^français/, 3.5), 1); abSmoke(1300, 700, t, wordT('l36', /^français/, 3.5)); } };
SH.c3_court = (t, lt) => { cam(1.0 + 0.012 * lt); harbor(t, { label: 'BATH' }); bigShip(1250, 700, 1.6, t, { flag: 'fr', flip: true }); rr(-700, 820, 3320, 400, 4); fs('#a8743a', OUT, 6); for (let x = -600; x < 2620; x += 140) line(x, 820, x, 1200, '#7a4a22', 4);
  npc(t, 'teachCalm', 600, 420, 0.72, { mood: 'happy', arms: ARMS.point }); npc(t, 'eden', 1250, 440, 0.62, { flip: true });
  scr(); nameTag('« TROUVÉ ABANDONNÉ EN MER ! »', 960, 990, t, wordT('l37', /^abandonné/, 2.5), '#ffffff', 50); stampL(t, wordT('l37', /^croit/, 5), 1250, 330, 'ACCEPTÉ', 420, '#2e7d4f'); };
SH.c3_party = (t, lt) => { cam(1.0 + 0.01 * lt); beachL(t, { mood: 'night', palms: true }); campfire(960, 880, t, 1.2);
  npc(t, 'teach', 560, 440, 0.62, { mood: 'happy', arms: ARMS.toast }); mug(560 + 190 * 0.62, 440 - 200 * 0.62, 0.8);
  npc(t, 'vane', 1350, 450, 0.6, { mood: 'happy', flip: true, arms: ARMS.toast }); mug(1350 - 190 * 0.6, 450 - 200 * 0.6, 0.8);
  npc(t, 'jack', 1700, 470, 0.55, { mood: 'happy', flip: true }); crew(t, 230, 640, 1.0, 1, 'cheer'); crew(t, 1100, 700, 0.9, 2, 'laugh');
  scr(); nameTag('BARBE NOIRE', 560, 140, t, A('l38') + 0.3, '#FFD93B', 42); nameTag('CHARLES VANE', 1350, 140, t, wordT('l38', /^Vane/, 4), '#ffffff', 42); nameTag('CALICO JACK', 1700, 230, t, wordT('l38', /^Jack/, 8), '#ffffff', 42);
  if (t > wordT('l38', /^viré/, 6) && t < wordT('l38', /^viré/, 6) + 1.6) stampL(t, wordT('l38', /^viré/, 6), 1350, 900, 'VIRÉ ! (ÉPISODE 6)', 640, '#2457c5'); };
SH.c3_party2 = (t, lt) => { const dark = wordT('l39', /^dernière/, 6.5); cam(1.0 + 0.015 * lt); beachL(t, { mood: 'night' }); campfire(1300, 880, t, 1.1);
  bobYoung(t, 760, 440, 0.7, PO('up'), t > dark ? 'worried' : 'happy'); crew(t, 1500, 640, 1.0, 0, t > dark ? 'idle' : 'cheer', { flip: true }); crew(t, 300, 650, 1.0, 1, t > dark ? 'idle' : 'cheer');
  if (t > dark) { scr(); ctx.fillStyle = `rgba(0,0,0,${Math.min(0.55, (t - dark) * 0.6)})`; ctx.fillRect(0, 0, 1920, 1080); }
  scr(); nameTag("J'Y ÉTAIS !", 760, 120, t, wordT('l39', /^J'y/, 2.2), '#FFD93B', 50); };
function mug(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-34, -50, 68, 90, 10); fs('#a8743a', OUT, 5); ctx.beginPath(); ctx.arc(40, -6, 22, -1.2, 1.2); ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.stroke(); ellipse(0, -52, 38, 16, 0, '#fff', OUT, 3); ctx.restore(); }
// --- 4. la traque
SH.c4_spots = (t, lt) => { cam(1.0 + 0.012 * lt); office(t, { night: true }); const x = 960 + Math.sin(lt * 1.4) * 300; npc(t, 'spots', x, 420, 0.8, { mood: 'angry', step: Math.sin(lt * 8) * 0.5, flip: Math.cos(lt * 1.4) < 0 });
  scr(); nameTag('ALEXANDER SPOTSWOOD', 960, 110, t, wordT('l40', /^Alexander/, 3), '#FFD93B', 52); nameTag('GOUVERNEUR DE VIRGINIE', 960, 200, t, wordT('l40', /^gouverneur/, 4), '#ffffff', 40); };
SH.c4_angry = (t, lt) => { const bang = wordT('l41', /^Hors/, 2); cam(1.15, 960, 470, ...shake(t, bang, 22, 0.4)); office(t, { night: true }); npc(t, 'spots', 960, 440, 1.0, { mood: 'angry', arms: t > bang ? ARMS.fist : ARMS.cross });
  scr(); stampL(t, bang, 960, 900, 'HORS DE QUESTION !', 760); };
SH.c4_border = (t, lt) => { cam(lerp(1.0, 1.9, ease(lt / 1.5)), lerp(960, 1200, ease(lt / 1.5)), lerp(540, 260, ease(lt / 1.5))); mapL(t, { places: ['williamsburg', 'bath', 'ocracoke'], focus: 'ocracoke', border: (lt - 0.5) / 1.0 });
  scr(); stampL(t, wordT('l42', /^légal/, 5.5), 960, 880, 'À PEINE LÉGAL…', 640); };
SH.c4_sloops = (t, lt) => { cam(1.0 + 0.01 * lt); harbor(t, { label: 'HAMPTON · VIRGINIE' }); sloop(560, 780, 0.9, t, { flag: 'uk', label: 'JANE' }); sloop(1380, 800, 0.85, t + 1, { flag: 'uk', label: 'RANGER' });
  scr(); nameTag('JANE', 560, 200, t, wordT('l43', /^Jane/, 2), '#FFD93B', 60); nameTag('RANGER', 1380, 200, t, wordT('l43', /^Ranger/, 3), '#FFD93B', 60); };
SH.c4_maynard = (t, lt) => { cam(1.0 + 0.012 * lt); deckL(t, { mood: 'day', ropes: false });
  for (let i = 0; i < 6; i++) sailor(t, 260 + i * 290 + (i > 2 ? 200 : 0), 640, 1.1, { flip: i > 2 });
  maynard(t, 960, 400, 0.78, { mood: 'normal', arms: ARMS.cross });
  scr(); nameTag('~ 60 MARINS', 960, 950, t, wordT('l44', /^soixantaine/, 1), '#ffffff', 50); nameTag('LIEUTENANT ROBERT MAYNARD', 960, 110, t, wordT('l44', /^Robert/, 5), '#FFD93B', 54); };
SH.c4_wanted = (t, lt) => { cam(1.0); office(t, { night: false }); wanted(960, 540, 1.25, t, backOut(clamp(lt / 0.4, 0, 1))); if (t > wordT('l45', /^cent/, 2.5)) coinRain(t, wordT('l45', /^cent/, 2.5), 2.0, 28); };
SH.c4_noguns = (t, lt) => { cam(1.0); skyL(t, 'day', 640); seaL(t, 'day', 640, 1200); sloop(960, 780, 1.1, t, { flag: 'uk', label: 'JANE' });
  scr(); abTitle('0 CANON', '#FF4B4B', 960, 180, 130, t, wordT('l47', /^aucun/, 3), 999);
  const w0 = wordT('l47', /^pistolets/, 5); [[pistol, 520, 'PISTOLETS'], [null, 960, 'MOUSQUETS'], [null, 1400, 'SABRES']].forEach(([f, x, lab], i) => { const k = backOut(clamp((t - w0 - i * 0.45) / 0.3, 0, 1)); if (k <= 0) return;
    ctx.save(); ctx.translate(x, 430); ctx.scale(k, k); circle(0, 0, 110, 'rgba(255,255,255,.9)', OUT, 6);
    if (i === 0) pistol(-60, -10, 0, 1.0); else if (i === 1) { line(-100, 30, 100, -30, '#7a4a22', 22); line(-20, 6, 110, -34, '#5f6670', 10); } else abSword(-80, 50, -0.8, 0.9);
    ctx.restore(); nameTag(lab, x, 590, t, w0 + i * 0.45, '#ffffff', 36); }); };
SH.c4_eight = (t, lt) => { cam(1.0); skyL(t, 'day', 640); seaL(t, 'day', 640, 1200); sloop(960, 800, 1.25, t, { flag: 'pirate', label: 'ADVENTURE', guns: 8, cannons: lt > 0.5 });
  scr(); abTitle('8 CANONS', '#FFD93B', 960, 180, 140, t, wordT('l48', /^huit/, 3), 999); };
SH.c4_spot = (t, lt) => { cam(1.0 + 0.012 * lt); skyL(t, 'dusk', 640); seaL(t, 'dusk', 640, 1200); islandFar(1450, 650, 800, 'dusk'); sloop(1500, 670, 0.3, t, { flag: 'pirate', sail: false });
  sloop(450, 860, 1.0, t, { flag: 'uk', label: 'JANE' }); maynard(t, 560, 530, 0.5, { arms: ARMS.spy }); line(560 + 20 * 0.5, 530 - 140 * 0.5, 560 + 120 * 0.5, 530 - 175 * 0.5, '#7a4a22', 14);
  scr(); stampL(t, A('l49') + 0.3, 480, 150, '21 NOVEMBRE 1718', 700); nameTag('ADVENTURE', 1500, 520, t, wordT('l49', /^l'Adventure/, 3.5), '#FFD93B', 40); };
SH.c4_wait = (t, lt) => { const k = clamp(lt / 2.5, 0, 1); cam(1.0); skyL(t, k > 0.5 ? 'night' : 'dusk', 640); seaL(t, k > 0.5 ? 'night' : 'dusk', 640, 1200);
  [[500, 820], [1100, 760], [1600, 860]].forEach(([x, y]) => ellipse(x, y, 260, 28, 0, 'rgba(233,211,154,.55)'));
  sloop(420, 900, 0.7, t, { flag: 'uk', label: 'JANE', sail: false }); sloop(900, 950, 0.65, t + 1, { flag: 'uk', label: 'RANGER', sail: false });
  scr(); abTitle("ON ATTEND L'AUBE…", '#ffffff', 960, 200, 90, t, wordT('l50', /^attendre/, 3.5), 999); };
SH.c4_drink = (t, lt) => { cam(1.0 + 0.012 * lt); cabinL(t); const sip = Math.sin(t * 2) > 0.5;
  npc(t, 'teach', 960, 420, 0.7, { mood: 'happy', arms: sip ? { L: [[-110, 90], [-120, 200]], R: [[100, -20], [40, -90]] } : ARMS.toast }); mug(sip ? 960 + 40 * 0.7 : 960 + 190 * 0.7, sip ? 420 - 90 * 0.7 : 420 - 200 * 0.7, 0.75);
  crew(t, 420, 560, 1.0, 0, 'laugh'); crew(t, 1500, 560, 1.0, 1, 'cheer', { flip: true }); cabinTable();
  scr(); nameTag('TOUTE LA NUIT !', 960, 980, t, wordT('l51', /^nuit/, 3), '#FFD93B', 50); };
SH.c4_ask = (t, lt) => { cam(1.1, 900, 500); cabinL(t); crew(t, 600, 560, 1.4, 2, 'idle'); npc(t, 'teach', 1350, 440, 0.82, { flip: true, mood: 'normal' }); cabinTable();
  scr(); nameTag('« ET TON TRÉSOR ? »', 600, 180, t, wordT('l52', /^trésor/, 4), '#ffffff', 54); };
SH.c4_devil = (t, lt) => { cam(1.0 + 0.04 * lt, 960, 480); cabinL(t); scr(); ctx.fillStyle = 'rgba(110,0,0,.35)'; ctx.fillRect(0, 0, 1920, 1080); cam(1.0 + 0.04 * lt, 960, 480);
  npc(t, 'teach', 960, 460, 1.25, { mood: 'happy' }); cabinTable(); scr(); stampL(t, wordT('l53', /^diable/, 3), 960, 960, 'MOI… ET LE DIABLE', 720); };
SH.c4_none = (t, lt) => { cam(1.0 + 0.012 * lt); talk(t, 'dune'); bob(t, 600, 470, 0.9, 'shrug', 'mis'); abChest(t, 1350, 900, 1.0, 0, 0); abTitle('?', '#FFD93B', 1350, 620, 180, t, A('l55') + 0.3, 999);
  ctx.save(); const u = (lt % 2) / 2; ctx.globalAlpha = 1 - u; ellipse(1350 + Math.sin(u * 12) * 40, 700 - u * 300, 26, 14, Math.sin(t * 30), '#c9c2b0', OUT, 3); ctx.restore();
  scr(); stampL(t, wordT('l55', /^existé/, 4), 1350, 300, 'JAMAIS EXISTÉ ?', 560, '#2457c5'); };
// --- 5. la bataille
SH.c5_dawn = (t, lt) => { cam(1.0 + 0.012 * lt); skyL(t, 'dawn', 640); seaL(t, 'dawn', 640, 1200); islandFar(1450, 650, 800, 'dawn'); sloop(1500, 700, 0.45, t, { flag: 'pirate', label: 'ADVENTURE' });
  const x = lerp(-100, 450, ease(lt / 4)); sloop(x, 860, 0.8, t, { flag: 'uk', label: 'JANE' }); sloop(x + 520, 820, 0.7, t + 1, { flag: 'uk', label: 'RANGER' }); fogL(t, 0.3, 400, 900);
  scr(); stampL(t, A('l56') + 0.2, 480, 150, "22 NOVEMBRE 1718 · L'AUBE", 840); };
SH.c5_cable = (t, lt) => { const chop = wordT('l57', /^câble/, 1.5); cam(1.0, 960, 540, ...shake(t, chop, 12, 0.3)); skyL(t, 'dawn', 640); seaL(t, 'dawn', 640, 1200);
  const cut = t > chop; line(300, 300, cut ? 700 : 1300, cut ? 900 : 1000, '#a8743a', 26); if (!cut) line(300, 300, 1300, 1000, '#7a5a3a', 4);
  ctx.save(); ctx.translate(1000, 560); ctx.rotate(cut ? 0.4 : -1.0 + Math.sin(t * 9) * 0.2); rr(-20, -260, 40, 300, 10); fs('#7a4a22', OUT, 6); poly([[-20, -260], [-140, -300], [-140, -160], [-20, -200]], '#b9c2c9', OUT, 6); ctx.restore();
  if (cut) { const u = (t - chop); sloop(lerp(1400, 2200, ease(u / 3)), 760, 0.7, t, { flag: 'pirate', label: 'ADVENTURE' }); scr(); abTitle('CHTAC !', '#FFD93B', 760, 260, 140, t, chop, chop + 1.2); } };
SH.c5_ground = (t, lt) => { const stuck = wordT('l58', /^s'échouent/, 2.2), thr = wordT('l58', /^jettent/, 3.5); cam(1.0, 960, 540, ...shake(t, stuck, 16, 0.4)); skyL(t, 'dawn', 640); seaL(t, 'dawn', 640, 1200);
  ellipse(700, 880, 900, 70, 0, '#d9c69a'); const k = ease((t - A('l58')) / Math.max(0.5, stuck - A('l58')));
  sloop(lerp(-200, 500, k), 860, 0.85, t, { flag: 'uk', label: 'JANE', tilt: t > stuck ? -0.08 : 0, still: t > stuck }); sloop(lerp(400, 1150, k), 840, 0.75, t, { flag: 'uk', label: 'RANGER', tilt: t > stuck ? 0.07 : 0, still: t > stuck });
  for (let i = 0; i < 5; i++) { const t0 = thr + i * 0.45, u = (t - t0) / 0.9; if (u < 0) continue; if (u < 1) { const x = 560 + i * 120 + u * 300, y = 640 - Math.sin(u * Math.PI) * 200 + u * 220; keg(x, y, 0.4); } else drawSplash(t, 860 + i * 120, 880, t0 + 0.9, 0.7); }
  scr(); if (t > stuck) stampL(t, stuck, 960, 200, 'ÉCHOUÉS !', 480); };
SH.c5_toast = (t, lt) => { cam(1.05 + 0.03 * lt, 960, 480); skyL(t, 'red', 700); seaL(t, 'red', 700, 1200); npc(t, 'teach', 960, 450, 1.05, { mood: 'angry', arms: ARMS.toast }); mug(960 + 190 * 1.05, 450 - 200 * 1.05, 1.1);
  scr(); nameTag('« PAS DE QUARTIER ! »', 960, 980, t, wordT('l59', /^quartier/, 4), '#FFD93B', 60); };
SH.c5_reply = (t, lt) => { cam(1.05 + 0.02 * lt, 960, 480); skyL(t, 'dawn', 700); seaL(t, 'dawn', 700, 1200); maynard(t, 960, 450, 1.0, { mood: 'angry', arms: ARMS.cross });
  scr(); nameTag('« NI ATTENDU, NI DONNÉ. »', 960, 980, t, wordT('l60', /^fera/, 2), '#ffffff', 56); };
SH.c5_broad = (t, lt) => { const b0 = A('l62') + 0.05; cam(1.0, 960, 540, ...shake(t, b0, 26, 1.4)); skyL(t, 'dawn', 640); seaL(t, 'dawn', 640, 1200);
  sloop(960, 820, 1.5, t, { flag: 'pirate', label: 'ADVENTURE', guns: 8, cannons: true });
  for (let i = 0; i < 8; i++) { const gx = 960 + 1.5 * (-150 + i * (330 / 7)), gy = 820 - 17 * 1.5; abFlash(gx, gy + 20, t, b0 + i * 0.07, 0.9); abSmoke(gx, gy, t, b0 + i * 0.07, 1.0); }
  scr(); abTitle('BOUM !', '#FFD93B', 960, 220, 170, t, b0, b0 + 1.5); };
SH.c5_ranger = (t, lt) => { cam(1.0 + 0.01 * lt); skyL(t, 'dawn', 640); seaL(t, 'dawn', 640, 1200); sloop(960, 820, 1.2, t, { flag: 'uk', label: 'RANGER', broken: true, tilt: 0.05 });
  for (let i = 0; i < 4; i++) abSmoke(700 + i * 160, 600, t, t - ((lt + i * 0.3) % 1.2), 1.2); abDebris(960, 650, t, A('l63'), 12, 1.2);
  scr(); nameTag("L'ASPIRANT HYDE EST TUÉ", 960, 140, t, wordT('l63', /^Hyde/, 2.5), '#ffffff', 50); stampL(t, wordT('l63', /^combattra/, 4), 960, 900, 'HORS COMBAT', 560); };
SH.c5_jane = (t, lt) => { cam(1.0, 960, 540, ...shake(t, A('l64'), 14, 0.6)); deckL(t, { mood: 'dawn', hatch: 0 }); for (let i = 0; i < 5; i++) abSmoke(300 + i * 330, 700, t, t - ((lt + i * 0.25) % 1.2), 1.4); abDebris(960, 700, t, A('l64') + 0.1, 12, 1.4);
  sailor(t, 600, 640, 1.1, { panic: true }); sailor(t, 1400, 650, 1.1, { panic: true, flip: true }); };
SH.c5_hide = (t, lt) => { const g = wordT('l65', /^génie/, 2); cam(1.0 + 0.01 * lt); deckL(t, { mood: 'dawn', hatch: 1, hatchX: 1100 });
  for (let i = 0; i < 5; i++) { const t0 = wordT('l65', /^descendre/, 4.5) + i * 0.35, u = clamp((t - t0) / 0.5, 0, 1); if (u >= 1) continue; sailor(t, lerp(1500 + i * 90, 1100, u), 640 + u * u * 400, 1.0, { flip: true }); }
  maynard(t, 560, 420, 0.75, { mood: 'normal', arms: { L: [[-110, 90], [-120, 200]], R: [[100, -40], [30, -100]] } });
  if (t > g) bulb(560, 90, 0.8 * backOut(clamp((t - g) / 0.3, 0, 1)), t);
  scr(); if (t > wordT('l65', /^bouger/, 7)) abTitle('CHUT…', '#ffffff', 1100, 250, 110, t, wordT('l65', /^bouger/, 7), 999); };
SH.c5_empty = (t, lt) => { cam(1.0 + 0.02 * lt, 960, 560); deckL(t, { mood: 'dawn', hatch: 0 }); fogL(t, 0.3, 300, 900); for (let i = 0; i < 3; i++) abSmoke(500 + i * 450, 760, t, t - ((lt + i * 0.4) % 1.2), 1.3);
  scr(); nameTag('ABANDONNÉ ?', 960, 150, t, A('l66') + 0.5, '#ffffff', 60); };
SH.c5_sees = (t, lt) => { cam(1.05, 960, 480); skyL(t, 'dawn', 700); seaL(t, 'dawn', 700, 1200); fogL(t, 0.2); npc(t, 'teach', 960, 450, 1.05, { mood: 'happy', arms: ARMS.spy }); line(960 + 20, 450 - 140, 960 + 140, 450 - 190, '#7a4a22', 22);
  scr(); nameTag('« ILS SONT TOUS MORTS ! »', 960, 980, t, wordT('l67', /^Ils/, 3.5), '#FFD93B', 64); };
SH.c5_bombs = (t, lt) => { cam(1.0, 960, 540, ...shake(t, A('l68') + 1.0, 14, 1.5)); deckL(t, { mood: 'dawn', hatch: 0 });
  for (let i = 0; i < 5; i++) { const t0 = A('l68') + 0.2 + i * 0.35, u = (t - t0) / 0.8; if (u < 0) continue; if (u < 1) bottleBomb(lerp(1900, 400 + i * 260, u), 400 - Math.sin(u * Math.PI) * 300 + u * 380, 1.0, u * 10, true, t); else { abFlash(400 + i * 260, 800, t, t0 + 0.8, 1.3); abSmoke(400 + i * 260, 780, t, t0 + 0.8, 1.4); } }
  scr(); nameTag('BOUTEILLES DE POUDRE ET DE PLOMB', 960, 130, t, wordT('l68', /^bouteilles/, 2.5), '#FFD93B', 50); };
SH.c5_jump2 = (t, lt) => { const u = clamp(lt / 0.8, 0, 1); cam(1.0, 960, 560, ...shake(t, A('l69') + 0.8, 16, 0.4)); deckL(t, { mood: 'dawn', hatch: 0 });
  [[1150, 0], [1450, 0.15], [1700, 0.3]].forEach(([x, d], i) => { const k = clamp((lt - d) / 0.8, 0, 1), xx = lerp(2100, x, k), yy = 360 - Math.sin(k * Math.PI) * 200;
    if (i === 0) npc(t, 'teach', xx, yy, 0.8, { mood: 'happy', flip: true, arms: ARMS.sword, m: 0.6 }); else crew(t, xx, yy + 160, 1.1, i, 'fight', { flip: true }); });
  if (u >= 1) abSword(1150 - 0.8 * 240, 360 - 0.8 * 120, -2.2, 1.0); };
SH.c5_ambush = (t, lt) => { const sig = wordT('l70', /^jaillissent/, 2.5); const op = clamp((t - sig + 0.2) / 0.25, 0, 1); cam(1.0, 960, 560, ...shake(t, sig, 24, 0.6)); deckL(t, { mood: 'dawn', hatch: op, hatchX: 960 });
  npc(t, 'teach', 1500, 360, 0.8, { mood: op > 0 ? 'shock' : 'happy', flip: true });
  for (let i = 0; i < 6; i++) { const u = clamp((t - sig - i * 0.12) / 0.5, 0, 1); if (u <= 0) continue; const x = 960 + (i - 2.5) * 220 * u, y = 760 - Math.sin(u * Math.PI) * 360 - u * 120; sailor(t, x, y, 1.1, { fight: true, flip: i > 2 }); }
  if (t > sig - 0.05) maynard(t, 560, lerp(900, 380, clamp((t - sig) / 0.5, 0, 1)), 0.8, { mood: 'angry', arms: ARMS.sword, sword: true, swordAng: -1.6 }); deckL._over = true;
  scr(); if (t < sig) abTitle('LE SIGNAL !', '#FFD93B', 960, 160, 100, t, wordT('l70', /^signal/, 1.5), sig); };
SH.c5_face = (t, lt) => { const p1 = wordT('l72', /^coups/, 3), hit = wordT('l72', /^touché/, 4.5); cam(1.05, 960, 520, ...shake(t, p1, 16, 0.5)); deckL(t, { mood: 'dawn', ropes: false });
  maynard(t, 600, 420, 0.82, { mood: 'angry', arms: ARMS.pistol }); pistolAt(600 + 290 * 0.82, 420 - 20 * 0.82, 1, 0.9);
  const rec = t > hit ? Math.max(0, 1 - (t - hit) * 2) * 40 : 0; npc(t, 'teach', 1320 + rec, 420, 0.86, { mood: t > hit ? 'angry' : 'happy', flip: true, arms: ARMS.pistol }); pistolAt(1320 - 290 * 0.86, 420 - 20 * 0.86, -1, 0.9);
  abFlash(600 + 380 * 0.82, 400, t, p1, 0.9); abFlash(1320 - 380 * 0.86, 400, t, p1 + 0.35, 0.9); abSmoke(860, 390, t, p1, 0.9); abSmoke(1060, 390, t, p1 + 0.35, 0.9, -1);
  scr(); if (t > hit) stampL(t, hit + 0.6, 1320, 900, 'IL TIENT DEBOUT !', 640); };
function pistolAt(x, y, dir, s) { ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); pistol(-40, 0, 0, s); ctx.restore(); }
SH.c5_swords = (t, lt) => { const bend = wordT('l73', /^tord/, 4), lift = wordT('l73', /^lève/, 5.5); cam(1.08, 960, 500); deckL(t, { mood: 'dawn', ropes: false });
  const ph = Math.sin(t * 10), clashing = t < bend;
  maynard(t, 680 + (clashing ? ph * 20 : 0), 420, 0.82, { mood: t > bend ? 'shock' : 'angry', arms: ARMS.sword });
  const mh = [680 + 240 * 0.82, 420 - 120 * 0.82]; ctx.save(); ctx.translate(mh[0], mh[1]); ctx.rotate(-0.4); if (t > bend) { line(0, 0, 120, -40, '#dfe5ea', 12); line(120, -40, 170, 40, '#dfe5ea', 12); } else abSword(0, 0, 0.6, 1.0); ctx.restore();
  npc(t, 'teach', 1260 - (clashing ? ph * 20 : 0), 420, 0.86, { mood: 'angry', flip: true, arms: t > lift ? { L: [[-110, 90], [-120, 200]], R: [[140, -125], [150, -300]] } : ARMS.sword });
  const th = t > lift ? [1260 - 150 * 0.86, 420 - 300 * 0.86] : [1260 - 240 * 0.86, 420 - 120 * 0.86]; abSword(th[0], th[1], t > lift ? -1.4 : -2.4, 1.1);
  if (clashing && Math.sin(t * 10) > 0.9) abSpark(960, 300, t, t - 0.02, 1.2);
  scr(); if (t > bend) nameTag('LE SABRE SE TORD !', 700, 960, t, bend, '#FFD93B', 50); };
SH.c5_high = (t, lt) => { const cut = A('l74') + 1.2; cam(1.1, 960, 500); deckL(t, { mood: 'dawn', ropes: false });
  npc(t, 'teach', 1100, 420, 0.86, { mood: t > cut ? 'shock' : 'angry', arms: { L: [[-110, 90], [-120, 200]], R: [[140, -125], [150, -300]] } });
  const sx = lerp(1900, 1500, ease(lt / 0.8)); sailor(t, sx, 560, 1.3, { tam: true, flip: true, fight: true });
  scr(); nameTag('UN MARIN ÉCOSSAIS', 1500, 140, t, wordT('l74', /^écossais/, 1), '#ffffff', 50);
  if (t > cut && t < cut + 0.15) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1920, 1080); } };
SH.c5_fall = (t, lt) => { const f0 = wordT('l75', /^s'écroule/, 2.5); const u = clamp((t - f0) / 0.9, 0, 1); cam(1.05, 960, 520, ...shake(t, f0 + 0.9, 20, 0.5)); deckL(t, { mood: 'dawn', ropes: false });
  ctx.save(); ctx.translate(760, 960); ctx.rotate(ease(u) * 1.45); drawNPC(t, 'teach', { x: 0, y: -560 * 0.86, s: 0.86, m: 0, mood: 'angry', arms: ARMS.pistol, still: u > 0 }); ctx.restore();
  if (u > 0.2) hatFloat(lerp(900, 1500, ease((u - 0.2) / 0.8)), 820, 0.5, (u - 0.2) * 6); };
SH.c5_tally = (t, lt) => { cam(1.0); deckL(t, { mood: 'dawn', ropes: false }); scr(); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, 1920, 1080);
  const w0 = wordT('l76', /^cinq/, 2.5), w1 = wordT('l76', /^vingtaine/, 4);
  if (t > w0) { const n = Math.min(5, 1 + Math.floor((t - w0) * 6)); for (let i = 0; i < n; i++) abBall(560 + (i - 2) * 90, 520, 30); abTitle(n + ' BALLES', '#FFD93B', 560, 360, 100, t, w0, 999); }
  if (t > w1) { const n = Math.min(20, 1 + Math.floor((t - w1) * 18)); abTitle('~' + n + ' COUPS DE SABRE', '#ffffff', 1360, 360, 80, t, w1, 999); abSword(1220, 600, -0.6, 1.2); abSword(1500, 600, -2.5, 1.2); }
  nameTag('SELON LE RAPPORT DE MAYNARD', 960, 900, t, A('l76') + 0.2, '#ffffff', 40); };
SH.c5_caesar = (t, lt) => { cam(1.0 + 0.02 * lt, 960, 540); holdL(t, { lx: 1100, ly: 500 }); npc(t, 'caesar', 1100, 430, 0.82, { mood: 'angry', arms: { L: [[-110, 90], [-120, 200]], R: [[160, 40], [250, -10]] } });
  const hx = 1100 + 250 * 0.82, hy = 430 - 10 * 0.82; line(hx, hy, hx + 60, hy - 50, '#6b5a3a', 6); circle(hx + 62, hy - 54, 9 + Math.sin(t * 30) * 3, '#ffb02e'); smokePuff(hx + 62, hy - 70, t, t - (lt % 1.1), 0.5);
  scr(); nameTag('CAESAR', 1100, 120, t, wordT('l77', /^Caesar/, 5), '#FFD93B', 56); nameTag('CALE DE L\'ADVENTURE', 400, 120, t, wordT('l77', /^cale/, 2), '#ffffff', 44); };
SH.c5_stop = (t, lt) => { const grab = wordT('l78', /^Deux/, 2.5), out = wordT('l78', /^justesse/, 4); cam(1.0, 960, 540, ...shake(t, grab, 12, 0.4)); holdL(t, { lx: 1100, ly: 500 });
  npc(t, 'caesar', 1100, 430, 0.82, { mood: t > grab ? 'shock' : 'angry', arms: { L: [[-110, 90], [-120, 200]], R: [[160, 40], [250, -10]] } });
  const hx = 1100 + 250 * 0.82, hy = 430 - 10 * 0.82; line(hx, hy, hx + 60, hy - 50, '#6b5a3a', 6); if (t < out) circle(hx + 62, hy - 54, 9 + Math.sin(t * 30) * 3, '#ffb02e'); smokePuff(hx + 62, hy - 70, t, out, 0.8);
  if (t > grab) { const k = clamp((t - grab) / 0.4, 0, 1); npc(t, 'sailorP', lerp(1900, 1550, k), 440, 0.72, { flip: true, mood: 'angry', arms: { L: [[-110, 90], [-120, 200]], R: [[150, -20], [240, -40]] } }); npc(t, 'prisoner', lerp(-100, 650, k), 450, 0.7, { mood: 'angry', arms: { L: [[-110, 90], [-120, 200]], R: [[150, 0], [260, 0]] } }); }
  scr(); if (t < grab) stampL(t, A('l78') + 0.4, 960, 900, 'TOUT FAIRE SAUTER ?!', 760); else stampL(t, out, 960, 900, 'DE JUSTESSE !', 560, '#2e7d4f'); };
SH.c5_after = (t, lt) => { cam(1.0 + 0.01 * lt); skyL(t, 'dawn', 640); seaL(t, 'dawn', 640, 1200); sloop(700, 820, 0.9, t, { flag: 'uk', label: 'JANE', tilt: -0.04 }); sloop(1300, 800, 0.85, t + 1, { flag: 'uk', label: 'ADVENTURE' }); fogL(t, 0.35 * Math.max(0, 1 - lt / 4));
  scr(); abTitle('QUELQUES MINUTES', '#FFD93B', 960, 160, 100, t, wordT('l80', /^minutes/, 2), 999);
  const w = wordT('l80', /^dizaine/, 6); if (t > w) { nameTag('PIRATES : ~10 MORTS', 620, 940, t, w, '#ffffff', 46); nameTag('MARINS : PRESQUE AUTANT', 1330, 940, t, wordT('l80', /^autant/, 8), '#ffffff', 46); } };
// --- 6. après la bataille
SH.c6_bow = (t, lt) => { cam(1.0 + 0.012 * lt); skyL(t, 'sunset', 660); seaL(t, 'sunset', 660, 1200);
  ctx.save(); ctx.globalAlpha = 1; ctx.filter = 'brightness(0.15)'; sloop(lerp(700, 1000, lt / 8), 800, 1.1, t, { flag: 'uk' }); ctx.filter = 'none'; ctx.restore();
  scr(); nameTag('LA PREUVE POUR LA RÉCOMPENSE', 960, 140, t, wordT('l81', /^prouver/, 5), '#FFD93B', 50); };
SH.c6_legend = (t, lt) => { cam(1.0); skyL(t, 'dusk', 640); seaL(t, 'dusk', 640, 1200); sloop(960, 760, 0.9, t, { flag: 'uk', label: 'JANE' });
  const L0 = wordT('l82', /^nagé/, 4), u = clamp((t - L0) / 3.0, 0, 1), a = u * Math.PI * 6; if (t > L0) { const x = 960 + Math.cos(a) * 560, y = 860 + Math.sin(a) * 90; hatFloat(x, y - 40, 0.35, Math.sin(t * 3) * 0.2); ellipse(x, y + 20, 70, 14, 0, null, 'rgba(255,255,255,.8)', 4); }
  scr(); ctx.fillStyle = 'rgba(150,110,50,.25)'; ctx.fillRect(0, 0, 1920, 1080); if (t > L0) abTitle(Math.min(3, 1 + Math.floor(u * 3)) + (u < 1 / 3 ? ' TOUR…' : ' TOURS…'), '#ffffff', 960, 200, 100, t, L0, 999);
  rr(30, 30, 1860, 1020, 30); fs(null, '#e9d39a', 16); nameTag('LÉGENDE', 960, 1010, t, A('l82') + 1.2, '#FFD93B', 44); };
SH.c6_bob = (t, lt) => { cam(1.0 + 0.015 * lt); talk(t, 'dune', { mood: 'sunset' }); bob(t, 960, 470, 0.92, 'pointUp', 'serious'); scr(); stampL(t, wordT('l83', /^légende/, 1.5), 1450, 330, "C'EST UNE LÉGENDE", 640); };
SH.c6_trial = (t, lt) => { cam(1.0 + 0.01 * lt); courtroom(t); npc(t, 'judge', 960, 360, 0.62, {}); tribune(960); for (let i = 0; i < 4; i++) crew(t, 360 + i * 380 + (i > 1 ? 120 : 0), 760, 0.95, i % 3, 'idle');
  const g = wordT('l85', /^pendus/, 4.5); if (t > g) { const k = backOut(clamp((t - g) / 0.2, 0, 1)); ctx.save(); ctx.translate(1150, 520); ctx.rotate(-0.6 + (1 - k) * -0.5); rr(-20, -100, 40, 120, 8); fs('#7a4a22', OUT, 5); rr(-60, -140, 120, 60, 10); fs('#7a4a22', OUT, 5); ctx.restore(); }
  scr(); if (t > g) stampL(t, g + 0.1, 960, 960, 'COUPABLES', 520); };
SH.c6_hands = (t, lt) => { cam(1.0 + 0.012 * lt); courtroom(t); npc(t, 'hands', 960, 420, 0.82, { mood: 'worried', step: 0.2 }); line(960 + 120 * 0.82, 420 + 200 * 0.82, 960 + 140 * 0.82, 420 + 560 * 0.82, '#a8743a', 14);
  scr(); nameTag('ISRAEL HANDS', 960, 120, t, wordT('l86', /^Israel/, 2), '#FFD93B', 60); nameTag('SON SECOND', 960, 210, t, wordT('l86', /^second/, 3), '#ffffff', 44); };
SH.c6_table = (t, lt) => { const bang = wordT('l87', /^tiré/, 1.5); cam(1.0, 960, 540, ...shake(t, bang, 22, 0.4)); cabinL(t); const sh = t > bang;
  npc(t, 'teach', 560, 420, 0.7, { mood: 'happy' }); npc(t, 'hands', 1350, sh ? 380 : 420, 0.7, { mood: sh ? 'shock' : 'normal', flip: true, arms: sh ? ARMS.knee : undefined });
  cabinTable(); candle(820, 760, t, 1.0, sh ? 0 : 1); candle(1100, 760, t, 1.0, sh ? 0 : 1);
  abFlash(960, 800, t, bang, 1.3); abSmoke(960, 780, t, bang, 1.0);
  scr(); abTitle('PAN !', '#FFD93B', 960, 300, 160, t, bang, bang + 1.0); if (t > wordT('l87', /^juste/, 5)) stampL(t, wordT('l87', /^juste/, 5), 960, 940, 'JUSTE COMME ÇA', 600); };
SH.c6_testify = (t, lt) => { cam(1.0 + 0.012 * lt); courtroom(t); npc(t, 'judge', 1350, 360, 0.6, { flip: true }); tribune(1350); npc(t, 'hands', 600, 430, 0.78, { arms: ARMS.point });
  scr(); stampL(t, wordT('l88', /^grâce/, 3), 960, 940, 'GRÂCIÉ !', 440, '#2e7d4f'); };
SH.c6_book = (t, lt) => { cam(1.0); talk(t, 'dune', { mood: 'sunset' }); const k = backOut(clamp(lt / 0.4, 0, 1)); if (k > 0) book(1250, 520, 0.95 * k, t, [["L'ÎLE", 70], ['AU TRÉSOR', 70], ['', 40], ['R. L. STEVENSON', 36], ['1883', 46]], '#2a4d6b');
  bob(t, 560, 470, 0.86, 'pointL', 'happy', { flip: true }); scr(); nameTag('ISRAEL HANDS = PIRATE DU ROMAN !', 960, 990, t, wordT('l89', /^trésor/, 3), '#FFD93B', 46); };
// --- 7. verdict
SH.c7_verdict = (t, lt) => { cam(lerp(1.0, 1.12, ease(lt / 3))); talk(t, 'dune', { mood: 'sunset' }); bob(t, 960, 470, 0.92, 'hips', 'serious'); scr(); stampL(t, A('l90') + 0.2, 1450, 300, 'LE VERDICT', 480); };
SH.c7_three = (t, lt) => { cam(1.0); talk(t, 'dune', { mood: 'sunset' }); scr(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, 1920, 1080);
  const W3 = [wordT('l91', /^piège/, 1.5), wordT('l91', /^boire/, 3), wordT('l91', /^gouverneur/, 4.5)];
  W3.forEach((w, i) => { const k = backOut(clamp((t - w) / 0.35, 0, 1)); if (k <= 0) return; const x = 420 + i * 540; ctx.save(); ctx.translate(x, 480); ctx.scale(k, k); circle(0, 0, 200, 'rgba(255,255,255,.92)', OUT, 8);
    if (i === 0) { hatchL(0, 20, 220, 0.6); for (let e = 0; e < 3; e++) { ellipse(-60 + e * 60, 40, 10, 7, 0, '#fff6c0'); } } else if (i === 1) mug(0, 30, 2.2); else { ctx.save(); ctx.scale(0.62, 0.62); drawNPC(t, 'spots', { x: 0, y: 160, s: 1, m: 0, still: true }); ctx.restore(); }
    ctx.restore(); nameTag(['UN PIÈGE', 'UNE NUIT DE TROP', 'UN GOUVERNEUR'][i], x, 760, t, w, '#FFD93B', 44); }); };
SH.c7_king = (t, lt) => { cam(1.0 + 0.015 * lt); skyL(t, 'sunset', 660); seaL(t, 'sunset', 660, 1200); const hy = 820 + Math.sin(t * 1.5) * 8; hatFloat(960, hy, 0.8, Math.sin(t * 1.2) * 0.1); ctx.save(); ctx.translate(960, hy - 70); ctx.rotate(Math.sin(t * 1.2) * 0.1 + 0.25); poly([[-70, 0], [-80, -80], [-40, -40], [0, -95], [40, -40], [80, -80], [70, 0]], '#f3c63c', '#8a6a1a', 6); ctx.restore();
  scr(); stampL(t, wordT('l92', /^roi/, 2), 960, 260, 'LE ROI EST MORT', 680); };
SH.c7_end = (t, lt) => { cam(1.0); ctx.fillStyle = '#efdcae'; ctx.fillRect(-700, -500, 3320, 2200); line(200, 540, 1720, 540, '#3a2a1a', 12);
  [[300, '1716', 'NASSAU'], [760, '1718', 'OCRACOKE'], [1260, '1722', 'MORT DE ROBERTS'], [1620, '…', "FIN DE L'ÂGE D'OR"]].forEach(([x, y, lab], i) => { const k = backOut(clamp((lt - i * 0.6) / 0.35, 0, 1)); if (k <= 0) return; ctx.save(); ctx.translate(x, 540); ctx.scale(k, k); circle(0, 0, 26, i === 1 ? '#c8202e' : '#3a2a1a', OUT, 5);
    ctx.fillStyle = '#3a2a1a'; ctx.font = '900 56px SignSC'; ctx.textAlign = 'center'; ctx.fillText(y, 0, -70); ctx.font = '900 34px Pop'; ctx.fillText(lab, 0, 90, 360); ctx.restore(); });
  scr(); stampL(t, wordT('l93', /^terminé/, 5), 960, 860, "L'ÂGE D'OR EST TERMINÉ", 860); };
SH.c7_dunes = (t, lt) => { cam(1.0 + 0.012 * lt); skyL(t, 'sunset', 640); seaL(t, 'sunset', 640, 900); islandFar(1500, 660, 600, 'sunset'); duneL(t, 880, 'sunset'); bob(t, 760, 470, 0.85, 'rest', 'worried'); };
SH.c7_motto = (t, lt) => { cam(lerp(1.0, 1.1, ease(lt / 3))); talk(t, 'dune', { mood: 'sunset' }); bob(t, 960, 470, 0.92, 'explain', 'happy');
  scr(); const w = wordT('l95', /^pirate/, 2.5); if (t > w) { const k = backOut(clamp((t - w) / 0.35, 0, 1)); ctx.save(); ctx.translate(960, 950); ctx.scale(k, k); rr(-820, -70, 1640, 140, 30); fs('rgba(20,20,24,.88)'); ctx.font = '900 52px Pop'; ctx.fillStyle = '#FFD93B'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText("« UN PIRATE SANS HISTOIRE, C'EST UN BATEAU SANS VOILE »", 0, 4, 1580); ctx.restore(); } };
SH.c7_choice = (t, lt) => { cam(1.0); ctx.save(); ctx.beginPath(); ctx.rect(-700, -500, 1660, 2200); ctx.clip(); holdL(t, { lx: 560, ly: 500 }); maynard(t, 560, 420, 0.7, { arms: ARMS.cross }); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(960, -500, 1700, 2200); ctx.clip(); deckL(t, { mood: 'dawn', ropes: false }); npc(t, 'teach', 1400, 420, 0.7, { flip: true, mood: 'happy', arms: ARMS.sword }); ctx.restore();
  line(960, -500, 960, 1700, '#ffffff', 14); scr();
  nameTag('LA CALE AVEC MAYNARD', 480, 120, t, wordT('l96', /^cale/, 4), '#ffffff', 46); nameTag('LE PONT AVEC BARBE NOIRE', 1440, 120, t, wordT('l96', /^pont/, 6), '#FFD93B', 46);
  if (t > wordT('l96', /^pont/, 6)) abTitle('?', '#FFD93B', 960, 540, 260, t, wordT('l96', /^pont/, 6) + 0.6, 999); };
SH.c7_cta = (t, lt) => { cam(1.0); talk(t, 'dune', { mood: 'sunset' }); bob(t, 560, 470, 0.86, pz([[-105, 95], [-122, 205]], [[150, -110], [200 + Math.sin(t * 14) * 30, -250]]), 'happy');
  scr(); const c = A('l97') + 0.1, s = wordT('l97', /^abonne/, 1.8);
  topTitle('💬 EN COMMENTAIRE : LA CALE OU LE PONT ?', t, c, s - 0.1);
  if (t > s) { const k = backOut(clamp((t - s) / 0.35, 0, 1)); ctx.save(); ctx.translate(1350, 480); ctx.scale(k, k); rr(-430, -170, 860, 340, 40); fs('rgba(20,20,24,.92)'); rr(-300, -20, 600, 120, 60); fs('#e0303a'); ctx.fillStyle = '#fff'; ctx.font = '900 60px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText("S'ABONNER", 0, 42); ctx.fillStyle = '#FFD93B'; ctx.font = '900 54px Pop'; ctx.fillText('ABONNE-TOI, MATELOT !', 0, -100); ctx.restore(); }
  if (t > E('l97') + 0.3) { ctx.fillStyle = `rgba(0,0,0,${Math.min(0.5, (t - E('l97') - 0.3) * 0.5)})`; ctx.fillRect(0, 0, 1920, 1080); } };
// ---------- liste des plans : [plan, id de réplique, décalage | /mot/, options] ----------
const SHOTDEF = [
  ['o_deck', 'l0', -99], ['o_jump', 'l1', -0.1], ['o_grin', 'l2', -0.1], ['o_eyes', 'l2', /^piège/], ['coco', 'l3', -0.1, { mood: 'dawn' }], ['o_map', 'l4', -0.1], ['o_bob', 'l5', -0.1], ['o_bob2', 'l6', -0.1],
  ['c1_bob', 'l7', -0.1], ['c1_name', 'l8', -0.1], ['c1_nassau', 'l9', -0.1], ['c1_meet', 'l10', -0.1], ['c1_mapM', 'l11', -0.1], ['c1_capture', 'l11', /^capture/], ['c1_rename', 'l12', -0.1], ['c1_guns', 'l12', /^quarantaine/],
  ['c1_fuses', 'l13', -0.1], ['c1_devil', 'l14', -0.1], ['coco', 'l15', -0.1, { mood: 'red' }], ['c1_surprise', 'l16', -0.1], ['c1_surrender', 'l17', -0.1],
  ['c2_map', 'l18', -0.1], ['c2_block', 'l19', -0.1], ['c2_hostage', 'l20', -0.1], ['c2_letter', 'l21', -0.1], ['coco', 'l22', -0.1, { coins: true }], ['c2_chest', 'l23', -0.1], ['coco', 'l24', -0.1, { q: true }],
  ['c2_sick', 'l25', -0.1], ['c2_naked', 'l25', /^otages/], ['c2_wreck', 'l26', -0.1], ['c2_syr', 'l27', -0.1],
  ['c3_ground', 'l28', -0.1], ['c3_sus', 'l29', -0.1], ['c3_ditch', 'l30', -0.1], ['coco', 'l31', -0.1], ['c3_map', 'l32', -0.1], ['c3_pardon', 'l33', -0.1], ['c3_honest', 'l34', -0.1], ['coco', 'l35', -0.1],
  ['c3_back', 'l36', -0.1], ['c3_court', 'l37', -0.1], ['c3_party', 'l38', -0.1], ['c3_party2', 'l39', -0.1],
  ['c4_spots', 'l40', -0.1], ['c4_angry', 'l41', -0.1], ['c4_border', 'l42', -0.1], ['c4_sloops', 'l43', -0.1], ['c4_maynard', 'l44', -0.1], ['c4_wanted', 'l45', -0.1], ['coco', 'l46', -0.1, { coins: true }],
  ['c4_noguns', 'l47', -0.1], ['c4_eight', 'l48', -0.1], ['c4_spot', 'l49', -0.1], ['c4_wait', 'l50', -0.1], ['c4_drink', 'l51', -0.1], ['c4_ask', 'l52', -0.1], ['c4_devil', 'l53', -0.1], ['coco', 'l54', -0.1, { bg: 'cabin' }], ['c4_none', 'l55', -0.1],
  ['c5_dawn', 'l56', -0.1], ['c5_cable', 'l57', -0.1], ['c5_ground', 'l58', -0.1], ['c5_toast', 'l59', -0.1], ['c5_reply', 'l60', -0.1], ['coco', 'l61', -0.1, { mood: 'dawn' }], ['c5_broad', 'l62', -0.1],
  ['c5_ranger', 'l63', -0.1], ['c5_jane', 'l64', -0.1], ['c5_hide', 'l65', -0.1], ['c5_empty', 'l66', -0.1], ['c5_sees', 'l67', -0.1], ['c5_bombs', 'l68', -0.1], ['c5_jump2', 'l69', -0.1], ['c5_ambush', 'l70', -0.1],
  ['coco', 'l71', -0.1, { mood: 'dawn' }], ['c5_face', 'l72', -0.1], ['c5_swords', 'l73', -0.1], ['c5_high', 'l74', -0.1], ['c5_fall', 'l75', -0.1], ['c5_tally', 'l76', -0.1], ['c5_caesar', 'l77', -0.1], ['c5_stop', 'l78', -0.1],
  ['coco', 'l79', -0.1, { bg: 'hold' }], ['c5_after', 'l80', -0.1],
  ['c6_bow', 'l81', -0.1], ['c6_legend', 'l82', -0.1], ['c6_bob', 'l83', -0.1], ['coco', 'l84', -0.1, { mood: 'dusk', shiver: true }], ['c6_trial', 'l85', -0.1], ['c6_hands', 'l86', -0.1], ['c6_table', 'l87', -0.1], ['c6_testify', 'l88', -0.1], ['c6_book', 'l89', -0.1],
  ['c7_verdict', 'l90', -0.1], ['c7_three', 'l91', -0.1], ['c7_king', 'l92', -0.1], ['c7_end', 'l93', -0.1], ['c7_dunes', 'l94', -0.1], ['c7_motto', 'l95', -0.1], ['c7_choice', 'l96', -0.1], ['c7_cta', 'l97', -0.1],
];
const OC_SHOTS = SHOTDEF.map(([n, id, off, o]) => [n, Math.max(0, off instanceof RegExp ? wordT(id, off, 1) - 0.05 : off < -50 ? 0 : A(id) + off), { ...(o || {}), line: id }]);
CARDS.forEach(c => OC_SHOTS.push(['card', c.a, { n: c.n, title: c.title, card: true }]));
OC_SHOTS.sort((a, b) => a[1] - b[1]);
function ocFrame(t) {
  patchFlags(); initDuel();
  let i = OC_SHOTS.length - 1; while (i > 0 && t < OC_SHOTS[i][1]) i--;
  const [name, a, o] = OC_SHOTS[i];
  ctx.save(); SH[name](t, t - a, o); ctx.restore();
  scr();
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(0, 0, 1920, 1080); }
  topTitle('LA DERNIÈRE BATAILLE DE BARBE NOIRE', t, -1, 3.2);
  if (t > OC_TOTAL - 0.6) { ctx.fillStyle = `rgba(0,0,0,${(t - (OC_TOTAL - 0.6)) / 0.6})`; ctx.fillRect(0, 0, 1920, 1080); }
}
// ---------- bruitages -> window.OC_SFX ----------
window.OC_SFX = (function () {
  const Ev = [], add = (k, t, g) => Ev.push([k, +t.toFixed(3), g]);
  OC_SHOTS.slice(1).forEach(([n, t, o]) => { if (o.card) { add('thudbig', t + 0.05, 0.22); add('ding', t + 0.3, 0.12); add('whoosh', t - 0.1, 0.16); } else add('whoosh', t, 0.05); });
  LINES.forEach(L => { if (L.who === 'coco') add('squawk', L.a, 0.1); });
  add('boom', 0, 0.3); add('rope', 0.3, 0.1); add('thudbig', wordT('l1', /^sauté/, 2.6) + 0.15, 0.25); add('cheer', A('l1') + 0.2, 0.05);
  add('ghost', wordT('l2', /^piège/, 3), 0.12);
  add('thudbig', A('l4') + 0.2, 0.18); add('pop', A('l5') + 0.3, 0.14);
  add('pop', wordT('l8', /^Edward/, 1), 0.14); add('pop', wordT('l8', /^Thatch/, 2), 0.14); add('boing', wordT('l8', /^Même/, 3) + 0.2, 0.12);
  add('gull', A('l9') + 0.3, 0.08); add('cheer', A('l9') + 0.2, 0.08); add('boom', wordT('l11', /^capture/, 4) + 0.9, 0.22);
  add('thudbig', wordT('l12', /^Queen/, 1) - 0.2, 0.2); add('sparkle', wordT('l12', /^Queen/, 1) + 0.2, 0.1);
  for (let k = 0; k < 8; k++) add('clink', wordT('l12', /^quarantaine/, 4) + k * 0.12, 0.1);
  add('hiss', wordT('l13', /^mèches/, 3.2), 0.2); add('ghost', A('l14') + 0.2, 0.12); add('thudbig', wordT('l16', /^aucune/, 2.5), 0.2); add('flutter', wordT('l17', /^rendaient/, 1.2), 0.12);
  add('gull', A('l19') + 0.5, 0.06); add('rope', A('l20') + 0.4, 0.12); add('scrape', A('l21') + 0.05, 0.12); add('trombone', A('l21') + 2.2, 0.1);
  add('sparkle', wordT('l23', /^coffre/, 1.5) + 0.3, 0.14); add('cough', A('l25') + 0.5, 0.2); add('cough', A('l25') + 1.3, 0.2); add('boing', wordT('l25', /^nus/, 4), 0.14);
  add('splash', A('l26') + 0.1, 0.12); add('sparkle', wordT('l27', /^seringue/, 3.2), 0.16);
  add('crack', wordT('l28', /^s'échoue/, 4.5), 0.35); add('thudbig', wordT('l28', /^s'échoue/, 4.5), 0.25); add('tick', A('l29') + 0.5, 0.1); add('thudbig', wordT('l30', /^exprès/, 2.5), 0.2);
  add('scrape', wordT('l33', /^accorde/, 4), 0.1); add('sparkle', wordT('l34', /^honnête/, 1.5), 0.15); add('splash', A('l36') + 1.1, 0.18); add('boom', wordT('l36', /^français/, 3.5), 0.2);
  add('thudbig', wordT('l37', /^croit/, 5), 0.2); add('cheer', A('l38') + 0.2, 0.12); add('cheer', A('l39') + 0.1, 0.1); add('trombone', wordT('l39', /^dernière/, 6.5), 0.08);
  for (let k = 0; k < 6; k++) add('step', A('l40') + 0.3 + k * 0.45, 0.08); add('thudbig', wordT('l41', /^Hors/, 2), 0.3); add('thudbig', wordT('l42', /^légal/, 5.5), 0.2);
  add('pop', wordT('l43', /^Jane/, 2), 0.14); add('pop', wordT('l43', /^Ranger/, 3), 0.14); add('pop', wordT('l44', /^Robert/, 5), 0.14); add('scrape', A('l45') + 0.05, 0.12);
  for (let k = 0; k < 10; k++) add('clink', wordT('l45', /^cent/, 2.5) + 0.1 + k * 0.15, 0.1); add('thudbig', wordT('l47', /^aucun/, 3), 0.2);
  [0, 0.45, 0.9].forEach(d => add('pop', wordT('l47', /^pistolets/, 5) + d, 0.14)); add('clang', wordT('l48', /^huit/, 3), 0.15);
  add('gull', A('l49') + 0.4, 0.06); add('clink', A('l51') + 0.5, 0.12); add('clink', A('l51') + 2.5, 0.12); add('cheer', A('l51') + 0.3, 0.06); add('ghost', wordT('l53', /^diable/, 3), 0.16);
  add('rope', A('l57') + 0.2, 0.12); add('crack', wordT('l57', /^câble/, 1.5), 0.3); add('thudbig', wordT('l58', /^s'échouent/, 2.2), 0.3); for (let k = 0; k < 5; k++) add('splash', wordT('l58', /^jettent/, 3.5) + k * 0.45 + 0.9, 0.12);
  add('clink', A('l59') + 0.3, 0.14);
  for (let k = 0; k < 8; k++) add('boom', A('l62') + 0.05 + k * 0.07, 0.13); add('crack', A('l63') + 0.3, 0.2); add('boom', A('l64') + 0.1, 0.2);
  add('ding', wordT('l65', /^génie/, 2), 0.16); for (let k = 0; k < 5; k++) add('step', wordT('l65', /^descendre/, 4.5) + k * 0.35, 0.1);
  for (let k = 0; k < 5; k++) { add('toss', A('l68') + 0.2 + k * 0.35, 0.1); add('boom', A('l68') + 1.0 + k * 0.35, 0.18); }
  add('thudbig', A('l69') + 0.8, 0.25); add('thudbig', wordT('l70', /^jaillissent/, 2.5), 0.3); add('cheer', wordT('l70', /^jaillissent/, 2.5) + 0.1, 0.12);
  add('crack', wordT('l72', /^coups/, 3), 0.35); add('crack', wordT('l72', /^coups/, 3) + 0.35, 0.35);
  { const F = ocFightTimes();
    fightClashes(F.swPlan, F.tb).concat(fightClashes(F.faPlan, F.f0)).forEach(c => add('clang', c, 0.17));
    F.swPlan.concat(F.faPlan).forEach(([n, a]) => add('swish', a + 0.15, 0.08));
    add('clang', F.tb + 0.45, 0.22); add('boing', F.tb + 0.5, 0.14); add('swish', F.lift - 0.1, 0.14);
    add('swish', F.cut - 0.12, 0.22); add('thud', F.cut, 0.2);
    // mêlée après le signal : un choc à chaque étincelle des paires du premier plan
    const m0 = F.sig + 0.95, m1 = F.am[1]; [0, 1.3, 2.6].forEach(ph => melClashTimes(m0, m1, ph).forEach(tc => add('clang', tc, 0.07)));
    [[F.fc, [0.3, 1.9]], [F.sw, [0.3, 1.9]], [[F.fa[0], F.f0], [0.9, 2.3]]].forEach(([sp, phs]) => phs.forEach(ph => melClashTimes(sp[0], sp[1], ph).forEach(tc => add('clang', tc, 0.035))));
    add('cheer', m0, 0.1); }
  add('thudbig', wordT('l75', /^s'écroule/, 2.5) + 0.9, 0.35); add('hiss', A('l77') + 0.3, 0.12); add('hiss', wordT('l78', /^justesse/, 4), 0.25);
  add('gull', A('l80') + 1.0, 0.06); add('splash', A('l82') + 0.5, 0.15); add('ghost', wordT('l82', /^nagé/, 4), 0.12);
  add('thudbig', wordT('l85', /^pendus/, 4.5), 0.22); add('crack', wordT('l87', /^tiré/, 1.5), 0.35); add('sparkle', A('l89') + 0.2, 0.14);
  add('thudbig', A('l90') + 0.2, 0.2); [/^piège/, /^boire/, /^gouverneur/].forEach((re, k) => add('pop', wordT('l91', re, 1.5 + k * 1.5), 0.14)); add('splash', A('l92') + 0.2, 0.1); add('ding', wordT('l95', /^pirate/, 2.5), 0.15);
  add('pop', wordT('l96', /^cale/, 4), 0.14); add('pop', wordT('l96', /^pont/, 6), 0.14); add('ding', wordT('l97', /^abonne/, 1.8), 0.18); add('cheer', wordT('l97', /^abonne/, 1.8), 0.08);
  const C = n => (CARDS.find(c => c.n === n) || { a: 0 }).a;
  const cues = [[0, 'tension'], [C(0), 'title'], [C(1) - 0.2, 'shanty'], [C(2) - 0.2, 'tension'], [C(3) - 0.2, 'sly'], [C(4) - 0.2, 'hunt'], [A('l50') - 0.3, 'night'],
    [C(5) - 0.2, 'dawn'], [A('l62') - 0.15, 'battle'], [A('l80') - 0.2, 'aftermath'], [C(6) - 0.2, 'sad'], [C(7) - 0.2, 'ending']];
  Ev.forEach(e => { if (e[0] === 'hiss') e[2] *= 0.07; });   // le souffle de sfx_lib est très fort : on le ramène au niveau des autres
  return { total: OC_TOTAL, off: 0, events: Ev, cues };
})();
