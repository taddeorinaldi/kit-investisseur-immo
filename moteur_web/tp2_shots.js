// ================= Épisode spécial v2 : « Bob contre le Capitaine fantôme », combat animé image par image =================
// Esprit des animations de combat « stickman » : petits personnages en silhouette (Bob rouge, fantôme noir), squelettes articulés
// animés en continu (poses clés interpolées), grands arcs de lame blanc/gris/rouge, encre noire, inserts plein écran, caméra qui
// change à chaque coup. Charge après tp_shots.js (répliques, sous-titres, fin : calme, Coco, appel à l'abonnement).
(function () {
const W = 1080, H = 1920, GY = 1400;
const RED = '#c8161e', RED_D = '#7e0f15', INK = '#0d0d0d', INK2 = '#2a2a2a', PEG = '#3b2516', CYAN = '#8ff0ff';
const L = (a, b, u) => a + (b - a) * u, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const EASE = { s: u => u * u * (3 - 2 * u), o: u => 1 - Math.pow(1 - u, 3), i: u => u * u * u, l: u => u, h: () => 0 };
function R(seed) { let s = (Math.floor(Math.abs(seed) * 7919) % 2147483646) + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
const PI = Math.PI, TAU = 2 * Math.PI;

// ---------- poses clés ----------
function track(base, keys) { let cur = Object.assign({}, base); return keys.map(([t, p, e]) => { cur = Object.assign({}, cur, p); return [t, cur, e || 's']; }); }
function at(tr, t) {
  if (t <= tr[0][0]) return tr[0][1];
  for (let i = 0; i < tr.length - 1; i++) {
    const [t0, p0] = tr[i], [t1, p1, e] = tr[i + 1];
    if (t < t1) { const u = EASE[e](cl((t - t0) / (t1 - t0))), o = {}; for (const k in p1) o[k] = L(p0[k], p1[k], u); return o; }
  }
  return tr[tr.length - 1][1];
}

// ---------- squelettes ----------
const SKB = { tor: 62, neck: 5, hr: 21, ua: 36, fa: 34, th: 42, sh: 40 };
const SKG = { tor: 80, neck: 5, hr: 24, ua: 46, fa: 44 };
function fk(P, sk) {
  const f = P.f, s = P.s, c = Math.cos(P.r), sn = Math.sin(P.r);
  const Wd = p => { const x = p[0] * f * s, y = p[1] * s; return [P.x + x * c - y * sn, P.y + x * sn + y * c]; };
  const add = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
  const hip = [0, 0], sh = add(hip, P.sp, sk.tor), hd = add(sh, P.sp + P.hd, sk.neck + sk.hr);
  const fe = add(sh, P.fa1, sk.ua), fh = add(fe, P.fa2, sk.fa), re = add(sh, P.ra1, sk.ua), rh = add(re, P.ra2, sk.fa);
  const o = { hip: Wd(hip), sh: Wd(sh), hd: Wd(hd), fe: Wd(fe), fh: Wd(fh), re: Wd(re), rh: Wd(rh), s, f, P };
  if (sk.th) { const a = add(hip, P.fl1, sk.th), b = add(a, P.fl2, sk.sh), c2 = add(hip, P.rl1, sk.th), d = add(c2, P.rl2, sk.sh); o.fk = Wd(a); o.ff = Wd(b); o.rk = Wd(c2); o.rf = Wd(d); }
  o.ang = a => (f > 0 ? a : PI - a) + P.r;
  o.wa = o.ang(P.w); o.spa = o.ang(P.sp); o.ha = o.ang(P.sp + P.hd);
  return o;
}
function ik(a, b, l1, l2, bend) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5)), base = Math.atan2(dy, dx);
  const ca = cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), a1 = base + bend * Math.acos(ca), e = [a[0] + Math.cos(a1) * l1, a[1] + Math.sin(a1) * l1];
  const a2 = Math.atan2(b[1] - e[1], b[0] - e[0]); return [e, [e[0] + Math.cos(a2) * l2, e[1] + Math.sin(a2) * l2]];
}

// ---------- dessin de base ----------
function seg(pts, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
function dot(p, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(0.1, r), 0, TAU); ctx.fill(); }
function poly(pts, col) { if (col) ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); }
function diamond(p, a, len, w, col) { const c = Math.cos(a), s = Math.sin(a); poly([[p[0] - c * len, p[1] - s * len], [p[0] - s * w, p[1] + c * w], [p[0] + c * len, p[1] + s * len], [p[0] + s * w, p[1] - c * w]], col); }
function headFrame(o, fn) { ctx.save(); ctx.translate(o.hd[0], o.hd[1]); ctx.rotate(o.ha + PI / 2); ctx.scale(o.f * o.s, o.s); fn(); ctx.restore(); }
const mid = (p, q, u) => [L(p[0], q[0], u), L(p[1], q[1], u)];

