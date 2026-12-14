// ================= « D'où vient le Père Noël ? » : décors (Saint-Malo sous la neige, Dijon, Myre, Bari, New York) + personnages =================
const GROUND_Y = 1500;   // pieds des personnages

// ---------- neige qui tombe (repère écran) ----------
function snowfall(t, n = 70, a = 0.9) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) {
    const sp = 60 + (i * 37) % 90, x = ((i * 157.3 + Math.sin(t * 0.9 + i) * 40) % 1180 + 1180) % 1180 - 50, y = ((i * 263.7 + t * sp) % 2000 + 2000) % 2000 - 40;
    ctx.globalAlpha = a * (0.55 + 0.45 * ((i * 7) % 5) / 4); circle(x, y, 4 + (i % 4) * 2.2, '#ffffff');
  }
  ctx.restore();
}
function snowCap(x, y, w, h = 26) { // couche de neige sur un toit / un rebord
  ctx.beginPath(); ctx.moveTo(x - 8, y + 6);
  for (let k = 0; k <= 6; k++) ctx.quadraticCurveTo(x + w * (k - 0.5) / 6, y - h * (0.7 + 0.3 * Math.sin(k * 2.1)), x + w * k / 6, y);
  ctx.lineTo(x + w + 8, y + 6); ctx.quadraticCurveTo(x + w / 2, y + 22, x - 8, y + 6); fs('#ffffff', OUT, 4);
}

// ---------- Saint-Malo sous la neige (jour, ciel clair) ----------
function maloSnow(t, o = {}) {
  const g = ctx.createLinearGradient(0, -500, 0, 1100); g.addColorStop(0, '#7cc4f5'); g.addColorStop(1, '#e8f6ff');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2100);
  circle(880, 150, 80, '#fff3c4', '#f6d77a', 6);
  // mer d'hiver + navire
  ctx.fillStyle = '#3d7fb8'; ctx.fillRect(-900, 980, 2900, 300);
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let r = 0; r < 4; r++) { const y = 1010 + r * 55, off = ((t * 26 * (1 + r * 0.3) + r * 60) % 170 + 170) % 170; for (let x = -500 - off; x < 1600; x += 170) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 24, y - 10, x + 48, y); ctx.stroke(); } }
  if (!o.noShip) drawShip(o.shipX === undefined ? 760 : o.shipX, 990, 0.5, t, { flag: 'pirate', label: 'JOLI ROUGE' });
  // remparts et maisons de granit au fond, toits enneigés
  if (!o.noTown) {
    [[-380, 560], [-120, 520], [140, 600]].forEach(([x, top], i) => {
      rr(x, top, 230, 980 - top, 4); fs('#9aa3ad', OUT, 5);
      poly([[x - 16, top], [x + 115, top - 120], [x + 246, top]], '#4a5560', OUT, 5); snowCap(x - 10, top - 4, 250, 30);
      for (const fx of [x + 40, x + 140]) { rr(fx, top + 70, 50, 80, 4); fs(i === 1 ? '#ffd76a' : '#2c3e50', OUT, 4); }
    });
    rr(-900, 900, 1260, 90, 0); fs('#8b949e', OUT, 5); for (let x = -880; x < 360; x += 70) rr(x, 870, 44, 34, 3), fs('#8b949e', OUT, 4);
    snowCap(-900, 900, 1260, 22);
  }
  // quai enneigé
  ctx.beginPath(); ctx.moveTo(-900, 1260); ctx.lineTo(2000, 1260); ctx.lineTo(2000, 2700); ctx.lineTo(-900, 2700); ctx.closePath(); fs('#f4f9ff', OUT, 6);
  [[120, 1700], [880, 1780], [420, 1880], [980, 1620], [260, 1460]].forEach(([x, y]) => ellipse(x, y, 60, 12, 0, '#dbe8f5'));
  if (!o.noBollards) [[70, 1350], [1010, 1350]].forEach(([x, y]) => { rr(x - 26, y - 90, 52, 100, 10); fs('#3b3b3b', OUT, 5); ellipse(x, y - 92, 32, 14, 0, '#ffffff', OUT, 4); });
}

