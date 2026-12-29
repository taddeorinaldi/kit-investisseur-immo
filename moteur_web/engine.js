// ================= Histoires de Bob – moteur 2D =================
// Un épisode définit window.EP avant de charger ce fichier (voir planche.html / drapeau.html).
const W = (window.EP && window.EP.W) || 1080, H = (window.EP && window.EP.H) || 1920, FPS = 30;   // 9:16 par défaut, 16:9 si EP.W/EP.H
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const OUT = '#1b1b1b', SKIN = '#f7ecdc', GOLD = '#e0ad2e', WOOD = '#7a4a22', WOOD_D = '#4e2d12';
const Y1 = '#FFD93B', GR = '#7CE36A', RD = '#FF4B4B', WH = '#FFFFFF';
window.MOUTH = window.MOUTH || [];
const EP = window.EP;
window.TOTAL = EP.total;

// ---------------- helpers ----------------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; };
const easeOut = t => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
const backOut = t => { t = clamp(t, 0, 1); const c1 = 1.9, c3 = c1 + 1; return 1 + c3*Math.pow(t-1,3) + c1*Math.pow(t-1,2); };
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x+r, y); ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r); ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r); ctx.closePath(); }
function fs(fill, stroke, lw) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 6; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); } }
function circle(x, y, r, fill, stroke, lw) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); fs(fill, stroke, lw); }
function ellipse(x, y, rx, ry, rot, fill, stroke, lw) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot||0, 0, Math.PI*2); fs(fill, stroke, lw); }
function line(x1, y1, x2, y2, col, lw) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke(); }
function poly(pts, fill, stroke, lw) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); fs(fill, stroke, lw); }
// visibility envelope: 0 before a, ramps in, 1 until b, fades out. a <= 0 means "visible from the very first frame".
function vis(t, a, b, fin = .25, fout = .25) {
  if (a <= 0 && t <= b) return 1;
  if (t < a || t > b + fout) return 0; if (t < a + fin) return (t - a) / fin; if (t > b) return 1 - (t - b) / fout; return 1;
}
function popScale(t, a) { return backOut(clamp((t - a) / 0.35, 0, 1)); }

// ---------------- camera ----------------
const CAMS = { wide: { x: 540, y: 960, z: 1.0 }, close: { x: 540, y: 790, z: 1.5 } };
function sceneIdx(ts) { const S = EP.scenes; let i = 0; while (i + 1 < S.length && ts >= S[i+1].a) i++; return i; }
function camAt(ts) {
  const S = EP.scenes, i = sceneIdx(ts), s = S[i], c = CAMS[s.cam];
  const end = (S[i+1] || { a: EP.total - (EP.off || 0) }).a;
  const prog = clamp((ts - s.a) / (end - s.a), 0, 1);
  let z = c.z * (1 + 0.035 * prog);
  const k = clamp((ts - s.a) / 0.22, 0, 1);
  if (i > 0) z *= 1 + 0.06 * (1 - easeOut(k));
  return { x: c.x, y: c.y, z, idx: i };
}

