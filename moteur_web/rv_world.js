// ================= « Pourquoi dit-on « réveillon » ? » (Énigme pirate n°13) : décors et accessoires =================
// Décor principal : un port de nuit sous la neige (ciel étoilé, lune, horloge du port, navire à quai, guirlande de lampions).

// ---------- ciel de nuit ----------
function nightSky(t, horizon = 1150) {
  const g = ctx.createLinearGradient(0, -400, 0, horizon); g.addColorStop(0, '#0b1433'); g.addColorStop(0.7, '#1d2f66'); g.addColorStop(1, '#3b4f8f');
  ctx.fillStyle = g; ctx.fillRect(-800, -800, 2700, horizon + 800);
  for (let i = 0; i < 70; i++) { // étoiles qui scintillent
    const x = (i * 137) % 1900 - 400, y = (i * 211) % (horizon - 250) - 200, k = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
    circle(x, y, 2 + (i % 3) + k * 1.5, `rgba(255,250,220,${0.45 + 0.55 * k})`);
  }
  const mg = ctx.createRadialGradient(820, 260, 40, 820, 260, 260); mg.addColorStop(0, 'rgba(255,248,210,.45)'); mg.addColorStop(1, 'rgba(255,248,210,0)');
  ctx.fillStyle = mg; ctx.fillRect(560, 0, 520, 520);
  circle(820, 260, 92, '#fff6d6', OUT, 6); circle(790, 235, 16, '#efe2b8'); circle(850, 290, 22, '#efe2b8'); circle(845, 225, 10, '#efe2b8');
}
// ---------- horloge du port (tour de pierre) : aiguilles à hh:mm ----------
function clockTower(t, x, y, s, hh, mm, o = {}) { // (x, y) = pied de la tour
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-120, -900, 240, 900, 6); fs('#8a8f9e', OUT, 7);
  for (let r = 0; r < 18; r++) for (let c = 0; c < 3; c++) { rr(-112 + c * 80 + (r % 2) * 30, -892 + r * 50, 74, 44, 4); fs(r % 3 ? '#9aa0b0' : '#80869a'); }
  poly([[-150, -900], [0, -1120], [150, -900]], '#2d3b63', OUT, 7);   // toit
  line(0, -1120, 0, -1190, OUT, 6); poly([[0, -1190], [50, -1172], [0, -1156]], '#d3202b', OUT, 3);
  rr(-60, -840, 120, 110, 50); fs('#2b2b2b', OUT, 5);                 // cloche dans sa niche
  const sw = o.ring ? Math.sin(t * 16) * 0.35 * o.ring : 0; ctx.save(); ctx.translate(0, -830); ctx.rotate(sw);
  poly([[-34, 0], [34, 0], [46, 70], [-46, 70]], '#e0ad2e', OUT, 5); circle(0, 78, 10, '#8a6a1a', OUT, 3); ctx.restore();
  circle(0, -560, 130, '#fff3c9', OUT, 9);                             // cadran éclairé
  const gl = ctx.createRadialGradient(0, -560, 40, 0, -560, 220); gl.addColorStop(0, 'rgba(255,240,170,.35)'); gl.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = gl; ctx.fillRect(-230, -790, 460, 460);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(Math.cos(a) * 100, -560 + Math.sin(a) * 100, Math.cos(a) * 118, -560 + Math.sin(a) * 118, OUT, i % 3 ? 5 : 10); }
  const am = (mm / 60) * Math.PI * 2 - Math.PI / 2, ah = ((hh % 12 + mm / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  line(0, -560, Math.cos(ah) * 66, -560 + Math.sin(ah) * 66, OUT, 14); line(0, -560, Math.cos(am) * 104, -560 + Math.sin(am) * 104, OUT, 8); circle(0, -560, 14, OUT);
  ctx.restore();
}
// ---------- le port de nuit ----------
function portNight(t, o = {}) {
  const H0 = 1150;
  nightSky(t, H0);
  // la ville au loin (maisons, fenêtres allumées)
  [[-200, 230], [-60, 300], [70, 250], [190, 330], [320, 260], [450, 210]].forEach(([x, h], i) => {
    rr(x, H0 - h, 130, h, 4); fs('#1c2547', OUT, 4); poly([[x - 8, H0 - h], [x + 65, H0 - h - 70], [x + 138, H0 - h]], '#141b36', OUT, 4);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) if ((i + r + c) % 3) { rr(x + 22 + c * 52, H0 - h + 40 + r * 62, 32, 38, 4); fs('#ffd76a', OUT, 3); }
  });
  if (!o.noTower) clockTower(t, 880, H0 + 10, o.towerS || 0.62, o.hh ?? 11, o.mm ?? 55, { ring: o.ring || 0 });
  // la mer sombre + reflet de lune
  ctx.fillStyle = '#152452'; ctx.fillRect(-800, H0, 2700, 400); ctx.fillStyle = '#22356f'; ctx.fillRect(-800, H0, 2700, 8);
  for (let r = 0; r < 7; r++) { const y = H0 + 30 + r * 42, off = ((t * (20 + r * 8)) % 160 + 160) % 160;
    for (let x = -400 - off; x < 1500; x += 160) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 22, y - 8, x + 44, y); ctx.strokeStyle = 'rgba(150,180,255,.45)'; ctx.lineWidth = 4; ctx.stroke(); } }
  for (let r = 0; r < 8; r++) rr(780 - 60 + Math.sin(t * 2 + r) * 14, H0 + 20 + r * 34, 120 - r * 8, 8, 4), fs('rgba(255,246,200,.55)');
  if (!o.noShip) drawShip(o.shipX ?? 60, H0 + 30, o.shipS || 0.95, t);
  // le quai (pavés) + bitte d'amarrage
  ctx.fillStyle = '#5b5f6e'; ctx.fillRect(-800, H0 + 260, 2700, 1200); ctx.fillStyle = '#3e4250'; ctx.fillRect(-800, H0 + 250, 2700, 26);
  for (let r = 0; r < 12; r++) for (let c = -6; c < 14; c++) { rr(c * 120 + (r % 2) * 60, H0 + 290 + r * 60, 112, 52, 10); fs(r % 2 ? '#6a6e7e' : '#646878', 'rgba(0,0,0,.25)', 3); }
  // guirlande de lampions au-dessus du quai
  ctx.beginPath(); for (let x = -600; x <= 1700; x += 20) ctx.lineTo(x, 120 + Math.sin(x / 140) * 40); ctx.strokeStyle = '#222'; ctx.lineWidth = 5; ctx.stroke();
  for (let x = -560; x < 1700; x += 110) { const y = 150 + Math.sin(x / 140) * 40, c = ['#ff5a4e', '#ffd93b', '#58c46a', '#5aa8ff'][Math.abs(x / 110 | 0) % 4], k = 0.7 + 0.3 * Math.sin(t * 4 + x);
    circle(x, y, 26, c, OUT, 4); circle(x, y, 40, `rgba(255,240,180,${0.18 * k})`); }
  if (!o.noSnow) snowfall(t, 50, 0.8);
}
// ---------- la table du réveillon sur le quai ----------
function quayTable(t, x, y, w) {
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x - w / 2, y + 330, w, 40);
  rr(x - w / 2, y - 10, w, 34, 6); fs('#6b3f1d', OUT, 6);
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 14, y - 6); for (let i = 0; i <= 10; i++) { const u = i / 10; ctx.lineTo(x - w / 2 + u * w, y + 330 + (i % 2) * 24); } ctx.lineTo(x + w / 2 + 14, y - 6); ctx.closePath(); fs('#f6f1e6', OUT, 6);
  rr(x - w / 2 - 14, y - 16, w + 28, 26, 8); fs('#ffffff', OUT, 5);
  rr(x - w / 2 + 2, y + 60, w - 4, 56, 0); fs('#c8202e'); for (let i = 0; i < 9; i++) star5(x - w / 2 + (i + 0.5) * w / 9, y + 88, 16, '#ffd93b');
  [[-0.38, 0], [0.38, 1]].forEach(([u, i]) => { const cx = x + u * w; rr(cx - 12, y - 120, 24, 104, 4); fs('#fff7e0', OUT, 4);   // bougies
    const f = 1 + 0.15 * Math.sin(t * 13 + i * 2); ellipse(cx, y - 140, 12 * f, 24 * f, 0, '#ffb020', OUT, 3); ellipse(cx, y - 134, 5, 12, 0, '#fff3b0');
    circle(cx, y - 140, 70, 'rgba(255,220,120,.12)'); });
}
// ---------- la dinde rôtie (sur son plat) ----------
function roastTurkey(x, y, s, t, o = {}) { // (x, y) = plat
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(0, 10, 230, 40, 0, '#e9eef2', OUT, 6); ellipse(0, 6, 190, 26, 0, '#f7fafc');
  const bite = o.bite || 0;
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -80, 170, 110, 0, 0, Math.PI * 2);
  if (bite > 0) ctx.arc(130, -150, 70 * bite, 0, Math.PI * 2, true);
  ctx.fillStyle = '#c87a2f'; ctx.fill('evenodd'); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  ellipse(-40, -120, 90, 40, -0.25, 'rgba(255,220,150,.45)');                      // brillant
  [[-1, -150], [1, 150]].forEach(([d, px]) => { ctx.save(); ctx.translate(px * 0.9, -50); ctx.rotate(d * 0.6);   // pilons
    line(d * 40, 0, d * 122, 0, OUT, 30); line(d * 40, 0, d * 122, 0, '#f3e6cf', 20); ellipse(0, 0, 70, 46, 0, '#b86a26', OUT, 6);
    [-12, 0, 12].forEach(k => circle(d * 130, k, 11, '#ffffff', OUT, 3)); ctx.restore(); });
  if (!o.cold) for (let i = 0; i < 3; i++) { const u = ((t * 0.7 + i / 3) % 1); ctx.save(); ctx.globalAlpha = 1 - u; ctx.beginPath(); for (let k = 0; k < 8; k++) ctx.lineTo(-60 + i * 60 + Math.sin(k + t * 3) * 10, -200 - u * 120 - k * 12); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
// ---------- la dinde vivante (« poule d'Inde ») ----------
function liveTurkey(x, y, s, t, o = {}) { // (x, y) = pattes au sol
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-s, s); else ctx.scale(s, s);
  const bob_ = Math.sin(t * 6) * 6;
  for (let i = -4; i <= 4; i++) { ctx.save(); ctx.translate(-30, -190); ctx.rotate(i * 0.2 - 0.3); ellipse(0, -120, 34, 120, 0, i % 2 ? '#7a4a22' : '#5b3417', OUT, 5); ellipse(0, -210, 18, 22, 0, '#f3e6cf', OUT, 3); ctx.restore(); } // queue en éventail
  ellipse(0, -150, 110, 90, 0, '#4a3020', OUT, 6);
  line(-20, -70, -30, 0, '#d48a2a', 8); line(30, -70, 40, 0, '#d48a2a', 8);
  ctx.save(); ctx.translate(80, -230 + bob_); line(-30, 60, 0, 0, '#6b4a3a', 30);
  circle(0, 0, 36, '#7fb3d9', OUT, 5); poly([[30, -4], [62, 6], [30, 14]], '#f2b233', OUT, 3); circle(10, -8, 7, OUT);
  ctx.beginPath(); ctx.moveTo(26, 12); ctx.quadraticCurveTo(40, 50, 22, 70); ctx.quadraticCurveTo(10, 40, 18, 12); fs('#e0362f', OUT, 3); ctx.restore(); // caroncule rouge
  ctx.restore();
}
// ---------- repas maigre : soupe et poisson ----------
function soupBowl(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(0, -30, 120, 30, 0, '#d9a441', OUT, 5); ctx.beginPath(); ctx.ellipse(0, -30, 120, 90, 0, 0, Math.PI); fs('#f2efe6', OUT, 6); ellipse(0, -30, 104, 22, 0, '#e2b85a');
  for (let i = 0; i < 2; i++) { const u = ((t * 0.6 + i / 2) % 1); ctx.save(); ctx.globalAlpha = 0.8 * (1 - u); ctx.beginPath(); for (let k = 0; k < 6; k++) ctx.lineTo(-20 + i * 40 + Math.sin(k + t * 3) * 8, -60 - u * 90 - k * 10); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
  ctx.restore(); }
function fishPlate(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(0, 0, 160, 30, 0, '#e9eef2', OUT, 5);
  ellipse(-10, -26, 100, 34, 0, '#9fb3c8', OUT, 5); poly([[80, -26], [140, -60], [140, 8]], '#8aa0b8', OUT, 5); circle(-70, -34, 7, OUT);
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-20 + i * 24, -26, 16, -0.9, 0.9); ctx.strokeStyle = '#6f86a0'; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.restore(); }
function oyster(x, y, s, open = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(0, 0, 90, 50, 0.1, '#9a8f86', OUT, 5); ellipse(-4, -4, 66, 34, 0.1, '#e9e2d8', OUT, 3); ellipse(-6, -4, 34, 20, 0.1, '#d8c9b0');
  if (open) { ctx.save(); ctx.translate(20, -40); ctx.rotate(-0.5 * open); ellipse(0, -10, 90, 46, 0.1, '#8a7f76', OUT, 5); ctx.restore(); }
  circle(-4, -4, 12, '#f8f4ff', OUT, 2); ctx.restore(); }
