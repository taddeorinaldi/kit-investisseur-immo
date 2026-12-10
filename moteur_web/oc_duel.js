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
function ocLegs(who, hip, knee, f, s, sign) {
  if (who === 'maynard') {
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
  } else drawNPC(t, st.hat === false ? 'teachBare' : who, { x: 0, y: -330 * s, s, m: st.m || 0, mood, arms, still: true, noLegs: true });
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
function ocMelee(t, list) { list.forEach(([x, s, v, ph]) => drawMeleePair(t, x, 905 - 255 * s, s, v, ph)); }
const MELEE_BG = [[170, 0.62, 0, 0.3], [1760, 0.62, 1, 1.9]];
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