// ---------- Bob (silhouette rouge : tricorne, barbe, manteau, jambe de bois, sabre) ----------
function bobBlade(o) { const d = [Math.cos(o.wa), Math.sin(o.wa)], s = o.s; return { base: [o.fh[0] + d[0] * 12 * s, o.fh[1] + d[1] * 12 * s], tip: [o.fh[0] + d[0] * 90 * s, o.fh[1] + d[1] * 90 * s] }; }
function drawBob(o, t, opt = {}) {
  const s = o.s, col = opt.col || RED, colD = opt.colD || RED_D, vx = opt.vx || 0;
  ctx.save(); ctx.globalAlpha = opt.a ?? 1;
  const sp = [Math.cos(o.spa), Math.sin(o.spa)], pp = [-sp[1], sp[0]];
  const up = (p, k) => [p[0] + sp[0] * k * s, p[1] + sp[1] * k * s], side = (p, k) => [p[0] + pp[0] * k * s, p[1] + pp[1] * k * s], dp = (p, a, k) => [p[0] + Math.cos(a) * k * s, p[1] + Math.sin(a) * k * s];
  seg([o.sh, o.re, o.rh], 12 * s, colD); dot(o.rh, 7.5 * s, colD);                          // bras arrière
  seg([o.hip, o.rk], 15 * s, colD); seg([o.rk, o.rf], 6.5 * s, PEG);                          // jambe de bois (gauche)
  const down = o.spa + PI, ta = down + cl(vx / 900, -1, 1) * 1.0 * o.f + Math.sin(t * 23) * 0.1 * cl(Math.abs(vx) / 400, 0.25, 1); // pans du manteau
  poly([side(up(o.hip, 26), 15), side(up(o.hip, 26), -15), dp(side(o.hip, -13), ta + 0.12, 64), dp(o.hip, ta, 50), dp(side(o.hip, 11), ta - 0.14, 60)], colD);
  seg([o.hip, o.sh], 30 * s, col); dot(o.hd, 21 * s, col);                                   // buste, tête
  headFrame(o, () => {
    poly([[-8, 4], [21, 0], [25, 12], [18, 21], [15, 34], [8, 24], [2, 35], [-3, 22], [-9, 14]], INK);   // barbe noire en pointes
    const m = opt.m || 0; if (m > 0.05) { ctx.fillStyle = '#f6dcdc'; ctx.beginPath(); ctx.ellipse(15, 11, 6, 1.5 + 7 * m, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-21, -13); ctx.lineTo(20, -3); ctx.stroke(); dot([11, -6], 6.5, INK);  // bandeau
    if (opt.eye) { ctx.shadowColor = opt.eye; ctx.shadowBlur = 25; } poly([[15, -10], [23, -7], [22, -3], [15, -6]], opt.eye || '#ffffff'); ctx.shadowBlur = 0; // l'œil en colère
    poly([[-32, -9], [-26, -28], [-10, -21], [1, -38], [11, -22], [27, -31], [35, -8], [14, -14], [-12, -14]], INK);  // tricorne
    dot([2, -23], 3.4, '#ffffff');
  });
  seg([o.hip, o.fk, o.ff], 15 * s, col); dot(o.ff, 8 * s, INK);                                // jambe avant + botte
  drawCutlass(o);
  seg([o.sh, o.fe, o.fh], 13 * s, col); dot(o.fh, 8.5 * s, col);                              // bras du sabre
  ctx.restore();
}
function drawCutlass(o) {
  ctx.save(); ctx.translate(o.fh[0], o.fh[1]); ctx.rotate(o.wa); ctx.scale(o.s, o.s * o.f);
  ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(8, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(72, -6); ctx.quadraticCurveTo(88, -5, 92, 4); ctx.quadraticCurveTo(62, 11, 10, 6); ctx.closePath();
  ctx.fillStyle = '#f2f2f2'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(6, 3, 10, -0.5, 2.3); ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
}

// ---------- le Capitaine fantôme (silhouette noire : tricorne, cape en lambeaux, robe flottante, faux, cage de Coco) ----------
function scy(o) { const d = [Math.cos(o.wa), Math.sin(o.wa)], n = [-d[1] * o.f * o.P.bs, d[0] * o.f * o.P.bs], s = o.s; return (a, b) => [o.fh[0] + d[0] * a * s + n[0] * b * s, o.fh[1] + d[1] * a * s + n[1] * b * s]; }
function ghostBlade(o) { const q = scy(o); return { base: q(146, 18), tip: q(92, 112) }; }
function drawGhost(o, t, opt = {}) {
  const s = o.s, f = o.f; ctx.save(); ctx.globalAlpha = opt.a ?? 1;
  const sp = [Math.cos(o.spa), Math.sin(o.spa)], pp = [-sp[1], sp[0]], dn = [-sp[0], -sp[1]], back = [-f * pp[0], -f * pp[1]];
  const P2 = (p, a, b) => [p[0] + dn[0] * a * s + back[0] * b * s, p[1] + dn[1] * a * s + back[1] * b * s];
  const flow = cl(Math.abs(opt.vx || 0) / 500) * 70;
  const cape = [P2(o.sh, -6, -12), P2(o.sh, -4, 20)];                                         // cape (derrière)
  for (let k = 1; k <= 4; k++) { const u = k / 4; cape.push(P2(o.sh, 210 * u, 22 + (70 + flow) * u + Math.sin(t * 6 + k) * 12)); }
  for (let k = 0; k <= 7; k++) { const u = k / 7; cape.push(P2(o.sh, 215 + (k % 2 ? -42 : 0) + Math.sin(t * 9 + k * 1.7) * 9, (92 + flow) * (1 - u) + 6)); }
  poly(cape, INK2);
  const hem = []; for (let k = 0; k <= 10; k++) { const u = k / 10; hem.push(P2(o.hip, 152 + (k % 2 ? -30 : 4) + Math.sin(t * 8 + k * 2.1) * 9, -58 + 116 * u + Math.sin(t * 5 + k) * 4)); }
  poly([P2(o.sh, 0, -20), P2(o.sh, 0, 20), P2(o.hip, 0, 27), ...hem.reverse(), P2(o.hip, 0, -27)], INK);   // robe
  // bras arrière (rejoint la hampe de la faux)
  const q = scy(o), grip = q(-58, 0), [re, rh] = ik(o.sh, grip, SKG.ua * s, SKG.fa * s, -f);
  if (!opt.noScythe) { seg([o.sh, re, rh], 12 * s, INK2); dot(rh, 7 * s, INK2); }
  // cage de Coco, pendue à la ceinture
  if (opt.cage) {
    const an = P2(o.hip, 6, -f * 18), ps = Math.sin(t * 5) * 0.3 - cl((opt.vx || 0) / 700, -1, 1) * 0.5, cc = [an[0] + Math.sin(ps) * 52 * s, an[1] + Math.cos(ps) * 52 * s];
    seg([an, cc], 2.5 * s, INK2);
    ctx.save(); ctx.translate(cc[0], cc[1]); ctx.rotate(-ps); ctx.scale(s, s);
    ctx.beginPath(); ctx.ellipse(0, 14, 9, 12, 0, 0, TAU); ctx.fillStyle = '#2fb84a'; ctx.fill();
    poly([[-3, 8], [7, 12], [2, 26]], '#e0302a'); poly([[-9, 4], [-15, 8], [-9, 10]], '#f2c230'); dot([-5, 5], 2, '#fff');
    ctx.strokeStyle = INK2; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-17, 30); ctx.lineTo(-17, 6); ctx.quadraticCurveTo(-17, -8, 0, -9); ctx.quadraticCurveTo(17, -8, 17, 6); ctx.lineTo(17, 30); ctx.closePath();
    ctx.moveTo(-6, -8); ctx.lineTo(-6, 30); ctx.moveTo(6, -8); ctx.lineTo(6, 30); ctx.stroke();
    ctx.restore();
  }
  seg([o.sh, o.hip], 8 * s, INK);
  dot(o.hd, 24 * s, INK);
  const lg = opt.laugh || 0;
  headFrame(o, () => {
    poly([[-36, -10], [-29, -30], [-11, -23], [1, -42], [12, -24], [31, -33], [40, -9], [15, -16], [-14, -16]], INK);  // tricorne
    ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 18;
    poly([[1, -9], [12, -4], [11, 0], [1, -4]], '#ffffff'); poly([[15, -5], [23, -3], [22, 1], [15, 0]], '#ffffff');   // yeux
    ctx.shadowBlur = 0;
    const j = lg * (0.5 + 0.5 * Math.abs(Math.sin(t * 15))) * 8;
    ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k <= 6; k++) ctx.lineTo(4 + k * 3.2, 9 + (k % 2 ? -2.5 : 1)); ctx.stroke();
    if (j > 0.5) { ctx.beginPath(); for (let k = 0; k <= 6; k++) ctx.lineTo(4 + k * 3.2, 9 + j + (k % 2 ? 2.5 : -1)); ctx.stroke(); }
  });
  if (!opt.noScythe) drawScythe(o, opt);
  seg([o.sh, o.fe, o.fh], 13 * s, INK); dot(o.fh, 8 * s, INK);
  ctx.restore();
}
function drawScythe(o, opt) {
  const q = scy(o), s = o.s;
  seg([q(-78, 0), q(154, 0)], 7 * s, INK);
  poly([q(152, -4), q(143, 40), q(124, 80), q(92, 112), q(112, 78), q(130, 44), q(142, 12)], '#1b1b1b');
  seg([q(142, 12), q(130, 44), q(112, 78), q(92, 112)], 2.6 * s, '#f2f2f2');
}