// ---------------- decor ----------------
function drawSky(t) {
  const g = ctx.createLinearGradient(0, 0, 0, 900);
  g.addColorStop(0, '#6fbdee'); g.addColorStop(1, '#c9e9fb');
  ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, 1500);
  [[140, 80, 1.0], [470, 60, 0.8], [880, 140, 1.1], [260, 330, 0.75], [1150, 300, .9]].forEach(([x, y, s], i) => {
    const xx = ((x + t * (6 + i * 2)) % 1500) - 200;
    ctx.save(); ctx.translate(xx, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(0, 30, 45, 0, Math.PI*2); ctx.arc(55, 5, 60, 0, Math.PI*2); ctx.arc(115, 30, 45, 0, Math.PI*2); ctx.rect(0, 30, 115, 45);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
  });
}
function drawSea(t) {
  ctx.fillStyle = '#2a9ad4'; ctx.fillRect(-600, 900, W + 1200, 300);
  ctx.fillStyle = '#58b6e3'; ctx.fillRect(-600, 900, W + 1200, 10);
  ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let r = 0; r < 4; r++) {
    const y = 945 + r * 48, off = (t * (18 + r * 6) + r * 70) % 160;
    for (let x = -200 + off - 160; x < W + 200; x += 160) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 22, y - 9, x + 44, y); ctx.stroke(); }
  }
}
// flag drawing used on ships: 'pirate' | 'nl' | 'innocent' | 'red'
function smallFlag(fx, fy, kind) {
  if (kind === 'pirate') { ctx.fillStyle = '#151515'; ctx.fillRect(fx, fy - 2, 34, 24); circle(fx + 17, fy + 8, 5, '#fff'); line(fx + 9, fy + 18, fx + 25, fy + 12, '#fff', 2.5); line(fx + 9, fy + 12, fx + 25, fy + 18, '#fff', 2.5); }
  else if (kind === 'corsair') { ctx.fillStyle = '#f4f4f4'; ctx.fillRect(fx, fy - 2, 40, 27); ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.strokeRect(fx, fy - 2, 40, 27); ctx.save(); ctx.translate(fx + 20, fy + 11); ctx.scale(0.22, 0.22); anchorIcon(); ctx.restore(); }
  else if (kind === 'red') { ctx.fillStyle = '#c8202e'; ctx.fillRect(fx, fy - 2, 36, 25); }
  else if (kind === 'innocent') { ctx.fillStyle = '#fff'; ctx.fillRect(fx, fy - 2, 40, 27); ctx.fillStyle = '#2d6fd0'; ctx.fillRect(fx, fy + 3, 40, 5); ctx.fillRect(fx, fy + 15, 40, 5); ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.strokeRect(fx, fy - 2, 40, 27); }
  else { ctx.fillStyle = '#c8202e'; ctx.fillRect(fx, fy - 2, 40, 9); ctx.fillStyle = '#fff'; ctx.fillRect(fx, fy + 7, 40, 9); ctx.fillStyle = '#20449a'; ctx.fillRect(fx, fy + 16, 40, 9); ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.strokeRect(fx, fy - 2, 40, 27); }
}
function drawShip(x, y, s, t, opts = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.6) * 3); ctx.rotate(Math.sin(t * 1.3) * 0.012); ctx.scale(s, s);
  [[90, -175], [195, -190], [290, -150]].forEach(([mx, top]) => line(mx, 0, mx, top, WOOD_D, 6));
  const sail = (cx, top, w, h) => { ctx.beginPath(); ctx.moveTo(cx - w/2, top); ctx.quadraticCurveTo(cx, top + 10, cx + w/2, top); ctx.quadraticCurveTo(cx + w/2 + 8, top + h/2, cx + w/2 - 4, top + h); ctx.lineTo(cx - w/2 + 4, top + h); ctx.quadraticCurveTo(cx - w/2 - 8, top + h/2, cx - w/2, top); fs('#f4ead2', '#8c7d5c', 3); };
  sail(90, -160, 86, 62); sail(90, -92, 100, 70); sail(195, -175, 96, 66); sail(195, -103, 112, 76); sail(290, -135, 70, 50); sail(290, -80, 82, 56);
  poly([[20, -20], [-25, -95], [90, -30]], '#f4ead2', '#8c7d5c', 3);
  const fl = opts.flag || 'pirate';
  [[195, -190], [90, -175]].forEach(([fx, fy]) => smallFlag(fx, fy, fl));
  ctx.beginPath(); ctx.moveTo(-10, -18); ctx.lineTo(372, -18); ctx.lineTo(352, 38); ctx.quadraticCurveTo(180, 52, 20, 38); ctx.closePath();
  fs('#8a5527', OUT, 4);
  ctx.fillStyle = '#6b3f1b'; ctx.fillRect(-4, 8, 366, 6);
  rr(300, -48, 64, 32, 4); fs('#8a5527', OUT, 4);
  for (let i = 0; i < 3; i++) { rr(310 + i * 18, -40, 10, 14, 2); fs('#f3c64d'); }
  if (opts.label) { ctx.fillStyle = '#f3c64d'; ctx.font = '700 17px SignSC'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(opts.label, 18, 2); }
  ctx.restore();
}
function bricks(x, y, w, h, bh, bw) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let r = 0, yy = y; yy < y + h; r++, yy += bh) {
    line(x, yy, x + w, yy, '#a7a39b', 3);
    for (let xx = x + (r % 2 ? bw / 2 : 0); xx < x + w; xx += bw) line(xx, yy, xx, yy + bh, '#a7a39b', 3);
  }
  ctx.restore();
}
function drawTower(ts) {
  const x0 = 800;
  ctx.fillStyle = '#c9c5bd'; ctx.fillRect(x0, 290, 400, 1000);
  [[x0, 225, 95], [x0 + 150, 225, 95], [x0 + 300, 225, 95]].forEach(([x, y, w]) => { ctx.fillStyle = '#c9c5bd'; ctx.fillRect(x, y, w, 70); ctx.strokeStyle = '#8b877f'; ctx.lineWidth = 5; ctx.strokeRect(x, y, w, 70); });
  bricks(x0, 290, 400, 1000, 60, 120);
  ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, 290); ctx.lineTo(x0, 1290); ctx.stroke();
}
function drawGuardHead(ts) {
  const g = EP.guard ? EP.guard(ts) : 0; if (g <= 0) return;
  ctx.save(); ctx.translate(380, 1120 - 105 * easeOut(g));
  circle(0, 0, 42, SKIN, OUT, 5);
  ctx.beginPath(); ctx.arc(0, -6, 46, Math.PI, 0); ctx.closePath(); fs('#9aa1a8', OUT, 5);
  rr(-54, -10, 108, 12, 5); fs('#9aa1a8', OUT, 4);
  ellipse(-14, 10, 7, 9, 0, '#fff', OUT, 3); ellipse(14, 10, 7, 9, 0, '#fff', OUT, 3);
  circle(-13, 12, 3.5, OUT); circle(15, 12, 3.5, OUT);
  ellipse(1, 30, 7, 9, 0, '#6a0f14');
  ctx.restore();
}
function drawGuardHands(ts) {
  const g = EP.guard ? EP.guard(ts) : 0; if (g < 0.4) return;
  [[332, 1060], [428, 1060]].forEach(([x, y]) => { ellipse(x, y, 20, 14, 0, SKIN, OUT, 4); });
}
function drawWall() {
  for (let x = -150; x < 820; x += 230) { ctx.fillStyle = '#c9c5bd'; ctx.fillRect(x, 1058, 140, 85); ctx.strokeStyle = '#3c3a36'; ctx.lineWidth = 6; ctx.strokeRect(x, 1058, 140, 85); }
  ctx.fillStyle = '#c9c5bd'; ctx.fillRect(-600, 1140, 1400, 152);
  bricks(-600, 1140, 1400, 152, 50, 110);
  line(-600, 1140, 800, 1140, '#3c3a36', 6);
}
function drawFloor() {
  ctx.fillStyle = '#d8d0c2'; ctx.fillRect(-600, 1290, W + 1200, 1000);
  for (let r = 0, y = 1290; y < 2300; r++, y += 95) {
    line(-600, y, W + 600, y, '#bdb4a5', 3);
    for (let x = -600 + (r % 2 ? 90 : 0); x < W + 600; x += 180) line(x, y, x, y + 95, '#bdb4a5', 3);
  }
  line(-600, 1290, W + 600, 1290, '#3c3a36', 5);
}
// big waving flag: kind 'fort' (blue castle) | 'jolly' | 'red' | 'wynn' | 'innocent'
function wavingFlag(fx, fy, fw, fh, t, kind) {
  const wave = u => Math.sin(t * 4 + u * 5) * 8 * u;
  ctx.beginPath(); ctx.moveTo(fx, fy);
  for (let i = 0; i <= 10; i++) { const u = i / 10; ctx.lineTo(fx + fw * u, fy + wave(u)); }
  for (let i = 10; i >= 0; i--) { const u = i / 10; ctx.lineTo(fx + fw * u, fy + fh + wave(u)); }
  ctx.closePath();
  const col = { fort: '#2453b8', jolly: '#151515', wynn: '#151515', red: '#c8202e', innocent: '#ffffff', corsair: '#f4f4f4' }[kind];
  fs(col, OUT, 3);
  const cx = fx + fw * 0.48, cy = fy + fh * 0.5 + wave(0.48) * 0.5, sc = fh / 135;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
  if (kind === 'fort') {
    ctx.fillStyle = '#f3c63c'; ctx.fillRect(-28, -18, 56, 44);
    ctx.fillRect(-28, -30, 12, 14); ctx.fillRect(-6, -30, 12, 14); ctx.fillRect(16, -30, 12, 14);
    ctx.fillStyle = '#2453b8'; ctx.fillRect(-8, 6, 16, 20);
  } else if (kind === 'jolly' || kind === 'wynn') {
    const dx = kind === 'wynn' ? -30 : 0;
    ctx.save(); ctx.translate(dx, 0);
    line(-42, -34, 42, 38, '#f4f4f4', 13); line(42, -34, -42, 38, '#f4f4f4', 13);
    [[-42, -34], [42, 38], [42, -34], [-42, 38]].forEach(([x, y]) => { circle(x + (x < 0 ? -4 : 4), y - 5, 8, '#f4f4f4'); circle(x + (x < 0 ? 4 : -4), y + 5, 8, '#f4f4f4'); });
    ellipse(0, -8, 30, 27, 0, '#f4f4f4'); rr(-16, 8, 32, 18, 5); fs('#f4f4f4');
    circle(-11, -10, 8, '#151515'); circle(11, -10, 8, '#151515'); poly([[0, 0], [-4, 7], [4, 7]], '#151515');
    ctx.restore();
    if (kind === 'wynn') { // hourglass
      ctx.save(); ctx.translate(58, 0);
      rr(-24, -42, 48, 9, 2); fs('#f4f4f4'); rr(-24, 33, 48, 9, 2); fs('#f4f4f4');
      poly([[-18, -33], [18, -33], [3, 0], [18, 33], [-18, 33], [-3, 0]], '#f4f4f4');
      ctx.restore();
    }
  } else if (kind === 'corsair') {
    anchorIcon();
  } else if (kind === 'innocent') {
    ctx.fillStyle = '#2d6fd0'; ctx.fillRect(-fw / sc * 0.48, -38, fw / sc, 20); ctx.fillRect(-fw / sc * 0.48, 18, fw / sc, 20);
  }
  ctx.restore();
}
function anchorIcon() { // ancre bleue (drapeau corsaire imaginaire)
  ctx.strokeStyle = '#2453b8'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-24, -22); ctx.lineTo(24, -22); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 4, 38, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -52, 11, 0, Math.PI * 2); ctx.stroke();
}
function drawFlagPole(t, ts) {
  line(862, 600, 862, 1625, '#7a5128', 12);
  circle(862, 597, 13, GOLD, OUT, 4);
  rr(822, 1615, 82, 22, 3); fs('#8f8a80', OUT, 4);
  // EP.poleFlag(ts) -> { kind, lower: 0..1 } ; flag can be lowered/raised to swap
  const pf = EP.poleFlag ? EP.poleFlag(ts) : { kind: 'fort', lower: 0 };
  const y = 625 + pf.lower * 520;
  wavingFlag(870, y, 200, 135, t, pf.kind);
}
function drawCannon() {
  rr(110, 1535, 270, 75, 6); fs('#8a5527', OUT, 6);
  ctx.save(); ctx.translate(95, 1510); ctx.rotate(-0.2);
  rr(0, -38, 360, 76, 30); fs('#3d3f44', OUT, 6);
  ellipse(360, 0, 22, 40, 0, '#3d3f44', OUT, 6); ellipse(362, 0, 11, 22, 0, '#121212');
  ctx.restore();
  [[170, 1625], [330, 1625]].forEach(([x, y]) => { circle(x, y, 52, '#8a5527', OUT, 6); circle(x, y, 13, '#3d3f44'); });
  [[505, 1660], [560, 1665], [532, 1612], [62, 1735]].forEach(([x, y]) => { circle(x, y, 35, '#2b2c30', OUT, 4); circle(x - 10, y - 12, 7, '#55575d'); });
}
function drawSign(ts, t) {
  const S = EP.scenes, idx = sceneIdx(ts), s = S[idx];
  let lastChange = -99;
  for (let i = 1; i <= idx; i++) if (S[i].title !== S[i-1].title || S[i].sub !== S[i-1].sub) lastChange = S[i].a;
  const dt = ts - lastChange;
  const ang = lastChange > -99 ? Math.sin(dt * 9) * Math.exp(-dt * 3.2) * 0.09 : Math.sin(t * 1.2) * 0.006;
  rr(170, 188, 960, 26, 4); fs('#6e4420', OUT, 5);
  ctx.save(); ctx.translate(540, 214); ctx.rotate(ang);
  line(-200, 0, -200, 30, '#3b2a1a', 5); line(200, 0, 200, 30, '#3b2a1a', 5);
  ctx.font = '900 80px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = Math.min(720, Math.max(480, ctx.measureText(s.title).width + 110));
  rr(-tw/2, 28, tw, 120, 6); fs('#6b3f1d', OUT, 6);
  rr(-tw/2 + 12, 40, tw - 24, 96, 3); fs(null, '#c9962f', 5);
  ctx.fillStyle = '#f7ead2'; ctx.fillText(s.title, 0, 92, tw - 60);
  line(-170, 148, -170, 196, '#3b2a1a', 4); line(170, 148, 170, 196, '#3b2a1a', 4);
  ctx.font = '700 40px SignSC';
  const sw = Math.min(720, Math.max(400, ctx.measureText(s.sub).width + 70));
  rr(-sw/2, 196, sw, 70, 4); fs('#f4ead6', OUT, 5);
  ctx.fillStyle = '#2a2a2a'; ctx.fillText(s.sub, 0, 233, sw - 40);
  ctx.restore();
}
function drawSplash(t, x, y, a, s = 1) {
  const u = (t - a) / 0.9; if (u < 0 || u > 1) return;
  ctx.save(); ctx.globalAlpha = 1 - u;
  ellipse(x, y, (40 + 90 * u) * s, (10 + 22 * u) * s, 0, null, '#ffffff', 6);
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI * (0.1 + 0.8 * i / 8), v = 220 * s;
    circle(x + Math.cos(ang) * v * u * 0.9, y + Math.sin(ang) * v * u + 380 * s * u * u, (11 - 6 * u) * s, '#ffffff');
  }
  ctx.restore();
}

