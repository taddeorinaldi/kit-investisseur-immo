// ================= Équipage de Bob + duel articulé =================

// ---------- les 3 pirates de l'équipage ----------
// v = 0 « le costaud » (chauve, barbe noire, ceinture rouge) | 1 « le grand maigre » (bandana violet, marinière rouge)
// v = 2 « le petit borgne » (bandana vert, gilet, moustache)
// act : idle | cheer | fight | throw | laugh | swing | hold | point
function drawPirate(t, x, y, s, o = {}) {
  const v = o.v || 0, act = o.act || 'idle', ph = (o.phase || 0) + v * 1.7;
  const sc = v === 2 ? 0.85 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc * (o.flip ? -1 : 1), s * sc);
  const shake = act === 'laugh' ? Math.sin(t * 40) * 3 : 0;
  const bounce = act === 'cheer' ? Math.abs(Math.sin(t * 7 + ph)) * -14 : 0;
  ctx.translate(shake, bounce);
  const tw = v === 0 ? 62 : v === 1 ? 36 : 44, th = v === 1 ? 190 : 165;
  // jambes
  if (act === 'swing') { line(-15, th - 10, 30, th + 90, OUT, 10); line(15, th - 10, 60, th + 80, OUT, 10); }
  else { line(-18, th - 10, -24, th + 100, OUT, 10); line(18, th - 10, 24, th + 100, OUT, 10); ellipse(-30, th + 104, 22, 9, 0, OUT); ellipse(30, th + 104, 22, 9, 0, OUT); }
  // torse
  rr(-tw, 0, tw * 2, th, 18);
  if (v === 0) { fs('#f4efe4', OUT, 5); ctx.fillStyle = '#c8202e'; ctx.fillRect(-tw, th - 60, tw * 2, 26); rr(-tw, 0, tw * 2, th, 18); fs(null, OUT, 5); }
  else if (v === 1) { fs('#ffffff', OUT, 5); ctx.save(); rr(-tw, 0, tw * 2, th, 18); ctx.clip(); for (let i = 0; i < 8; i++) { ctx.fillStyle = '#c8202e'; ctx.fillRect(-tw, 8 + i * 24, tw * 2, 10); } ctx.restore(); rr(-tw, 0, tw * 2, th, 18); fs(null, OUT, 5); }
  else { fs('#f1e3c4', OUT, 5); poly([[-tw, 4], [-8, 4], [-14, th], [-tw, th]], '#7a4a22', OUT, 4); poly([[tw, 4], [8, 4], [14, th], [tw, th]], '#7a4a22', OUT, 4); }
  // tête
  const hr = v === 0 ? 56 : 46, hy = -hr + 6;
  circle(0, hy, hr, SKIN, OUT, 5);
  const shout = act === 'cheer' || act === 'laugh' || (act === 'fight' && Math.sin(t * 5 + ph) > 0.3);
  if (v === 0) { // barbe
    ctx.beginPath(); ctx.moveTo(-hr + 4, hy + 4); ctx.quadraticCurveTo(0, hy + hr + 40, hr - 4, hy + 4); ctx.quadraticCurveTo(0, hy + 26, -hr + 4, hy + 4); fs('#1b1b1b', OUT, 3);
  }
  if (v === 1) { ctx.beginPath(); ctx.arc(0, hy - 8, hr + 2, Math.PI, 0); ctx.closePath(); fs('#7b3fa0', OUT, 4); poly([[hr - 4, hy - 10], [hr + 30, hy + 4], [hr + 18, hy + 22]], '#7b3fa0', OUT, 3); circle(hr - 2, hy + 18, 7, null, GOLD, 3); }
  if (v === 2) { ctx.beginPath(); ctx.arc(0, hy - 8, hr + 2, Math.PI, 0); ctx.closePath(); fs('#2e9a4a', OUT, 4); circle(-16, hy - 4, 13, '#141414'); line(-hr, hy - 18, hr, hy - 2, OUT, 4);
    ctx.beginPath(); ctx.moveTo(-26, hy + 18); ctx.quadraticCurveTo(0, hy + 8, 26, hy + 18); ctx.quadraticCurveTo(0, hy + 26, -26, hy + 18); fs('#3a2a1a'); }
  // yeux
  if (v !== 2) circle(-16, hy - 6, 6, OUT); circle(16, hy - 6, 6, OUT);
  if (shout) ellipse(2, hy + (v === 0 ? 24 : 26), 14, 12 + Math.abs(Math.sin(t * 12 + ph)) * 6, 0, '#6a0f14', OUT, 3);
  else if (v !== 0) line(-10, hy + 26, 12, hy + 24, OUT, 4);
  // bras
  const sh = [[-tw + 6, 24], [tw - 6, 24]];
  const arm = (a, h, sword, ang) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(h[0], h[1]); ctx.strokeStyle = OUT; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke(); if (sword) abSword(h[0], h[1], ang, 0.8); circle(h[0], h[1], 15, SKIN, OUT, 4); };
  const w = Math.sin(t * 8 + ph);
  if (act === 'cheer') { arm(sh[0], [-tw - 40, -120 + w * 15], false); arm(sh[1], [tw + 40, -130 - w * 15], true, -1.3); }
  else if (act === 'fight' && o.hand) { arm(sh[0], [-tw - 30, 80], false); arm(sh[1], o.hand, true, o.swAng); }   // main imposée (duels de fond)
  else if (act === 'fight') { const f = Math.sin(t * 9 + ph); arm(sh[0], [-tw - 30, 80], false); arm(sh[1], [tw + 70 + f * 25, 0 - f * 40], true, -0.4 + f * 0.5); }
  else if (act === 'throw') { const a = t * 14 + ph; arm(sh[0], [-tw - 20, 100], false); arm(sh[1], [tw + Math.cos(a) * 60, -110 + Math.sin(a) * 40], false); }
  else if (act === 'laugh') { arm(sh[0], [-10, th * 0.6], false); arm(sh[1], [10, th * 0.65], false); }
  else if (act === 'swing') { arm(sh[0], [-10, -150], false); arm(sh[1], [10, -150], true, 0.2); }
  else if (act === 'hold' || act === 'point') { arm(sh[0], [-tw - 20, 100], false); arm(sh[1], [tw + 110, 20], act === 'hold', -0.15); }
  else { arm(sh[0], [-tw - 20, 110], false); arm(sh[1], [tw + 20, 110], false); }
  ctx.restore();
}
// un pirate contre un matelot corsaire, en arrière-plan
function drawMeleePair(t, x, y, s, v, ph = 0) {
  drawPirate(t, x - 80 * s, y, s, { v, act: 'fight', phase: ph });
  drawSailor(t, x + 90 * s, y + 10 * s, s * 0.85, { fight: true, flip: true, phase: ph });   // même tempo, en miroir : les épées se rencontrent au milieu
  const k = Math.sin(t * 9 + ph); if (k > 0.97) abSpark(x + 10 * s, y + 10 * s, t, t - 0.05, 0.5);
}