// ---------- effets ----------
function trail(get, t, n = 8, dt = 1 / 90, sty = 'w') { // traînée de lame sur les derniers instants (smear)
  const B = [], T = []; for (let i = 0; i <= n; i++) { const g = get(t - i * dt); B.push(g.base); T.push(g.tip); }
  let len = 0; for (let i = 0; i < n; i++) len += Math.hypot(T[i + 1][0] - T[i][0], T[i + 1][1] - T[i][1]);
  if (len < 50) return; const k = cl((len - 50) / 180);
  const M = B.map((b, i) => mid(b, T[i], 0.42));
  const grad = (c1, a) => { const g = ctx.createLinearGradient(T[0][0], T[0][1], T[n][0] + 0.1, T[n][1]); g.addColorStop(0, c1.replace('A', a)); g.addColorStop(1, c1.replace('A', 0)); return g; };
  ctx.save();
  poly([...B, ...T.slice().reverse()], grad(sty === 'd' ? 'rgba(20,20,20,A)' : 'rgba(95,95,95,A)', 0.8 * k));
  poly([...M, ...T.slice().reverse()], grad(sty === 'd' ? 'rgba(140,140,140,A)' : 'rgba(255,255,255,A)', 0.95 * k));
  ctx.strokeStyle = grad(sty === 's' ? 'rgba(143,240,255,A)' : 'rgba(200,22,30,A)', k); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); T.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  ctx.restore();
}
function crescent(cx, cy, rx, ry, rot, a0, a1, th, al = 1, sty = 'w') { // grand arc de lame en croissant (blanc / gris / liseré rouge)
  if (al <= 0) return; const N = 48, out = [], inn = [], md = [], cr = Math.cos(rot), sr = Math.sin(rot);
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = a0 + (a1 - a0) * u, w = th * Math.pow(u, 1.25) * (u > 0.88 ? 1 - (u - 0.88) * 5 : 1), ex = Math.cos(a), ey = Math.sin(a);
    const P = k => { const x = ex * rx * k, y = ey * ry * k; return [cx + x * cr - y * sr, cy + x * sr + y * cr]; }, kr = w / Math.max(rx, ry);
    out.push(P(1 + kr * 0.5)); inn.push(P(1 - kr * 0.5)); md.push(P(1 + kr * 0.08));
  }
  const g = (c, A) => { const gr = ctx.createLinearGradient(out[0][0], out[0][1], out[N][0] + 0.1, out[N][1]); gr.addColorStop(0, c.replace('A', 0)); gr.addColorStop(0.55, c.replace('A', A * 0.8)); gr.addColorStop(1, c.replace('A', A)); return gr; };
  const C = { w: ['rgba(80,80,80,A)', 'rgba(255,255,255,A)', 'rgba(200,22,30,A)'], d: ['rgba(14,14,14,A)', 'rgba(90,90,90,A)', 'rgba(200,22,30,A)'], s: ['rgba(120,200,230,A)', 'rgba(255,255,255,A)', 'rgba(143,240,255,A)'] }[sty];
  ctx.save();
  poly([...out, ...inn.slice().reverse()], g(C[0], al));
  poly([...md, ...inn.slice().reverse()], g(C[1], al));
  ctx.strokeStyle = g(C[2], al); ctx.lineWidth = Math.max(4, th * 0.1); ctx.lineCap = 'round'; ctx.beginPath(); out.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  ctx.restore();
}
function sparks(t, t0, p, n, seed, spd = 1300, big = 1) {
  const u = t - t0; if (u < 0 || u > 0.4) return; const r = R(seed); ctx.save();
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, v = spd * (0.35 + r()), life = 0.14 + r() * 0.24; if (u > life) continue;
    const x = p[0] + Math.cos(a) * v * u, y = p[1] + Math.sin(a) * v * u + 1500 * u * u, k = 1 - u / life;
    seg([[x, y], [x - Math.cos(a) * v * 0.04, y - Math.sin(a) * v * 0.04 - 60 * u]], 2 + 5 * k * big, i % 3 ? '#ffffff' : RED);
  }
  if (u < 0.1) { const k = 1 - u / 0.1; for (let j = 0; j < 4; j++) diamond(p, j * PI / 4 + seed, (230 * k + 60) * big, (14 * k + 4) * big, j % 2 ? RED : '#ffffff'); dot(p, 40 * k * big, '#ffffff'); }
  ctx.restore();
}
const GRAV = 2600;
function drops(h) {
  if (h.drops) return h.drops; const r = R(h.seed), out = [];
  for (let i = 0; i < h.n; i++) { const a = h.dir + (r() - 0.5) * h.spread, v = h.spd * (0.3 + r() * 0.9), sz = 3 + r() * 11, vx = Math.cos(a) * v, vy = Math.sin(a) * v, hh = Math.max(1, GY + 6 - h.p[1]); const tl = (-vy + Math.sqrt(vy * vy + 2 * GRAV * hh)) / GRAV; out.push({ vx, vy, sz, tl, xl: h.p[0] + vx * tl }); }
  return (h.drops = out);
}
function inkFly(t, h) {
  const u = t - h.t; if (u < 0 || u > 1.5) return; ctx.save(); ctx.fillStyle = INK;
  for (const d of drops(h)) if (u < d.tl) { const x = h.p[0] + d.vx * u, y = h.p[1] + d.vy * u + 0.5 * GRAV * u * u, vy = d.vy + GRAV * u, sp = Math.hypot(d.vx, vy); ctx.beginPath(); ctx.ellipse(x, y, d.sz * (1 + sp / 1100), d.sz * 0.7, Math.atan2(vy, d.vx), 0, TAU); ctx.fill(); }
  if (u < 0.12) { const k = u / 0.12, r = R(h.seed + 9); ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, rr = (40 + r() * 70) * (0.5 + k); ctx.lineTo(h.p[0] + Math.cos(a) * rr, h.p[1] + Math.sin(a) * rr * 0.8); } ctx.closePath(); ctx.globalAlpha = 1 - k; ctx.fill(); }
  ctx.restore();
}
function dust(t, t0, p, n, seed, w = 1) {
  const u = t - t0; if (u < 0 || u > 0.9) return; const r = R(seed); ctx.save();
  for (let i = 0; i < n; i++) { const dx = (r() - 0.5) * 2, x = p[0] + dx * 260 * w * Math.pow(u, 0.5), y = p[1] - r() * 80 * Math.pow(u, 0.6), rr = (20 + r() * 40) * (0.4 + u) * w; ctx.globalAlpha = 0.5 * (1 - u / 0.9); dot([x, y], rr, '#8d8d8d'); }
  ctx.restore();
}
function splinters(t, t0, p, n, seed) {
  const u = t - t0; if (u < 0 || u > 0.8) return; const r = R(seed); ctx.save();
  for (let i = 0; i < n; i++) { const a = -PI / 2 + (r() - 0.5) * 2.4, v = 500 + r() * 900, x = p[0] + Math.cos(a) * v * u, y = p[1] + Math.sin(a) * v * u + 0.5 * GRAV * u * u; if (y > GY + 20) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(u * 20 * (r() - 0.5)); ctx.fillStyle = i % 2 ? '#5a5a5a' : '#3a3a3a'; ctx.fillRect(-14, -3, 28, 6); ctx.restore(); }
  ctx.restore();
}
function rays(cx, cy, t, col, n = 40, inner = 420, seed = 3) {
  const r = R(Math.floor(t * 15) + seed); ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const a = r() * TAU, w = 0.015 + r() * 0.035, r0 = inner + r() * 220; poly([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a - w) * 2600, cy + Math.sin(a - w) * 2600], [cx + Math.cos(a + w) * 2600, cy + Math.sin(a + w) * 2600]]); }
  ctx.restore();
}