// ---------- Dijon de nuit : façade gothique de la cathédrale ----------
function dijonNight(t, o = {}) {
  const g = ctx.createLinearGradient(0, -600, 0, 1300); g.addColorStop(0, '#0c1433'); g.addColorStop(1, '#2d3f74');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2300);
  for (let i = 0; i < 40; i++) { const x = (i * 197) % 1700 - 300, y = (i * 113) % 700 - 300; circle(x, y, 2 + (i % 3), `rgba(255,255,230,${0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))})`); }
  ctx.save(); ctx.translate(540, 0);
  // flèche + tours
  poly([[-60, 150], [0, -420], [60, 150]], '#3c3f52', OUT, 6);
  rr(-420, 160, 240, 1200, 4); fs('#55596e', OUT, 6); rr(180, 160, 240, 1200, 4); fs('#55596e', OUT, 6);
  rr(-200, 300, 400, 1060, 4); fs('#62667c', OUT, 6);
  poly([[-200, 300], [0, 120], [200, 300]], '#4b4f63', OUT, 6);
  // rosace
  circle(0, 520, 120, '#2c3460', OUT, 6); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; line(0, 520, Math.cos(a) * 118, 520 + Math.sin(a) * 118, OUT, 4); circle(Math.cos(a) * 75, 520 + Math.sin(a) * 75, 24, ['#c94a4a', '#e0b84a', '#4a7ac9'][k % 3], OUT, 3); }
  circle(0, 520, 30, '#e0b84a', OUT, 4);
  // portail
  ctx.beginPath(); ctx.moveTo(-130, 1360); ctx.lineTo(-130, 900); ctx.quadraticCurveTo(0, 700, 130, 900); ctx.lineTo(130, 1360); ctx.closePath(); fs('#2a1c12', OUT, 6);
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(sx * (330 - k * 30), 1360); ctx.lineTo(sx * (330 - k * 30), 500 + k * 60); ctx.lineTo(sx * (300 - k * 30), 440 + k * 60); ctx.lineTo(sx * (270 - k * 30), 500 + k * 60); ctx.lineTo(sx * (270 - k * 30), 1360); fs('#2c3460', OUT, 4); }
  ctx.restore();
  // grilles devant la cathédrale
  if (!o.noRail) { line(-900, 1240, 2000, 1240, '#141414', 10); for (let x = -880; x < 2000; x += 46) { line(x, 1240, x, 1440, '#141414', 7); poly([[x - 10, 1240], [x, 1214], [x + 10, 1240]], '#141414'); } line(-900, 1420, 2000, 1420, '#141414', 8); }
  // parvis
  ctx.fillStyle = '#3d3f4c'; ctx.fillRect(-900, 1440, 2900, 1400); line(-900, 1440, 2000, 1440, OUT, 6);
  for (let r = 0, y = 1470; y < 2600; r++, y += 60) for (let x = -900 + (r % 2) * 60; x < 2000; x += 120) rr(x, y, 112, 52, 6), fs('#4a4c5a');
}

