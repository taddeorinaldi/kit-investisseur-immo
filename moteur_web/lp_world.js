// ================= « Poser un lapin » : taverne, lapin, Coco, flashbacks =================

// ---------- la taverne ----------
function tavern(t, o = {}) {
  // mur de planches
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-600, -400, 2300, 2400);
  for (let x = -600; x < 1700; x += 120) { line(x, -400, x, 1420, '#6e4520', 5); }
  // poutres
  for (const y of [120, 1420]) { rr(-600, y - 40, 2300, 80, 6); fs('#4e2d12', OUT, 6); }
  // fenêtre sur le port
  rr(80, 300, 380, 300, 8); fs('#8fd0f5', OUT, 8);
  ctx.save(); rr(80, 300, 380, 300, 8); ctx.clip(); ctx.fillStyle = '#2a9ad4'; ctx.fillRect(80, 470, 380, 140); drawShip(150, 520, 0.55, t, { flag: 'pirate' }); ctx.restore();
  line(270, 300, 270, 600, '#4e2d12', 10); line(80, 450, 460, 450, '#4e2d12', 10); rr(80, 300, 380, 300, 8); fs(null, OUT, 8);
  // étagère + bouteilles
  rr(600, 330, 420, 24, 4); fs('#4e2d12', OUT, 4); rr(600, 520, 420, 24, 4); fs('#4e2d12', OUT, 4);
  ['#3fae6b', '#c8202e', '#e0ad2e', '#2453b8', '#7b3fa0', '#3fae6b', '#c8202e'].forEach((c, i) => {
    const x = 630 + i * 56; rr(x, 250, 36, 80, 10); fs(c, OUT, 4); rr(x + 10, 220, 16, 34, 4); fs(c, OUT, 3);
    const x2 = 640 + i * 54; if (i < 6) { ellipse(x2 + 16, 490, 22, 30, 0, i % 2 ? '#a8743a' : '#6b3f1d', OUT, 4); }
  });
  // lanternes (lueur chaude)
  for (const [lx, ly] of [[520, 220], [950, 680]]) {
    const g = ctx.createRadialGradient(lx, ly + 40, 10, lx, ly + 40, 260); g.addColorStop(0, 'rgba(255,214,120,.55)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g; ctx.fillRect(lx - 260, ly - 220, 520, 520);
    line(lx, ly - 120, lx, ly, '#2b2b2b', 4); rr(lx - 30, ly, 60, 80, 10); fs('#ffd36b', OUT, 5); rr(lx - 36, ly - 8, 72, 14, 4); fs('#2b2b2b');
  }
  // tonneaux
  for (const [bx, by] of [[880, 1240], [1000, 1250], [940, 1110]]) { ellipse(bx, by, 70, 90, 0, '#8a5527', OUT, 6); line(bx - 66, by - 30, bx + 66, by - 30, '#4e2d12', 6); line(bx - 66, by + 30, bx + 66, by + 30, '#4e2d12', 6); }
  // enseigne
  if (!o.noSign) { rr(560, 640, 330, 90, 8); fs('#6b3f1d', OUT, 6); rr(570, 650, 310, 70, 4); fs(null, '#c9962f', 4); ctx.fillStyle = '#f7ead2'; ctx.font = '900 34px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LE PERROQUET IVRE', 725, 686, 290); }
  // plancher
  ctx.fillStyle = '#a8743a'; ctx.fillRect(-600, 1420, 2300, 1000);
  for (let y = 1420, r = 0; y < 2400; y += 70, r++) { line(-600, y, 1700, y, '#7d5226', 4); for (let x = -600 + (r % 2) * 150; x < 1700; x += 300) line(x, y, x, y + 70, '#7d5226', 3); }
  line(-600, 1420, 1700, 1420, OUT, 5);
}
function tavernTable(x, y, w = 560) { // table vue de face (cache le bas du corps)
  rr(x - w / 2, y, w, 40, 8); fs('#7a4a22', OUT, 6);
  rr(x - w / 2 + 30, y + 40, w - 60, 460, 6); fs('#5d3a1d', OUT, 6);
  line(x - w / 2 + 30, y + 120, x + w / 2 - 30, y + 120, '#4e2d12', 5);
}
function mug(x, y, s = 1, foam = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-40, -90, 80, 90, 10); fs('#a8743a', OUT, 5); line(-40, -60, 40, -60, '#7d5226', 4); line(-40, -30, 40, -30, '#7d5226', 4);
  ctx.beginPath(); ctx.arc(48, -45, 22, -1.2, 1.2); ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.stroke();
  if (foam) { circle(-25, -92, 16, '#fff8e0', OUT, 3); circle(0, -98, 18, '#fff8e0', OUT, 3); circle(24, -92, 16, '#fff8e0', OUT, 3); }
  ctx.restore();
}
function hourglass(x, y, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-50, -110, 100, 16, 4); fs('#6b3f1d', OUT, 4); rr(-50, 94, 100, 16, 4); fs('#6b3f1d', OUT, 4);
  poly([[-40, -94], [40, -94], [6, 0], [40, 94], [-40, 94], [-6, 0]], 'rgba(220,240,255,.6)', OUT, 4);
  const u = (t * 0.15) % 1; poly([[-30 + 26 * u, -80 + 70 * u], [30 - 26 * u, -80 + 70 * u], [4, -4], [-4, -4]], '#e9c46a'); poly([[-34, 90], [34, 90], [10 + 20 * (1 - u), 90 - 60 * u], [-10 - 20 * (1 - u), 90 - 60 * u]], '#e9c46a');
  line(0, -4, 0, 90, '#e9c46a', 3);
  ctx.restore();
}