// ---------- poses de Bob (regarde à droite) ----------
const B0 = { x: 360, y: 1292, r: 0, f: 1, s: 1.4, sp: -1.42, hd: 0.05, fa1: 0.5, fa2: -0.35, w: -0.55, ra1: 2.3, ra2: 1.9, fl1: 1.15, fl2: 1.75, rl1: 2.0, rl2: 1.65 };
const LEGS = { fl1: 1.15, fl2: 1.75, rl1: 2.0, rl2: 1.65 };
const GUARD = { sp: -1.42, hd: 0.05, fa1: 0.5, fa2: -0.35, w: -0.55, ra1: 2.3, ra2: 1.9, ...LEGS, y: 1292 };
const BLOCK = { sp: -1.8, hd: -0.2, fa1: -1.6, fa2: -0.6, w: -0.12, ra1: -1.2, ra2: -0.4, fl1: 0.9, fl2: 1.55, rl1: 2.25, rl2: 1.75, y: 1298 };
const WIND = { sp: -1.3, hd: 0.0, fa1: -2.2, fa2: -2.8, w: -3.5, ra1: 0.6, ra2: 0.2, fl1: 0.8, fl2: 1.7, rl1: 2.3, rl2: 1.6, y: 1296 };
const CUT_MID = { sp: -1.3, hd: 0.1, fa1: -0.3, fa2: -0.2, w: 0.05, ra1: -2.4, ra2: -2.6 };
const CUT_DN = { sp: -1.05, hd: 0.2, fa1: 0.95, fa2: 0.7, w: 0.9, ra1: -2.6, ra2: -2.9, fl1: 0.6, fl2: 1.5, rl1: 2.5, rl2: 2.1, y: 1305 };
const CUT_UP = { sp: -1.65, hd: -0.2, fa1: -1.7, fa2: -1.9, w: -1.9, ra1: 1.2, ra2: 1.5, fl1: 1.0, fl2: 1.6, rl1: 2.1, rl2: 1.7, y: 1290 };
const LOW = { sp: -1.15, hd: 0.0, fa1: 1.6, fa2: 2.2, w: 2.6, ra1: 0.9, ra2: 0.6, fl1: 0.9, fl2: 1.9, rl1: 2.3, rl2: 1.6, y: 1312 };
const HZ_WIND = { sp: -1.6, hd: 0.0, fa1: 2.6, fa2: 2.9, w: 3.1, ra1: 0.4, ra2: 0.0, fl1: 1.0, fl2: 1.7, rl1: 2.2, rl2: 1.7, y: 1296 };
const HZ_END = { sp: -1.3, hd: 0.1, fa1: -0.05, fa2: -0.05, w: 0.0, ra1: 2.6, ra2: 2.8, fl1: 0.8, fl2: 1.6, rl1: 2.3, rl2: 1.7, y: 1298 };
const CROUCH = { sp: -0.95, hd: -0.3, fa1: 1.9, fa2: 2.4, w: 2.75, ra1: 0.7, ra2: 0.3, y: 1332, fl1: 0.35, fl2: 2.0, rl1: 2.6, rl2: 2.4 };
const RUN1 = { fl1: 0.4, fl2: 1.2, rl1: 2.5, rl2: 2.9 }, RUN2 = { fl1: 2.4, fl2: 2.9, rl1: 0.5, rl2: 1.3 };
const SPIN = { sp: -1.5, hd: 0, fa1: -0.1, fa2: 0.0, w: 0.05, ra1: 2.2, ra2: 2.0, fl1: 1.0, fl2: 2.3, rl1: 1.9, rl2: 2.7 };
const TUCK = { sp: -1.35, hd: 0.2, fa1: -1.9, fa2: -2.5, w: -2.9, ra1: 0.2, ra2: -0.3, fl1: 0.2, fl2: 2.4, rl1: 1.2, rl2: 2.9 };
const FLUNG = { sp: -1.9, hd: -0.5, fa1: -2.6, fa2: -2.2, w: -2.8, ra1: -0.9, ra2: -0.4, fl1: 0.4, fl2: 0.2, rl1: 0.9, rl2: 0.6 };
const LIE = { sp: -1.5708, hd: 0.1, fa1: -1.2, fa2: -1.0, w: -0.6, ra1: -2.0, ra2: -2.2, fl1: 1.4, fl2: 1.6, rl1: 1.7, rl2: 1.6 };
const KNEEL = { sp: -1.25, hd: 0.45, fa1: 1.25, fa2: 1.45, w: 1.35, ra1: 1.7, ra2: 1.2, y: 1332, fl1: 0.25, fl2: 1.65, rl1: 1.45, rl2: 2.95 };