// ---------- Myre (Turquie), au soleil ----------
function myra(t, o = {}) {
  const g = ctx.createLinearGradient(0, -500, 0, 1000); g.addColorStop(0, '#2f9be8'); g.addColorStop(1, '#bfe6ff');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2000);
  circle(860, 160, 100, '#ffe066', '#f2b632', 8);
  // collines + tombeaux lyciens taillés dans la falaise
  ctx.beginPath(); ctx.moveTo(-900, 900); ctx.quadraticCurveTo(-300, 420, 200, 640); ctx.quadraticCurveTo(700, 380, 1300, 700); ctx.lineTo(2000, 1100); ctx.lineTo(-900, 1100); ctx.closePath(); fs('#d8b27a', OUT, 6);
  [[-80, 620], [40, 600], [700, 560], [820, 600]].forEach(([x, y]) => { rr(x, y, 70, 90, 4); fs('#c49a62', OUT, 4); poly([[x - 6, y], [x + 35, y - 30], [x + 76, y]], '#c49a62', OUT, 4); });
  ctx.fillStyle = '#2a8fd6'; ctx.fillRect(-900, 980, 2900, 180);
  // maisons blanches
  [[-300, 1020], [-60, 1000], [600, 1010], [860, 1030]].forEach(([x, y], i) => { rr(x, y - 260, 240, 300, 6); fs('#fbf6ec', OUT, 5); rr(x - 10, y - 280, 260, 30, 6); fs('#e7d9c0', OUT, 4); rr(x + 90, y - 120, 60, 160, 20); fs(['#2453b8', '#c8202e'][i % 2], OUT, 4); rr(x + 30, y - 210, 50, 50, 6); fs('#2c5f8a', OUT, 4); });
  ctx.beginPath(); ctx.moveTo(-900, 1240); ctx.lineTo(2000, 1240); ctx.lineTo(2000, 2700); ctx.lineTo(-900, 2700); ctx.closePath(); fs('#ead2a3', OUT, 6);
  [[160, 1650], [900, 1760], [470, 1900]].forEach(([x, y]) => ellipse(x, y, 50, 12, 0, '#d9bd88'));
  if (!o.noOlive) olive(-20, 1260, t), olive(1080, 1280, t, true);
}
function olive(x, y, t, flip = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -1 : 1, 1);
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(-40, -200, 10, -380); ctx.lineTo(50, -380); ctx.quadraticCurveTo(10, -200, 30, 0); ctx.closePath(); fs('#7a5a3a', OUT, 5);
  [[0, -420, 120], [-90, -360, 90], [100, -370, 95], [20, -520, 90]].forEach(([cx, cy, r]) => circle(cx + Math.sin(t * 1.2 + cx) * 4, cy, r, '#6f8f3e', OUT, 5));
  ctx.restore();
}

// ---------- maison de nuit avec fenêtre (la légende des trois dots) ----------
function nightHouse(t, o = {}) {
  const g = ctx.createLinearGradient(0, -500, 0, 1200); g.addColorStop(0, '#0f1a3d'); g.addColorStop(1, '#2f4a80');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2200);
  circle(860, 200, 70, '#fff6cf', OUT, 5); circle(890, 180, 60, '#0f1a3d');
  rr(-100, 300, 1280, 1300, 6); fs('#e7d9c0', OUT, 6);
  // fenêtre éclairée
  rr(340, 560, 400, 420, 16); fs('#ffd76a', OUT, 8); line(540, 560, 540, 980, OUT, 8); line(340, 770, 740, 770, OUT, 8);
  rr(300, 980, 480, 40, 8); fs('#b89c6a', OUT, 5);
  ctx.fillStyle = '#c9b48f'; ctx.fillRect(-900, 1560, 2900, 1200); line(-900, 1560, 2000, 1560, OUT, 6);
}
function goldBag(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-40, -20); ctx.quadraticCurveTo(-70, 60, 0, 70); ctx.quadraticCurveTo(70, 60, 40, -20); ctx.closePath(); fs('#b8873e', OUT, 5);
  rr(-28, -40, 56, 22, 8); fs('#8c6326', OUT, 4); circle(0, 30, 18, GOLD, OUT, 3);
  ctx.restore();
}

