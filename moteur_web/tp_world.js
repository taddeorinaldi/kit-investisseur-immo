// ================= Épisode spécial « Bob contre le Capitaine fantôme » : décor, personnages, effets « mode épique » =================
// Palette : gris clair (brume), noir d'encre, Bob en silhouette rouge, fantôme noir à lueur verte, pouvoir de la tempête cyan/blanc.
const TPC = { sky1: '#c3c6c9', sky2: '#e6e7e8', sea: '#7b8086', seaD: '#5c6166', deck: '#34373a', rail: '#45494d', ink: '#121212',
  red: '#b51f2a', green: '#63ff86', greenD: '#1d9e43', cyan: '#7af6ff', bone: '#ecebe2' };
// filtres SVG (silhouettes pleines et halos) utilisés par ctx.filter = 'url(#…)'
(function () {
  const glow = (id, col, d, b) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB"><feFlood flood-color="${col}"/><feComposite in2="SourceAlpha" operator="in"/><feMorphology operator="dilate" radius="${d}"/><feGaussianBlur stdDeviation="${b}"/></filter>`;
  const flat = (id, col) => `<filter id="${id}" color-interpolation-filters="sRGB"><feFlood flood-color="${col}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`;
  const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  const tone = (id, a, b) => { const r = [0, 1, 2].map(k => `${(0.3 * (b[k] - a[k])).toFixed(3)} ${(0.59 * (b[k] - a[k])).toFixed(3)} ${(0.11 * (b[k] - a[k])).toFixed(3)} 0 ${a[k]}`); return `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${r.join(' ')} 0 0 0 1 0"/></filter>`; };
  d.innerHTML = `<svg width="0" height="0">${tone('tpRedTone', [0.30, 0.03, 0.05], [1.0, 0.66, 0.64])}${tone('tpInkTone', [0.05, 0.05, 0.06], [0.42, 0.43, 0.45])}${flat('tpRed', TPC.red)}${flat('tpInk', TPC.ink)}${flat('tpWhite', '#ffffff')}${flat('tpDark', '#3b3f43')}` +
    `${glow('tpGlowC', TPC.cyan, 8, 16)}${glow('tpGlowG', TPC.green, 6, 18)}${glow('tpGlowW', '#ffffff', 10, 22)}</svg>`;
  document.body.appendChild(d);
})();
function withFilter(f, fn) { ctx.save(); ctx.filter = f; fn(); ctx.restore(); }
// petit générateur pseudo-aléatoire reproductible (même image à chaque rendu)
function rng(seed) { let s = Math.floor(seed * 9973) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }

