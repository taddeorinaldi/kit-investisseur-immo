// ---------- petits outils ----------
function abShake(t, t0, amp, dur = 0.35) { const u = (t - t0) / dur; if (u < 0 || u > 1) return [0, 0]; const k = (1 - u) * amp; return [Math.sin(t * 95) * k, Math.cos(t * 77) * k]; }
function abCam(cx, cy, z, sx = 0, sy = 0) { const hw = ctx.canvas.width / 2, hh = ctx.canvas.height / 2; ctx.setTransform(z, 0, 0, z, hw - cx * z + sx, hh - cy * z + sy); }
function abSky(t, pan = 0, horizon = 1100) {
  const g = ctx.createLinearGradient(0, -400, 0, horizon); g.addColorStop(0, '#5fb4ea'); g.addColorStop(1, '#cbe9fb');
  ctx.fillStyle = g; ctx.fillRect(-800, -800, 2700, horizon + 800);
  [[100, 120, 1.1], [520, 60, 0.8], [900, 220, 1.2], [300, 420, 0.7], [1250, 380, .9]].forEach(([x, y, s], i) => {
    const xx = (((x - pan * (0.6 + i * 0.1) + t * 8) % 1700) + 1700) % 1700 - 300;
    ctx.save(); ctx.translate(xx, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(0, 30, 45, 0, 7); ctx.arc(55, 5, 60, 0, 7); ctx.arc(115, 30, 45, 0, 7); ctx.rect(0, 30, 115, 45);
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  });
}
function abSea(t, horizon = 1100, speed = 40, bottom = 2600) {
  ctx.fillStyle = '#2a9ad4'; ctx.fillRect(-800, horizon, 2700, bottom - horizon);
  ctx.fillStyle = '#58b6e3'; ctx.fillRect(-800, horizon, 2700, 10);
  ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let r = 0; r < 14; r++) {
    const y = horizon + 40 + r * 55, sp = speed * (1 + r * 0.35), off = ((t * sp + r * 70) % 170 + 170) % 170;
    for (let x = -400 - off; x < 1500; x += 170) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 24, y - 10, x + 48, y); ctx.stroke(); }
  }
}
function abShipFlip(x, y, s, t, opts) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); drawShip(0, y, s, t, opts); ctx.restore(); }
function abBulwark(t, y, x0 = -400, x1 = 1500, col = '#8a5527') {
  ctx.fillStyle = col; ctx.fillRect(x0, y, x1 - x0, 2600 - y);
  for (let yy = y + 40; yy < 2600; yy += 60) line(x0, yy, x1, yy, '#6b3f1b', 4);
  rr(x0, y - 26, x1 - x0, 34, 6); fs('#6b3f1b', OUT, 5);
  line(x0, y, x1, y, OUT, 5);
}
function abDeck(t, y) {
  ctx.fillStyle = '#c7955c'; ctx.fillRect(-400, y, 1900, 2600 - y);
  for (let yy = y, i = 0; yy < 2600; yy += 70, i++) { line(-400, yy, 1500, yy, '#9c6c3a', 4); for (let x = -400 + (i % 2) * 140; x < 1500; x += 280) line(x, yy, x, yy + 70, '#9c6c3a', 3); }
  line(-400, y, 1500, y, OUT, 5);
}
function abRail(y) { // garde-corps à balustres
  ctx.fillStyle = '#7a4a22'; ctx.fillRect(-400, y - 150, 1900, 22);
  for (let x = -380; x < 1500; x += 70) { rr(x, y - 130, 18, 130, 6); fs('#9a6a35', OUT, 3); }
  rr(-400, y - 165, 1900, 26, 6); fs('#6b3f1b', OUT, 5);
}
function abSmoke(x, y, t, t0, s = 1, dir = 1) {
  const u = (t - t0) / 1.2; if (u < 0 || u > 1) return;
  ctx.save(); ctx.globalAlpha = 0.85 * (1 - u);
  for (let i = 0; i < 6; i++) { const a = i * 1.1; circle(x + dir * (40 + 90 * u) * s * (0.6 + 0.4 * Math.cos(a)), y - 50 * u * s + Math.sin(a) * 30 * s, (28 + 40 * u) * s * (0.7 + 0.3 * Math.sin(a * 3)), '#e9e9e9', '#9a9a9a', 3); }
  ctx.restore();
}
function abFlash(x, y, t, t0, s = 1) {
  const u = (t - t0) / 0.18; if (u < 0 || u > 1) return;
  const r = (60 + 60 * u) * s, pts = [];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr2 = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr2, y + Math.sin(a) * rr2]); }
  ctx.save(); ctx.globalAlpha = 1 - u * 0.6; poly(pts, '#ffd23b', '#ff7a1a', 6); circle(x, y, r * 0.3, '#fff7c2'); ctx.restore();
}
function abBall(x, y, r = 24, streak = 0, ang = 0) {
  if (streak) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); for (let i = 0; i < 4; i++) line(-r - 20 - i * 6, -r * 0.6 + i * r * 0.4, -r - 20 - streak - i * 15, -r * 0.6 + i * r * 0.4, 'rgba(255,255,255,.9)', 5); ctx.restore(); }
  circle(x, y, r, '#2b2c30', OUT, 4); circle(x - r * 0.3, y - r * 0.35, r * 0.22, '#5d6067');
}
function abSpeedLines(t, n = 14, ang = 0, col = 'rgba(255,255,255,.8)') {
  ctx.save(); ctx.translate(540, 960); ctx.rotate(ang);
  for (let i = 0; i < n; i++) { const y = -900 + (i * 137) % 1800, x = ((t * 2600 + i * 311) % 2400) - 1200; line(x, y, x + 260 + (i % 3) * 120, y, col, 6); }
  ctx.restore();
}
function abBurst(t, cx, cy, c1 = '#ffb22e', c2 = '#ffd76a') {
  ctx.fillStyle = c1; ctx.fillRect(-500, -500, 2100, 2900);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.6); ctx.fillStyle = c2;
  for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2600, i / 18 * Math.PI * 2, (i + 0.5) / 18 * Math.PI * 2); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function abDebris(x, y, t, t0, n = 10, s = 1) {
  const u = t - t0; if (u < 0 || u > 1.4) return;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.15 + 0.7 * i / (n - 1)), v = (500 + (i * 97) % 300) * s;
    const px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 900 * u * u * s;
    ctx.save(); ctx.translate(px, py); ctx.rotate(u * (6 + i)); rr(-22 * s, -6 * s, 44 * s, 12 * s, 3); fs('#a8743a', OUT, 3); ctx.restore();
  }
}
function abSword(x, y, ang, s = 1, col = '#dfe5ea') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rr(-48, -9, 44, 18, 6); fs('#6b3f1b', OUT, 4);
  ctx.beginPath(); ctx.arc(0, 0, 22, -1.3, 1.3); ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(110, -22, 190, -8); ctx.lineTo(205, 4); ctx.quadraticCurveTo(110, 4, 0, 8); ctx.closePath(); fs(col, OUT, 4);
  line(20, -2, 170, -6, 'rgba(255,255,255,.9)', 3);
  ctx.restore();
}
function abSpark(x, y, t, t0, s = 1) {
  const u = (t - t0) / 0.25; if (u < 0 || u > 1) return;
  ctx.save(); ctx.globalAlpha = 1 - u;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; line(x + Math.cos(a) * 20 * s, y + Math.sin(a) * 20 * s, x + Math.cos(a) * (60 + 90 * u) * s, y + Math.sin(a) * (60 + 90 * u) * s, i % 2 ? '#fff6a8' : '#ffd23b', 7); }
  circle(x, y, 26 * s * (1 - u * 0.5), '#ffffff'); ctx.restore();
}
function abHook(x, y, ang, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  line(0, 0, 0, -40, '#7d8388', 9);
  [-1, 0, 1].forEach(k => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(k * 40, 10, k * 34 + (k === 0 ? 0 : 0), k === 0 ? 40 : -16); ctx.strokeStyle = '#7d8388'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke(); });
  circle(0, -44, 8, null, '#7d8388', 5);
  ctx.restore();
}
function abTitle(text, col, x, y, size, t, t0, t1) { if (t < t0 || t > t1 + 0.2) return; const k = backOut(clamp((t - t0) / 0.2, 0, 1)); caption(text, col, x, y, size, k, t > t1 ? 1 - (t - t1) / 0.2 : 1); }
function pz(L, R) { return { L, R, fL: 0, fR: 0, hookR: 0, name: 'x' }; }
const BOB_SWORD = pose => abSword(pose.R[1][0], pose.R[1][1], -1.2, 1.0);