const BTR = track(B0, [
  [-0.4, { ...BLOCK, x: 430 }],
  [0.10, { ...BLOCK, x: 430 }],
  [0.20, { ...BLOCK, x: 405, sp: -1.95 }, 'o'],
  [0.36, { ...WIND, x: 408 }],
  [0.50, { ...CUT_DN, x: 478 }, 'o'],
  [0.62, { ...CUT_DN, x: 482 }],
  [0.98, { ...GUARD, x: 440 }],
  [1.45, { ...GUARD, x: 412, sp: -1.5 }],
  [1.9, { ...GUARD, x: 385, sp: -1.38 }],
  [2.6, { ...GUARD, x: 362 }],
  [3.25, { ...GUARD, x: 345 }],
  [3.45, { ...CROUCH, x: 335 }, 'o'],
  [3.62, { ...CROUCH, x: 330 }],
  [3.72, { ...RUN1, sp: -0.9, hd: -0.3, fa1: 2.0, fa2: 2.5, w: 2.8, ra1: 0.5, ra2: 0.1, x: 385, y: 1296 }, 'i'],
  [3.84, { ...RUN2, x: 455, y: 1288 }, 'l'],
  [3.96, { ...RUN1, x: 525, y: 1296 }, 'l'],
  [4.08, { ...RUN2, x: 570, y: 1288 }, 'l'],
  [4.19, { ...SPIN, x: 600, y: 1160, r: PI }, 'l'],
  [4.31, { ...SPIN, x: 612, y: 1100, r: TAU }, 'l'],
  [4.3101, { r: 0 }, 'h'],
  [4.44, { ...WIND, x: 618, y: 1075 }, 'o'],
  [4.52, { ...CUT_MID, x: 628, y: 1052 }, 'o'],
  [4.61, { ...CUT_MID, x: 625, y: 1055 }],
  [4.72, { ...LOW, x: 548 }, 'o'],
  [4.79, { ...CUT_UP, x: 585 }, 'o'],
  [4.88, { ...BLOCK, x: 572 }, 'o'],
  [5.03, { ...BLOCK, x: 560, sp: -1.95 }, 'o'],
  [5.11, { ...HZ_WIND, x: 556 }, 'o'],
  [5.25, { ...HZ_END, x: 622 }, 'o'],
  [5.33, { ...HZ_END, x: 625 }],
  [5.43, { ...TUCK, x: 618, y: 1130 }, 'o'],
  [5.53, { ...WIND, x: 630, y: 1110 }],
  [5.64, { ...CUT_DN, x: 650 }, 'i'],
  [5.73, { ...CUT_DN, x: 646 }],
  [6.05, { ...GUARD, x: 612, sp: -1.6 }],
  [6.15, { ...BLOCK, x: 604 }, 'o'],
  [6.19, { ...FLUNG, x: 575, y: 1250, r: -0.5 }, 'o'],
  [6.45, { ...FLUNG, x: 340, y: 1060, r: -4.0 }, 'o'],
  [6.68, { ...FLUNG, x: 175, y: 1335, r: -7.2 }, 'i'],
  [6.72, { ...LIE, x: 162, y: 1379, r: -7.854 }, 'o'],
  [6.7201, { r: -1.5708 }, 'h'],
  [6.85, { ...LIE, x: 122, y: 1379, r: -1.5708 }, 'o'],
  [7.08, { ...KNEEL, x: 120, r: 0 }],
  [7.15, { ...KNEEL, x: 120 }],
  [8.4, { ...KNEEL, x: 120, hd: 0.15, sp: -1.35 }],
  [9.35, { ...KNEEL, x: 120, hd: -0.35, sp: -1.55, fa1: 1.0 }],
  [9.8, { ...KNEEL, x: 118, hd: -0.45, sp: -1.62, fa1: 0.7, fa2: 0.9, w: 0.6 }],
]);

// ---------- poses du fantôme (regarde à gauche) ----------
const G0 = { x: 790, y: 1150, r: 0, f: -1, s: 1.5, sp: -1.5, hd: 0.1, fa1: 0.4, fa2: -0.2, w: -1.1, ra1: 1.0, ra2: 0.0, bs: 1, laugh: 0, fl1: 0, fl2: 0, rl1: 0, rl2: 0 };
const G_IDLE = { sp: -1.5, hd: 0.1, fa1: 0.4, fa2: -0.2, w: -1.1 };
const G_RAISE = { sp: -1.75, hd: -0.1, fa1: -1.8, fa2: -2.1, w: -2.3 };
const G_DOWN = { sp: -1.2, hd: 0.2, fa1: 0.6, fa2: 0.6, w: 0.5 };
const G_BLOCK = { sp: -1.7, hd: -0.1, fa1: -1.3, fa2: -0.4, w: -0.1 };
const G_BLOCK_LO = { sp: -1.4, hd: 0.1, fa1: 0.9, fa2: 0.2, w: -0.5 };
const G_PUSH = { sp: -1.3, hd: 0.1, fa1: 0.1, fa2: -0.1, w: -0.8 };
const G_HIT = { sp: -1.95, hd: -0.3, fa1: 1.3, fa2: 1.6, w: 1.9 };
const G_SW_WIND = { sp: -1.6, hd: 0.0, fa1: 2.4, fa2: 2.6, w: 2.7 };
const G_SWEEP = { sp: -1.25, hd: 0.2, fa1: 0.8, fa2: 0.9, w: 1.25 };
const G_SPIN = { sp: -1.5, hd: 0.0, fa1: -0.05, fa2: 0.0, w: 0.0 };
const G_DRAG = { sp: -1.35, hd: 0.15, fa1: 1.9, fa2: 2.05, w: 2.35 };
const GTR = track(G0, [
  [-0.4, { ...G_RAISE, x: 665, y: 1130 }],
  [-0.12, { ...G_RAISE, x: 660, y: 1130 }],
  [0.12, { ...G_DOWN, x: 625, y: 1150, w: -0.25 }, 'i'],
  [0.20, { ...G_DOWN, x: 640, w: -0.55 }, 'o'],
  [0.44, { ...G_IDLE, x: 690, y: 1125 }],
  [0.53, { ...G_IDLE, x: 760, y: 1105, sp: -1.9 }, 'o'],
  [0.9, { ...G_IDLE, x: 785, y: 1140, laugh: 1 }],
  [2.55, { ...G_IDLE, x: 795, y: 1150, laugh: 1 }],
  [2.62, { ...G_PUSH, laugh: 0 }],
  [3.22, { ...G_PUSH, w: -0.8 - 4 * TAU / 2 }, 'l'],
  [3.2201, { w: -0.8 }, 'h'],
  [3.36, { ...G_IDLE, w: -0.6 }, 'o'],
  [4.25, { ...G_IDLE, x: 800 }],
  [4.42, { ...G_BLOCK, x: 800 }, 'o'],
  [4.52, { ...G_BLOCK, x: 800, y: 1168 }, 'o'],
  [4.61, { ...G_BLOCK, x: 800, y: 1168 }],
  [4.72, { ...G_PUSH, x: 765, y: 1150 }, 'o'],
  [4.79, { ...G_BLOCK_LO, x: 762 }, 'o'],
  [4.93, { ...G_RAISE, x: 745 }, 'o'],
  [5.03, { ...G_DOWN, x: 722 }, 'i'],
  [5.18, { ...G_DOWN, x: 728 }],
  [5.25, { ...G_HIT, x: 768 }, 'o'],
  [5.35, { ...G_SW_WIND, x: 775 }, 'o'],
  [5.46, { ...G_SWEEP, x: 742 }, 'o'],
  [5.56, { ...G_BLOCK, x: 748 }, 'o'],
  [5.64, { ...G_BLOCK, x: 748, y: 1172 }, 'o'],
  [5.76, { ...G_SPIN, x: 745, y: 1150, r: 0 }, 'o'],
  [6.16, { ...G_SPIN, x: 705, r: TAU }, 'i'],
  [6.1601, { r: 0 }, 'h'],
  [6.4, { ...G_DOWN, x: 695 }, 'o'],
  [7.15, { ...G_IDLE, x: 700, laugh: 1 }],
  [8.4, { ...G_DRAG, x: 430, y: 1160, laugh: 0 }],
  [9.0, { ...G_RAISE, x: 405, y: 1085 }],
  [9.5, { ...G_RAISE, x: 398, y: 1062, w: -2.55 }],
  [9.78, { ...G_DOWN, x: 360, y: 1110 }, 'i'],
]);
const bAt = t => at(BTR, t), gAt = t => { const p = at(GTR, t); return Object.assign({}, p, { y: p.y + Math.sin(t * 3) * 7 }); };
const bO = t => fk(bAt(t), SKB), gO = t => fk(gAt(t), SKG);
const bTip = t => bobBlade(bO(t)), gTip = t => ghostBlade(gO(t));