// ---------- duel : personnages articulés ----------
// état d'un escrimeur : hx, hy (hanches), lean (inclinaison du buste), fF / fB (pieds avant / arrière, monde),
// aR / aL = [coudeX, coudeY, mainX, mainY] (repère du personnage), sw (angle de l'épée), mood, hat, armed
function interpTrack(keys, t) {
  const out = {}, fields = new Set(); keys.forEach(k => Object.keys(k).forEach(f => f !== 't' && fields.add(f)));
  for (const f of fields) {
    const ks = keys.filter(k => k[f] !== undefined);
    let i = 0; while (i + 1 < ks.length && ks[i + 1].t <= t) i++;
    const a = ks[i], b = ks[i + 1];
    if (!b || t <= a.t || typeof a[f] === 'string' || typeof a[f] === 'boolean') { out[f] = a[f]; continue; }
    const u = ease(clamp((t - a.t) / (b.t - a.t), 0, 1));
    if (Array.isArray(a[f])) {
      out[f] = a[f].map((x, j) => lerp(x, b[f][j], u));
      if ((f === 'fF' || f === 'fB') && Math.abs(b[f][0] - a[f][0]) > 20) out[f][1] -= 45 * Math.sin(Math.PI * u);   // le pied se lève pendant le pas
    } else out[f] = lerp(a[f], b[f], u);
  }
  return out;
}
function fencerMap(st, s, flip, p) {
  const qx = s * p[0], qy = s * (p[1] - 330), c = Math.cos(st.lean), sn = Math.sin(st.lean);
  return [st.hx + (flip ? -1 : 1) * (qx * c - qy * sn), st.hy + (qx * sn + qy * c)];
}
function bladePoint(st, s, flip, frac) {
  const h = [st.aR[2], st.aR[3]], L = 200 * frac;
  return fencerMap(st, s, flip, [h[0] + Math.cos(st.sw) * L, h[1] + Math.sin(st.sw) * L]);
}
function ikLeg(hip, foot, L1, L2, dir) {
  let dx = foot[0] - hip[0], dy = foot[1] - hip[1], d = Math.hypot(dx, dy);
  const maxd = L1 + L2 - 0.5; if (d > maxd) { foot = [hip[0] + dx / d * maxd, hip[1] + dy / d * maxd]; d = maxd; dx = foot[0] - hip[0]; dy = foot[1] - hip[1]; }
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), base = Math.atan2(dy, dx);
  const ang = base - dir * a;   // le genou plie vers l'avant
  return [[hip[0] + Math.cos(ang) * L1, hip[1] + Math.sin(ang) * L1], foot];
}
function drawFencer(t, who, st, ghosts) {
  const bob = who === 'bob', s = bob ? 0.8 : 0.82, flip = !bob, sign = flip ? -1 : 1;
  const L = 135 * s;
  // jambes (pieds plantés au sol, genoux qui plient)
  [[st.fB, bob ? -35 : -30, false], [st.fF, bob ? 40 : 30, true]].forEach(([foot, hx, front]) => {
    const hip = fencerMap(st, s, flip, [sign * hx * (flip ? -1 : 1), 300]);
    const [knee, f] = ikLeg(hip, foot, L, L, sign);
    if (bob) {
      line(hip[0], hip[1], knee[0], knee[1], OUT, 11 * s);
      if (front) { // jambe de bois
        const ang = Math.atan2(f[1] - knee[1], f[0] - knee[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
        poly([[knee[0] + nx * 15 * s, knee[1] + ny * 15 * s], [knee[0] - nx * 15 * s, knee[1] - ny * 15 * s], [f[0] - nx * 8 * s, f[1] - ny * 8 * s], [f[0] + nx * 8 * s, f[1] + ny * 8 * s]], '#a8743a', OUT, 4);
        ellipse(f[0], f[1], 9 * s, 6 * s, 0, '#7d5226', OUT, 3);
      } else { line(knee[0], knee[1], f[0], f[1], OUT, 11 * s); ellipse(f[0] + sign * 12 * s, f[1] + 5 * s, 36 * s, 13 * s, 0, OUT); }
    } else {
      line(hip[0], hip[1], knee[0], knee[1], '#f2f2f2', 22 * s); line(knee[0], knee[1], f[0], f[1] - 40 * s, '#f2f2f2', 22 * s);
      line(hip[0], hip[1], knee[0], knee[1], OUT, 3); line(knee[0], knee[1], f[0], f[1] - 40 * s, OUT, 3);
      rr(f[0] - 28 * s + sign * 6 * s, f[1] - 52 * s, 56 * s, 56 * s, 10 * s); fs('#1b1b1b');
    }
  });
  // buste
  ctx.save(); ctx.translate(st.hx, st.hy); ctx.scale(sign, 1); ctx.rotate(st.lean);
  const pose = pz([[st.aL[0], st.aL[1]], [st.aL[2], st.aL[3]]], [[st.aR[0], st.aR[1]], [st.aR[2], st.aR[3]]]);
  if (bob) drawBobFigure(t, { x: 0, y: -330 * s, s, pose, mood: st.mood || 'angry', m: st.m || 0, shape: 'A', legs: 'none', still: true, hat: st.hat !== false });
  else drawCaptain(t, { x: 0, y: -330 * s, s, legs: 'none', still: true, mood: st.mood || 'angry', hat: st.hat !== false, m: st.m || 0, arms: { L: pose.L, R: pose.R } });
  // épée + traînée de mouvement
  if (st.armed !== false) {
    ctx.translate(0, -330 * s); ctx.scale(s, s);
    (ghosts || []).forEach((g, k) => { if (g.armed === false) return; ctx.save(); ctx.globalAlpha = 0.28 * (1 - k / ghosts.length); abSword(g.aR[2], g.aR[3], g.sw, 1.0, '#ffffff'); ctx.restore(); });
    abSword(st.aR[2], st.aR[3], st.sw, 1.0);
  }
  ctx.restore();
}
function drawDuelPair(t, bobK, capK, lt) {
  const now = duelStates(bobK, capK, lt), gh = [1, 2, 3, 4].map(k => duelStates(bobK, capK, lt - k * 0.022));
  const mov = (a, b) => Math.abs(a.sw - b.sw) > 0.12 || Math.hypot(a.aR[2] - b.aR[2], a.aR[3] - b.aR[3]) > 30;
  drawFencer(t, 'bob', now.B, mov(now.B, gh[1].B) ? gh.map(g => g.B) : []);
  drawFencer(t, 'cap', now.C, mov(now.C, gh[1].C) ? gh.map(g => g.C) : []);
  return now;
}

// ---------- chorégraphie du duel (temps local du plan) ----------
// Une clé peut contenir aim: [fracAdverse, monFrac] : l'angle de la lame est alors CALCULÉ pour que le point
// « monFrac » de ma lame touche le point « fracAdverse » de la lame adverse (contact lame contre lame).
const GUARD = [150, 40, 250, 30], BAL = [-150, 60, -210, -40];
const FLOOR = 1520;
const PARRY_HI = [120, -60, 200, -150];
const BOB_KEYS = [
  { t: 0.00, hx: 200, hy: 1335, lean: 0.06, fF: [320, FLOOR], fB: [100, FLOOR], aR: GUARD, aL: BAL, sw: -0.55, mood: 'angry' },
  { t: 0.30, hx: 250, fF: [370, FLOOR], fB: [150, FLOOR] },
  { t: 0.50, aR: PARRY_HI, sw: -1.2, lean: -0.04 },
  { t: 0.62, lean: -0.08 },
  { t: 0.72, hx: 235, lean: -0.1 },
  { t: 0.92, hx: 310, hy: 1375, lean: 0.24, fF: [470, FLOOR], fB: [170, FLOOR], aR: [190, 0, 320, -20], sw: -0.18 },
  { t: 1.02, sw: -0.18 },
  { t: 1.30, hx: 250, hy: 1338, lean: 0.05, fF: [370, FLOOR], fB: [150, FLOOR], aR: GUARD, sw: -0.55 },
];
const CAP_KEYS = [
  { t: 0.00, hx: 860, hy: 1335, lean: 0.06, fF: [740, FLOOR], fB: [970, FLOOR], aR: GUARD, aL: BAL, sw: -0.55, mood: 'angry' },
  { t: 0.30, hx: 820, fF: [700, FLOOR], fB: [930, FLOOR] },
  { t: 0.58, hx: 740, hy: 1375, lean: 0.24, fF: [590, FLOOR], aR: [190, 0, 320, -20], sw: -0.18 },
  { t: 0.62, sw: -0.18 },
  { t: 0.80, hx: 820, hy: 1338, lean: 0.04, fF: [700, FLOOR], fB: [930, FLOOR], aR: GUARD, sw: -0.55 },
  { t: 0.94, aR: PARRY_HI, sw: -1.2, lean: -0.06 },
  { t: 1.02, lean: -0.08 },
  { t: 1.30, hx: 850, aR: GUARD, sw: -0.55, lean: 0.04, fF: [730, FLOOR], fB: [960, FLOOR] },
];
// 2) corps-à-corps : lames croisées près des gardes, au-dessus des têtes
const BIND_BOB = [
  { t: 0.00, hx: 360, hy: 1345, lean: 0.12, fF: [480, FLOOR], fB: [250, FLOOR], aR: [150, -120, 215, -270], aL: [-120, 20, -60, 100], sw: -1.05, mood: 'angry', m: 0.6 },
  { t: 0.55, hx: 372, lean: 0.16 },
  { t: 0.62, hx: 330, lean: -0.16, fF: [430, FLOOR], fB: [210, FLOOR], aR: [140, -60, 220, -110], sw: -0.9, mood: 'shock', m: 0 },
  { t: 0.90, hx: 340, lean: 0.04 },
];
const BIND_CAP = [
  { t: 0.00, hx: 740, hy: 1345, lean: 0.12, fF: [620, FLOOR], fB: [850, FLOOR], aR: [150, -120, 215, -270], aL: [-120, 20, -60, 100], mood: 'angry', m: 0.6 },
  { t: 0.55, hx: 728, lean: 0.16 },
  { t: 0.62, hx: 700, lean: 0.24, fF: [590, FLOOR], aR: [160, -100, 240, -170], sw: -0.9 },
  { t: 0.90, hx: 720, lean: 0.08 },
];
// 3) coup de taille du capitaine au-dessus de Bob baissé, puis contre-attaque parée
const DUCK_BOB = [
  { t: 0.00, hx: 260, hy: 1338, lean: 0.06, fF: [380, FLOOR], fB: [150, FLOOR], aR: GUARD, aL: BAL, sw: -0.55, mood: 'angry' },
  { t: 0.20, hy: 1455, lean: 0.38, fF: [410, FLOOR], fB: [130, FLOOR], aR: [130, 80, 170, 150], sw: 1.2, mood: 'shock' },
  { t: 0.44, hy: 1455 },
  { t: 0.60, hy: 1300, lean: 0.1, aR: [160, -130, 220, -260], sw: -1.0, mood: 'angry', m: 0.7 },
  { t: 0.90, hy: 1338, aR: GUARD, sw: -0.55, m: 0 },
];
const DUCK_CAP = [
  { t: 0.00, hx: 820, hy: 1338, lean: 0.06, fF: [700, FLOOR], fB: [930, FLOOR], aR: GUARD, aL: BAL, sw: -0.55, mood: 'angry' },
  { t: 0.16, aR: [40, -150, -60, -220], sw: -2.8, lean: -0.15, m: 0.6 },
  { t: 0.36, aR: [190, -110, 320, -200], sw: 0.0, lean: 0.12, hx: 790, fF: [670, FLOOR] },
  { t: 0.50, aR: [170, -40, 260, 40], sw: 0.9 },
  { t: 0.64, hx: 790, hy: 1300, lean: -0.2, fF: [690, FLOOR], fB: [910, FLOOR], aR: PARRY_HI, sw: -1.3, mood: 'shock', m: 0 },
  { t: 0.90, hy: 1338, lean: 0.0, aR: GUARD, sw: -0.55 },
];
// 5) coup final de haut en bas bloqué lame contre lame, liement, désarmement
const FIN_BOB = [
  { t: 0.00, hx: 240, hy: 1338, lean: 0.05, fF: [360, FLOOR], fB: [130, FLOOR], aR: GUARD, aL: BAL, sw: -0.55, mood: 'angry' },
  { t: 0.18, aR: [90, -170, 30, -310], sw: -2.3, lean: -0.12, m: 0.8 },
  { t: 0.42, hx: 330, hy: 1365, lean: 0.22, fF: [470, FLOOR], fB: [190, FLOOR], aR: [190, -80, 300, -150], sw: -0.35, m: 0 },
  { t: 0.62, aR: [180, -100, 290, -170], sw: -0.6 },
  { t: 0.84, aR: [150, -160, 230, -300], sw: -1.6, lean: 0.08, mood: 'mis' },
  { t: 1.20, hx: 300, hy: 1340, aR: [160, -40, 260, -60], sw: -0.3 },
];
const FIN_CAP = [
  { t: 0.00, hx: 840, hy: 1338, lean: 0.05, fF: [720, FLOOR], fB: [950, FLOOR], aR: GUARD, aL: BAL, sw: -0.55, mood: 'angry', armed: true },
  { t: 0.30, aR: [140, -150, 210, -260], sw: -0.25, lean: -0.05 },
  { t: 0.42, hy: 1360, lean: -0.1 },
  { t: 0.84, aR: [140, -170, 190, -310], sw: -1.6, armed: false, mood: 'shock' },
  { t: 1.20, hx: 880, aR: [140, -60, 180, -200], aL: [-140, -60, -180, -200], lean: -0.1 },
];
// calcule les angles « aim » : la lame passe par le point visé de la lame adverse
function toLocal(st, s, flip, P) { // point monde -> repère du personnage
  const u = (flip ? -1 : 1) * (P[0] - st.hx), v = P[1] - st.hy, c = Math.cos(st.lean), sn = Math.sin(st.lean);
  return [(u * c + v * sn) / s, (-u * sn + v * c) / s + 330];
}
function resolveAims(defK, attK, defWho) {
  const sD = defWho === 'bob' ? 0.8 : 0.82, fD = defWho !== 'bob', sA = defWho === 'bob' ? 0.82 : 0.8, fA = !fD;
  defK.forEach(k => {
    if (!k.aim) return;
    const attWho = defWho === 'bob' ? 'cap' : 'bob';
    const attSt = clearBlade(interpTrack(attK, k.t), attWho, interpTrack(defK, k.t), defWho);
    const target = bladePoint(attSt, sA, fA, k.aim[0]);
    const st = interpTrack(defK.map(x => x === k ? { ...x, sw: 0 } : x), k.t);
    let hand = fencerMap(st, sD, fD, [st.aR[2], st.aR[3]]);
    let dx = target[0] - hand[0], dy = target[1] - hand[1], d = Math.hypot(dx, dy);
    const reach = 200 * sD * k.aim[1];
    // la main se place pour que le point « monFrac » de la lame tombe pile sur la cible
    const nh = [target[0] - dx / d * reach, target[1] - dy / d * reach];
    let hl = toLocal(st, sD, fD, nh);
    const sh = [58, -22], arm = Math.hypot(hl[0] - sh[0], hl[1] - sh[1]), maxArm = 300;
    if (arm > maxArm) hl = [sh[0] + (hl[0] - sh[0]) / arm * maxArm, sh[1] + (hl[1] - sh[1]) / arm * maxArm];
    const el = [(sh[0] + hl[0]) / 2 + 25, (sh[1] + hl[1]) / 2 + 45];
    k.aR = [el[0], el[1], hl[0], hl[1]];
    hand = fencerMap({ ...st, aR: k.aR }, sD, fD, hl);
    dx = target[0] - hand[0]; dy = target[1] - hand[1];
    const lx = (fD ? -1 : 1) * dx, c = Math.cos(st.lean), sn = Math.sin(st.lean);
    k.sw = Math.atan2(-lx * sn + dy * c, lx * c + dy * sn);
  });
}
// ---------- sécurité : une lame ne traverse jamais le corps adverse ----------
function inPolyPt(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) c = !c; } return c; }
function fencerBody(st, who) {
  const bob = who === 'bob', s = bob ? 0.8 : 0.82, f = !bob;
  return { coat: (bob ? [[-70, -50], [70, -50], [128, 365], [-128, 365]] : [[-66, -48], [66, -48], [112, 345], [-112, 345]]).map(q => fencerMap(st, s, f, q)),
    head: fencerMap(st, s, f, bob ? [0, -160] : [0, -150]), hr: (bob ? 130 : 115) * s,
    legs: [st.fF, st.fB] };
}
function bladeHits(st, who, opp, oppWho) {
  if (st.armed === false) return false;
  const s = who === 'bob' ? 0.8 : 0.82, f = who !== 'bob', B = fencerBody(opp, oppWho);
  for (let k = 2; k <= 10; k++) { const q = bladePoint(st, s, f, k / 10 * 1.02); if (inPolyPt(q, B.coat) || Math.hypot(q[0] - B.head[0], q[1] - B.head[1]) < B.hr) return true; }
  return false;
}
function clearBlade(st, who, opp, oppWho) {
  let n = 0; const o = { ...st };
  while (bladeHits(o, who, opp, oppWho) && n < 40) { o.sw -= 0.05; n++; }      // la lame est déviée vers le haut
  return o;
}
function duelStates(bobK, capK, lt) {
  let B = interpTrack(bobK, lt), C = interpTrack(capK, lt);
  B = clearBlade(B, 'bob', C, 'cap'); C = clearBlade(C, 'cap', B, 'bob');
  return { B, C };
}
// ---------- contacts lame contre lame ----------
// c = point de contact (monde) ; bob / cap = [angle de la lame dans le monde, fraction de la lame qui touche]
// La main et l'angle de chaque épée sont calculés pour que les deux lames passent exactement par c.
function applyContacts(bobK, capK, contacts) {
  const setFor = (keys, who, t, c, ang, frac, hold) => {
    const s = who === 'bob' ? 0.8 : 0.82, flip = who !== 'bob';
    const st = interpTrack(keys, t), L = 200 * s * frac;
    const hand = [c[0] - Math.cos(ang) * L, c[1] - Math.sin(ang) * L];
    const hl = toLocal(st, s, flip, hand), sh = [58, -22];
    const el = [(sh[0] + hl[0]) / 2 + 20, (sh[1] + hl[1]) / 2 + 45];
    const u = flip ? -Math.cos(ang) : Math.cos(ang), v = Math.sin(ang), co = Math.cos(st.lean), sn = Math.sin(st.lean);
    const sw = Math.atan2(-u * sn + v * co, u * co + v * sn);
    const key = { t, aR: [el[0], el[1], hl[0], hl[1]], sw };
    const arm = Math.hypot(hl[0] - sh[0], hl[1] - sh[1]);
    if (arm > 330) console.warn('bras trop tendu', who, t, Math.round(arm));
    [key, { ...key, t: t + hold }].forEach(k => { const i = keys.findIndex(x => Math.abs(x.t - k.t) < 1e-6); if (i >= 0) Object.assign(keys[i], k); else keys.push(k); });
    keys.sort((a, b) => a.t - b.t);
  };
  contacts.forEach(k => { setFor(bobK, 'bob', k.t, k.c, k.bob[0], k.bob[1], k.hold || 0.08); setFor(capK, 'cap', k.t, k.c, k.cap[0], k.cap[1], k.hold || 0.08); });
}
let duelReady = false;
function initDuel() { // appelé quand le moteur est chargé (interpTrack a besoin de ease())
  if (duelReady) return; duelReady = true;
  const PI = Math.PI;
applyContacts(BOB_KEYS, CAP_KEYS, [
  { t: 0.62, c: [470, 1085], cap: [PI - 0.12, 0.75], bob: [-1.15, 0.45] },      // estoc du capitaine, parade haute de Bob
  { t: 1.02, c: [590, 1085], bob: [0.12, 0.75], cap: [PI + 1.15, 0.45] },       // riposte de Bob, parade du capitaine
]);
applyContacts(BIND_BOB, BIND_CAP, [
  { t: 0.00, c: [550, 885], bob: [-1.0, 0.32], cap: [PI + 1.0, 0.32], hold: 0.3 },   // lames croisées au-dessus des têtes
  { t: 0.30, c: [545, 880], bob: [-1.05, 0.3], cap: [PI + 0.95, 0.34], hold: 0.25 },
]);
applyContacts(DUCK_BOB, DUCK_CAP, [
  { t: 0.68, c: [520, 1000], bob: [-1.25, 0.65], cap: [PI + 0.25, 0.5] },       // coup remontant de Bob, bloqué à l'horizontale
]);
applyContacts(FIN_BOB, FIN_CAP, [
  { t: 0.42, c: [585, 930], bob: [0.55, 0.7], cap: [PI + 0.1, 0.5], hold: 0.1 },    // coup de haut en bas bloqué
  { t: 0.62, c: [590, 950], bob: [0.35, 0.62], cap: [PI + 0.3, 0.5], hold: 0.1 },   // liement avant le désarmement
]);
}