// ---------------- Bob ----------------
const P = {
  rest:      { L: [[-105, 95], [-122, 205]], R: [[105, 95], [122, 205]] },
  hips:      { L: [[-150, 85], [-82, 190]], R: [[150, 85], [82, 190]] },
  up:        { L: [[-140, -125], [-190, -265]], R: [[140, -125], [190, -265]] },
  wave:      { L: [[-105, 95], [-122, 205]], R: [[150, -110], [200, -250]], waveR: 1 },
  pointL:    { L: [[-175, 20], [-310, 0]], R: [[105, 95], [122, 205]], fL: 1 },
  pointUpL:  { L: [[-165, -60], [-300, -150]], R: [[105, 95], [122, 205]], fL: 1 },
  pointUp:   { L: [[-150, -95], [-245, -235]], R: [[105, 95], [122, 205]], fL: 1 },
  pointDown: { L: [[-170, 60], [-300, 135]], R: [[105, 95], [122, 205]], fL: 1 },
  pointFlag: { L: [[-105, 95], [-122, 205]], R: [[160, -40], [215, -170]], fR: 1 },
  explain:   { L: [[-150, 70], [-235, 20]], R: [[150, 70], [235, 20]] },
  hat:       { L: [[-105, 95], [-122, 205]], R: [[165, -70], [118, -222]] },
  belly:     { L: [[-120, 70], [-35, 150]], R: [[120, 70], [35, 160]] },
  throwBack: { L: [[-110, 60], [-60, 160]], R: [[105, 95], [122, 205]] },
  throw:     { L: [[-170, -70], [-280, -180]], R: [[105, 95], [122, 205]] },
  whip:      { L: [[-120, -90], [-80, -230]], R: [[105, 95], [122, 205]] },
  shrug:     { L: [[-135, 50], [-215, -25]], R: [[135, 50], [215, -25]] },
  hook:      { L: [[-175, 20], [-310, 0]], R: [[150, 20], [200, -100]], fL: 1, hookR: 1 },
  pointViewer: { L: [[-105, 95], [-122, 205]], R: [[150, 40], [235, 70]], fR: 1 },
  nervous:   { L: [[-110, 40], [-30, 60]], R: [[110, 40], [30, 70]] },
};
function poseAt(ts) {
  const PS = EP.poses; let i = 0; while (i + 1 < PS.length && ts >= PS[i+1][0]) i++;
  const cur = P[PS[i][1]], prev = i > 0 ? P[PS[i-1][1]] : cur;
  const k = ease((ts - PS[i][0]) / 0.22);
  const mix = (a, b) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const o = {
    L: [mix(prev.L[0], cur.L[0]), mix(prev.L[1], cur.L[1])],
    R: [mix(prev.R[0], cur.R[0]), mix(prev.R[1], cur.R[1])],
    fL: lerp(prev.fL || 0, cur.fL || 0, k), fR: lerp(prev.fR || 0, cur.fR || 0, k),
    hookR: (k > .5 ? cur.hookR : prev.hookR) || 0, name: PS[i][1],
  };
  if (cur.waveR) { const w = Math.sin(ts * 14) * 30 * k; o.R[1] = [o.R[1][0] + w, o.R[1][1] + Math.abs(w) * 0.2]; }
  return o;
}
function moodAt(ts) { let m = 'normal'; for (const [tt, mm] of EP.moods) if (ts >= tt) m = mm; return m; }
function shapeAt(t) {
  const S = window.MSHAPE; if (!S || !S.length) return 'A';
  return S[Math.min(Math.round(t * FPS), S.length - 1)] || 'A';
}
function mouthAt(t) {
  const M = window.MOUTH; if (!M.length) return 0;
  const f = t * FPS, i = Math.floor(f), u = f - i;
  return lerp(M[Math.min(i, M.length - 1)] || 0, M[Math.min(i + 1, M.length - 1)] || 0, u);
}
function drawArm(sh, el, hd, finger, hook) {
  ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.quadraticCurveTo(el[0], el[1], hd[0], hd[1]);
  ctx.strokeStyle = OUT; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke();
  if (hook) {
    ctx.save(); ctx.translate(hd[0], hd[1]);
    ctx.beginPath(); ctx.arc(0, -38, 22, Math.PI * 0.5, Math.PI * 1.85, false); ctx.strokeStyle = '#9aa1a8'; ctx.lineWidth = 9; ctx.stroke();
    rr(-16, -6, 32, 22, 5); fs('#3d3f44', OUT, 4);
    ctx.restore(); return;
  }
  if (finger > 0.05) {
    const ang = Math.atan2(hd[1] - el[1], hd[0] - el[0]);
    ctx.save(); ctx.translate(hd[0], hd[1]); ctx.rotate(ang);
    rr(4, -8, 42 * finger, 16, 8); fs(SKIN, OUT, 5);
    ctx.restore();
  }
  circle(hd[0], hd[1], 23, SKIN, OUT, 5);
}
function drawParrot(t) {
  const bob = Math.sin(t * 3.1) * 2, flap = (Math.sin(t * 0.9) > 0.97) ? Math.sin(t * 40) * 0.5 : 0;
  ctx.save(); ctx.translate(-72, -40 + bob);
  poly([[-8, 30], [-30, 105], [10, 95]], '#2457c5', OUT, 4);
  ellipse(0, 0, 33, 46, 0.1, '#2ea84e', OUT, 5);
  ctx.save(); ctx.translate(-14, 12); ctx.rotate(-0.25 + flap); ellipse(0, 0, 19, 30, 0, '#e22a2a', OUT, 4); ctx.restore();
  circle(8, -55, 30, '#2ea84e', OUT, 5);
  poly([[-14, -64], [-44, -52], [-14, -42]], '#f6c21c', OUT, 4);
  circle(10, -62, 6, OUT); circle(12, -64, 2, '#fff');
  ctx.restore();
}
function drawBob(t, ts) {
  drawBobFigure(t, { x: 620, y: 1005 - (EP.bobHop ? EP.bobHop(ts) : 0), s: 1.1, pose: poseAt(ts), mood: moodAt(ts),
    extra: pose => { if (EP.bobExtra) EP.bobExtra(ts, pose); } });
}
// tricorne seul (coordonnées locales de Bob) – réutilisable quand le chapeau s'envole
function drawHatShape() {
  ctx.beginPath(); ctx.moveTo(-158, -200); ctx.lineTo(-122, -305); ctx.quadraticCurveTo(-60, -278, 0, -292); ctx.quadraticCurveTo(60, -280, 128, -310); ctx.lineTo(160, -200); ctx.quadraticCurveTo(0, -178, -158, -200); ctx.closePath();
  fs('#141414', '#d4a437', 7);
  ellipse(0, -240, 25, 20, 0, '#ffffff'); circle(-9, -242, 5.5, '#141414'); circle(9, -242, 5.5, '#141414'); line(-6, -228, 6, -228, '#141414', 2.5);
}
// Bob complet, placé librement : o = { x, y, s, pose, mood, m, shape, flip, hat, legs: 'stand'|'run'|'swing', step, extra }
function drawBobFigure(t, o) {
  const m = clamp(o.m !== undefined ? o.m : mouthAt(t), 0, 1);
  const pose = o.pose, mood = o.mood || 'normal';
  const laughing = pose.name === 'belly', shaking = pose.name === 'nervous';
  const sway = (o.still ? 0 : Math.sin(t * 2.2) * 3) + m * 5 + (laughing ? Math.sin(t * 38) * 4 : 0) + (shaking ? Math.sin(t * 50) * 2 : 0);
  ctx.save();
  ctx.translate(o.x, o.y); if (o.rot) ctx.rotate(o.rot); ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
  const legs = o.legs || 'stand', st = o.step || 0;
  if (legs === 'none') { /* jambes dessinées à part (duel) */ }
  else if (legs === 'run') {
    line(-30, 355, -30 - 70 * st, 545, OUT, 11); ellipse(-20 - 70 * st, 552, 40, 14, 0, OUT);
    poly([[26, 355], [58, 355], [51 + 70 * st, 545], [35 + 70 * st, 545]], '#a8743a', OUT, 5);
  } else if (legs === 'swing') {
    line(-30, 355, 40, 520, OUT, 11); ellipse(55, 528, 40, 14, 0.5, OUT);
    poly([[26, 355], [58, 355], [120, 500], [104, 510]], '#a8743a', OUT, 5);
  } else {
    line(-38, 355, -40, 562, OUT, 11);
    ellipse(-28, 568, 40, 14, 0, OUT);
    poly([[26, 355], [58, 355], [51, 560], [35, 560]], '#a8743a', OUT, 5);
    ellipse(43, 561, 10, 6, 0, '#7d5226', OUT, 3);
  }
  ctx.translate(0, sway * 0.5);
  const coat = () => { ctx.beginPath(); ctx.moveTo(-64, -42); ctx.lineTo(64, -42); ctx.lineTo(120, 360); ctx.lineTo(-120, 360); ctx.closePath(); };
  coat(); fs('#a3222b', OUT, 6);
  ctx.save(); coat(); ctx.clip();
  line(-52, -36, 104, 350, '#5d3a1d', 17); line(52, -36, -104, 350, '#5d3a1d', 17);
  ctx.restore();
  rr(-18, 74, 36, 36, 3); fs(GOLD, OUT, 4); rr(-8, 84, 16, 16, 2); fs('#a3222b');
  circle(38, 30, 8, GOLD, OUT, 3); circle(42, 250, 8, GOLD, OUT, 3);
  const shL = [-58, -22], shR = [58, -22];
  ctx.save(); ctx.translate(0, sway * 0.3 + (laughing ? Math.sin(t * 38) * 2 : 0));
  circle(0, -150, 110, SKIN, OUT, 6);
  ctx.beginPath(); ctx.moveTo(-108, -138);
  ctx.bezierCurveTo(-112, -40, -55, 12, 0, 12); ctx.bezierCurveTo(55, 12, 112, -40, 108, -138);
  ctx.quadraticCurveTo(50, -112, 0, -118); ctx.quadraticCurveTo(-50, -112, -108, -138); ctx.closePath();
  fs('#161616', OUT, 4);
  if (m > 0.08) {
    const shp = o.shape || shapeAt(t);
    let ry = 6 + 30 * m, rx = 30 + 6 * m;
    if (shp === 'O') { ry = 9 + 24 * m; rx = 15 + 8 * m; }
    if (shp === 'E') { ry = 5 + 15 * m; rx = 34 + 5 * m; }
    const cy = -82 + ry * 0.35;
    ctx.save(); ctx.beginPath(); ctx.ellipse(10, cy, rx, ry, 0, 0, Math.PI * 2); ctx.closePath();
    ctx.fillStyle = '#6a0f14'; ctx.fill(); ctx.clip();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-40, cy - ry, 100, ry * 0.55);
    ellipse(10, cy + ry * 0.8, rx * 0.7, ry * 0.45, 0, '#d9454f');
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(10, cy, rx, ry, 0, 0, Math.PI * 2); fs(null, '#0d0d0d', 3);
  } else if (mood === 'shock') {
    ellipse(10, -80, 16, 22, 0, '#6a0f14', '#0d0d0d', 3);
  } else if (mood === 'worried') {
    ctx.beginPath(); ctx.moveTo(-20, -88); ctx.lineTo(0, -96); ctx.lineTo(20, -88); ctx.lineTo(40, -96); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(10, -112, 36, 0.25 * Math.PI, 0.75 * Math.PI); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  }
  const bl = mood === 'smug' ? 0.35 : ((t + 1.0) % 3.7) < 0.12 ? 0.15 : 1; // +1.0 : jamais de clignement sur l'image 0 (miniature)
  const er = mood === 'shock' ? 19 : 13;
  if (mood === 'shock') circle(46, -182, 27, '#fff', OUT, 4);
  ellipse(46, -182, er, er * bl, 0, OUT);
  if (bl > .5) circle(50, -186, 4, '#fff');
  let b1 = -213, b2 = -217;
  if (mood === 'angry') { b1 = -205; b2 = -224; }
  if (mood === 'curious') { b1 = -228; b2 = -230; }
  if (mood === 'mis') { b1 = -218; b2 = -212; }
  if (mood === 'serious') { b1 = -207; b2 = -214; }
  if (mood === 'worried') { b1 = -226; b2 = -214; }
  if (mood === 'shock') { b1 = -238; b2 = -240; }
  if (mood === 'smug') { b1 = -206; b2 = -212; }
  line(26, b1, 70, b2, OUT, 8);
  if (mood === 'worried') { ellipse(92, -205, 9, 14, 0, '#7cc8f2', OUT, 3); }
  line(-108, -208, 106, -165, OUT, 5);
  circle(-40, -180, 33, '#141414');
  ctx.beginPath(); ctx.arc(-48, -190, 12, Math.PI * 1.1, Math.PI * 1.5); ctx.strokeStyle = '#555'; ctx.lineWidth = 4; ctx.stroke();
  circle(111, -150, 13, null, GOLD, 5);
  if (o.hat !== false) drawHatShape();
  ctx.restore();
  if (o.coco !== false) drawParrot(t);
  drawArm(shL, pose.L[0], pose.L[1], pose.fL, 0);
  drawArm(shR, pose.R[0], pose.R[1], pose.fR, pose.hookR);
  if (o.extra) o.extra(pose);
  ctx.restore();
}