// ---------- Bari, la nuit : navire et basilique romane ----------
function bariNight(t, o = {}) {
  const g = ctx.createLinearGradient(0, -500, 0, 1200); g.addColorStop(0, '#101d45'); g.addColorStop(1, '#35558f');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2200);
  for (let i = 0; i < 30; i++) circle((i * 211) % 1700 - 300, (i * 97) % 600 - 250, 2 + (i % 3), `rgba(255,255,230,${0.5 + 0.4 * Math.sin(t * 2 + i)})`);
  circle(180, 160, 70, '#fff6cf', OUT, 5);
  ctx.fillStyle = '#1d3d73'; ctx.fillRect(-900, 980, 2900, 400);
  ctx.strokeStyle = 'rgba(200,220,255,.5)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let r = 0; r < 5; r++) { const y = 1010 + r * 60, off = ((t * 24 * (1 + r * 0.3) + r * 60) % 170 + 170) % 170; for (let x = -500 - off; x < 1600; x += 170) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 24, y - 10, x + 48, y); ctx.stroke(); } }
  if (o.ship) drawShip(o.shipX || 780, 1000, 0.6, t, {});
  ctx.beginPath(); ctx.moveTo(-900, 1300); ctx.lineTo(2000, 1300); ctx.lineTo(2000, 2700); ctx.lineTo(-900, 2700); ctx.closePath(); fs('#7a6a52', OUT, 6);
  for (let x = -880; x < 2000; x += 140) line(x, 1300, x - 60, 2700, '#6a5b45', 5);
  if (o.night !== false) { ctx.fillStyle = 'rgba(10,20,60,.25)'; ctx.fillRect(-900, -900, 2900, 3700); }
}
function basilica(cx, y, s, t) { // San Nicola de Bari : façade romane claire, deux tours
  ctx.save(); ctx.translate(cx, y); ctx.scale(s, s);
  rr(-420, -700, 200, 700, 4); fs('#efe2c4', OUT, 6); rr(220, -620, 200, 620, 4); fs('#efe2c4', OUT, 6);
  rr(-230, -560, 460, 560, 4); fs('#f4ead2', OUT, 6); poly([[-240, -560], [0, -720], [240, -560]], '#e7d6b0', OUT, 6);
  ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(-80, -220); ctx.arc(0, -220, 80, Math.PI, 0); ctx.lineTo(80, 0); ctx.closePath(); fs('#5a3a1e', OUT, 5);
  circle(0, -420, 60, '#c9b48a', OUT, 5); for (const [x, yy] of [[-330, -560], [-330, -420], [310, -480], [310, -360]]) { rr(x - 20, yy, 40, 80, 20); fs('#3a2a1a', OUT, 4); }
  ctx.restore();
}
function boneChest(x, y, s, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-110, -60, 220, 110, 10); fs('#8a5a2b', OUT, 6); rr(-110, -20, 220, 12, 3); fs(GOLD, OUT, 3);
  ctx.save(); ctx.translate(-110, -60); ctx.rotate(-open * 1.2); rr(0, -40, 220, 44, 14); fs('#9a6a35', OUT, 6); ctx.restore();
  if (open > 0.3) { ctx.save(); ctx.globalAlpha = Math.min(1, (open - 0.3) * 2); bone(-40, -80, 1.0, 0.3); bone(40, -90, 0.9, -0.4); ctx.restore(); }
  ctx.restore();
}
function bone(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rr(-50, -10, 100, 20, 8); fs('#f7f2e2', OUT, 4); [[-50, -12], [-50, 12], [50, -12], [50, 12]].forEach(([a, b]) => circle(a, b, 14, '#f7f2e2', OUT, 4)); rr(-46, -8, 92, 16, 6); fs('#f7f2e2'); ctx.restore(); }

// ---------- New York sous la neige : maisons hollandaises à pignons à gradins ----------
function nySnow(t, o = {}) {
  const night = !!o.night;
  const g = ctx.createLinearGradient(0, -500, 0, 1300);
  if (night) { g.addColorStop(0, '#0c1433'); g.addColorStop(1, '#344a85'); } else { g.addColorStop(0, '#8fc7ee'); g.addColorStop(1, '#eef7ff'); }
  ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2300);
  if (night) { circle(800, 200, 110, '#fff6cf', OUT, 6); for (let i = 0; i < 40; i++) circle((i * 197) % 1700 - 300, (i * 113) % 700 - 300, 2 + (i % 3), `rgba(255,255,230,${0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))})`); }
  const cols = ['#b0492f', '#8e3b2a', '#c9673f', '#9b4a35'];
  [[-420, 520], [-120, 440], [180, 540], [480, 460], [780, 520]].forEach(([x, top], i) => {
    const w = 300; rr(x, top, w, 1300 - top, 0); fs(cols[i % 4], OUT, 6);
    // pignon à gradins
    const st = [[0, 0], [0, -60], [50, -60], [50, -120], [100, -120], [100, -180], [200, -180], [200, -120], [250, -120], [250, -60], [300, -60], [300, 0]].map(([a, b]) => [x + a, top + b]);
    poly(st, cols[i % 4], OUT, 6); snowCap(x + 100, top - 182, 100, 18); snowCap(x, top - 62, 50, 14); snowCap(x + 250, top - 62, 50, 14);
    if (o.chimney !== false && i === 2) { rr(x + 200, top - 300, 70, 140, 4); fs('#6b3a2a', OUT, 5); snowCap(x + 196, top - 302, 78, 16); }
    for (const fx of [x + 50, x + 180]) for (const fy of [top + 80, top + 300]) { rr(fx, fy, 70, 110, 4); fs(night ? '#ffd76a' : '#e8f1fa', OUT, 4); snowCap(fx - 4, fy + 110, 78, 10); }
  });
  ctx.beginPath(); ctx.moveTo(-900, 1300); ctx.lineTo(2000, 1300); ctx.lineTo(2000, 2700); ctx.lineTo(-900, 2700); ctx.closePath(); fs('#f4f9ff', OUT, 6);
  [[160, 1650], [900, 1760], [470, 1900]].forEach(([x, y]) => ellipse(x, y, 60, 12, 0, '#dbe8f5'));
}

