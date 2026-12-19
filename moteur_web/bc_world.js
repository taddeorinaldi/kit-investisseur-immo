// ================= « D'où vient le mot boucanier ? » : décor (clairière d'île, Saint-Domingue) + accessoires =================

// ---------- la clairière : ciel clair, mer au loin (île de la Tortue), collines de jungle, palmiers, sol de terre ----------
function campScene(t, o = {}) {
  const hz = o.horizon || 900, gy = o.groundY || 1380;
  const g = ctx.createLinearGradient(0, -400, 0, hz); g.addColorStop(0, '#3fa9ee'); g.addColorStop(1, '#d4f1ff');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, hz + 900);
  if (!o.noSun) circle(880, 150, 90, '#ffe066', '#f2b632', 8);
  [[60, 120, 1.0], [520, 70, 0.7]].forEach(([x, y, s]) => { const xx = (((x + t * 12) % 1800) + 1800) % 1800 - 400; ctx.save(); ctx.translate(xx, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(0, 30, 45, 0, 7); ctx.arc(55, 5, 60, 0, 7); ctx.arc(115, 30, 45, 0, 7); ctx.rect(0, 30, 115, 45); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); });
  // mer + l'île de la Tortue au loin
  ctx.fillStyle = '#2a9ad4'; ctx.fillRect(-900, hz, 2900, 300); ctx.fillStyle = '#58b6e3'; ctx.fillRect(-900, hz, 2900, 10);
  ctx.beginPath(); ctx.moveTo(620, hz + 4); ctx.quadraticCurveTo(760, hz - 90, 980, hz - 60); ctx.quadraticCurveTo(1120, hz - 40, 1220, hz + 4); ctx.closePath(); fs('#5f9e58', OUT, 4);
  if (o.ship) drawShip(o.shipX || 300, hz + 30, o.shipS || 0.5, t, { flag: o.ship });
  // collines de jungle
  const hill = (pts, c) => { ctx.beginPath(); ctx.moveTo(-900, gy); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(2000, gy); ctx.closePath(); fs(c, OUT, 5); };
  hill([[-900, hz + 60], [-300, hz - 20], [160, hz + 90], [460, hz + 160], [700, hz + 210], [2000, hz + 230]], '#4f9a3a');
  // touffes d'arbres sur la colline
  [[-200, hz + 40], [-60, hz + 60], [80, hz + 90], [220, hz + 120]].forEach(([x, y], i) => { circle(x, y, 70 + (i % 2) * 20, '#3f8a2e', OUT, 4); circle(x + 50, y + 20, 55, '#47963a', OUT, 4); });
  // sol de terre et d'herbe
  ctx.fillStyle = '#c9a66b'; ctx.fillRect(-900, gy, 2900, 2600 - gy);
  ctx.beginPath(); ctx.moveTo(-900, gy); for (let x = -900; x <= 2000; x += 80) ctx.lineTo(x, gy + Math.sin(x * 0.02) * 10); ctx.lineTo(2000, gy + 60); ctx.lineTo(-900, gy + 60); ctx.closePath(); ctx.fillStyle = '#6fb04a'; ctx.fill();
  line(-900, gy, 2000, gy, OUT, 5);
  for (let i = 0; i < 14; i++) { const x = -600 + i * 190, y = gy + 120 + (i * 97) % 500; ellipse(x, y, 26, 9, 0, '#b08d55'); }
  if (!o.noPalms) { palm(-60, gy + 30, t, 1.05); palm(1150, gy + 40, t, 1.1, true); }
}
// ---------- le boucan : gril de bois sur 4 piquets fourchus, viande qui fume, feu dessous ----------
function boucan(t, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const fire = o.fire === undefined ? 1 : o.fire;
  if (fire > 0) { ctx.save(); ctx.globalAlpha = 0.9; fireBlaze(0, 0, 0.42, t, fire); ctx.restore(); }
  // piquets fourchus
  [[-230, 1], [230, -1]].forEach(([px, d]) => { line(px, 10, px, -250, WOOD_D, 20); line(px, 10, px, -250, '#8a5527', 12); line(px, -250, px - 30 * d, -300, '#8a5527', 10); line(px, -250, px + 26 * d, -295, '#8a5527', 10); });
  // traverses et claie de bâtons
  line(-260, -255, 260, -255, WOOD_D, 16); line(-260, -255, 260, -255, '#a8743a', 9);
  for (let i = -5; i <= 5; i++) { line(i * 42, -275, i * 42 + 6, -235, WOOD_D, 9); }
  // lanières de viande boucanée
  const meats = o.meats === undefined ? 4 : o.meats;
  for (let i = 0; i < meats; i++) { const mx = -150 + i * 100; ctx.save(); ctx.translate(mx, -262); ctx.rotate(Math.sin(t * 2 + i) * 0.03);
    rr(-40, -16, 80, 32, 14); fs('#8a3b22', OUT, 5); line(-24, -4, 20, 4, '#5e2414', 4); ctx.restore(); }
  // fumée qui monte
  const sm = o.smoke === undefined ? 1 : o.smoke;
  for (let i = 0; i < 7; i++) { const u = (t * 0.45 + i / 7) % 1; ctx.save(); ctx.globalAlpha = 0.6 * (1 - u) * sm;
    circle(-120 + (i % 4) * 80 + Math.sin(u * 5 + i) * 40, -300 - u * 620, 40 + u * 80, '#a9a9a9'); ctx.restore(); }
  ctx.restore();
}
// morceau de viande boucanée au bout d'un bâton (pointe en x,y)
function meatStick(t, x, y, s = 1, rot = 0, smoke = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line(-240, 0, 30, 0, WOOD_D, 16); line(-240, 0, 30, 0, '#a8743a', 9);
  ctx.beginPath(); ctx.moveTo(-10, -60); ctx.quadraticCurveTo(90, -90, 130, -30); ctx.quadraticCurveTo(150, 40, 70, 62); ctx.quadraticCurveTo(-30, 70, -40, 10); ctx.closePath(); fs('#8a3b22', OUT, 7);
  ctx.beginPath(); ctx.moveTo(10, -30); ctx.quadraticCurveTo(70, -50, 100, -10); ctx.strokeStyle = '#5e2414'; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 20); ctx.quadraticCurveTo(60, 30, 110, 10); ctx.stroke();
  ellipse(20, -40, 22, 10, -0.3, 'rgba(255,220,180,.5)');
  ctx.restore();
  for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; ctx.save(); ctx.globalAlpha = 0.65 * (1 - u) * smoke; circle(x + 40 * s + Math.sin(u * 6 + i) * 30 * s, y - 70 * s - u * 300 * s, (18 + u * 40) * s, '#9a9a9a'); ctx.restore(); }
}
// taureau sauvage (de profil, tourné vers la gauche ; run : pattes qui galopent)
function wildBull(t, x, y, s = 1, run = 1, flip = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (flip ? -1 : 1), s);
  const g = Math.sin(t * 22) * run, b = Math.abs(Math.sin(t * 22)) * 10 * run;
  ctx.translate(0, -b);
  [[-110, 0.9], [-40, -1], [120, 1], [180, -0.8]].forEach(([lx, ph]) => { const a = g * ph * 0.5; ctx.save(); ctx.translate(lx, 40); ctx.rotate(a); rr(-14, 0, 28, 120, 10); fs('#5a3218', OUT, 5); rr(-16, 104, 32, 22, 6); fs('#222', OUT, 4); ctx.restore(); });
  ellipse(40, 0, 190, 95, 0, '#6b3a1c', OUT, 7);
  ellipse(80, -10, 70, 40, 0.2, '#7d4a26');
  // queue
  ctx.beginPath(); ctx.moveTo(220, -30); ctx.quadraticCurveTo(290, -10 + g * 20, 270, 60); ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.stroke(); circle(270, 64, 12, '#3a2010');
  // tête
  ctx.save(); ctx.translate(-150, -30); ctx.rotate(0.25);
  ellipse(-30, 10, 75, 62, 0, '#6b3a1c', OUT, 7);
  ellipse(-80, 40, 40, 30, 0, '#d79a7a', OUT, 5); circle(-92, 38, 6, OUT); circle(-70, 44, 6, OUT);
  // cornes
  ctx.beginPath(); ctx.moveTo(-10, -40); ctx.quadraticCurveTo(40, -100, 0, -140); ctx.lineWidth = 20; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#f2e6c8'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50, -40); ctx.quadraticCurveTo(-110, -90, -80, -140); ctx.lineWidth = 20; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#f2e6c8'; ctx.stroke();
  // œil furieux
  circle(-30, -8, 14, '#fff', OUT, 4); circle(-34, -6, 7, OUT); line(-52, -30, -8, -20, OUT, 7);
  ctx.restore();
  // vapeur des naseaux
  if (run > 0) for (let i = 0; i < 2; i++) { const u = (t * 2.5 + i / 2) % 1; ctx.save(); ctx.globalAlpha = 0.8 * (1 - u); circle(-280 - u * 80, 40 - u * 30 + i * 20, 14 + u * 18, '#ffffff', '#cfcfcf', 2); ctx.restore(); }
  ctx.restore();
}
// cochon sauvage (de profil, tourné vers la gauche)
function wildPig(t, x, y, s = 1, run = 0, flip = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (flip ? -1 : 1), s);
  const g = Math.sin(t * 26) * run;
  [[-70, 1], [-20, -1], [60, 1], [100, -1]].forEach(([lx, ph]) => { ctx.save(); ctx.translate(lx, 30); ctx.rotate(g * ph * 0.5); rr(-11, 0, 22, 70, 8); fs('#4a3226', OUT, 4); ctx.restore(); });
  ellipse(10, 0, 130, 70, 0, '#6a4a38', OUT, 6);
  for (let i = 0; i < 6; i++) line(-60 + i * 25, -68, -54 + i * 25, -90, '#3a281e', 6); // poils du dos
  ellipse(-120, -6, 60, 48, 0, '#6a4a38', OUT, 6);
  ellipse(-172, 6, 22, 20, 0, '#c98f7a', OUT, 4); circle(-178, 4, 4, OUT); circle(-166, 8, 4, OUT);
  ctx.beginPath(); ctx.moveTo(-150, 24); ctx.quadraticCurveTo(-170, 10, -160, -6); ctx.strokeStyle = '#f2e6c8'; ctx.lineWidth = 7; ctx.stroke(); // défense
  circle(-128, -22, 8, OUT); poly([[-100, -44], [-80, -80], [-70, -40]], '#4a3226', OUT, 4);
  ctx.beginPath(); ctx.moveTo(140, -10); ctx.quadraticCurveTo(170, -30, 160, 10); ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
}
// carte sur parchemin (kind : 'bresil' ou 'hispaniola')
function parchMap(t, x, y, s, kind, k = 1) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.rotate(-0.03);
  rr(-360, -300, 720, 600, 20); fs('#f3e2b8', OUT, 8); rr(-330, -270, 660, 540, 10); fs('#a9d8ef', '#c9a96a', 4);
  ctx.save(); rr(-330, -270, 660, 540, 10); ctx.clip();
  for (let i = 0; i < 6; i++) { const yy = -220 + i * 90; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-300, yy); ctx.quadraticCurveTo(-270, yy - 10, -240, yy); ctx.stroke(); }
  if (kind === 'bresil') { // Amérique du Sud stylisée
    ctx.beginPath(); ctx.moveTo(-160, -280); ctx.quadraticCurveTo(60, -300, 170, -180); ctx.quadraticCurveTo(300, -100, 240, 10); ctx.quadraticCurveTo(160, 120, 60, 200); ctx.quadraticCurveTo(-10, 280, -40, 300);
    ctx.quadraticCurveTo(-80, 160, -120, 40); ctx.quadraticCurveTo(-230, -80, -200, -200); ctx.closePath(); fs('#8cc46a', '#4e7a35', 6);
    circle(170, -40, 18, '#d3202b', OUT, 4);
  } else { // Hispaniola + la Tortue
    ctx.beginPath(); ctx.moveTo(-300, -10); ctx.quadraticCurveTo(-260, -60, -150, -40); ctx.lineTo(-60, -110); ctx.quadraticCurveTo(80, -150, 200, -90); ctx.quadraticCurveTo(300, -60, 320, 20);
    ctx.quadraticCurveTo(260, 120, 120, 90); ctx.quadraticCurveTo(0, 130, -90, 60); ctx.quadraticCurveTo(-180, 30, -250, 60); ctx.quadraticCurveTo(-320, 40, -300, -10); ctx.closePath(); fs('#8cc46a', '#4e7a35', 6);
    ellipse(-110, -180, 70, 22, -0.1, '#8cc46a', '#4e7a35', 5); // la Tortue
    circle(-180, 0, 16, '#d3202b', OUT, 4);
  }
  ctx.restore();
  ctx.restore();
}
// peau tannée (tendue sur un cadre)
function hide(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-90, -110); ctx.quadraticCurveTo(0, -80, 90, -110); ctx.lineTo(120, -40); ctx.quadraticCurveTo(80, 0, 120, 50); ctx.lineTo(90, 120); ctx.quadraticCurveTo(0, 90, -90, 120);
  ctx.lineTo(-120, 50); ctx.quadraticCurveTo(-80, 0, -120, -40); ctx.closePath(); fs('#c99a5e', OUT, 6);
  ellipse(-20, -10, 40, 30, 0.3, '#a87a42'); ellipse(40, 50, 28, 20, -0.2, '#a87a42');
  ctx.restore();
}
// ballot de viande (paquet ficelé)
function bundle(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-90, -60, 180, 120, 26); fs('#d9b27a', OUT, 6); line(-90, 0, 90, 0, '#6b4a2a', 7); line(0, -60, 0, 60, '#6b4a2a', 7); ctx.restore(); }
// soldat espagnol (silhouette : morion + pique), tourné vers la gauche
function spaniard(t, x, y, s, step = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = Math.sin(t * 10 + x) * step;
  line(-14, 140, -24 - g * 20, 260, OUT, 12); line(14, 140, 24 + g * 20, 260, OUT, 12);
  rr(-48, 0, 96, 150, 18); fs('#b33a2e', OUT, 6); rr(-48, 60, 96, 20, 4); fs('#f2c94c', OUT, 3);
  circle(0, -40, 46, SKIN, OUT, 5); circle(-16, -42, 6, OUT); line(-26, -18, -4, -14, OUT, 5);
  // morion
  ctx.beginPath(); ctx.moveTo(-80, -64); ctx.quadraticCurveTo(0, -40, 80, -64); ctx.quadraticCurveTo(50, -96, 30, -90); ctx.quadraticCurveTo(10, -150, 0, -150); ctx.quadraticCurveTo(-10, -150, -30, -90); ctx.quadraticCurveTo(-50, -96, -80, -64); ctx.closePath(); fs('#b9bec6', OUT, 5);
  // pique
  line(-70, 260, -70, -230, '#7a4a22', 9); poly([[-70, -290], [-88, -226], [-52, -226]], '#cfd4da', OUT, 4); line(-70, 60, -40, 70, OUT, 10);
  ctx.restore();
}
// drapeau espagnol (croix de Bourgogne)
function burgundyFlag(t, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(0, 0, 0, -420, '#7a4a22', 12);
  ctx.beginPath(); ctx.moveTo(6, -410); for (let i = 0; i <= 8; i++) ctx.lineTo(6 + i * 30, -410 + Math.sin(t * 5 + i * 0.7) * 10);
  for (let i = 8; i >= 0; i--) ctx.lineTo(6 + i * 30, -250 + Math.sin(t * 5 + i * 0.7) * 10); ctx.closePath(); fs('#ffffff', OUT, 5);
  line(40, -390, 210, -270, '#c8202e', 18); line(210, -390, 40, -270, '#c8202e', 18);
  ctx.restore();
}
// bulle « BOUCAN ! » qui tremble (le bruit)
function noiseBurst(t, x, y, s, txt) {
  ctx.save(); ctx.translate(x + Math.sin(t * 70) * 6, y + Math.cos(t * 60) * 6); ctx.scale(s, s);
  const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = i % 2 ? 190 : 260; pts.push([Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.8]); }
  poly(pts, '#FFD93B', OUT, 8);
  ctx.font = '900 110px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#111'; ctx.lineWidth = 14; ctx.strokeText(txt, 0, 8); ctx.fillStyle = '#d3202b'; ctx.fillText(txt, 0, 8);
  ctx.restore();
}
// points d'interrogation qui flottent
function qmarks(t, x, y, s = 1) {
  ctx.font = `900 ${Math.round(120 * s)}px Pop`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  [[-120, 0, 0], [0, -60, 1], [120, 10, 2]].forEach(([dx, dy, i]) => { const yy = y + dy + Math.sin(t * 4 + i) * 16; ctx.strokeStyle = '#111'; ctx.lineWidth = 12; ctx.strokeText('?', x + dx * s, yy); ctx.fillStyle = '#FFD93B'; ctx.fillText('?', x + dx * s, yy); });
}
// larmes de Coco (la fumée pique)
function tears(t, x, y, s) { for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i / 2) % 1; ellipse(x + (i ? 30 : -10) * s, y + u * 90 * s, 9 * s, 14 * s, 0, '#7cc8f2', OUT, 2); } }