// ---------- le lapin ----------
function drawRabbit(t, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.rot || 0);
  const ear = Math.sin(t * 3) * 0.06 + (o.earUp || 0);
  // oreilles
  [[-34, -1], [34, 1]].forEach(([ex, d]) => { ctx.save(); ctx.translate(ex, -150); ctx.rotate(d * (0.12 + ear)); ellipse(0, -110, 34, 115, 0, '#ffffff', OUT, 6); ellipse(0, -110, 16, 85, 0, '#f7b6c8'); ctx.restore(); });
  // corps
  ellipse(0, 40, 120, 130, 0, '#ffffff', OUT, 6);
  ellipse(-70, 150, 50, 26, 0, '#ffffff', OUT, 5); ellipse(70, 150, 50, 26, 0, '#ffffff', OUT, 5);
  // tête
  circle(0, -110, 95, '#ffffff', OUT, 6);
  const bl = (t + x * 0.01) % 3.3 < 0.12 ? 0.15 : 1;
  ellipse(-36, -125, 14, 18 * bl, 0, '#1b1b1b'); ellipse(36, -125, 14, 18 * bl, 0, '#1b1b1b');
  if (bl > 0.5) { circle(-31, -132, 5, '#fff'); circle(41, -132, 5, '#fff'); }
  ellipse(-62, -88, 18, 10, 0, 'rgba(247,150,170,.6)'); ellipse(62, -88, 18, 10, 0, 'rgba(247,150,170,.6)');
  poly([[-12, -90], [12, -90], [0, -76]], '#f48aa6', OUT, 3);
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.quadraticCurveTo(-14, -60, -26, -68); ctx.moveTo(0, -76); ctx.quadraticCurveTo(14, -60, 26, -68); ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.stroke();
  rr(-14, -70, 13, 18, 3); fs('#fff', OUT, 2); rr(1, -70, 13, 18, 3); fs('#fff', OUT, 2);
  [[-1, -88], [1, -88]].forEach(([d, wy]) => { for (let k = -1; k <= 1; k++) line(d * 30, wy + k * 8, d * 95, wy + k * 14, '#555', 3); });
  // pattes avant
  ellipse(-40, 120, 26, 34, 0, '#ffffff', OUT, 5); ellipse(40, 120, 26, 34, 0, '#ffffff', OUT, 5);
  ctx.restore();
}