// ---------------- captions ----------------
function caption(text, color, x, y, size, k, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.03);
  ctx.font = `900 ${size}px Pop`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowOffsetY = 6; ctx.shadowBlur = 8;
  ctx.strokeStyle = '#111'; ctx.lineWidth = size * 0.2; ctx.strokeText(text, 0, 0);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = color; ctx.fillText(text, 0, 0);
  ctx.restore();
}
function drawKeys(ts) {
  for (const [a, b, text, col, x, y, size] of EP.keys) {
    if (ts < a || ts > b + 0.2) continue;
    const k = backOut(clamp((ts - a) / 0.22, 0, 1));
    const al = ts > b ? 1 - (ts - b) / 0.2 : 1;
    ctx.save(); ctx.font = `900 ${size}px Pop`; const w = ctx.measureText(text).width; ctx.restore();
    caption(text, col, clamp(x, w / 2 + 30, W - w / 2 - 30), y, size, k, al);
  }
}
function boxCard(lines, ts, a, b, small) {
  const al = vis(ts, a, b, 0.25, 0.3); if (al <= 0) return;
  const k = a <= 0 ? 1 : backOut(clamp((ts - a) / 0.3, 0, 1));
  ctx.save(); ctx.globalAlpha = Math.min(1, al); ctx.translate(540, 360); ctx.scale(k, k);
  const h = lines.length * 92 + (small ? 70 : 0) + 60;
  rr(-495, -h / 2, 990, h, 34); fs('rgba(28,28,30,.9)');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach(([txt, col, sz], i) => { ctx.font = `900 ${sz || 82}px Pop`; ctx.fillStyle = col; ctx.fillText(txt, 0, -h / 2 + 76 + i * 92, 940); });
  if (small) { ctx.font = '800 38px Pop'; ctx.fillStyle = '#ffffff'; ctx.fillText(small, 0, h / 2 - 58); }
  ctx.restore();
}