// ---------- Dijon le lendemain : la mairie (palais des ducs) au jour ----------
function dijonDay(t) {
  const g = ctx.createLinearGradient(0, -500, 0, 1100); g.addColorStop(0, '#7cc4f5'); g.addColorStop(1, '#f2f8ff');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2100);
  // tour + palais
  rr(640, -200, 220, 1300, 4); fs('#e9dcbf', OUT, 6); rr(620, -240, 260, 60, 4); fs('#d8c8a6', OUT, 5); for (let x = 620; x < 880; x += 52) rr(x, -280, 30, 40, 3), fs('#d8c8a6', OUT, 4);
  rr(-400, 420, 1100, 900, 4); fs('#efe3c8', OUT, 6);
  // toit bourguignon en tuiles vernissées
  poly([[-430, 430], [-300, 170], [600, 170], [730, 430]], '#7a3b2a', OUT, 6);
  ctx.save(); poly([[-430, 430], [-300, 170], [600, 170], [730, 430]]); ctx.clip();
  const tc = ['#e0ad2e', '#2e7d4f', '#7a3b2a', '#1b1b1b'];
  for (let r = 0, y = 180; y < 440; r++, y += 34) for (let x = -440 + (r % 2) * 30; x < 740; x += 60) poly([[x, y], [x + 30, y + 20], [x, y + 40], [x - 30, y + 20]], tc[(r + Math.round(x / 60)) & 3]);
  ctx.restore(); snowCap(-300, 168, 900, 22);
  for (let k = 0; k < 6; k++) { const x = -330 + k * 170; rr(x, 560, 90, 180, 40); fs('#4b6c8a', OUT, 4); rr(x, 880, 90, 180, 40); fs('#4b6c8a', OUT, 4); }
  ctx.beginPath(); ctx.moveTo(-900, 1320); ctx.lineTo(2000, 1320); ctx.lineTo(2000, 2700); ctx.lineTo(-900, 2700); ctx.closePath(); fs('#eef4fb', OUT, 6);
}