// ---------- Coco qui parle (gros plan) ----------
function drawCocoTalk(t, x, y, s, m) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bob = Math.sin(t * 6) * 6;
  poly([[-20, 120], [-90, 330], [40, 300]], '#2457c5', OUT, 6);
  ellipse(0, 90, 120, 160, 0.1, '#2ea84e', OUT, 7);
  ctx.save(); ctx.translate(-50, 120); ctx.rotate(-0.25 + (m > 0.3 ? Math.sin(t * 30) * 0.3 : 0)); ellipse(0, 0, 60, 110, 0, '#e22a2a', OUT, 6); ctx.restore();
  ctx.translate(0, bob);
  circle(30, -120, 120, '#2ea84e', OUT, 7);
  // bec (s'ouvre avec la voix)
  const op = 10 + 55 * m;
  ctx.save(); ctx.translate(-70, -110);
  poly([[0, -30], [-110, 10 - op * 0.2], [-20, 8]], '#f6c21c', OUT, 6);
  poly([[0, 10], [-80, 30 + op * 0.6], [-10, 40]], '#e0a812', OUT, 6);
  ctx.restore();
  circle(50, -160, 26, '#fff', OUT, 5); circle(42, -160, 12, OUT); circle(38, -165, 4, '#fff');
  line(20, -200, 80, -215, OUT, 8);
  ctx.restore();
}

// ---------- flashback « Paris, vers 1880 » ----------
function sepia(label) {
  ctx.save();
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#a07a4c'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.globalCompositeOperation = 'source-over';
  const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1200); g.addColorStop(0, 'rgba(40,25,10,0)'); g.addColorStop(1, 'rgba(40,25,10,.65)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 90; i++) { const x = Math.random() * 1080, y = Math.random() * 1920; ctx.fillStyle = `rgba(30,20,10,${Math.random() * 0.25})`; ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3); }
  if (Math.random() < 0.3) { ctx.fillStyle = 'rgba(30,20,10,.18)'; ctx.fillRect(Math.random() * 1080, 0, 3, 1920); }
  if (label) { rr(60, 560, 460, 90, 10); fs('rgba(247,234,210,.92)', '#3a2a1a', 5); ctx.fillStyle = '#3a2a1a'; ctx.font = '900 46px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 290, 607, 420); }
  ctx.restore();
}
function parisStreet(t) {
  ctx.fillStyle = '#c9d6e3'; ctx.fillRect(-600, -400, 2300, 2400);
  // immeubles haussmanniens
  for (let i = 0; i < 4; i++) { const x = -60 + i * 300; rr(x, 220, 290, 1200, 4); fs(i % 2 ? '#e7dcc4' : '#efe6d2', OUT, 5); ctx.beginPath(); ctx.moveTo(x - 10, 220); ctx.lineTo(x + 145, 120); ctx.lineTo(x + 300, 220); ctx.closePath(); fs('#6d7a8a', OUT, 5);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { rr(x + 50 + c * 120, 300 + r * 230, 70, 140, 4); fs('#5a6b7d', OUT, 4); rr(x + 36 + c * 120, 440 + r * 230, 98, 12, 3); fs('#2b2b2b'); } }
  ctx.fillStyle = '#b8ab95'; ctx.fillRect(-600, 1420, 2300, 1000); line(-600, 1420, 1700, 1420, OUT, 5);
  for (let y = 1460, r = 0; y < 2400; y += 52, r++) for (let x = -560 + (r % 2) * 45; x < 1700; x += 90) ellipse(x, y, 38, 20, 0, '#c9bca4', '#9e927d', 3);
}
function gasLamp(x) { line(x, 1440, x, 700, '#2b2b2b', 16); rr(x - 40, 620, 80, 90, 10); fs('#ffe9a8', OUT, 6); poly([[x - 50, 620], [x + 50, 620], [x, 580]], '#2b2b2b', OUT, 4); rr(x - 40, 1420, 80, 30, 6); fs('#2b2b2b'); }
function bigClock(x, y, t, speed) {
  circle(x, y, 120, '#f7ead2', OUT, 8); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(x + Math.cos(a) * 96, y + Math.sin(a) * 96, x + Math.cos(a) * 110, y + Math.sin(a) * 110, OUT, 5); }
  const a1 = t * speed, a2 = t * speed / 12; line(x, y, x + Math.cos(a1) * 90, y + Math.sin(a1) * 90, OUT, 6); line(x, y, x + Math.cos(a2) * 60, y + Math.sin(a2) * 60, OUT, 9); circle(x, y, 10, OUT);
}
function cafeTable(x, y) { ellipse(x, y, 170, 36, 0, '#e8e2d4', OUT, 6); line(x, y + 36, x, y + 300, OUT, 10); ellipse(x, y + 300, 80, 18, 0, OUT); }
function fairStall(t) {
  ctx.fillStyle = '#d8c39c'; ctx.fillRect(-600, -400, 2300, 2400);
  rr(60, 380, 960, 1040, 8); fs('#7a4a22', OUT, 8);
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#c8202e'; ctx.beginPath(); ctx.moveTo(40 + i * 125, 260); ctx.lineTo(165 + i * 125, 260); ctx.lineTo(165 + i * 125, 400); ctx.quadraticCurveTo(102 + i * 125, 450, 40 + i * 125, 400); ctx.closePath(); ctx.fill(); }
  line(40, 260, 1040, 260, OUT, 8);
  rr(290, 190, 500, 90, 8); fs('#f3c63c', OUT, 6); ctx.fillStyle = '#3a2a1a'; ctx.font = '900 54px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TIR AU LAPIN', 540, 238);
  rr(100, 820, 880, 30, 6); fs('#5d3a1d', OUT, 5);
  ctx.fillStyle = '#a8743a'; ctx.fillRect(-600, 1420, 2300, 1000); rr(60, 1180, 960, 240, 8); fs('#8a5527', OUT, 8);
}
// cible lapin en bois (tir forain)
function rabbitTarget(x, y, s, down) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (down ? 0.15 : 1));
  ellipse(-14, -120, 14, 46, -0.15, '#efe6d2', OUT, 4); ellipse(14, -120, 14, 46, 0.15, '#efe6d2', OUT, 4);
  circle(0, -60, 36, '#efe6d2', OUT, 4); ellipse(0, 0, 44, 50, 0, '#efe6d2', OUT, 4); circle(-12, -64, 5, OUT); circle(12, -64, 5, OUT);
  rr(-50, 40, 100, 16, 3); fs('#5d3a1d', OUT, 3);
  ctx.restore();
}