// ---------------- décor : pont du Joli Rouge dans la tempête ----------------
function tpSky(t, o = {}) {
  const g = ctx.createLinearGradient(0, -400, 0, 1300); g.addColorStop(0, o.dark ? '#7d8287' : TPC.sky1); g.addColorStop(1, o.dark ? '#b9bcbf' : TPC.sky2);
  ctx.fillStyle = g; ctx.fillRect(-800, -1200, 2700, 2600);
  // nuages d'orage qui filent
  for (let i = 0; i < 7; i++) {
    const x = ((i * 410 - t * (40 + i * 9)) % 2600 + 2600) % 2600 - 800, y = 80 + (i % 3) * 140;
    ctx.fillStyle = `rgba(80,86,92,${0.18 + 0.06 * (i % 3)})`;
    ellipse(x, y, 420, 90, 0, ctx.fillStyle); ellipse(x + 260, y + 40, 300, 70, 0, ctx.fillStyle);
  }
}
function tpSea(t, hz = 1150) {
  ctx.fillStyle = TPC.sea; ctx.fillRect(-800, hz, 2700, 1400);
  for (let i = 0; i < 9; i++) { const y = hz + 14 + i * i * 9, ph = t * (1.2 + i * 0.2) + i;
    ctx.beginPath(); for (let x = -800; x <= 1900; x += 40) { const yy = y + Math.sin(x * 0.012 + ph) * (4 + i); x === -800 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
    ctx.strokeStyle = 'rgba(40,44,48,.35)'; ctx.lineWidth = 3 + i * 0.6; ctx.stroke(); }
}
function ghostShip(t, x, y, s) { // le navire fantôme au loin, voiles déchirées, lueur verte
  ctx.save(); ctx.translate(x, y + Math.sin(t * 0.9) * 6); ctx.scale(s, s);
  ctx.globalAlpha = 0.55;
  poly([[-260, 0], [260, 0], [210, 90], [-220, 90]], '#2a2d30');
  line(-60, 0, -60, -420, '#2a2d30', 14); line(110, 0, 110, -340, '#2a2d30', 12);
  [[-60, -400, 200, 150], [-60, -230, 230, 170], [110, -320, 170, 130], [110, -170, 190, 140]].forEach(([mx, my, w, h], k) => {
    ctx.beginPath(); ctx.moveTo(mx - w / 2, my); ctx.lineTo(mx + w / 2, my);
    for (let j = 0; j <= 6; j++) ctx.lineTo(mx + w / 2 - j * w / 6, my + h - (j % 2) * 34 - (k % 2) * 10);
    ctx.closePath(); ctx.fillStyle = '#3c4044'; ctx.fill(); });
  ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 3); circle(-60, -440, 18, TPC.green); circle(200, 30, 12, TPC.green);
  ctx.restore();
}
function tpRain(t, dens = 1, ang = 0.32, col = 'rgba(60,64,68,.45)') {
  const r = rng(7); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i < 120 * dens; i++) {
    const x0 = r() * 1700 - 300, sp = 1700 + r() * 600, y = ((r() * 2400 + t * sp) % 2400) - 300, x = x0 - (y + 300) * Math.tan(ang);
    ctx.moveTo(x, y); ctx.lineTo(x - 22 * Math.sin(ang) * 3, y + 70); }
  ctx.stroke(); ctx.restore();
}
function tpFog(t, y, a = 0.5) {
  for (let i = 0; i < 6; i++) { const x = ((i * 380 + t * 30 * (i % 2 ? 1 : -0.7)) % 2400 + 2400) % 2400 - 700;
    ctx.fillStyle = `rgba(235,237,238,${a * (0.5 + 0.1 * (i % 3))})`; ellipse(x, y + (i % 3) * 40, 380, 70, 0, ctx.fillStyle); }
}
function tpBack(t, o = {}) { // ciel, mer, navire fantôme, brume (o.pan : défilement, o.dark, o.noShip)
  const pan = o.pan || 0;
  tpSky(t, o); tpSea(t, 1150);
  if (!o.noShip) ghostShip(t, 760 - pan * 0.15, 1120, 0.9);
  tpFog(t, 1120, 0.6);
}
function tpFront(t, o = {}) { // garde-corps, pont, grand mât (o.mast = x)
  const pan = o.pan || 0, dy = o.deckY || 1520, calm = o.calm;
  const rail = calm ? '#7a4a22' : TPC.rail, deck = calm ? '#9a6a3a' : TPC.deck;
  ctx.fillStyle = rail; ctx.fillRect(-800, dy - 230, 2700, 70);
  for (let x = -800 - (pan % 110); x < 1900; x += 110) { rr(x, dy - 165, 34, 165, 8); fs(rail); }
  ctx.fillStyle = deck; ctx.fillRect(-800, dy, 2700, 900);
  for (let i = 1; i < 8; i++) line(-800, dy + i * i * 12, 1900, dy + i * i * 12, 'rgba(0,0,0,.25)', 3);
  if (o.mast !== undefined) { const mx = o.mast - pan; ctx.fillStyle = calm ? '#6b4020' : '#2a2c2f'; ctx.fillRect(mx - 45, -900, 90, dy + 920);
    line(mx - 30, -900, mx - 400, dy - 220, 'rgba(30,30,30,.6)', 5); line(mx + 30, -900, mx + 420, dy - 220, 'rgba(30,30,30,.6)', 5);
    for (let k = 0; k < 6; k++) line(mx - 45, dy - 200 - k * 180, mx + 45, dy - 230 - k * 180, 'rgba(0,0,0,.35)', 6); }
}
function tpDeck(t, o = {}) { tpBack(t, o); tpFront(t, o); }
function calmBack(t) { // après la bataille : l'aube, retour des couleurs
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, '#8fc6ec'); g.addColorStop(1, '#ffe2ae');
  ctx.fillStyle = g; ctx.fillRect(-800, -1200, 2700, 2600);
  ctx.save(); ctx.globalAlpha = 0.35; for (let k = 0; k < 9; k++) { const a = -Math.PI + k * 0.39 + Math.sin(t * 0.5) * 0.03; poly([[820, 1060], [820 + Math.cos(a - 0.06) * 2200, 1060 + Math.sin(a - 0.06) * 2200], [820 + Math.cos(a + 0.06) * 2200, 1060 + Math.sin(a + 0.06) * 2200]], '#fff6d0'); } ctx.restore();
  circle(820, 1080, 130, '#fff1bf');
  ctx.fillStyle = '#4d7fa6'; ctx.fillRect(-800, 1150, 2700, 1400);
  for (let i = 0; i < 6; i++) { const y = 1170 + i * i * 12; line(-800, y, 1900, y + Math.sin(t + i) * 4, 'rgba(255,255,255,.25)', 3); }
}
// ---------------- Bob « mode épique » ----------------
// o: x, y, s, pose, mood, m, shape, flip, rot, legs, step, coco, hat, mode: 'red' | 'col' | 'ink' | 'white', glow: 'cyan'|'white'|null,
//    eye: intensité de l'œil cyan (0..1), sword: angle du sabre (main droite) | null, broken: sabre cassé, spark: étincelles sur le poing
function tpBob(t, o) {
  const base = { x: o.x, y: o.y, s: o.s, pose: o.pose, mood: o.mood || 'angry', m: o.m || 0, shape: o.shape, flip: o.flip, rot: o.rot, legs: o.legs, step: o.step, coco: o.coco === true, hat: o.hat, still: true };
  const swordFn = pose => { if (o.sword === undefined || o.sword === null) return; const h = pose.R[1];
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(o.sword);
    if (o.broken) { ctx.beginPath(); ctx.rect(-60, -40, 145, 80); ctx.clip(); }
    abSword(0, 0, 0, 1.25, o.mode === 'col' ? '#dfe5ea' : '#e9eef2');
    if (o.broken) poly([[100, -14], [118, -4], [104, 4], [122, 12], [100, 14]], '#e9eef2', OUT, 3);
    ctx.restore(); };
  if (o.glow) withFilter(`url(#${o.glow === 'white' ? 'tpGlowW' : 'tpGlowC'})`, () => drawBobFigure(t, { ...base, extra: swordFn }));
  const f = o.mode === 'col' ? (o.desat === false ? 'none' : 'saturate(0.55) contrast(1.12)') : o.mode === 'ink' ? 'url(#tpInkTone)' : o.mode === 'white' ? 'url(#tpWhite)' : 'url(#tpRedTone)';
  withFilter(f, () => drawBobFigure(t, { ...base, extra: pose => {
    ctx.filter = 'none'; swordFn(pose);
    if (o.eye > 0) { // l'œil s'allume (pouvoir de la tempête)
      ctx.save(); ctx.globalAlpha = Math.min(1, o.eye); ctx.shadowColor = TPC.cyan; ctx.shadowBlur = 40;
      ellipse(46, -182, 22 + 8 * o.eye, 16 + 4 * o.eye, 0, '#ffffff'); ellipse(46, -182, 34, 9, 0, 'rgba(122,246,255,.8)');
      ctx.shadowBlur = 0; ctx.globalAlpha = Math.min(1, o.eye) * 0.85; line(70, -182, 70 + 160 * o.eye, -192 - 30 * o.eye, 'rgba(122,246,255,.7)', 8); ctx.restore(); }
    if (o.spark) { const h = pose.R[1]; for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 23; tpBolt(h[0], h[1], h[0] + Math.cos(a) * 110, h[1] + Math.sin(a) * 110, t * 30 + i, 4, 0.5); } }
  } }));
}