// ---------- accessoires ----------
function santaHat(x, y, s, t, ang = 0) { // bonnet rouge à pompon blanc
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  const sw = Math.sin(t * 4) * 10;
  ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(-60, -150, 40, -170); ctx.quadraticCurveTo(150, -180, 200 + sw, -60); ctx.quadraticCurveTo(120, -90, 120, 0); ctx.closePath(); fs('#d3202b', OUT, 6);
  rr(-130, -20, 260, 44, 20); fs('#ffffff', OUT, 5); circle(205 + sw, -55, 30, '#ffffff', OUT, 5);
  ctx.restore();
}
function mitre(x, y, s) { // mitre d'évêque
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-95, 0); ctx.quadraticCurveTo(-110, -150, 0, -250); ctx.quadraticCurveTo(110, -150, 95, 0); ctx.closePath(); fs('#f7f2e2', OUT, 6);
  line(0, -245, 0, 0, GOLD, 14); line(-95, -30, 95, -30, GOLD, 14); circle(0, -130, 16, '#c8202e', OUT, 3);
  ctx.restore();
}
function crozier(x, y, s) { // crosse
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(0, 0, 0, 640, '#c9962f', 14); line(0, 0, 0, 640, OUT, 4);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(0, -110, 110, -110, 100, -30); ctx.bezierCurveTo(95, 10, 50, 10, 50, -20); ctx.strokeStyle = OUT; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = 14; ctx.stroke();
  ctx.restore();
}
function fireBlaze(x, y, s, t, k = 1) { // grandes flammes animées (k : intensité 0..1)
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  [['#ff5a1f', 1.0], ['#ffb02e', 0.72], ['#fff1a8', 0.42]].forEach(([c, r], j) => {
    ctx.beginPath(); ctx.moveTo(-120 * r, 0);
    for (let i = 0; i <= 8; i++) { const u = i / 8, xx = lerp(-120 * r, 120 * r, u), hh = (260 + 120 * Math.sin(t * 13 + i * 1.7 + j)) * r * (1 - Math.abs(u - 0.5) * 1.2); ctx.lineTo(xx, -hh); }
    ctx.lineTo(120 * r, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  });
  for (let i = 0; i < 8; i++) { const u = ((t * 1.3 + i / 8) % 1); circle(Math.sin(i * 3 + t * 4) * 90, -120 - u * 380, 8 * (1 - u) + 2, '#ffb02e'); }
  ctx.restore();
}
function reindeerTeam(x, y, s, t, n = 8) { // traîneau + rennes en silhouette volante
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < n; i++) {
    const rx = 260 + Math.floor(i / 2) * 150 + (i % 2) * 40, ry = -40 - (i % 2) * 40 + Math.sin(t * 8 + i) * 10;
    ellipse(rx, ry, 60, 26, 0, '#7a4a22', OUT, 4); circle(rx + 64, ry - 34, 20, '#7a4a22', OUT, 4);
    line(rx + 66, ry - 52, rx + 50, ry - 92, OUT, 4); line(rx + 66, ry - 52, rx + 90, ry - 92, OUT, 4); line(rx + 56, ry - 78, rx + 40, ry - 90, OUT, 3); line(rx + 82, ry - 78, rx + 100, ry - 86, OUT, 3);
    const lg = Math.sin(t * 12 + i) * 18; line(rx - 30, ry + 20, rx - 40 - lg, ry + 60, OUT, 5); line(rx + 30, ry + 20, rx + 40 + lg, ry + 60, OUT, 5);
    line(rx - 60, ry, rx - 120, ry + 10, '#c9962f', 3);
  }
  // traîneau
  ctx.beginPath(); ctx.moveTo(-180, 40); ctx.quadraticCurveTo(-200, -60, -120, -70); ctx.lineTo(120, -70); ctx.quadraticCurveTo(160, -70, 160, 0); ctx.lineTo(160, 40); ctx.closePath(); fs('#c8202e', OUT, 6);
  ctx.beginPath(); ctx.moveTo(-200, 70); ctx.lineTo(180, 70); ctx.quadraticCurveTo(230, 70, 220, 30); ctx.strokeStyle = GOLD; ctx.lineWidth = 10; ctx.stroke();
  circle(-40, -120, 50, '#f7ecdc', OUT, 4); santaHat(-40, -150, 0.38, t, -0.1); ellipse(-40, -80, 46, 40, 0, '#f6f6f2', OUT, 3);
  ellipse(60, -110, 60, 50, 0, '#7a4a22', OUT, 4);
  ctx.restore();
}
function soda(x, y, s) { // bouteille de soda générique (sans marque)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-30, -200); ctx.lineTo(30, -200); ctx.lineTo(30, -140); ctx.quadraticCurveTo(70, -100, 60, 0); ctx.lineTo(60, 160); ctx.quadraticCurveTo(0, 190, -60, 160); ctx.lineTo(-60, 0); ctx.quadraticCurveTo(-70, -100, -30, -140); ctx.closePath(); fs('#5a2a1a', OUT, 6);
  rr(-62, 20, 124, 70, 6); fs('#d3202b', OUT, 4); rr(-34, -230, 68, 34, 6); fs('#c9c9c9', OUT, 4);
  ctx.restore();
}
function magazine(x, y, s, t, year = '') { // vieille couverture de magazine : Père Noël déjà en rouge
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06); ctx.scale(s, s);
  rr(-200, -280, 400, 560, 10); fs('#f3e6c8', OUT, 6); rr(-200, -280, 400, 90, 10); fs('#2b2b2b');
  ctx.fillStyle = '#f3e6c8'; ctx.font = '900 56px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MAGAZINE', 0, -236);
  ctx.save(); ctx.translate(0, 80); ctx.scale(0.55, 0.55); drawNPC(t, 'santa', { x: 0, y: 0, s: 1, m: 0, still: true, mood: 'happy', noLegs: true }); ctx.restore();
  if (year) { rr(-90, 200, 180, 60, 8); fs('#2b2b2b'); ctx.fillStyle = '#ffd93b'; ctx.font = '900 46px Pop'; ctx.fillText(year, 0, 232); }
  ctx.restore();
}
function kid(t, x, y, s, o = {}) { // enfant en manteau d'hiver (petit personnage)
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const b = Math.sin(t * 7 + x) * (o.cry ? 4 : 1.5);
  line(-16, 120, -18, 200, OUT, 9); line(16, 120, 18, 200, OUT, 9);
  poly([[-36, 0], [36, 0], [56, 130], [-56, 130]], o.col || '#3f6fd8', OUT, 5);
  circle(0, -46 + b, 46, SKIN, OUT, 5);
  ctx.beginPath(); ctx.arc(0, -58 + b, 48, Math.PI, 0); ctx.closePath(); fs(o.cap || '#c8202e', OUT, 4); circle(0, -108 + b, 10, '#fff', OUT, 3);
  circle(-15, -46 + b, 5, OUT); circle(15, -46 + b, 5, OUT);
  if (o.cry) { ellipse(0, -20 + b, 10, 12, 0, '#6a0f14', OUT, 3); ellipse(-22, -30 + b + ((t * 2) % 1) * 30, 5, 8, 0, '#7cc8f2'); ellipse(22, -30 + b + ((t * 2 + 0.5) % 1) * 30, 5, 8, 0, '#7cc8f2'); }
  else if (o.happy) { ctx.beginPath(); ctx.arc(0, -30 + b, 14, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.stroke(); }
  else line(-10, -22 + b, 10, -22 + b, OUT, 4);
  if (o.up) { line(-30, 20, -60, -60, OUT, 8); line(30, 20, 60, -60, OUT, 8); } else { line(-30, 20, -50, 90, OUT, 8); line(30, 20, 50, 90, OUT, 8); }
  ctx.restore();
}
function halo(x, y, s, t) { ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 6); ctx.scale(s, s); ellipse(0, 0, 110, 26, 0, null, '#ffe066', 14); ctx.restore(); }