// ---------- coups : étincelles, encre, chocs (et bruitages) ----------
const HITS = [
  { t: 0.12, k: 'clang' }, { t: 0.5, k: 'ink', dir: -0.3, spd: 1000 }, { t: 4.52, k: 'clash' }, { t: 4.79, k: 'clang' }, { t: 5.03, k: 'clang' },
  { t: 5.25, k: 'ink', dir: -0.1, spd: 1200 }, { t: 5.64, k: 'clang' }, { t: 6.16, k: 'big' }, { t: 6.72, k: 'crash' },
];
HITS.forEach((h, i) => {
  h.seed = 11 + i * 7;
  if (h.k === 'clang' || h.k === 'clash') { const b = bTip(h.t); h.p = mid(b.base, b.tip, 0.7); }
  if (h.k === 'ink') { const o = gO(h.t); h.p = [o.hip[0] - 10, o.hip[1] + 40]; h.n = 34; h.spread = 1.5; }
  if (h.k === 'big') { const o = bO(h.t); h.p = mid(o.hip, o.sh, 0.6); }
  if (h.k === 'crash') { const o = bO(h.t); h.p = [o.hip[0], GY - 4]; }
});
const INV = [[0.12, 0.034], [4.52, 0.067], [5.03, 0.034], [5.64, 0.034], [6.16, 0.067], [6.72, 0.034]];
const SHK = [[0.0, 22], [0.12, 30], [0.5, 14], [4.52, 46], [4.79, 14], [5.03, 18], [5.25, 16], [5.64, 20], [6.16, 60], [6.72, 40], [7.6, 10], [8.9, 12]];
const FLASH = [[1.15, 0.35], [7.55, 0.4], [8.85, 0.45], [9.25, 0.3]];
function shake(t) { let x = 0, y = 0; for (const [t0, a] of SHK) { const [sx, sy] = abShake(t, t0, a, 0.32); x += sx; y += sy; } return [x, y]; }
function flashAt(t) { let a = 0; for (const [t0, d] of FLASH) if (t >= t0 && t < t0 + d) a = Math.max(a, 1 - (t - t0) / d); return a; }

// ---------- décor : pont du Joli Rouge sous l'orage, en gris ----------
function stage(t) {
  const fl = flashAt(t), g = ctx.createLinearGradient(0, -400, 0, GY);
  g.addColorStop(0, fl ? '#f4f4f4' : '#b8b8b8'); g.addColorStop(1, '#e4e4e4'); ctx.fillStyle = g; ctx.fillRect(-2500, -2500, 6000, GY + 2500);
  if (fl) { const r = R(Math.floor(t * 10)); ctx.save(); ctx.globalAlpha = fl; tpBolt(200 + r() * 700, -900, 150 + r() * 800, GY - 300, Math.floor(t * 10), 10, 0, '#ffffff'); ctx.restore(); }
  ctx.fillStyle = '#c4c4c4'; ctx.fillRect(905, -2500, 30, GY + 2500);                                 // mât
  seg([[920, -600], [-600, GY - 160]], 4, '#c8c8c8'); seg([[920, -300], [2200, GY - 160]], 4, '#c8c8c8');
  ctx.fillStyle = '#bdbdbd'; ctx.fillRect(-2500, GY - 175, 6000, 16);                                // bastingage
  for (let x = -2400; x < 3500; x += 95) ctx.fillRect(x, GY - 165, 12, 165);
  ctx.fillStyle = '#a8a8a8'; ctx.fillRect(-2500, GY, 6000, 1600);                                    // pont
  [4, 42, 112, 240, 420].forEach(dy => seg([[-2500, GY + dy], [3500, GY + dy]], 3, '#999999'));
  const r = R(5); ctx.save(); ctx.strokeStyle = 'rgba(70,70,70,0.22)'; ctx.lineWidth = 2.5;           // pluie
  for (let i = 0; i < 170; i++) { const x0 = r() * 3600 - 1300, y0 = r() * 2600, y = ((y0 + t * 2100) % 2600) - 1100, x = x0 + (y - y0) * 0.22; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 15, y - 70); ctx.stroke(); }
  ctx.restore();
}
function decals(t) {
  ctx.save(); ctx.fillStyle = INK;
  for (const h of HITS) if (h.k === 'ink' && t > h.t) for (const d of drops(h)) { const u = t - h.t - d.tl; if (u < 0) continue; const k = Math.min(1, 0.6 + u * 6); ctx.beginPath(); ctx.ellipse(d.xl, GY + 3 + d.sz * 0.3, d.sz * 2.3 * k, d.sz * 0.55, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function shadow(x, h, w) { ctx.save(); ctx.globalAlpha = 0.22 * cl(1 - h / 500); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, GY + 3, w * (1 - cl(h / 700) * 0.5), 10, 0, 0, TAU); ctx.fill(); ctx.restore(); }
function cam(c, sx = 0, sy = 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2 + sx, H / 2 + sy); ctx.rotate(c.r || 0); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y); }