// ---------- le capitaine corsaire ----------
function drawCaptain(t, o) {
  ctx.save(); ctx.translate(o.x, o.y); if (o.rot) ctx.rotate(o.rot); ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
  const sway = o.still ? 0 : Math.sin(t * 2.4) * 3;
  // jambes
  if (o.legs !== 'none') {
    line(-30, 330, -34, 540, '#f2f2f2', 22); line(30, 330, 34, 540, '#f2f2f2', 22);
    line(-30, 330, -34, 540, OUT, 4); rr(-62, 500, 56, 52, 10); fs('#1b1b1b'); rr(6, 500, 56, 52, 10); fs('#1b1b1b');
  }
  ctx.translate(0, sway);
  // manteau bleu
  ctx.beginPath(); ctx.moveTo(-60, -40); ctx.lineTo(60, -40); ctx.lineTo(105, 340); ctx.lineTo(-105, 340); ctx.closePath(); fs('#2a4d9c', OUT, 6);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-60, -40); ctx.lineTo(60, -40); ctx.lineTo(105, 340); ctx.lineTo(-105, 340); ctx.closePath(); ctx.clip();
  line(-50, -40, 90, 330, '#f2f2f2', 16); ctx.restore();
  [40, 110, 180, 250].forEach(y => circle(-14, y, 7, GOLD, OUT, 3));
  rr(-80, -48, 40, 18, 5); fs(GOLD, OUT, 3); rr(40, -48, 40, 18, 5); fs(GOLD, OUT, 3);
  // tête
  circle(0, -140, 95, SKIN, OUT, 6);
  const mood = o.mood || 'normal';
  const er = mood === 'shock' ? 15 : 10;
  if (mood === 'shock') { circle(-32, -160, 22, '#fff', OUT, 4); circle(32, -160, 22, '#fff', OUT, 4); }
  circle(-32, -160, er, OUT); circle(32, -160, er, OUT);
  const bdy = mood === 'angry' ? 1 : mood === 'shock' ? -1 : mood === 'sad' ? -0.6 : 0;
  line(-58, -192 - bdy * 8, -14, -188 + bdy * 10, OUT, 7); line(58, -192 - bdy * 8, 14, -188 + bdy * 10, OUT, 7);
  // moustache en crocs
  ctx.beginPath(); ctx.moveTo(0, -118); ctx.bezierCurveTo(-40, -132, -70, -110, -78, -128); ctx.bezierCurveTo(-70, -96, -30, -96, 0, -108);
  ctx.bezierCurveTo(30, -96, 70, -96, 78, -128); ctx.bezierCurveTo(70, -110, 40, -132, 0, -118); fs('#2b1b10', OUT, 3);
  if (o.m > 0.1) ellipse(0, -82, 22, 8 + 20 * o.m, 0, '#6a0f14', OUT, 3);
  else if (mood === 'sad' || mood === 'shock') ellipse(0, -80, 10, 12, 0, '#6a0f14', OUT, 3);
  else line(-16, -82, 16, -82, OUT, 5);
  if (mood === 'sad') ellipse(78, -190, 8, 13, 0, '#7cc8f2', OUT, 3);
  // bicorne
  if (o.hat !== false) drawBicorne();
  ctx.restore();
  // bras (dans le repère du capitaine)
  ctx.save(); ctx.translate(o.x, o.y + sway * o.s); ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
  const A = o.arms || { L: [[-110, 90], [-120, 200]], R: [[110, 90], [120, 200]] };
  [['L', [-55, -20]], ['R', [55, -20]]].forEach(([k, sh]) => {
    const [e, h] = A[k]; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.quadraticCurveTo(e[0], e[1], h[0], h[1]); ctx.strokeStyle = OUT; ctx.lineWidth = 10; ctx.stroke();
    circle(h[0], h[1], 21, SKIN, OUT, 5);
  });
  if (o.sword) abSword(A.R[1][0], A.R[1][1], o.swordAng || -1.0, 1.0);
  if (o.hanky) { const h = A.R[1]; ctx.save(); ctx.translate(h[0], h[1] - 20); ctx.rotate(Math.sin(t * 16) * 0.3); poly([[0, 0], [70, -20], [80, 40], [10, 50]], '#ffffff', OUT, 4); ctx.restore(); }
  ctx.restore();
}
function drawBicorne() {
  ctx.beginPath(); ctx.ellipse(0, -228, 150, 62, 0, Math.PI, 0); ctx.closePath(); fs('#151515', GOLD, 6);
  circle(0, -252, 16, '#f4f4f4', OUT, 3);
}
// ---------- matelots corsaires ----------
function drawSailor(t, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const b = Math.sin(t * 9 + x) * (o.panic ? 8 : 2);
  line(-18, 150, -22, 260, OUT, 9); line(18, 150, 22, 260, OUT, 9);
  rr(-45, 0, 90, 160, 14); fs('#ffffff', OUT, 5);
  ctx.save(); rr(-45, 0, 90, 160, 14); ctx.clip(); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#2453b8'; ctx.fillRect(-45, 10 + i * 26, 90, 11); } ctx.restore();
  rr(-45, 0, 90, 160, 14); fs(null, OUT, 5);
  circle(0, -45 + b, 50, SKIN, OUT, 5);
  ctx.beginPath(); ctx.arc(0, -55 + b, 52, Math.PI, 0); ctx.closePath(); fs('#2453b8', OUT, 4); circle(0, -108 + b, 9, '#f4f4f4', OUT, 3);
  circle(-16, -42 + b, 6, OUT); circle(16, -42 + b, 6, OUT);
  if (o.panic) ellipse(0, -18 + b, 10, 13, 0, '#6a0f14', OUT, 3); else line(-12, -20 + b, 12, -20 + b, OUT, 4);
  if (o.fight && o.hand) { line(-40, 20, -70, 110, OUT, 9); circle(-70, 110, 15, SKIN, OUT, 4); line(40, 20, o.hand[0], o.hand[1], OUT, 9); abSword(o.hand[0], o.hand[1], o.swAng, 0.8); circle(o.hand[0], o.hand[1], 15, SKIN, OUT, 4); }
  else if (o.fight) { const ph = Math.sin(t * 9 + (o.phase || 0)); line(-40, 20, -70, 110, OUT, 9); circle(-70, 110, 15, SKIN, OUT, 4);
    const hx = 95 + ph * 20, hy = 10 - ph * 40; line(40, 20, hx, hy, OUT, 9); abSword(hx, hy, -0.4 + ph * 0.5, 0.8); circle(hx, hy, 15, SKIN, OUT, 4); }
  else if (o.up) { line(-40, 20, -80, -80 + b, OUT, 9); line(40, 20, 80, -80 + b, OUT, 9); circle(-80, -80 + b, 15, SKIN, OUT, 4); circle(80, -80 + b, 15, SKIN, OUT, 4); }
  else { line(-40, 20, -70, 110, OUT, 9); line(40, 20, 70, 110, OUT, 9); circle(-70, 110, 15, SKIN, OUT, 4); circle(70, 110, 15, SKIN, OUT, 4); }
  ctx.restore();
}
// ---------- Coco en vol ----------
function abCoco(t, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const f = Math.sin(t * 40) * 0.8;
  poly([[30, 10], [110, 40], [100, -5]], '#2457c5', OUT, 4);
  ctx.save(); ctx.rotate(-0.3 + f); ellipse(10, -50, 22, 60, 0.2, '#e22a2a', OUT, 4); ctx.restore();
  ellipse(0, 0, 55, 34, 0, '#2ea84e', OUT, 5);
  circle(-50, -18, 30, '#2ea84e', OUT, 5);
  poly([[-74, -26], [-108, -10], [-74, 0]], '#f6c21c', OUT, 4);
  circle(-52, -26, 7, OUT); circle(-50, -28, 2.5, '#fff');
  ctx.save(); ctx.rotate(0.4 - f); ellipse(10, 40, 22, 55, -0.3, '#e22a2a', OUT, 4); ctx.restore();
  ctx.restore();
}
// ---------- coffre ----------
function abChest(t, x, y, s, open, glow) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow > 0) {
    ctx.save(); ctx.globalAlpha = glow; ctx.translate(0, -60); ctx.rotate(t * 0.8);
    for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 520, i / 12 * Math.PI * 2, (i + 0.4) / 12 * Math.PI * 2); ctx.closePath(); ctx.fillStyle = 'rgba(255,226,110,.55)'; ctx.fill(); }
    ctx.restore();
  }
  rr(-190, -60, 380, 200, 14); fs('#8a5527', OUT, 7);
  [-120, 120].forEach(bx => { ctx.fillStyle = GOLD; ctx.fillRect(bx - 14, -60, 28, 200); });
  rr(-190, -60, 380, 200, 14); fs(null, OUT, 7);
  if (open > 0) {
    // pièces + fromage
    for (let i = 0; i < 14; i++) circle(-150 + (i * 23) % 300, -70 - (i % 3) * 18, 22, '#f3c63c', '#b8860b', 3);
    const ch = clamp(open * 1.6 - 0.6, 0, 1);
    if (ch > 0) { ctx.save(); ctx.translate(20, -100 - 70 * backOut(ch)); poly([[-110, 30], [110, 30], [90, -60]], '#ffd84a', OUT, 6); [[-30, 10, 12], [30, -5, 9], [70, 15, 8], [-60, 20, 7]].forEach(([a, b, r]) => circle(a, b, r, '#e3b52f')); ctx.restore(); }
  }
  ctx.save(); ctx.translate(0, -60); ctx.rotate(-1.9 * open);
  rr(-190, -90, 380, 90, 30); fs('#9a6430', OUT, 7); [-120, 120].forEach(bx => { ctx.fillStyle = GOLD; ctx.fillRect(bx - 14, -88, 28, 86); });
  ctx.restore();
  rr(-22, -40, 44, 50, 6); fs(GOLD, OUT, 4);
  ctx.restore();
}

