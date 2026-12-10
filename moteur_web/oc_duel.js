// « La dernière bataille de Barbe Noire » — duels articulés (même système que la vidéo d'abordage), en 16:9.
// Les chorégraphies d'ab_crew.js sont en coordonnées « portrait » (sol à 1520) : on les décale de (DX, DY).
// Gauche = Maynard (rôle « bob » des pistes), droite = Barbe Noire (rôle « cap »).
const DX = 420, DY = -600;
const FENCE = { L: { s: 0.8, flip: false }, R: { s: 0.82, flip: true } };
const TRICORNE_OR = () => { ctx.beginPath(); ctx.moveTo(-150, -205); ctx.lineTo(-115, -300); ctx.quadraticCurveTo(-55, -276, 0, -288); ctx.quadraticCurveTo(55, -276, 120, -305); ctx.lineTo(152, -205); ctx.quadraticCurveTo(0, -185, -150, -205); ctx.closePath(); fs('#151515', GOLD, 7); };

function bentSword(x, y, ang, straight, bend) { // sabre tordu : la lame plie après « straight » unités
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rr(-48, -9, 44, 18, 6); fs('#6b3f1b', OUT, 4);
  ctx.beginPath(); ctx.arc(0, 0, 22, -1.3, 1.3); ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(straight, -9); ctx.lineTo(straight, 7); ctx.lineTo(0, 8); ctx.closePath(); fs('#dfe5ea', OUT, 4);
  ctx.translate(straight, -1); ctx.rotate(bend);
  ctx.beginPath(); ctx.moveTo(-6, -8); ctx.quadraticCurveTo(40, -12, 205 - straight - 15, -6); ctx.lineTo(205 - straight, 4); ctx.quadraticCurveTo(40, 4, -6, 8); ctx.closePath(); fs('#dfe5ea', OUT, 4);
  circle(-2, 0, 9, '#dfe5ea', OUT, 3);
  ctx.restore();
}
// le marin écossais (torse articulé) : marinière, béret à pompon
function scotTorso(t, s, A, mood, m) {
  ctx.save(); ctx.translate(0, -330 * s); ctx.scale(s, s);
  const arm = (a, side) => { const sh = [side * 58, -22]; line(sh[0], sh[1], a[0][0], a[0][1], OUT, 16); line(a[0][0], a[0][1], a[1][0], a[1][1], OUT, 16); };
  arm(A.L, -1);
  rr(-72, -45, 144, 380, 22); fs('#ffffff', OUT, 6);
  ctx.save(); rr(-72, -45, 144, 380, 22); ctx.clip(); for (let i = 0; i < 10; i++) { ctx.fillStyle = '#2453b8'; ctx.fillRect(-80, -30 + i * 38, 160, 15); } ctx.restore();
  rr(-72, -45, 144, 380, 22); fs(null, OUT, 6);
  circle(0, -150, 96, SKIN, OUT, 6);
  const er = mood === 'shock' ? 14 : 10; ellipse(-34, -165, er, er, 0, OUT); ellipse(34, -165, er, er, 0, OUT);
  const ang = mood === 'angry' ? 1 : 0; line(-58, -195 - ang * 6, -14, -190 + ang * 8, OUT, 7); line(58, -195 - ang * 6, 14, -190 + ang * 8, OUT, 7);
  [[-40, -120], [40, -120]].forEach(([x, y]) => circle(x, y, 7, '#e9a07a'));   // joues rouges
  if (m > 0.08) ellipse(0, -95, 20, 8 + 16 * m, 0, '#6a0f14', OUT, 3); else line(-18, -98, 18, -98, OUT, 5);
  ellipse(0, -232, 118, 36, 0.06, '#2a3f7a', OUT, 5); circle(0, -270, 18, '#c8202e', OUT, 4);
  arm(A.R, 1); circle(A.L[1][0], A.L[1][1], 17, SKIN, OUT, 4); circle(A.R[1][0], A.R[1][1], 17, SKIN, OUT, 4);
  ctx.restore();
}
function ocLegs(who, hip, knee, f, s, sign) {
  if (who === 'scot') { // marin : pantalon de toile large, pieds nus dans des souliers noirs
    line(hip[0], hip[1], knee[0], knee[1], '#f4efe4', 28 * s); line(knee[0], knee[1], f[0], f[1] - 30 * s, '#f4efe4', 28 * s);
    line(hip[0], hip[1], knee[0], knee[1], OUT, 3); line(knee[0], knee[1], f[0], f[1] - 30 * s, OUT, 3);
    ellipse(f[0] + sign * 14 * s, f[1] - 10 * s, 40 * s, 15 * s, 0, '#1b1b1b', OUT, 3);
  } else if (who === 'maynard') {
    line(hip[0], hip[1], knee[0], knee[1], '#f2f2f2', 22 * s); line(knee[0], knee[1], f[0], f[1] - 40 * s, '#f2f2f2', 22 * s);
    line(hip[0], hip[1], knee[0], knee[1], OUT, 3); line(knee[0], knee[1], f[0], f[1] - 40 * s, OUT, 3);
    rr(f[0] - 28 * s + sign * 6 * s, f[1] - 52 * s, 56 * s, 56 * s, 10 * s); fs('#1b1b1b');
  } else { // Barbe Noire : culotte sombre et grandes bottes
    line(hip[0], hip[1], knee[0], knee[1], '#2e2a26', 26 * s); line(hip[0], hip[1], knee[0], knee[1], OUT, 3);
    const mk = [(knee[0] * 2 + f[0]) / 3, (knee[1] * 2 + f[1]) / 3];
    line(mk[0], mk[1] - 14 * s, f[0], f[1] - 20 * s, '#151515', 34 * s);
    line(knee[0], knee[1], mk[0], mk[1], '#2e2a26', 24 * s);
    ellipse(f[0] + sign * 16 * s, f[1] - 8 * s, 44 * s, 16 * s, 0, '#151515', OUT, 3);
  }
}
// un escrimeur : st = état (pistes ab_crew) ; side 'L' ou 'R' ; who 'maynard' | 'teach'
function ocFencer(t, side, who, st, ghosts) {
  const F = FENCE[side], s = F.s, flip = F.flip, sign = flip ? -1 : 1, L = 135 * s;
  [[st.fB, -32], [st.fF, 35]].forEach(([foot, hx]) => {
    const hip = fencerMap(st, s, flip, [hx, 300]);
    const [knee, f] = ikLeg(hip, foot, L, L, sign);
    ocLegs(who, hip, knee, f, s, sign);
  });
  ctx.save(); ctx.translate(st.hx, st.hy); ctx.scale(sign, 1); ctx.rotate(st.lean);
  const arms = { L: [[st.aL[0], st.aL[1]], [st.aL[2], st.aL[3]]], R: [[st.aR[0], st.aR[1]], [st.aR[2], st.aR[3]]] };
  const mood = st.mood === 'mis' ? 'angry' : (st.mood || 'angry');
  if (who === 'maynard') {
    drawCaptain(t, { x: 0, y: -330 * s, s, legs: 'none', still: true, mood, hat: false, m: st.m || 0, arms });
    if (st.hat !== false) { ctx.save(); ctx.translate(0, -330 * s); ctx.scale(s, s); ctx.translate(0, 8); ctx.scale(0.95, 0.95); TRICORNE_OR(); ctx.restore(); }
  } else if (who === 'scot') scotTorso(t, s, arms, mood, st.m || 0);
  else {
    drawNPC(t, st.hat === false ? 'teachBare' : who, { x: 0, y: -330 * s, s, m: st.m || 0, mood, arms, still: true, noLegs: true });
    // la cartouchière (boîte à munitions en cuir) sur le baudrier : c'est elle que frappe le sabre de Maynard
    ctx.save(); ctx.translate(0, -330 * s); ctx.scale(s, s); rr(-26, 118, 64, 46, 8); fs('#6b3f1b', OUT, 5); rr(-30, 114, 72, 18, 6); fs('#4e2c12', OUT, 4); circle(6, 140, 6, GOLD, OUT, 2); ctx.restore();
  }
  ctx.translate(0, -330 * s); ctx.scale(s, s);
  if (st.pistol) { ctx.save(); ctx.translate(st.aR[2], st.aR[3]); ctx.rotate(st.sw); pistol(-10, 0, 0, 1); ctx.restore(); circle(st.aR[2], st.aR[3], 15, SKIN, OUT, 4); }
  else if (st.armed !== false) {
    (ghosts || []).forEach((g, k) => { if (g.armed === false || g.bent) return; ctx.save(); ctx.globalAlpha = 0.28 * (1 - k / ghosts.length); abSword(g.aR[2], g.aR[3], g.sw, 1.0, '#ffffff'); ctx.restore(); });
    if (st.bent) bentSword(st.aR[2], st.aR[3], st.sw, st.bent, 1.0 * Math.min(1, st.bendK === undefined ? 1 : st.bendK));
    else abSword(st.aR[2], st.aR[3], st.sw, 1.0);
  }
  ctx.restore();
}
function ocStates(LK, RK, lt, raw) { return raw ? { B: interpTrack(LK, lt), C: interpTrack(RK, lt) } : duelStates(LK, RK, lt); }
function ocDuelPair(t, LK, RK, lt, o = {}) {
  const now = ocStates(LK, RK, lt, o.raw), gh = [1, 2, 3, 4].map(k => ocStates(LK, RK, lt - k * 0.022, o.raw));
  const mov = (a, b) => Math.abs(a.sw - b.sw) > 0.12 || Math.hypot(a.aR[2] - b.aR[2], a.aR[3] - b.aR[3]) > 30;
  if (o.mod) o.mod(now);
  ocFencer(t, 'L', o.whoL || 'maynard', now.B, mov(now.B, gh[1].B) ? gh.map(g => g.B) : []);
  ocFencer(t, 'R', o.whoR || 'teach', now.C, mov(now.C, gh[1].C) ? gh.map(g => g.C) : []);
  return now;
}
// mêlée de fond (pirates contre marins du roi) : pieds sur le pont
// ---------- duels de fond : les lames se rencontrent vraiment (attaque, parade, riposte) ----------
// Repère de la paire : origine = centre de la paire, en haut du torse du pirate ; unités = s.
// Une clé : u (fraction du cycle), P / S = { h:[x,y], a } (main + angle de lame, monde) ou { c:[x,y], a, f } (point de contact visé),
// dp / ds = avancée du corps du pirate / du marin.
const MEL_P = 1.5, MEL_LP = 164, MEL_LS = 156;   // durée d'un cycle, longueur de lame (pirate, marin)
const MEL_KEYS = [
  { u: 0.00, P: { h: [-80, 20], a: -0.5 }, S: { h: [80, 25], a: Math.PI + 0.5 }, dp: 0, ds: 0 },
  { u: 0.17, P: { h: [-100, -40], a: -2.4 }, S: { h: [78, 20], a: Math.PI + 0.75 }, dp: -8, ds: 0 },
  { u: 0.30, P: { c: [5, -70], a: -0.25, f: 0.55 }, S: { c: [5, -70], a: Math.PI + 1.25, f: 0.45 }, dp: 22, ds: 4, clash: [5, -70] },
  { u: 0.42, P: { c: [14, -64], a: -0.32, f: 0.5 }, S: { c: [14, -64], a: Math.PI + 1.15, f: 0.42 }, dp: 26, ds: 8 },
  { u: 0.55, P: { h: [-80, 20], a: -0.5 }, S: { h: [80, 25], a: Math.PI + 0.5 }, dp: 0, ds: 0 },
  { u: 0.67, P: { h: [-82, 18], a: -0.75 }, S: { h: [100, -40], a: 2 * Math.PI - 0.74 }, dp: 0, ds: 8 },
  { u: 0.80, P: { c: [-5, -15], a: -1.2, f: 0.45 }, S: { c: [-5, -15], a: Math.PI + 0.15, f: 0.55 }, dp: -4, ds: -22, clash: [-5, -15] },
  { u: 0.90, P: { c: [-12, -20], a: -1.1, f: 0.42 }, S: { c: [-12, -20], a: Math.PI + 0.22, f: 0.5 }, dp: -8, ds: -26 },
  { u: 1.00, P: { h: [-80, 20], a: -0.5 }, S: { h: [80, 25], a: Math.PI + 0.5 }, dp: 0, ds: 0 },
];
MEL_KEYS.forEach(k => [['P', MEL_LP], ['S', MEL_LS]].forEach(([w, L]) => { const q = k[w]; if (q.c) q.h = [q.c[0] - Math.cos(q.a) * L * q.f, q.c[1] - Math.sin(q.a) * L * q.f]; }));
function melState(u) {
  let i = 0; while (i + 1 < MEL_KEYS.length - 1 && MEL_KEYS[i + 1].u <= u) i++;
  const A = MEL_KEYS[i], B = MEL_KEYS[i + 1], k = ease(clamp((u - A.u) / (B.u - A.u), 0, 1)), L = (a, b) => a + (b - a) * k;
  return { ph: [L(A.P.h[0], B.P.h[0]), L(A.P.h[1], B.P.h[1])], pa: L(A.P.a, B.P.a), sh: [L(A.S.h[0], B.S.h[0]), L(A.S.h[1], B.S.h[1])], sa: L(A.S.a, B.S.a), dp: L(A.dp, B.dp), ds: L(A.ds, B.ds) };
}
const melOff = ph => ph / (2 * Math.PI) * MEL_P;
function ocMeleePair(t, x, y, s, v, ph) {
  const tc = t + melOff(ph), u = ((tc % MEL_P) + MEL_P) % MEL_P / MEL_P, M = melState(u);
  const sc = v === 2 ? 0.85 : 1, kp = s * sc, ks = s * 0.95;   // le pirate n°2 est plus petit : on recale sa lame sur sa taille
  const px = x + (-150 + M.dp) * s, sx = x + (150 + M.ds) * s, sy = y + 10 * s;
  const W = q => [x + q[0] * s, y + q[1] * s];
  // la main du pirate est placée pour que SA lame (plus courte si petit) touche le même point
  const lp = MEL_LP * kp, pw = W(M.ph), pt = [pw[0] + Math.cos(M.pa) * MEL_LP * s, pw[1] + Math.sin(M.pa) * MEL_LP * s];
  const phw = [pt[0] - Math.cos(M.pa) * lp, pt[1] - Math.sin(M.pa) * lp];
  const ls = MEL_LS * s, shw0 = W(M.sh), st = [shw0[0] + Math.cos(M.sa) * MEL_LS * s, shw0[1] + Math.sin(M.sa) * MEL_LS * s];
  const shw = [st[0] - Math.cos(M.sa) * 205 * 0.8 * ks, st[1] - Math.sin(M.sa) * 205 * 0.8 * ks];
  drawSailor(t, sx, sy, ks, { fight: true, flip: true, hand: [-(shw[0] - sx) / ks, (shw[1] - sy) / ks], swAng: Math.PI - M.sa });
  drawPirate(t, px, y, s, { v, act: 'fight', hand: [(phw[0] - px) / kp, (phw[1] - y) / kp], swAng: M.pa });
  MEL_KEYS.forEach(k => { if (!k.clash) return; const t0 = tc - u * MEL_P + k.u * MEL_P - melOff(ph); const c = W(k.clash); abSpark(c[0], c[1], t, t0, 0.55 * s / 0.6); });
}
function melClashTimes(t0, t1, ph) { const out = [], o = melOff(ph); for (let n = Math.floor((t0 + o) / MEL_P) - 1; n * MEL_P - o < t1; n++) MEL_KEYS.forEach(k => { if (k.clash) { const tc = n * MEL_P - o + k.u * MEL_P; if (tc >= t0 && tc < t1) out.push(tc); } }); return out; }
function ocMelee(t, list) { list.forEach(([x, s, v, ph]) => ocMeleePair(t, x, 905 - 255 * s, s, v, ph)); }
const MELEE_BG = [[270, 0.6, 0, 0.3], [1650, 0.6, 1, 1.9]];
// un plan de duel : pistes, chocs (étincelles + secousse), caméra
function ocDuel(t, lt, LK, RK, clashes, o = {}) {
  const b = interpTrack(LK, lt), c = interpTrack(RK, lt);
  let [sx, sy] = [0, 0], punch = 1;
  clashes.forEach(f => { const s2 = abShake(lt, f, o.shake || 14, 0.25); sx += s2[0]; sy += s2[1]; if (lt > f && lt < f + 0.1) punch = 1.05; });
  const cx = o.cx !== undefined ? o.cx : (b.hx + c.hx) / 2 + DX;
  cam((o.z || 1.1) * punch, cx, o.cy || 560, sx, sy);
  deckL(t, { mood: o.mood || 'dawn', ropes: false });
  if (o.melee !== false) ocMelee(t, o.meleeList || MELEE_BG);
  if (o.smoke) for (let i = 0; i < 3; i++) abSmoke(300 + i * 650, 700, t, t - ((t * 0.7 + i * 0.4) % 1.4), 1.2);
  if (o.before) o.before(lt);
  ctx.save(); ctx.translate(DX, DY);
  if (o.jitter) { const j = Math.sin(lt * 70) * 5; LK = LK.map(k => k.hx !== undefined && k.t < o.jitter ? { ...k, hx: k.hx + j } : k); RK = RK.map(k => k.hx !== undefined && k.t < o.jitter ? { ...k, hx: k.hx - j } : k); }
  const S = ocDuelPair(t, LK, RK, lt, o);
  clashes.forEach(f => { if (lt >= f && lt < f + 0.3) { const Q = ocStates(LK, RK, f, o.raw), q = bladeContact(Q.B, Q.C); abSpark(q[0], q[1], lt, f, 1.3); } });
  if (o.grind && lt < o.grind) { const q = bladeContact(S.B, S.C); abSpark(q[0], q[1], (lt * 30) % 1, 0, 0.7); }
  if (o.after) o.after(S, lt);
  ctx.restore();
  return S;
}
function bladeContact(B, C) { // point le plus proche entre les deux lames (repère portrait)
  let best = [1e9, [540, 900]];
  for (let i = 2; i <= 20; i++) { const a = bladePoint(B, 0.8, false, i / 20 * 1.02);
    for (let j = 2; j <= 20; j++) { const c = bladePoint(C, 0.82, true, j / 20 * 1.02), d = Math.hypot(a[0] - c[0], a[1] - c[1]); if (d < best[0]) best = [d, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]]; } }
  return best[1];
}
// ---------- bibliothèque d'échanges (durée, chocs, cadrage) ----------
function DSEG() {
  return {
    duel1: { L: BOB_KEYS, R: CAP_KEYS, d: 1.3, clash: [0.62, 1.02], o: { z: 1.1, cy: 560 } },
    bind: { L: BIND_BOB, R: BIND_CAP, d: 0.9, clash: [0.62], o: { z: 1.5, cx: 550 + DX, cy: 1000 + DY, jitter: 0.55, grind: 0.58, shake: 20, melee: false } },
    duck: { L: DUCK_BOB, R: DUCK_CAP, d: 0.9, clash: [0.68], o: { z: 1.12, cy: 580 } },
    fin: { L: FIN_BOB, R: FIN_CAP, d: 0.74, clash: [0.42, 0.62], o: { z: 1.2, cy: 520, shake: 22 } },
  };
}
const SEG_D = { duel1: 1.3, bind: 0.9, duck: 0.9, fin: 0.74 }, SEG_CL = { duel1: [0.62, 1.02], bind: [0.62], duck: [0.68], fin: [0.42, 0.62] };
// enchaîne des échanges de t0 à t1 (temps absolus) : [[nom, début], …]
function fightPlan(t0, t1, order) {
  const out = []; let t = t0, k = 0;
  while (t < t1 - 0.25) { const n = order[k % order.length]; out.push([n, t]); t += SEG_D[n]; k++; }
  return out;
}
function fightClashes(plan, t1) { const c = []; plan.forEach(([n, a]) => SEG_CL[n].forEach(f => { if (a + f < t1) c.push(a + f); })); return c; }
function playPlan(t, plan, o = {}) {
  let i = plan.length - 1; while (i > 0 && t < plan[i][1]) i--;
  const [n, a] = plan[i], S = DSEG()[n];
  const r = ocDuel(t, t - a, S.L, S.R, S.clash, { ...S.o, ...o });
  if (i > 0 && t - a < 1 / 30) { scr(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1920, 1080); }
  return r;
}
function shotSpan(name, nth = 0) { let k = -1; for (let i = 0; i < OC_SHOTS.length; i++) if (OC_SHOTS[i][0] === name && ++k === nth) return [OC_SHOTS[i][1], i + 1 < OC_SHOTS.length ? OC_SHOTS[i + 1][1] : OC_TOTAL]; return [0, 0]; }
NPC.teachBare = { ...NPC.teach, hat: 'none', fuses: false };
// ---------- minutage des combats (partagé par les plans et les bruitages) ----------
function ocFightTimes() {
  const sw = shotSpan('c5_swords'), fr = wordT('l73', /^frappe/, 3.2), lift = Math.max(wordT('l73', /^lève/, 5.5), fr + 0.9);
  const tb = Math.max(sw[0] + 0.3, fr - 0.45);
  let swPlan = fightPlan(sw[0], tb, ['duel1', 'bind', 'duck', 'fin']); if (!swPlan.length) swPlan = [['duel1', sw[0]]];
  const fa = shotSpan('c5_fall'), f0 = wordT('l75', /^s'écroule/, 2.5);
  let faPlan = fightPlan(fa[0], f0 - 0.05, ['duck', 'fin', 'duel1', 'bind']); if (!faPlan.length) faPlan = [['duck', fa[0]]];
  const am = shotSpan('c5_ambush'), sig = wordT('l70', /^jaillissent/, 2.5);
  const fc = shotSpan('c5_face'), p1 = wordT('l72', /^coups/, 3), stand = wordT('l72', /^debout/, 6.5);
  const hi = shotSpan('c5_high'), cut = wordT('l74', /^entaille/, 1.6);
  return { sw, fr, tb, lift, swPlan, fa, f0, faPlan, am, sig, fc, p1, stand, hi, cut };
}