// ---------- le monde : décor, combattants, traînées, effets ----------
const AFTER = [[3.66, 4.32], [6.17, 6.7]];
const BIGC = [ // grands arcs scénarisés : [début, durée, cx, cy, rx, ry, rot, a0, a1, épaisseur, style]
  [-0.2, 0.34, 520, 1090, 240, 160, -0.4, -2.9, 0.3, 115, 'w'],
  [0.38, 0.3, 470, 1180, 270, 170, 0.5, -2.0, 0.7, 95, 'w'],
  [4.18, 0.3, 610, 1110, 200, 120, -0.2, -PI, PI, 70, 'w'],
  [5.96, 0.34, 700, 1080, 500, 300, 0.15, -2.2, 1.6, 170, 'd'],
  [9.5, 0.3, 250, 1090, 310, 260, 0.3, -2.4, 0.9, 170, 'd'],
];
function world(t, c) {
  const [sx, sy] = shake(t); cam(c, sx, sy);
  stage(t); decals(t);
  const bp = bAt(t), gp = gAt(t), bo = fk(bp, SKB), go = fk(gp, SKG);
  const bvx = (bp.x - bAt(t - 0.05).x) / 0.05, gvx = (gp.x - gAt(t - 0.05).x) / 0.05;
  shadow(bo.hip[0], 1292 - bp.y, 60); shadow(go.hip[0], 1150 - gp.y, 80);
  for (const [a, d, cx, cy, rx, ry, rot, a0, a1, th, st] of BIGC) { const u = (t - a) / d; if (u >= 0 && u <= 1) crescent(cx, cy, rx, ry, rot, a0, L(a0, a1, EASE.o(cl(u * 1.6))), th, 1 - Math.max(0, u - 0.55) / 0.45, st); }
  trail(gTip, t, 16, 1 / 160, 'd');
  drawGhost(go, t, { vx: gvx, cage: t < 21, laugh: gp.laugh });
  for (const [a, b] of AFTER) if (t > a && t < b) [0.05, 0.1, 0.15].forEach((d, i) => drawBob(bO(t - d), t, { a: 0.28 - i * 0.08, col: '#d86a6a', colD: '#c98080' }));
  trail(bTip, t, 16, 1 / 160, 'w');
  const [m] = (t > 0.15 && t < 1.9) ? bobMouth(t) : [0];
  drawBob(bo, t, { vx: bvx, m });
  // étincelles de la faux qui racle le pont
  if (t > 7.4 && t < 8.4) { const tp = gTip(t).tip; if (tp[1] > GY - 30) sparks(t, Math.floor(t * 15) / 15, [tp[0], GY - 4], 6, Math.floor(t * 15), 700, 0.5); }
  for (const h of HITS) {
    if (h.k === 'clang') sparks(t, h.t, h.p, 22, h.seed, 1200, 0.8);
    if (h.k === 'clash') { sparks(t, h.t, h.p, 40, h.seed, 1700, 1.5); const u = (t - h.t) / 0.4; if (u > 0 && u < 1) { ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 30 * (1 - u) + 3; ctx.beginPath(); ctx.ellipse(h.p[0], h.p[1], 500 * EASE.o(u), 280 * EASE.o(u), -0.2, 0, TAU); ctx.stroke(); ctx.restore(); } }
    if (h.k === 'ink') inkFly(t, h);
    if (h.k === 'big') { sparks(t, h.t, h.p, 34, h.seed, 1600, 1.4); dust(t, h.t, h.p, 10, h.seed, 0.8); }
    if (h.k === 'crash') { dust(t, h.t, h.p, 16, h.seed, 1.2); splinters(t, h.t, h.p, 12, h.seed); }
  }
  if (t > 3.6 && t < 4.1) { ctx.save(); ctx.globalAlpha = 0.5; const r = R(Math.floor(t * 30)); for (let i = 0; i < 14; i++) { const y = bo.hip[1] - 200 + r() * 300, x = bo.hip[0] - 200 - r() * 700; seg([[x, y], [x + 200 + r() * 300, y]], 3 + r() * 5, '#777777'); } ctx.restore(); } // lignes de vitesse de la course
}

function impactFrame() { // image d'impact : négatif en noir et blanc
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore();
}
// ---------- inserts plein écran ----------
function insMass(t, lt, v) { // gros plan : la masse noire du fantôme, yeux blancs, gueule rouge
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#e6e6e6'; ctx.fillRect(0, 0, W, H);
  const [sx, sy] = abShake(t, t - lt, 16, 0.6), z = (v === 2 ? 1.55 : 0.95) + lt * (v === 2 ? 0.55 : 0.35);
  ctx.translate(540 + sx, (v === 2 ? 1180 : 1080) + sy); ctx.scale(z, z);
  rays(0, -150, t, INK, 44, 520, v);
  poly([[-560, -330], [-420, -600], [-160, -500], [0, -760], [160, -500], [420, -600], [560, -330], [210, -400], [-210, -400]], INK);
  ctx.beginPath(); ctx.ellipse(0, -190, 310, 290, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  const r = R(v + 40), cape = [[-340, -100], [340, -100]]; for (let k = 0; k <= 12; k++) { const u = k / 12; cape.push([L(820, -820, u) + Math.sin(t * 7 + k) * 20, 1100 + (k % 2 ? -260 : 0) - r() * 120]); }
  poly([cape[0], cape[1], [760, 250], ...cape.slice(2), [-760, 250]], INK);
  const jaw = v === 2 ? 0.25 + 0.1 * Math.sin(lt * 8) : 0.45 + 0.55 * Math.abs(Math.sin(lt * 15));
  ctx.beginPath(); ctx.ellipse(0, -10, 175, 26 + 80 * jaw, 0, 0, TAU); ctx.fillStyle = RED_D; ctx.fill();
  ctx.fillStyle = '#f2f2f2'; for (let k = 0; k < 9; k++) { const x = -150 + k * 37.5; poly([[x, -10 - 26 - 70 * jaw + 8], [x + 30, -10 - 26 - 70 * jaw + 8], [x + 15, -10 - 26 - 70 * jaw + 55]]); poly([[x + 4, -10 + 26 + 70 * jaw - 8], [x + 30, -10 + 26 + 70 * jaw - 8], [x + 17, -10 + 26 + 70 * jaw - 50]]); }
  ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 50;
  const ey = v === 2 ? 0.6 + 0.4 * Math.abs(Math.sin(lt * 3)) : 1;
  poly([[-230, -280], [-50, -215], [-60, -215 + 40 * ey], [-225, -280 + 45 * ey]], '#ffffff'); poly([[230, -280], [50, -215], [60, -215 + 40 * ey], [225, -280 + 45 * ey]], '#ffffff');
  ctx.shadowBlur = 0;
}
function insGrip(t, lt) { // gros plan : le poing rouge de Bob serre la garde, la lame passe en traînée
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#e9e9e9'; ctx.fillRect(0, 0, W, H);
  const r = R(Math.floor(t * 30) + 2); ctx.save(); for (let i = 0; i < 26; i++) { const y = r() * H, x = r() * W * 1.4 - 300, l = 300 + r() * 700; seg([[x, y], [x + l, y - l * 0.55]], 3 + r() * 9, INK); } ctx.restore();
  ctx.translate(250 + lt * 900, 1350 - lt * 700); ctx.rotate(-0.55 - lt * 0.9);
  poly([[40, -10], [380, -330], [1100, -260], [1400, 60], [900, -60], [300, 40]], 'rgba(20,20,20,0.85)');
  poly([[60, -24], [900, -44], [990, 0], [900, 20], [60, 24]], '#f6f6f6'); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  seg([[900, 0], [990, 0]], 4, RED);
  seg([[-200, 0], [60, 0]], 50, INK); ctx.beginPath(); ctx.arc(40, 20, 60, -0.6, 2.4); ctx.lineWidth = 16; ctx.stroke();
  ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-150, -100, 200, 200, 60); ctx.fill();
  for (let k = 0; k < 4; k++) dot([-125 + k * 52, -95], 34, RED);
  ctx.strokeStyle = RED_D; ctx.lineWidth = 6; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-150 + k * 52, -110); ctx.lineTo(-150 + k * 52, -40); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(-10, 60, 80, 42, -0.3, 0, TAU); ctx.fillStyle = RED_D; ctx.fill();
}

