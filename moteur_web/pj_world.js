// Décor « Pourquoi l'année commence le 1er janvier ? » (énigme n°15) : place de Paris au matin du 1er janvier (maisons à colombages,
// fanions, confettis), grande roue des 12 mois, salle du roi ado (Charles IX), temple romain et buste de Janus à deux visages.
const PJ_MOIS = ['JANV', 'FÉVR', 'MARS', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC'];
const PJ_COL = ['#4f9fe0', '#6db7ea', '#7ccf6a', '#a6d94f', '#d6dc45', '#ffd23c', '#ffb52e', '#ff9130', '#f2703a', '#d9583c', '#a86bb8', '#5f7fd0'];
const PJ_CONF = ['#ff3b4e', '#ffd93b', '#3ddc6e', '#36a9ff', '#ff7ad1', '#ffffff'];
// ---------- maison à colombages ----------
function timberHouse(x, base, w, h, col, i, snow = true) {
  ctx.save(); ctx.translate(x, base);
  rr(0, -h, w, h, 4); fs(col, OUT, 6);
  const B = '#6b4326', rows = Math.max(2, Math.round(h / 170)), rh = h / rows;
  for (let r = 0; r <= rows; r++) line(4, -r * rh, w - 4, -r * rh, B, 12);
  [0.03, 0.5, 0.97].forEach(u => line(w * u, 0, w * u, -h, B, 12));
  for (let r = 0; r < rows; r++) for (let c = 0; c < 2; c++) {
    const x0 = w * (c ? 0.5 : 0), y0 = -r * rh; if ((r + c + i) % 3 === 0) { line(x0 + 8, y0, x0 + w * 0.5 - 8, y0 - rh, B, 9); }
    if (r > 0 || c === i % 2) { const ww = w * 0.24, wx = x0 + w * 0.13, wy = y0 - rh * 0.78; rr(wx, wy, ww, rh * 0.52, 5); fs('#dff3ff', '#ffffff', 8); line(wx + ww / 2, wy, wx + ww / 2, wy + rh * 0.52, '#ffffff', 5); rr(wx, wy, ww, rh * 0.52, 5); fs(null, OUT, 4); }
    else { rr(x0 + w * 0.12, -112, w * 0.26, 112, 20); fs('#8a3b2a', OUT, 5); circle(x0 + w * 0.32, -52, 5, GOLD); }
  }
  poly([[-22, -h + 4], [w / 2, -h - 150], [w + 22, -h + 4]], ['#5b6f8a', '#7a4a3a', '#4f7a6a'][i % 3], OUT, 6);
  if (snow) { ctx.beginPath(); ctx.moveTo(-26, -h + 8); ctx.lineTo(w / 2, -h - 158); ctx.lineTo(w + 26, -h + 8); ctx.quadraticCurveTo(w * 0.8, -h - 22, w * 0.72, -h - 34); ctx.quadraticCurveTo(w * 0.6, -h - 60, w / 2, -h - 92); ctx.quadraticCurveTo(w * 0.36, -h - 50, w * 0.26, -h - 36); ctx.quadraticCurveTo(w * 0.1, -h - 6, -26, -h + 8); ctx.closePath(); fs('#ffffff', OUT, 4); } // neige sur le toit
  circle(w / 2, -h - 34 + 10, 18, '#dff3ff', OUT, 4);
  ctx.restore();
}
// ---------- fanions ----------
function bunting(t, x0, y0, x1, y1, sag = 90, n = 12) {
  const P = u => [lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag];
  ctx.beginPath(); for (let i = 0; i <= 24; i++) ctx.lineTo(...P(i / 24)); ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < n; i++) { const [a, b] = P((i + 0.2) / n), [c, d] = P((i + 0.8) / n), sw = Math.sin(t * 4 + i) * 8; poly([[a, b], [c, d], [(a + c) / 2 + sw, (b + d) / 2 + 58]], PJ_CONF[i % 5], OUT, 4); }
}
// ---------- la place de Paris (H0 = ligne du sol) ----------
function parisSquare(t, o = {}) {
  const H0 = o.h0 || 1250; abSky(t, o.pan || 0, H0);
  const C = ['#ffd9a8', '#f7b7b0', '#cfe8c4', '#ffe58f', '#bfdcf2', '#f4c6e0', '#ffd9a8', '#cfe8c4'], ws = [210, 190, 220, 200, 210, 190, 220, 200];
  let x = -420; ws.forEach((w, i) => { timberHouse(x, H0, w, 420 + ((i * 53) % 3) * 90, C[i], i); x += w + 10; });
  if (o.bunting !== false) { bunting(t, -420, H0 - 610, 330, H0 - 560, 110, 11); bunting(t, 330, H0 - 560, 1300, H0 - 640, 130, 14); }
  // pavés + un peu de neige
  ctx.fillStyle = '#c9c2b4'; ctx.fillRect(-800, H0, 2700, 1800); line(-800, H0, 1900, H0, OUT, 6);
  for (let r = 0; r < 14; r++) { const y = H0 + 8 + r * (34 + r * 3), hh = 30 + r * 3; for (let xx = -700 + (r % 2) * 50; xx < 1700; xx += 104) { rr(xx, y, 92, hh, 12); fs((r * 7 + Math.round(xx / 104)) % 5 ? '#b9b1a2' : '#a9a192', 'rgba(60,50,40,.35)', 4); } }
  ctx.beginPath(); ctx.moveTo(-800, H0 - 4); for (let i = 0; i <= 27; i++) ctx.lineTo(-800 + i * 100, H0 + 16 + (i % 2) * 14); ctx.lineTo(1900, H0 - 4); ctx.closePath(); fs('#ffffff', 'rgba(60,80,110,.35)', 4);
}
// ---------- la grande roue des 12 mois ----------
// o.month : mois pointé par l'aiguille (0 = janvier, décimales acceptées) ; o.rot : rotation de la roue ; o.hl : mois allumés ; o.num : premier mois de la numérotation (2 = mars)
function monthWheel(t, x, y, r, o = {}) {
  const A = Math.PI * 2 / 12; ctx.save(); ctx.translate(x, y);
  if (o.stand !== false) { poly([[-60, 0], [60, 0], [r * 0.62, r + 130], [r * 0.42, r + 130], [0, 60], [-r * 0.42, r + 130], [-r * 0.62, r + 130]], '#8a5527', OUT, 7); rr(-r * 0.75, r + 122, r * 1.5, 34, 10); fs('#6b4326', OUT, 6); }
  circle(0, 0, r + 26, '#a8743a', OUT, 8); circle(0, 0, r + 8, '#ffe9b8', OUT, 5);
  ctx.save(); ctx.rotate(o.rot || 0);
  for (let i = 0; i < 12; i++) { const a0 = i * A - Math.PI / 2 - A / 2, hl = o.hl && o.hl.includes(i), dim = o.hl && o.hl.length && !hl;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a0 + A); ctx.closePath(); fs(PJ_COL[i], OUT, 5); if (dim) { ctx.fillStyle = 'rgba(30,30,40,.45)'; ctx.fill(); }
    ctx.save(); ctx.rotate(i * A); ctx.translate(0, -r * 0.78); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = `900 ${r * 0.135}px Pop`; ctx.strokeStyle = OUT; ctx.lineWidth = r * 0.035; ctx.strokeText(PJ_MOIS[i], 0, 0); ctx.fillStyle = '#fff'; ctx.fillText(PJ_MOIS[i], 0, 0);
    if (o.num != null) { const n = (i - o.num + 12) % 12 + 1; ctx.font = `900 ${r * 0.2}px Pop`; const show = n <= (o.numMax ?? 12); if (show) { ctx.strokeText(n, 0, r * 0.23); ctx.fillStyle = '#FFD93B'; ctx.fillText(n, 0, r * 0.23); } }
    ctx.restore(); }
  ctx.restore();
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; circle(Math.cos(a) * (r + 17), Math.sin(a) * (r + 17), 7, (i + Math.floor(t * 5)) % 2 ? '#fff6c8' : '#ffb52e', OUT, 2); }
  if (o.month != null) { ctx.save(); ctx.rotate(o.month * A + (o.rot || 0)); const nl = o.nl || 0.62; poly([[-15, 30], [-9, -r * (nl - 0.2)], [-34, -r * (nl - 0.2)], [0, -r * nl], [34, -r * (nl - 0.2)], [9, -r * (nl - 0.2)], [15, 30]], '#d3202b', OUT, 6); ctx.restore(); }
  circle(0, 0, r * 0.11, GOLD, OUT, 6); ctx.restore();
}
// ---------- canon à confettis, jet et pluie de confettis ----------
function confettiCannon(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.rotate(rot); poly([[-60, -46], [150, -62], [150, 62], [-60, 46]], '#e0262f', OUT, 7); [0, 60].forEach(k => poly([[k, -51 - k * 0.05], [k + 26, -53 - k * 0.05], [k + 26, 53 + k * 0.05], [k, 51 + k * 0.05]], '#ffd93b', OUT, 4)); rr(142, -72, 26, 144, 10); fs('#ffd93b', OUT, 6); circle(-60, 0, 46, '#b3161f', OUT, 6); ctx.restore();
  circle(-10, 62, 52, '#8a5527', OUT, 7); circle(-10, 62, 14, '#3a3a3a', OUT, 4); for (let k = 0; k < 6; k++) line(-10, 62, -10 + Math.cos(k * 1.047) * 46, 62 + Math.sin(k * 1.047) * 46, OUT, 5);
  ctx.restore();
}
function confettiBurst(t, t0, x, y, ang, s = 1, n = 60, life = 1.6) {
  const v = t - t0; if (v < 0 || v > life) return;
  for (let i = 0; i < n; i++) { const a = ang + ((i * 0.618) % 1 - 0.5) * 1.3, sp = (500 + (i * 137) % 700) * s, d = sp * (1 - Math.exp(-3.2 * v)) / 2.2, px = x + Math.cos(a) * d + Math.sin(v * 6 + i) * 14, py = y + Math.sin(a) * d + 330 * v * v * s;
    ctx.save(); ctx.globalAlpha = clamp((life - v) / 0.4, 0, 1); ctx.translate(px, py); ctx.rotate(i + v * 8); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(v * 9 + i))); rr(-13 * s, -9 * s, 26 * s, 18 * s, 3); fs(PJ_CONF[i % 6], OUT, 2); ctx.restore(); }
}
function confettiRain(t, n = 40, x0 = -200, x1 = 1280, y0 = -100, y1 = 1900) {
  for (let i = 0; i < n; i++) { const u = ((t * (0.16 + (i % 5) * 0.03) + i * 0.618) % 1), px = lerp(x0, x1, (i * 0.377) % 1) + Math.sin(t * 2 + i) * 30, py = lerp(y0, y1, u);
    ctx.save(); ctx.translate(px, py); ctx.rotate(t * 3 + i); ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.sin(t * 5 + i))); rr(-12, -8, 24, 16, 3); fs(PJ_CONF[i % 6], OUT, 2); ctx.restore(); }
}
function confettiOn(x, y, w, n = 14, s = 1) { for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(x + ((i * 0.618) % 1 - 0.5) * w, y + ((i * 0.377) % 1 - 0.5) * 60 * s); ctx.rotate(i * 1.7); rr(-12 * s, -8 * s, 24 * s, 16 * s, 3); fs(PJ_CONF[i % 6], OUT, 2.5); ctx.restore(); } }   // confettis collés sur un personnage
// ---------- feuille de calendrier ----------
function calLeaf(x, y, k, month, day, col = '#e0262f', rot = 0, s = 1) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s); ctx.rotate(rot);
  rr(-150, -170, 300, 340, 22); fs('#ffffff', OUT, 8); ctx.save(); rr(-150, -170, 300, 340, 22); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(-150, -170, 300, 96); ctx.restore(); rr(-150, -170, 300, 340, 22); fs(null, OUT, 8); line(-150, -74, 150, -74, OUT, 6);
  [-80, 80].forEach(d => { rr(d - 11, -196, 22, 56, 10); fs('#c9ced6', OUT, 5); });
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 58px Pop'; ctx.fillStyle = '#fff'; ctx.fillText(month, 0, -118, 270); ctx.font = '900 190px Pop'; ctx.fillStyle = '#1b1b1b'; ctx.fillText(day, 0, 54, 270); ctx.restore();
}
// ---------- œuf en chocolat, sapin, gâteau d'anniversaire ----------
function chocoEgg(x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -110); ctx.bezierCurveTo(70, -110, 92, 0, 84, 40); ctx.bezierCurveTo(74, 110, -74, 110, -84, 40); ctx.bezierCurveTo(-92, 0, -70, -110, 0, -110); ctx.closePath(); fs('#7a4320', OUT, 7);
  ctx.save(); ctx.clip(); ctx.fillStyle = '#ff7ad1'; ctx.fillRect(-100, -14, 200, 44); ctx.restore(); ctx.beginPath(); ctx.moveTo(0, -110); ctx.bezierCurveTo(70, -110, 92, 0, 84, 40); ctx.bezierCurveTo(74, 110, -74, 110, -84, 40); ctx.bezierCurveTo(-92, 0, -70, -110, 0, -110); ctx.closePath(); fs(null, OUT, 7); poly([[0, 8], [-52, -22], [-46, 34]], '#ffd93b', OUT, 5); poly([[0, 8], [52, -22], [46, 34]], '#ffd93b', OUT, 5); circle(0, 8, 13, '#ffd93b', OUT, 5); ellipse(-36, -56, 12, 24, 0.4, 'rgba(255,255,255,.55)'); ctx.restore(); }