// ---------- ventre qui gargouille ----------
function growl(x, y, t, t0) { if (t < t0) return; const u = ((t - t0) * 2) % 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x, y, 40 + i * 26 + u * 20, -0.6, 0.6); ctx.strokeStyle = `rgba(255,255,255,${0.9 - i * 0.25})`; ctx.lineWidth = 7; ctx.stroke(); }
  ctx.save(); ctx.font = '900 54px Pop'; ctx.textAlign = 'center'; ctx.lineWidth = 9; ctx.strokeStyle = OUT; ctx.fillStyle = '#FFD93B'; ctx.strokeText('GRRR…', x + 140, y - 40 + Math.sin(t * 20) * 4); ctx.fillText('GRRR…', x + 140, y - 40 + Math.sin(t * 20) * 4); ctx.restore(); }
// ---------- feu d'artifice (Saint-Sylvestre) ----------
function firework(t, t0, x, y, col, r = 220) { if (t < t0) return; const u = clamp((t - t0) / 1.4, 0, 1);
  if (u < 0.25) { const k = u / 0.25; line(x, y + 700, x, lerp(y + 700, y, k), 'rgba(255,240,200,.9)', 6); return; }
  const v = easeOut((u - 0.25) / 0.75); ctx.save(); ctx.globalAlpha = 1 - Math.pow(v, 3);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, d = r * v; line(x + Math.cos(a) * d * 0.6, y + Math.sin(a) * d * 0.6 + v * 30, x + Math.cos(a) * d, y + Math.sin(a) * d + v * 40, col, 7); circle(x + Math.cos(a) * d, y + Math.sin(a) * d + v * 40, 7, '#fff'); }
  ctx.restore(); }
// ---------- un village d'autrefois la nuit (pour le flash-back) ----------
function oldVillageNight(t) {
  nightSky(t, 1250);
  ctx.fillStyle = '#3a3226'; ctx.fillRect(-800, 1250, 2700, 1200);
  [[-80, 360], [170, 300], [640, 340], [880, 290]].forEach(([x, h], i) => { rr(x, 1250 - h, 220, h, 4); fs('#5a4a36', OUT, 5); poly([[x - 14, 1250 - h], [x + 110, 1250 - h - 110], [x + 234, 1250 - h]], '#3b2c1e', OUT, 5);
    rr(x + 70, 1250 - h + 70, 70, 80, 6); fs(i % 2 ? '#ffd76a' : '#e8b54a', OUT, 4); });
  // le clocher au fond
  rr(440, 700, 160, 550, 4); fs('#6a5a44', OUT, 6); poly([[420, 700], [520, 470], [620, 700]], '#3b2c1e', OUT, 6); circle(520, 800, 46, '#f3e3b8', OUT, 5);
  line(520, 800, 520, 768, OUT, 6); line(520, 800, 542, 800, OUT, 6);
  snowfall(t, 40, 0.7);
}
