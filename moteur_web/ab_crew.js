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
  drawSailor(t, x + 90 * s, y + 10 * s, s * 0.85, { fight: true, flip: true, phase: ph + 3.1 });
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
function fencerWithTrail(t, who, keys, lt) {
  const st = interpTrack(keys, lt);
  const g = [1, 2, 3, 4].map(k => interpTrack(keys, lt - k * 0.022));
  const moving = Math.abs(g[1].sw - st.sw) > 0.12 || Math.hypot(g[1].aR[2] - st.aR[2], g[1].aR[3] - st.aR[3]) > 30;
  drawFencer(t, who, st, moving ? g : []);
  return st;
}

// ---------- chorégraphie du duel (temps local du plan) ----------
const GUARD = [150, 40, 250, 30], BAL = [-150, 60, -210, -40];
const FLOOR = 1520;
const BOB_KEYS = [
  // 1) avance, parade haute, riposte en fente
  { t: 0.00, hx: 250, hy: 1335, lean: 0.06, fF: [370, FLOOR], fB: [150, FLOOR], aR: GUARD, aL: BAL, sw: -0.35, mood: 'angry' },
  { t: 0.35, hx: 320, fF: [450, FLOOR], fB: [220, FLOOR] },
  { t: 0.52, aR: [120, -70, 190, -170], sw: -1.45, lean: -0.04 },
  { t: 0.66, hx: 300, lean: -0.12 },
  { t: 0.92, hx: 430, hy: 1380, lean: 0.28, fF: [610, FLOOR], fB: [250, FLOOR], aR: [190, 0, 335, -15], sw: -0.06 },
  { t: 1.30, hx: 360, hy: 1340, lean: 0.05, fF: [480, FLOOR], fB: [240, FLOOR], aR: GUARD, sw: -0.4 },
];
const CAP_KEYS = [
  { t: 0.00, hx: 830, hy: 1335, lean: 0.06, fF: [710, FLOOR], fB: [940, FLOOR], aR: GUARD, aL: BAL, sw: -0.35, mood: 'angry' },
  { t: 0.30, hx: 770, fF: [650, FLOOR], fB: [880, FLOOR] },
  { t: 0.58, hx: 650, hy: 1378, lean: 0.3, fF: [500, FLOOR], aR: [190, 0, 330, -12], sw: 0.04 },
  { t: 0.78, hx: 760, hy: 1338, lean: 0.04, fF: [650, FLOOR], fB: [880, FLOOR], aR: GUARD, sw: -0.4 },
  { t: 0.96, aR: [120, -70, 190, -170], sw: -1.45, lean: -0.08 },
  { t: 1.30, hx: 800, aR: GUARD, sw: -0.4, lean: 0.04, fF: [690, FLOOR], fB: [910, FLOOR] },
];
// 2) corps-à-corps, lames croisées (plan serré)
const BIND_BOB = [
  { t: 0.00, hx: 385, hy: 1345, lean: 0.18, fF: [510, FLOOR], fB: [270, FLOOR], aR: [150, -110, 230, -250], aL: [-120, 20, -60, 100], sw: -0.95, mood: 'angry', m: 0.6 },
  { t: 0.55, hx: 398, lean: 0.22 },
  { t: 0.62, hx: 350, lean: -0.18, fF: [450, FLOOR], fB: [230, FLOOR], aR: [130, -40, 220, -60], sw: -0.6, mood: 'shock', m: 0 },
  { t: 0.90, hx: 370, lean: 0.05 },
];
const BIND_CAP = [
  { t: 0.00, hx: 715, hy: 1345, lean: 0.18, fF: [590, FLOOR], fB: [830, FLOOR], aR: [150, -110, 230, -250], aL: [-120, 20, -60, 100], sw: -0.95, mood: 'angry', m: 0.6 },
  { t: 0.55, hx: 703, lean: 0.26 },
  { t: 0.62, hx: 640, lean: 0.34, fF: [520, FLOOR], aR: [170, -40, 300, -40], sw: -0.3 },
  { t: 0.90, hx: 670, lean: 0.1 },
];
// 3) coup de taille du capitaine, Bob se baisse et contre-attaque
const DUCK_BOB = [
  { t: 0.00, hx: 380, hy: 1338, lean: 0.06, fF: [500, FLOOR], fB: [260, FLOOR], aR: GUARD, aL: BAL, sw: -0.4, mood: 'angry' },
  { t: 0.20, hy: 1450, lean: 0.42, fF: [540, FLOOR], fB: [230, FLOOR], aR: [150, 80, 210, 140], sw: 0.5, mood: 'shock' },
  { t: 0.42, hy: 1450 },
  { t: 0.58, hy: 1290, lean: 0.12, aR: [160, -130, 215, -290], sw: -1.55, mood: 'angry', m: 0.7 },
  { t: 0.85, hy: 1338, aR: GUARD, sw: -0.4, m: 0 },
];
const DUCK_CAP = [
  { t: 0.00, hx: 780, hy: 1338, lean: 0.06, fF: [670, FLOOR], fB: [900, FLOOR], aR: GUARD, aL: BAL, sw: -0.4, mood: 'angry' },
  { t: 0.16, aR: [40, -150, -60, -220], sw: -2.7, lean: -0.15, m: 0.6 },
  { t: 0.36, aR: [190, -60, 330, -130], sw: 0.15, lean: 0.2, hx: 740, fF: [610, FLOOR] },
  { t: 0.58, hx: 860, hy: 1290, lean: -0.25, fF: [760, FLOOR], fB: [980, FLOOR], aR: [140, 0, 220, 60], sw: 0.3, mood: 'shock', m: 0 },
  { t: 0.80, hy: 1338, lean: 0.0, aR: GUARD, sw: -0.4 },
];
// 5) coup final de haut en bas, lier la lame et désarmer
const FIN_BOB = [
  { t: 0.00, hx: 380, hy: 1338, lean: 0.05, fF: [500, FLOOR], fB: [260, FLOOR], aR: GUARD, aL: BAL, sw: -0.4, mood: 'angry' },
  { t: 0.18, aR: [90, -170, 30, -310], sw: -2.3, lean: -0.12, m: 0.8 },
  { t: 0.42, hx: 470, hy: 1365, lean: 0.26, fF: [600, FLOOR], fB: [300, FLOOR], aR: [190, -50, 300, -80], sw: -0.3, m: 0 },
  { t: 0.62, aR: [180, -80, 290, -120], sw: -0.45 },
  { t: 0.84, aR: [150, -150, 230, -300], sw: -1.75, lean: 0.1, mood: 'mis' },
  { t: 1.20, hx: 440, hy: 1340, aR: [160, -40, 260, -60], sw: -0.3 },
];
const FIN_CAP = [
  { t: 0.00, hx: 780, hy: 1338, lean: 0.05, fF: [670, FLOOR], fB: [900, FLOOR], aR: GUARD, aL: BAL, sw: -0.4, mood: 'angry', armed: true },
  { t: 0.30, aR: [140, -150, 200, -250], sw: -0.15, lean: -0.05 },
  { t: 0.46, hy: 1360, lean: -0.12 },
  { t: 0.62, aR: [150, -140, 210, -240], sw: -0.6 },
  { t: 0.84, aR: [140, -170, 190, -310], sw: -1.6, armed: false, mood: 'shock' },
  { t: 1.20, hx: 820, aR: [140, -60, 180, -200], aL: [-140, -60, -180, -200], lean: -0.1 },
];