function miniFir(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-16, 60, 32, 50, 4); fs('#7a4a22', OUT, 5); [[96, 70, -20], [78, 14, -70], [56, -40, -120]].forEach(([w, b, a]) => poly([[-w, b], [0, a], [w, b]], '#2f9a4a', OUT, 6)); star5(0, -128, 26, '#ffd93b'); [[-34, 48, 0], [30, 40, 1], [-14, -4, 3], [24, -14, 4]].forEach(([a, b, c]) => circle(a, b, 10, PJ_CONF[c], OUT, 3)); ctx.restore(); }
function bdayCake(t, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ellipse(0, 6, 150, 24, 0, '#ffffff', OUT, 5); rr(-120, -90, 240, 96, 16); fs('#ff9ecb', OUT, 6); rr(-88, -160, 176, 80, 14); fs('#fff2d8', OUT, 6);
  ctx.beginPath(); ctx.moveTo(-120, -72); for (let i = 0; i < 6; i++) ctx.quadraticCurveTo(-100 + i * 40, -34, -80 + i * 40, -72); ctx.lineTo(120, -90); ctx.lineTo(-120, -90); ctx.closePath(); fs('#ffffff', OUT, 4);
  [-50, 0, 50].forEach((d, i) => { rr(d - 7, -212, 14, 54, 5); fs(PJ_CONF[i], OUT, 4); ellipse(d, -230 + Math.sin(t * 14 + i) * 2, 9, 17, 0, '#ffb52e', '#ff6a1e', 4); }); ctx.restore(); }