// ---------- nouveaux personnages ----------
Object.assign(NPC, {
  // saint Nicolas, évêque de Myre : chape rouge, barbe blanche, mitre
  nicolas: { name: 'Saint Nicolas', coat: '#b3202b', beard: 'white', shirt: '#f7f2e2', drawExtra: (t, o) => { mitre(0, -218, 0.95); if (o.crozier !== false) { ctx.save(); ctx.translate(-190, -260); crozier(0, 0, 0.85); ctx.restore(); } } },
  // le Père Noël : manteau rouge, ceinture, bonnet
  santa: { name: 'Père Noël', coat: '#d3202b', beard: 'white', sash: '#1b1b1b', drawExtra: (t) => { santaHat(10, -232, 0.95, t, -0.08); } },
  // prêtre de 1951 : soutane noire, col blanc
  priest: { name: 'Prêtre', coat: '#1d1d24', shirt: '#1d1d24', drawExtra: () => { rr(-24, -52, 48, 18, 4); fs('#ffffff', OUT, 3); ctx.beginPath(); ctx.arc(0, -228, 98, Math.PI * 1.08, Math.PI * 1.92); ctx.lineTo(70, -210); ctx.quadraticCurveTo(0, -235, -75, -205); ctx.closePath(); fs('#3a2a1a', OUT, 4); } },
  // marin de Bari, 1087
  bari: { name: 'Marin de Bari', coat: '#6b4a2a', beard: 'mustache', shirt: '#f4efe4', drawExtra: () => { ctx.beginPath(); ctx.arc(0, -205, 104, Math.PI, 0); ctx.closePath(); fs('#2e5d8a', OUT, 5); } },
});