// ---------- plans ----------
const S = (a, b, u) => L(a, b, EASE.s(cl(u)));
const SHOTS = [
  [0.00, 'w', t => { const u = (t - 0.8) / 1.0; return { x: S(470, 560, u), y: S(1120, 1150, u), z: S(2.35, 1.08, u), r: S(0.07, 0, u) }; }],
  [1.95, 'mass1'],
  [2.55, 'w', t => ({ x: 590, y: 1150, z: 1.12 + (t - 2.55) * 0.1, r: -0.05 })],
  [3.25, 'w', t => ({ x: bAt(t).x + 70, y: 1235, z: 2.5 + (t - 3.25) * 0.6, r: 0.12 })],
  [3.62, 'w', t => ({ x: bAt(t).x + 150, y: 1180, z: 1.35, r: 0 })],
  [4.16, 'w', t => ({ x: 650, y: 1060, z: 1.5, r: -0.06 })],
  [4.5, 'w', t => ({ x: 700, y: 1000, z: 2.1 + 0.4 * cl((t - 4.52) / 0.1), r: 0.05 })],
  [4.64, 'w', t => ({ x: 650, y: 1175, z: 1.2, r: 0.07 })],
  [5.08, 'w', t => ({ x: 660, y: 1130, z: 1.65, r: -0.1 })],
  [5.38, 'grip'],
  [5.58, 'w', t => ({ x: 670, y: 1170, z: 1.25, r: 0.05 })],
  [5.86, 'w', t => ({ x: 700, y: 1110, z: 1.5, r: 0.12 })],
  [6.16, 'w', t => ({ x: bAt(t).x + 60, y: 1160, z: 1.25, r: -0.05 })],
  [6.66, 'w', t => ({ x: 230, y: 1300, z: 1.9, r: 0.04 })],
  [7.15, 'w', t => ({ x: 360, y: 1170, z: 1.1 + 0.12 * (t - 7.15) / 0.8, r: 0 })],
  [7.95, 'mass2'],
  [8.45, 'w', t => ({ x: 270, y: 1090, z: 1.2 + 0.25 * (t - 8.45), r: -0.06 })],
  [9.5, 'w', t => ({ x: 190, y: 1200, z: 1.9, r: 0.1 })],
  [9.8, 'old'],
];

window.tp2Frame = function (t) {
  let i = SHOTS.length - 1; while (i > 0 && t < SHOTS[i][0]) i--;
  const [a, kind, cf] = SHOTS[i];
  if (kind === 'old') { tpFrame(t); return; }
  ctx.save();
  if (kind === 'w') world(t, cf(t)); else if (kind === 'mass1') insMass(t, t - a, 1); else if (kind === 'mass2') insMass(t, t - a, 2); else if (kind === 'grip') insGrip(t, t - a);
  ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (INV.some(([t0, d]) => t >= t0 - 0.001 && t < t0 + d)) impactFrame();
  boxCard([['BOB CONTRE LE', '#FFD93B', 74], ['CAPITAINE FANTÔME', '#FFD93B', 74]], t, -99, 2.5, 'Épisode spécial');
  drawSubs(t);
  if (t > TP_TOTAL - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (TP_TOTAL - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
};

// ---------- bruitages v2 (le combat) + ceux de la v1 à partir de l'écran noir ----------
const OLD = window.TP_SFX;
window.TP_SFX = (function () {
  const E = [], Rl = [], add = (k, t, g) => E.push([k, +Math.max(0, t).toFixed(3), g]), real = (f, t, g, from = 0, dur = 99) => Rl.push({ f, t: +Math.max(0, t).toFixed(3), g, from, dur });
  real('fx_thunder', 0.0, 0.9, 0, 3.2); add('swish', 0.0, 0.35);
  real('fx_clash', 0.0, 0.75, 0.03, 1.6); add('swish', 0.36, 0.3); add('splashs', 0.5, 0.25); add('thud', 0.5, 0.25);
  real('fx_laugh', 2.0, 0.95, 0, 3.0);
  [2.66, 2.81, 2.96, 3.11].forEach(t => add('whiz', t, 0.12));
  add('swish', 3.43, 0.25); [3.72, 3.84, 3.96, 4.08].forEach(t => add('step', t, 0.2));
  add('whoosh', 4.17, 0.3); add('swish', 4.42, 0.3);
  real('fx_clash', 4.52 - 0.15, 1.0, 0, 2.2); add('boom', 4.52, 0.07);
  [4.79, 5.03, 5.64].forEach(t => { add('swish', t - 0.08, 0.28); add('clang', t, 0.32); });
  add('swish', 5.17, 0.3); add('splashs', 5.25, 0.3); add('thud', 5.25, 0.3);
  add('swish', 5.38, 0.25); add('whoosh', 5.42, 0.28);
  add('whoosh', 5.78, 0.3); add('whoosh', 5.98, 0.35);
  add('thudbig', 6.16, 0.3); add('crack', 6.17, 0.12); add('boom', 6.16, 0.06);
  add('thudbig', 6.72, 0.24); add('crack', 6.73, 0.1); add('scrape', 6.75, 0.25);
  real('fx_laugh', 7.35, 0.6, 0.2, 2.0); add('scrape', 7.45, 0.22); add('scrape', 7.95, 0.18);
  real('fx_thunder', 7.55, 0.5, 0, 2.0); add('whoosh', 7.93, 0.2);
  add('whoosh', 8.5, 0.2); real('fx_thunder', 8.85, 0.45, 0, 1.8);
  add('whoosh', 9.55, 0.35); add('swish', 9.7, 0.3);
  OLD.events.forEach(e => { if (e[1] >= 9.7) E.push(e); });
  OLD.real.forEach(e => { if (e.t >= 9.7) Rl.push(e); });
  return { total: OLD.total, off: 0, events: E, real: Rl };
})();
})();