// ---------- salle du trône et roi ado ----------
function throneRoom(t, o = {}) {
  ctx.fillStyle = '#7a2b3a'; ctx.fillRect(-800, -800, 2700, 2200); for (let x = -760; x < 1900; x += 150) for (let y = -760; y < 1240; y += 170) { ctx.save(); ctx.translate(x + ((y / 170) % 2 ? 75 : 0), y); ctx.fillStyle = 'rgba(255,205,90,.35)'; ctx.beginPath(); ctx.moveTo(0, -34); ctx.quadraticCurveTo(26, 0, 0, 30); ctx.quadraticCurveTo(-26, 0, 0, -34); ctx.fill(); ctx.fillRect(-20, 14, 40, 7); ctx.restore(); }
  [[-60, 1], [1140, -1]].forEach(([x, d]) => { ctx.beginPath(); ctx.moveTo(x - d * 260, -800); ctx.lineTo(x + d * 210, -800); ctx.quadraticCurveTo(x + d * 230, 500, x - d * 10, 860); ctx.lineTo(x + d * 40, 1300); ctx.lineTo(x - d * 260, 1300); ctx.closePath(); fs('#2e4fa8', OUT, 7); ctx.beginPath(); ctx.moveTo(x - d * 90, 820); ctx.lineTo(x + d * 60, 900); ctx.strokeStyle = GOLD; ctx.lineWidth = 22; ctx.stroke(); });
  ctx.fillStyle = '#e8d3a6'; ctx.fillRect(-800, 1300, 2700, 1400); line(-800, 1300, 1900, 1300, OUT, 6); for (let r = 0; r < 6; r++) for (let c = -6; c < 14; c++) if ((r + c) % 2 === 0) { ctx.fillStyle = '#c9a56a'; ctx.fillRect(c * 150, 1300 + r * 110, 150, 110); }
  poly([[330, 1300], [750, 1300], [960, 1960], [120, 1960]], '#c21f2d', OUT, 6); line(352, 1300, 158, 1960, GOLD, 12); line(728, 1300, 922, 1960, GOLD, 12);
}
function throne(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-190, 0); ctx.lineTo(-190, -520); ctx.quadraticCurveTo(-150, -640, 0, -680); ctx.quadraticCurveTo(150, -640, 190, -520); ctx.lineTo(190, 0); ctx.closePath(); fs(GOLD, OUT, 8); rr(-146, -540, 292, 420, 40); fs('#a01c2a', OUT, 6); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) circle(-80 + c * 80, -470 + r * 100, 9, GOLD, OUT, 3); circle(0, -690, 36, '#36a9ff', OUT, 6); rr(-220, -170, 70, 170, 14); fs(GOLD, OUT, 6); rr(150, -170, 70, 170, 14); fs(GOLD, OUT, 6); ctx.restore(); }
// roi ado : pourpoint bleu, fraise blanche, couronne trop grande ; o.m bouche (0-1), o.arm 'up' | 'down', o.dark silhouette
function youngKing(t, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const bob = Math.sin(t * 2.2) * 3;
  line(-34, -10, -34, 90, '#ffffff', 26); line(34, -10, 34, 90, '#ffffff', 26); ellipse(-40, 98, 36, 15, 0, OUT); ellipse(40, 98, 36, 15, 0, OUT);
  ctx.beginPath(); ctx.moveTo(-130, 20); ctx.quadraticCurveTo(-150, -210, -70, -250); ctx.lineTo(70, -250); ctx.quadraticCurveTo(150, -210, 130, 20); ctx.quadraticCurveTo(0, 54, -130, 20); ctx.closePath(); fs('#2e4fa8', OUT, 7);   // manteau
  ctx.beginPath(); ctx.moveTo(-130, 20); ctx.quadraticCurveTo(0, 54, 130, 20); ctx.lineTo(134, -14); ctx.quadraticCurveTo(0, 20, -134, -14); ctx.closePath(); fs('#ffffff', OUT, 5); [-90, -30, 30, 90].forEach(d => ellipse(d, 16, 5, 11, 0, OUT));
  poly([[-44, -246], [44, -246], [56, 10], [-56, 10]], '#f2c14a', OUT, 5); [-190, -130, -70, -14].forEach(d => circle(0, d, 8, '#a01c2a', OUT, 3));
  const up = o.arm === 'up'; const A = (sx, ex, ey, hx, hy) => { ctx.beginPath(); ctx.moveTo(sx, -210); ctx.quadraticCurveTo(ex, ey, hx, hy); ctx.strokeStyle = OUT; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#2e4fa8'; ctx.lineWidth = 33; ctx.stroke(); circle(hx, hy, 24, SKIN, OUT, 5); };
  A(-96, -170, -140, -150, -60); if (up) A(96, 200, -230, 190, -360 + Math.sin(t * 9) * 6); else A(96, 170, -140, 150, -60);
  if (up) { circle(190, -384 + Math.sin(t * 9) * 6, 10, SKIN, OUT, 4); line(190, -384, 190, -410, OUT, 16); line(190, -384, 190, -408, SKIN, 9); }
  ellipse(0, -262, 104, 30, 0, '#ffffff', OUT, 6); for (let i = 0; i < 9; i++) ellipse(-84 + i * 21, -254, 11, 20, 0, '#ffffff', OUT, 3);   // fraise
  ctx.translate(0, bob); circle(0, -360, 92, SKIN, OUT, 7);
  ctx.beginPath(); ctx.arc(0, -372, 96, Math.PI * 0.98, Math.PI * 2.02); ctx.quadraticCurveTo(70, -410, 20, -400); ctx.quadraticCurveTo(-40, -420, -96, -364); ctx.closePath(); fs('#8a4f24', OUT, 5); line(-88, -366, -92, -316, '#8a4f24', 18); line(88, -366, 92, -316, '#8a4f24', 18);
  circle(-32, -352, 15, '#fff', OUT, 4); circle(34, -352, 15, '#fff', OUT, 4); circle(-28, -350, 7, OUT); circle(38, -350, 7, OUT); line(-52, -384, -16, -376, OUT, 7); line(54, -384, 18, -376, OUT, 7); circle(-58, -322, 6, '#e98b7a'); circle(-44, -312, 4, '#e98b7a'); circle(60, -320, 5, '#e98b7a');   // boutons d'ado
  const m = o.m || 0; if (m > 0.08) { ellipse(4, -304, 22, 6 + 18 * m, 0, '#6b1d22', OUT, 5); } else line(-14, -306, 24, -308, OUT, 6);
  ctx.save(); ctx.translate(6, -436); ctx.rotate(0.12); poly([[-112, 40], [-124, -66], [-66, -14], [0, -92], [66, -14], [124, -66], [112, 40]], GOLD, OUT, 7); rr(-116, 26, 232, 34, 8); fs('#f2c14a', OUT, 6); [-70, 0, 70].forEach((d, i) => circle(d, 43, 11, ['#e0262f', '#36a9ff', '#3ddc6e'][i], OUT, 4)); [[-124, -70], [0, -96], [124, -70]].forEach(([a, b]) => circle(a, b, 12, '#e0262f', OUT, 4)); ctx.restore();
  ctx.restore();
}
// ---------- parchemin royal qui se déroule (k = 0..1) ----------
function edict(t, x, y, k, lines, s = 1) { if (k <= 0) return; const h = 420 * k; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-330, 0, 660, h, 8); fs('#f7e6bd', OUT, 7); ctx.save(); rr(-330, 0, 660, h, 8); ctx.clip(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach(([txt, sz, yy, col]) => { ctx.font = `900 ${sz}px SignSC`; ctx.fillStyle = col || '#3a2a1a'; ctx.fillText(txt, 0, yy, 610); }); ctx.restore(); [[0], [h]].forEach(([yy]) => { rr(-356, yy - 26, 712, 52, 24); fs('#e6c98a', OUT, 7); circle(-356, yy, 22, '#8a5527', OUT, 6); circle(356, yy, 22, '#8a5527', OUT, 6); }); ctx.restore(); }
// ---------- temple romain et buste de Janus ----------
function romanTemple(t, o = {}) {
  abSky(t, 0, 1250); [[-120, 0.8], [1050, 0.7], [1180, 0.95]].forEach(([x, k]) => { ctx.save(); ctx.translate(x, 1250); ctx.scale(k, k); rr(-9, -90, 18, 90, 4); fs('#6b4326', OUT, 4); ctx.beginPath(); ctx.moveTo(0, -430); ctx.quadraticCurveTo(70, -210, 0, -70); ctx.quadraticCurveTo(-70, -210, 0, -430); ctx.closePath(); fs('#3f7f4a', OUT, 6); ctx.restore(); });
  ctx.fillStyle = '#e6cf9a'; ctx.fillRect(-800, 1250, 2700, 1500); line(-800, 1250, 1900, 1250, OUT, 6);
  poly([[-10, 560], [540, 330], [1090, 560]], '#f3ead8', OUT, 8); poly([[110, 535], [540, 370], [970, 535]], '#e0a07a', OUT, 6); rr(-20, 556, 1120, 60, 6); fs('#f9f2e3', OUT, 7);
  [60, 260, 730, 930].forEach(x => { rr(x, 640, 92, 560, 6); fs('#fbf6ea', OUT, 6); [22, 46, 70].forEach(d => line(x + d, 650, x + d, 1190, '#d9cdb4', 6)); rr(x - 18, 612, 128, 34, 6); fs('#f3ead8', OUT, 6); rr(x - 18, 1186, 128, 34, 6); fs('#f3ead8', OUT, 6); });
  ctx.fillStyle = 'rgba(70,40,60,.28)'; ctx.fillRect(362, 616, 360, 600); [0, 1, 2].forEach(i => { rr(-40 - i * 40, 1216 + i * 34, 1160 + i * 80, 38, 4); fs(['#f9f2e3', '#efe4cc', '#e3d5b6'][i], OUT, 6); });
}
// Janus : deux visages dos à dos (barbus), o.l / o.r = 0..1 allume le regard gauche / droit
function janusBust(t, x, y, s = 1, o = {}) {
  const M = '#f1ece2', S = '#d6cdbd'; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-120, 120, 240, 60, 8); fs('#cbbf9f', OUT, 7); rr(-92, 60, 184, 66, 8); fs('#e3d9c0', OUT, 6); poly([[-70, 70], [-46, -40], [46, -40], [70, 70]], M, OUT, 7);
  const face = dir => { ctx.save(); ctx.scale(dir, 1);
    ctx.beginPath(); ctx.moveTo(0, -330); ctx.quadraticCurveTo(110, -340, 132, -240); ctx.lineTo(136, -214); ctx.lineTo(176, -160); ctx.lineTo(140, -146); ctx.lineTo(148, -118); ctx.lineTo(132, -106); ctx.quadraticCurveTo(170, -40, 96, 34); ctx.quadraticCurveTo(40, 30, 0, -20); ctx.closePath(); fs(M, OUT, 8);
    ctx.beginPath(); ctx.moveTo(138, -108); ctx.quadraticCurveTo(178, -30, 96, 34); ctx.quadraticCurveTo(48, 28, 30, -40); ctx.quadraticCurveTo(70, -100, 138, -108); ctx.closePath(); fs(S, OUT, 6); [[70, -40, 100, 10], [100, -60, 126, -10]].forEach(([a, b, c, d]) => line(a, b, c, d, '#a89d88', 6));   // barbe
    line(92, -124, 134, -120, OUT, 7); line(84, -232, 132, -222, OUT, 9);   // bouche, sourcil
    ellipse(106, -194, 17, 13, 0, '#fff', OUT, 5); circle(112, -194, 6, OUT); ctx.restore(); };
  face(-1); face(1);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * 0.105); circle(Math.cos(a) * 118, -236 + Math.sin(a) * 106, 28, S, OUT, 5); }   // boucles
  for (let i = -4; i <= 4; i++) { ctx.save(); ctx.translate(i * 27, -322 + Math.abs(i) * 11); ctx.rotate(i * 0.24); ellipse(0, 0, 11, 25, 0, '#7fae5a', OUT, 4); ctx.restore(); }   // couronne de laurier
  [['l', -1, '#5b6fb5'], ['r', 1, '#ffb52e']].forEach(([k, d, c]) => { if (o[k] > 0) { ctx.save(); ctx.globalAlpha = 0.55 * o[k]; ctx.beginPath(); ctx.moveTo(d * 122, -194); ctx.lineTo(d * 620, -330); ctx.lineTo(d * 620, -60); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.restore(); } });
  ctx.restore();
}