// ---------------- le Capitaine fantôme ----------------
// regarde vers la gauche. o: arm = [coudeX, coudeY, mainX, mainY] (bras de la faux), sa = angle de la faux, jaw (0..1), lantern (Coco prisonnier),
//    eyes (0..1), crack (0..1 fissures blanches), noScythe, scytheCrack (0..1), mode 'ink' | 'white', glow (0..1)
function scytheShape(len, crack) {
  line(0, -len * 0.62, 0, len * 0.38, '#1c1c1c', 22);
  ctx.save(); ctx.translate(0, -len * 0.62);
  ctx.beginPath(); ctx.moveTo(6, -10); ctx.bezierCurveTo(-120, -150, -380, -120, -470, 40); ctx.bezierCurveTo(-360, -40, -170, -50, 8, 40); ctx.closePath();
  ctx.fillStyle = '#d9dcd8'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-470, 40); ctx.bezierCurveTo(-360, -40, -170, -50, 8, 40); ctx.strokeStyle = TPC.green; ctx.lineWidth = 8; ctx.shadowColor = TPC.green; ctx.shadowBlur = 25; ctx.stroke(); ctx.shadowBlur = 0;
  if (crack > 0) { const r = rng(3); ctx.strokeStyle = '#111'; ctx.lineWidth = 5; for (let k = 0; k < 5 * crack; k++) { let x = -200 + r() * 160, y = -40 + r() * 40; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 120; y += (r() - 0.3) * 50; ctx.lineTo(x, y); } ctx.stroke(); } }
  ctx.restore();
}
function cocoCage(t, m) { // lanterne fantôme où Coco est enfermé
  line(0, -70, 0, -10, '#1c1c1c', 6);
  ctx.save(); ctx.shadowColor = TPC.green; ctx.shadowBlur = 40; rr(-70, -10, 140, 170, 30); fs('rgba(99,255,134,.25)', '#1c1c1c', 8); ctx.restore();
  ctx.save(); rr(-66, -6, 132, 162, 28); ctx.clip(); drawCocoTalk(t, 6, 95, 0.27, m); ctx.restore();
  for (let k = -1; k <= 1; k++) line(k * 40, -6, k * 40, 156, '#1c1c1c', 7);
  line(-70, 60, 70, 60, '#1c1c1c', 6);
}
function ghostFigure(t, o) {
  const jaw = o.jaw || 0, wob = Math.sin(t * 2.3) * 8;
  // manteau en lambeaux qui flotte
  ctx.beginPath(); ctx.moveTo(-95, -170); ctx.lineTo(95, -170); ctx.lineTo(150, 250);
  for (let k = 0; k <= 8; k++) { const x = 150 - k * 300 / 8, y = 250 + (k % 2 ? 260 : 140) + Math.sin(t * 5 + k) * 30; ctx.lineTo(x + Math.sin(t * 3 + k) * 20, y); }
  ctx.lineTo(-150, 250); ctx.closePath(); ctx.fillStyle = '#151515'; ctx.fill();
  // bras gauche (lanterne)
  const sh2 = [70, -140], hd2 = o.lanternHand || [170, 40];
  ctx.beginPath(); ctx.moveTo(sh2[0], sh2[1]); ctx.quadraticCurveTo(190, -80, hd2[0], hd2[1]); ctx.strokeStyle = '#151515'; ctx.lineWidth = 38; ctx.lineCap = 'round'; ctx.stroke();
  // tête : crâne
  ctx.save(); ctx.translate(0, -270 + wob * 0.3);
  ellipse(0, 0, 92, 100, 0, TPC.bone, OUT, 6);
  rr(-52, 52 + jaw * 40, 104, 60, 18); fs(TPC.bone, OUT, 6);
  for (let k = -2; k <= 2; k++) line(k * 18, 58 + jaw * 40, k * 18, 80 + jaw * 40, OUT, 4);
  if (jaw > 0.1) { ctx.fillStyle = '#0b0b0b'; ctx.fillRect(-44, 48, 88, jaw * 40 + 6); }
  ellipse(-36, -2, 28, 32, 0.15, '#0b0b0b'); ellipse(34, -2, 26, 30, -0.15, '#0b0b0b'); poly([[-8, 30], [8, 30], [0, 48]], '#0b0b0b');
  const e = o.eyes === undefined ? 1 : o.eyes;
  if (e > 0) { ctx.save(); ctx.shadowColor = TPC.green; ctx.shadowBlur = 30; ctx.globalAlpha = e; circle(-36, 0, 11 + 3 * Math.sin(t * 17), TPC.green); circle(34, 0, 10 + 3 * Math.sin(t * 13), TPC.green); ctx.restore(); }
  // tricorne déchiré
  ctx.beginPath(); ctx.moveTo(-150, -50); ctx.lineTo(-115, -150); ctx.quadraticCurveTo(-55, -125, 0, -140); ctx.quadraticCurveTo(55, -128, 120, -160); ctx.lineTo(152, -50);
  for (let k = 0; k <= 6; k++) ctx.lineTo(152 - k * 50, -50 + (k % 2 ? 22 : 0)); ctx.closePath(); ctx.fillStyle = '#151515'; ctx.fill();
  ctx.restore();
  // bras droit + faux
  const A = o.arm || [-110, -60, -210, -20], sh = [-70, -140];
  ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.quadraticCurveTo(A[0], A[1], A[2], A[3]); ctx.strokeStyle = '#151515'; ctx.lineWidth = 38; ctx.lineCap = 'round'; ctx.stroke();
  circle(A[2], A[3], 26, TPC.bone, OUT, 5);
  if (!o.noScythe) { ctx.save(); ctx.translate(A[2], A[3]); ctx.rotate(o.sa || 0); scytheShape(900, o.scytheCrack || 0); ctx.restore(); circle(A[2], A[3], 24, TPC.bone, OUT, 5); }
  if (o.lantern) { ctx.save(); ctx.translate(hd2[0], hd2[1] + 40); ctx.rotate(Math.sin(t * 2.5) * 0.15); cocoCage(t, o.cocoM || 0); ctx.restore(); }
  circle(hd2[0], hd2[1], 24, TPC.bone, OUT, 5);
}
function ghostCap(t, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.7) * 14); ctx.rotate(o.rot || 0); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  // aura : flammes vertes
  const g = o.glow === undefined ? 1 : o.glow;
  if (g > 0) { ctx.save(); ctx.globalAlpha *= g; withFilter('url(#tpGlowG)', () => ghostFigure(t, { ...o, lantern: false }));
    for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.33, r0 = 200, fl = 90 + 60 * Math.abs(Math.sin(t * 7 + k * 1.3));
      ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.12) * r0, -120 + Math.sin(a - 0.12) * r0); ctx.quadraticCurveTo(Math.cos(a) * (r0 + fl * 1.4), -120 + Math.sin(a) * (r0 + fl * 1.4), Math.cos(a + 0.12) * r0, -120 + Math.sin(a + 0.12) * r0);
      ctx.fillStyle = 'rgba(99,255,134,.35)'; ctx.fill(); }
    ctx.restore(); }
  if (o.mode === 'ink') { withFilter('url(#tpInk)', () => ghostFigure(t, o));
    const e = o.eyes === undefined ? 1 : o.eyes; if (e > 0) { ctx.save(); ctx.globalAlpha *= e; ctx.shadowColor = TPC.green; ctx.shadowBlur = 30; const wy = -270 + Math.sin(t * 2.3) * 2.4; circle(-36, wy, 13, TPC.green); circle(34, wy, 12, TPC.green); ctx.restore(); } }
  else if (o.mode === 'white') withFilter('url(#tpWhite)', () => ghostFigure(t, o));
  else ghostFigure(t, o);
  if (o.crack > 0) { const r = rng(11); ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.shadowColor = TPC.green; ctx.shadowBlur = 20;
    for (let k = 0; k < 9 * o.crack; k++) { let px = (r() - 0.5) * 120, py = -150 + (r() - 0.5) * 200; ctx.beginPath(); ctx.moveTo(px, py);
      for (let j = 0; j < 5; j++) { px += (r() - 0.5) * 220; py += (r() - 0.45) * 160; ctx.lineTo(px, py); } ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
// le fantôme vole en éclats : on le redessine découpé en morceaux qui s'écartent
function ghostShards(t, x, y, s, u, o = {}) {
  const r = rng(21), N = 14;
  for (let k = 0; k < N; k++) {
    const cx = (r() - 0.5) * 420, cy = -300 + r() * 700, rad = 110 + r() * 90, a0 = r() * 6.28;
    const dx = cx * (1.5 + r()) * u * 2.2 + (r() - 0.5) * 300 * u, dy = (cy + 150) * 1.2 * u - 500 * u * u * r(), rot = (r() - 0.5) * 4 * u;
    ctx.save(); ctx.translate(x + (cx + dx) * s, y + (cy + dy) * s); ctx.rotate(rot); ctx.translate(-x - cx * s, -y - cy * s);
    ctx.beginPath(); for (let j = 0; j < 5; j++) { const a = a0 + j * 1.256, rr_ = rad * (0.7 + 0.3 * ((j * 7 + k) % 3) / 2); ctx.lineTo(x + (cx + Math.cos(a) * rr_) * s, y + (cy + Math.sin(a) * rr_) * s); } ctx.closePath(); ctx.clip();
    ctx.globalAlpha = 1 - u * 0.9; ghostCap(t, x, y, s, { ...o, glow: 0 }); ctx.restore();
  }
}

// ---------------- effets ----------------
function tpBolt(x0, y0, x1, y1, seed, w = 10, glow = 1, col = '#ffffff') { // éclair zigzag + branches
  const r = rng(seed + 1), pts = [[x0, y0]], n = 9, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let i = 1; i < n; i++) { const u = i / n, off = (r() - 0.5) * L * 0.22; pts.push([x0 + dx * u + nx * off, y0 + dy * u + ny * off]); }
  pts.push([x1, y1]);
  const path = () => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (glow > 0) { ctx.shadowColor = TPC.cyan; ctx.shadowBlur = 40 * glow; path(); ctx.strokeStyle = TPC.cyan; ctx.lineWidth = w * 2.2; ctx.stroke(); }
  ctx.shadowBlur = 0; path(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  for (let b = 0; b < 3; b++) { const p = pts[2 + Math.floor(r() * (n - 3))], a = Math.atan2(dy, dx) + (r() - 0.5) * 2; ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    let q = p; for (let j = 0; j < 3; j++) { q = [q[0] + Math.cos(a + (r() - 0.5)) * L * 0.08, q[1] + Math.sin(a + (r() - 0.5)) * L * 0.08]; ctx.lineTo(q[0], q[1]); }
    ctx.strokeStyle = col; ctx.lineWidth = w * 0.45; ctx.stroke(); }
  ctx.restore();
}
function smear(x, y, r, a0, a1, w, col, glowCol) { // traînée en croissant (coup de faux / de sabre)
  ctx.save(); ctx.translate(x, y);
  const n = 24; ctx.beginPath();
  for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u; ctx.lineTo(Math.cos(a) * (r + w * u), Math.sin(a) * (r + w * u)); }
  for (let i = n; i >= 0; i--) { const u = i / n, a = a0 + (a1 - a0) * u; ctx.lineTo(Math.cos(a) * (r - w * u * 0.2), Math.sin(a) * (r - w * u * 0.2)); }
  ctx.closePath(); if (glowCol) { ctx.shadowColor = glowCol; ctx.shadowBlur = 50; } ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}
function focusLines(cx, cy, t, col = '#111', n = 46, inner = 380) { // lignes de vitesse « manga » vers un point
  const r = rng(Math.floor(t * 15) + 5); ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const a = r() * 6.283, w = 0.012 + r() * 0.02, r0 = inner + r() * 260, r1 = 2200;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1); ctx.lineTo(cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function streaks(t, ang = 0, col = 'rgba(20,20,20,.55)', n = 26) { // traits de vitesse horizontaux
  const r = rng(Math.floor(t * 20) + 3); ctx.save(); ctx.translate(540, 960); ctx.rotate(ang);
  for (let i = 0; i < n; i++) { const y = (r() - 0.5) * 2200, x = (r() - 0.5) * 1600, L = 300 + r() * 700; ctx.fillStyle = col; ctx.fillRect(x - L / 2, y, L, 4 + r() * 10); }
  ctx.restore();
}
function shockRing(x, y, u, col = '#fff', R = 700) { if (u < 0 || u > 1) return; ctx.save(); ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.ellipse(x, y, R * easeOut(u), R * easeOut(u) * 0.55, 0, 0, 6.283); ctx.strokeStyle = col; ctx.lineWidth = 40 * (1 - u) + 4; ctx.stroke(); ctx.restore(); }
function sparksFx(x, y, t, t0, col = '#ffffff', n = 18, spd = 900) {
  const u = (t - t0); if (u < 0 || u > 0.6) return; const r = rng(Math.floor(t0 * 100)); ctx.save(); ctx.globalAlpha = 1 - u / 0.6;
  for (let i = 0; i < n; i++) { const a = r() * 6.283, v = spd * (0.4 + r()), d = v * u, g = 900 * u * u; line(x + Math.cos(a) * d, y + Math.sin(a) * d + g, x + Math.cos(a) * (d + 40), y + Math.sin(a) * (d + 40) + g, col, 6); }
  ctx.restore();
}
function ashFx(x, y, t, t0, dur = 2.2, n = 90) { // cendres vertes qui s'envolent en spirale
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const r = rng(77);
  ctx.save(); for (let i = 0; i < n; i++) { const a = r() * 6.283, rad = 60 + r() * 380, sp = 0.6 + r();
    const aa = a + u * 3 * sp, rr2 = rad * (1 + 1.6 * u), px = x + Math.cos(aa) * rr2, py = y + Math.sin(aa) * rr2 * 0.6 - 700 * u * sp;
    ctx.globalAlpha = (1 - u) * (0.5 + 0.5 * r()); ctx.fillStyle = i % 3 ? TPC.green : '#1b1b1b'; ctx.fillRect(px, py, 10 + 10 * r(), 6 + 8 * r()); }
  ctx.restore();
}
function invertFrame() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
function screenFill(col, a = 1) { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = col; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
function giantWave(t, x, h, curl = 0, col = '#4a4f54') { // vague géante qui se dresse derrière le navire
  ctx.save(); ctx.translate(x, 1160);
  ctx.beginPath(); ctx.moveTo(-1400, 0);
  for (let i = 0; i <= 20; i++) { const u = i / 20, xx = -1400 + u * 2000, yy = -h * Math.pow(Math.sin(u * Math.PI * 0.82), 1.6) + Math.sin(u * 30 + t * 4) * 12; ctx.lineTo(xx, yy); }
  const tipX = 600 + curl * 240, tipY = -h * 0.92;
  ctx.quadraticCurveTo(700, -h * 1.15, tipX, tipY + curl * 120); ctx.quadraticCurveTo(560, -h * 0.75, 680, 0); ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  // écume
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 14; ctx.beginPath();
  for (let i = 10; i <= 20; i++) { const u = i / 20, xx = -1400 + u * 2000, yy = -h * Math.pow(Math.sin(u * Math.PI * 0.82), 1.6); i === 10 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); }
  ctx.quadraticCurveTo(700, -h * 1.15, tipX, tipY + curl * 120); ctx.stroke();
  for (let k = 0; k < 14; k++) { const a = k * 0.45 + t * 3; circle(tipX + Math.cos(a) * 60 - k * 18, tipY + curl * 120 + Math.sin(a) * 40, 10 + (k % 3) * 5, 'rgba(255,255,255,.8)'); }
  ctx.restore();
}
function beam(x0, y0, x1, y1, w, t) { // rayon de la tempête : cœur blanc, halo cyan, liserés de couleur
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(a);
  ctx.shadowColor = TPC.cyan; ctx.shadowBlur = 80; ctx.fillStyle = 'rgba(122,246,255,.55)'; ctx.fillRect(0, -w * 0.9, L, w * 1.8);
  ctx.shadowBlur = 0;
  const r = rng(Math.floor(t * 30));
  [['#ff4a5a', -0.72], ['#6dff8a', -0.55], ['#4aa8ff', 0.62]].forEach(([c, k]) => { ctx.fillStyle = c; ctx.fillRect(0, k * w - 5, L, 10); });
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, -w * 0.45);
  for (let x = 0; x <= L; x += 60) ctx.lineTo(x, -w * 0.45 - r() * 18); for (let x = L; x >= 0; x -= 60) ctx.lineTo(x, w * 0.45 + r() * 18); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let x = 0; x <= L; x += 20) { const yy = Math.sin(x * 0.012 + t * 20 + k * 3.14) * w * 0.8; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 10; ctx.stroke(); }
  ctx.restore();
}
function splinters(x, y, t, t0, n = 14) { const u = t - t0; if (u < 0 || u > 0.9) return; const r = rng(Math.floor(t0 * 50) + 9);
  ctx.save(); ctx.globalAlpha = 1 - u / 0.9; for (let i = 0; i < n; i++) { const a = -Math.PI * r(), v = 500 + r() * 700; ctx.save(); ctx.translate(x + Math.cos(a) * v * u, y + Math.sin(a) * v * u + 1200 * u * u); ctx.rotate(u * 9 * (r() - 0.5)); ctx.fillStyle = '#26282b'; ctx.fillRect(-26, -6, 52, 12); ctx.restore(); } ctx.restore(); }