// ---------- personnages de l'épisode (même style) ----------
function hatTop(t, o) { rr(-80, -330, 160, 130, 8); fs('#1b1b1b', OUT, 5); ctx.beginPath(); ctx.ellipse(0, -205, 150, 24, 0, 0, 7); fs('#1b1b1b', OUT, 5); rr(-80, -232, 160, 20, 3); fs('#7b1e3a'); }
function hatCap(t, o) { ctx.beginPath(); ctx.arc(0, -205, 105, Math.PI, 0); ctx.closePath(); fs('#5a6b7d', OUT, 5); ctx.beginPath(); ctx.ellipse(-70, -205, 90, 20, 0, Math.PI, 2 * Math.PI); fs('#3d4a57', OUT, 4); }
function hatBoater(t, o) { ctx.beginPath(); ctx.ellipse(0, -222, 165, 28, 0, 0, 7); fs('#f2d68e', OUT, 5); rr(-90, -290, 180, 70, 10); fs('#f2d68e', OUT, 5); rr(-90, -250, 180, 22, 3); fs('#c8202e'); }
function hairBun(t, o) { circle(0, -268, 46, '#3a2416', OUT, 5); }
function bonnetFlower(t, o) { ctx.beginPath(); ctx.ellipse(0, -235, 140, 40, 0, 0, 7); fs('#e9a6e0', OUT, 5); circle(70, -255, 22, '#f2a93b', OUT, 3); circle(40, -262, 18, '#fff', OUT, 3); }
Object.assign(NPC, {
  rosa:     { name: 'Rosa', coat: '#c8553d', woman: true, hair: 'long', hairCol: '#3a2416', shirt: '#f4efe4', drawExtra: hairBun },
  dandy:    { name: 'Le dandy', coat: '#2b2b2b', beard: 'mustache', shirt: '#ffffff', drawExtra: hatTop },
  dame:     { name: 'La dame', coat: '#7b3fa0', woman: true, hair: 'long', hairCol: '#c98a3a', drawExtra: bonnetFlower },
  etudiant: { name: "L'étudiant", coat: '#4a5d70', scarf: '#c8202e', drawExtra: hatCap },
  forain:   { name: 'Le forain', coat: '#c8202e', coatPattern: 'calico', beard: 'mustache', shirt: '#f4efe4', drawExtra: hatBoater },
});