// ---------------- frame ----------------
// EP.warp : points [tempsÉpisode, tempsVidéo] (coupes et étirements). Le minutage de l'épisode reste écrit
// dans son temps d'origine ; on convertit le temps de la vidéo vers ce temps-là.
function unwarp(t) {
  const K = EP.warp; if (!K) return t;
  for (let i = 0; i + 1 < K.length; i++) {
    const [v0, r0] = K[i], [v1, r1] = K[i + 1];
    if (r1 > r0 && t >= r0 && t < r1) return v0 + (t - r0) * (v1 - v0) / (r1 - r0);
  }
  const [vl, rl] = K[K.length - 1]; return vl + (t - rl);
}
window.draw = function (t) {
  if (EP.frame) { ctx.setTransform(1, 0, 0, 1, 0, 0); EP.frame(t); return; }   // épisode à plans libres
  const ts = unwarp(t) - (EP.off || 0);
  const cam = camAt(ts);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#6fbdee'; ctx.fillRect(0, 0, W, H);
  const [shx, shy] = EP.shake ? EP.shake(ts) : [0, 0];
  ctx.setTransform(cam.z, 0, 0, cam.z, W / 2 - cam.x * cam.z + shx, H / 2 - cam.y * cam.z + shy);
  drawSky(t);
  drawSea(t);
  drawShip(30 + (EP.shipOffset ? EP.shipOffset(ts) : 0), 880, 1.0, t, { label: 'HISTOIRES DE BOB', flag: EP.mainShipFlag ? EP.mainShipFlag(ts) : 'pirate' });
  if (EP.worldBack) EP.worldBack(ts, t);
  drawGuardHead(ts);
  drawWall();
  drawGuardHands(ts);
  if (EP.worldMid) EP.worldMid(ts, t);
  drawTower(ts);
  drawSign(ts, t);
  drawFloor();
  drawFlagPole(t, ts);
  drawCannon();
  if (EP.worldFront) EP.worldFront(ts, t);
  drawBob(t, ts);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (EP.screen) EP.screen(ts, t);
  drawKeys(ts);
  boxCard(EP.hook.lines, ts, -99, EP.hook.until);
  boxCard(EP.end.lines, ts, EP.end.from, 999, EP.end.small);
  if (t > EP.total - 0.5) { ctx.fillStyle = `rgba(0,0,0,${(t - (EP.total - 0.5)) / 0.5})`; ctx.fillRect(0, 0, W, H); }
};
window.ready = document.fonts.ready.then(() => Promise.all([
  document.fonts.load('900 40px Pop'), document.fonts.load('800 40px Pop'),
  document.fonts.load('900 40px SignSC'), document.fonts.load('700 40px SignSC')]));
