// ================= « La dernière bataille de Barbe Noire » (YouTube 16:9, 1920×1080) =================
// Décors, accessoires et personnages. Repère monde = écran à z = 1 (abCam(960, 540, 1)).

// ---------- ambiances ----------
const MOOD = {
  day:    { sky: ['#4fb0ee', '#c6e8fb'], sea: '#1f8fcf', hi: '#4fb3df', wave: 'rgba(255,255,255,.95)', sand: '#f3dba0' },
  dawn:   { sky: ['#5d6f96', '#f0c3a0'], sea: '#4a6d8a', hi: '#7f99ae', wave: 'rgba(235,240,255,.7)', sand: '#d9c69a' },
  dusk:   { sky: ['#2f3570', '#f08a5c'], sea: '#2d4d78', hi: '#566e99', wave: 'rgba(255,220,200,.6)', sand: '#c9ac80' },
  night:  { sky: ['#0b1b45', '#2b4a8a'], sea: '#16336b', hi: '#1f4585', wave: 'rgba(200,220,255,.5)', sand: '#8a7f6a' },
  sunset: { sky: ['#e8743f', '#ffd27a'], sea: '#c56a4c', hi: '#e8955f', wave: 'rgba(255,240,210,.8)', sand: '#e9b57a' },
  red:    { sky: ['#3a0d10', '#b8452a'], sea: '#5a1f1f', hi: '#7a2f2a', wave: 'rgba(255,190,160,.5)', sand: '#a36a4a' },
};
function cloud(x, y, s, col = '#fff') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 30, 45, 0, 7); ctx.arc(55, 5, 60, 0, 7); ctx.arc(115, 30, 45, 0, 7); ctx.rect(0, 30, 115, 45); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
function skyL(t, mood = 'day', hz = 620) {
  const M = MOOD[mood], g = ctx.createLinearGradient(0, -300, 0, hz);
  g.addColorStop(0, M.sky[0]); g.addColorStop(1, M.sky[1]); ctx.fillStyle = g; ctx.fillRect(-700, -500, 3320, hz + 520);
  if (mood === 'night') {
    for (let i = 0; i < 90; i++) { const x = (i * 211) % 2600 - 340, y = (i * 113) % (hz + 200) - 220, tw = 0.5 + 0.5 * Math.sin(t * 3 + i); circle(x, y, 2 + (i % 3), `rgba(255,255,230,${0.4 + 0.6 * tw})`); }
    circle(1560, 160, 70, '#fff6cf', OUT, 5); circle(1588, 142, 62, M.sky[0]);
  } else if (mood === 'day') circle(1600, 150, 85, '#ffe066', '#f2b632', 8);
  else if (mood === 'sunset' || mood === 'dusk') { const sy = mood === 'sunset' ? hz - 60 : hz - 10; circle(960, sy, 150, mood === 'sunset' ? '#fff0a8' : '#ffb27a'); }
  else if (mood === 'dawn') { const g2 = ctx.createRadialGradient(1500, hz, 20, 1500, hz, 700); g2.addColorStop(0, 'rgba(255,214,160,.85)'); g2.addColorStop(1, 'rgba(255,214,160,0)'); ctx.fillStyle = g2; ctx.fillRect(700, hz - 700, 1600, 700); }
  if (mood !== 'night') {
    const cc = mood === 'day' ? '#fff' : mood === 'red' ? 'rgba(90,30,30,.6)' : 'rgba(255,235,220,.55)';
    [[100, 110, 1.0], [520, 60, 0.8], [980, 170, 1.1], [1400, 80, 0.8], [1780, 210, 0.9]].forEach(([x, y, s], i) => cloud((((x + t * (8 + i * 2)) % 2500) + 2500) % 2500 - 300, y, s, cc));
  }
}
function seaL(t, mood = 'day', hz = 620, bottom = 1500, speed = 30) {
  const M = MOOD[mood];
  ctx.fillStyle = M.sea; ctx.fillRect(-700, hz, 3320, bottom - hz); ctx.fillStyle = M.hi; ctx.fillRect(-700, hz, 3320, 10);
  ctx.strokeStyle = M.wave; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let r = 0; r < 12; r++) {
    const y = hz + 34 + r * 48 * (1 + r * 0.08); if (y > bottom) break;
    const sp = speed * (1 + r * 0.35), off = ((t * sp + r * 70) % 170 + 170) % 170;
    for (let x = -600 - off; x < 2600; x += 170) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 24, y - 10, x + 48, y); ctx.stroke(); }
  }
}
function fogL(t, a = 0.5, y0 = 300, y1 = 1100) {
  if (a <= 0) return; ctx.save();
  for (let i = 0; i < 7; i++) { const y = y0 + (y1 - y0) * i / 6, x = ((t * (14 + i * 5) + i * 400) % 2600) - 700;
    ctx.globalAlpha = a * 0.55; ellipse(x, y, 900, 70, 0, '#eef1f6'); ellipse(x - 1300, y + 20, 900, 60, 0, '#eef1f6'); }
  ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#eef1f6'; ctx.fillRect(-700, -500, 3320, 2200); ctx.restore();
}
// île basse d'Ocracoke à l'horizon (dunes + herbes)
function islandFar(x, y, w, mood = 'day', s = 1) {
  const col = mood === 'night' ? '#4a4a52' : mood === 'dawn' ? '#9c9078' : mood === 'sunset' ? '#7a5a3a' : '#d9c48a';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-w / 2, 10);
  for (let i = 0; i <= 12; i++) { const xx = -w / 2 + w * i / 12; ctx.quadraticCurveTo(xx - w / 24, -26 - (i % 3) * 10, xx, -10); }
  ctx.lineTo(w / 2, 10); ctx.closePath(); fs(col, OUT, 4);
  for (let i = 0; i < 9; i++) { const xx = -w / 2 + w * (i + 0.5) / 9; line(xx, -18, xx - 8, -44, '#6f8a3a', 4); line(xx, -18, xx + 6, -46, '#6f8a3a', 4); }
  ctx.restore();
}
// dune au premier plan (sol du narrateur), pieds vers y
function duneL(t, y, mood = 'day') {
  const col = MOOD[mood].sand;
  ctx.beginPath(); ctx.moveTo(-700, y + 60); ctx.quadraticCurveTo(400, y - 80, 960, y - 20); ctx.quadraticCurveTo(1500, y + 40, 2620, y - 40); ctx.lineTo(2620, 1700); ctx.lineTo(-700, 1700); ctx.closePath(); fs(col, OUT, 6);
  [[160, y + 10], [520, y - 30], [1380, y + 10], [1720, y - 10], [1900, y - 20]].forEach(([gx, gy], i) => { const sw = Math.sin(t * 1.6 + i) * 6;
    for (let k = -2; k <= 2; k++) line(gx + k * 10, gy + 6, gx + k * 18 + sw, gy - 50 - Math.abs(k) * -6, '#6f8a3a', 5); });
}
// ---------- bateaux ----------
// sloop à un mât. (x, y) = ligne de flottaison au milieu ; largeur ~ 500 à s = 1. o: flag, label, guns, sail, broken, tilt, flip, hull, smoke
function sloop(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y + (o.still ? 0 : Math.sin(t * 1.5 + x * 0.01) * 4)); ctx.rotate((o.tilt || 0) + (o.still ? 0 : Math.sin(t * 1.2 + x) * 0.01)); ctx.scale(s * (o.flip ? -1 : 1), s);
  const mh = o.broken ? 210 : 430;
  if (o.sail !== false) {
    ctx.beginPath(); ctx.moveTo(10, -70); ctx.lineTo(10, -mh + 40); ctx.quadraticCurveTo(-120, -mh + 60, -210, -mh + 120); ctx.quadraticCurveTo(-170, -260, -225, -70); ctx.closePath();
    if (!o.broken) fs(o.sailCol || '#f4ead2', '#8c7d5c', 4);
    if (!o.broken) { ctx.beginPath(); ctx.moveTo(24, -mh + 50); ctx.quadraticCurveTo(120, -200, 250, -55); ctx.lineTo(30, -70); ctx.closePath(); fs(o.sailCol || '#f4ead2', '#8c7d5c', 4); }
  }
  line(-225, -70, 10, -70, WOOD_D, 8);
  line(14, -30, 14, -mh, WOOD_D, 12);
  if (o.broken) { poly([[0, -mh], [28, -mh], [22, -mh - 30], [8, -mh - 14]], '#a8743a', OUT, 3); }
  line(14, -mh + 40, 300, -20, '#5a4630', 3);
  if (o.flag) { ctx.save(); ctx.translate(14, -mh - 6); ctx.scale(1.9, 1.9); const fw = Math.sin(t * 6 + x) * 2; ctx.translate(0, fw * 0.3); smallFlag(0, 0, o.flag); ctx.restore(); }
  // coque
  ctx.beginPath(); ctx.moveTo(-250, -46); ctx.lineTo(240, -46); ctx.quadraticCurveTo(300, -44, 312, -70); ctx.quadraticCurveTo(290, 10, 220, 44); ctx.quadraticCurveTo(0, 62, -220, 44); ctx.quadraticCurveTo(-256, 10, -250, -46); ctx.closePath();
  fs(o.hull || '#8a5527', OUT, 5);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-240, 8, 470, 10);
  rr(-260, -60, 560, 18, 6); fs('#6b3f1b', OUT, 4);
  const ng = o.guns || 0; for (let i = 0; i < ng; i++) { const gx = -150 + i * (330 / Math.max(1, ng - 1)); rr(gx - 16, -30, 32, 26, 4); fs('#3a2512', OUT, 3); if (o.cannons) { rr(gx - 8, -24, 16, 14, 3); fs('#2b2c30'); } }
  if (o.label) { ctx.save(); if (o.flip) ctx.scale(-1, 1); ctx.fillStyle = '#f3c64d'; ctx.font = '700 30px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.label, 0, 24); ctx.restore(); }
  ctx.restore();
}
// grand navire (navire du moteur, agrandi) avec nom sur la poupe
function bigShip(x, y, s, t, o = {}) { if (o.flip) abShipFlip(x, y, s, t, o); else drawShip(x, y, s, t, o); }
// ---------- sol, intérieurs ----------
function deckL(t, o = {}) { // pont d'un sloop vu de côté. Plancher à y = 880
  const mood = o.mood || 'dawn';
  skyL(t, mood, 640); seaL(t, mood, 640, 900, 20);
  if (o.enemy) sloop(o.enemyX || 1500, 700, 0.7, t, { flag: 'pirate', label: 'ADVENTURE', guns: 4, cannons: true, flip: true });
  // bastingage
  ctx.fillStyle = '#8a5527'; ctx.fillRect(-700, 720, 3320, 170); for (let yy = 750; yy < 890; yy += 40) line(-700, yy, 2620, yy, '#6b3f1b', 4);
  rr(-700, 700, 3320, 30, 6); fs('#6b3f1b', OUT, 5);
  // mât
  rr(o.mastX || 300, -500, 44, 1400, 10); fs('#7a4a22', OUT, 6); line((o.mastX || 300) + 22, -500, (o.mastX || 300) + 22, 880, '#5d3a1d', 3);
  // plancher
  ctx.fillStyle = '#c7955c'; ctx.fillRect(-700, 880, 3320, 900); for (let yy = 880, i = 0; yy < 1600; yy += 56, i++) { line(-700, yy, 2620, yy, '#9c6c3a', 4); for (let x = -700 + (i % 2) * 160; x < 2620; x += 320) line(x, yy, x, yy + 56, '#9c6c3a', 3); }
  line(-700, 880, 2620, 880, OUT, 5);
  if (o.hatch !== undefined) hatchL(o.hatchX || 1000, 960, 380, o.hatch);
  if (o.ropes !== false) { line(-200, -400, 340, 720, '#5a4630', 4); line(900, -400, 344, 400, '#5a4630', 3); }
}
function hatchL(x, y, w, open = 0) { // trappe dans le pont (0 fermée → 1 ouverte)
  ellipse(x, y + 8, w / 2 + 20, 34, 0, 'rgba(0,0,0,.18)');
  rr(x - w / 2, y - 30, w, 60, 8); fs('#1a120a', OUT, 5);
  if (open < 1) { ctx.save(); ctx.translate(x - w / 2, y - 30); ctx.scale(1, 1 - open * 1.8); rr(0, 0, w, 60, 8); fs('#8a5527', OUT, 5); for (let i = 1; i < 5; i++) line(i * w / 5, 4, i * w / 5, 56, '#6b3f1b', 3); circle(w / 2, 30, 9, null, '#3a3a3a', 4); ctx.restore(); }
}
function office(t, o = {}) { // bureau d'un gouverneur (nuit ou jour)
  const night = o.night !== false;
  ctx.fillStyle = '#6b4226'; ctx.fillRect(-700, -500, 3320, 2200);
  for (let x = -600; x < 2620; x += 240) { rr(x, 80, 200, 640, 10); fs('#7a4c2c', '#4e2d12', 5); }
  rr(-700, 720, 3320, 30, 4); fs('#4e2d12');
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(-700, 750, 3320, 1000);
  // fenêtre
  rr(1250, 120, 420, 480, 12); fs(night ? '#18295a' : '#9fd4f5', OUT, 8);
  if (night) { for (let i = 0; i < 14; i++) circle(1270 + (i * 67) % 380, 150 + (i * 53) % 400, 3, '#fff6cf'); circle(1560, 220, 40, '#fff6cf'); circle(1578, 208, 36, '#18295a'); }
  line(1460, 120, 1460, 600, OUT, 8); line(1250, 360, 1670, 360, OUT, 8);
  // tableau / carte au mur
  if (o.map !== false) { rr(180, 160, 420, 300, 8); fs('#e9d39a', OUT, 8); ctx.save(); ctx.translate(390, 310); ctx.scale(0.18, 0.18); ctx.translate(-1100, -500); mapLand(0); ctx.restore(); rr(180, 160, 420, 300, 8); fs(null, '#7a4a22', 14); }
  // bureau
  rr(500, 760, 920, 70, 10); fs('#7a4a22', OUT, 6); rr(540, 830, 840, 300, 6); fs('#5d3a1d', OUT, 6);
  if (o.candle !== false) candle(1250, 760, t, 1.2);
  if (o.quill !== false) { rr(700, 735, 160, 30, 4); fs('#f3e2b8', OUT, 3); line(880, 760, 960, 660, '#f4f4f4', 6); circle(860, 745, 12, '#1b1b1b'); }
}
function candle(x, y, t, s = 1, lit = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit > 0) { const g = ctx.createRadialGradient(0, -90, 5, 0, -90, 260); g.addColorStop(0, `rgba(255,214,120,${0.55 * lit})`); g.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = g; ctx.fillRect(-260, -350, 520, 520); }
  ellipse(0, 0, 50, 14, 0, '#c9a24a', OUT, 4); rr(-16, -80, 32, 80, 4); fs('#f4ecd8', OUT, 4); line(0, -80, 0, -92, OUT, 3);
  if (lit > 0) { const f = Math.sin(t * 22) * 3; ellipse(0, -106 + f * 0.3, 10, 18 + f, 0, '#ff9f1c'); ellipse(0, -100, 5, 9, 0, '#fff3b0'); }
  ctx.restore();
}
function cabinL(t, o = {}) { // cabine de l'Adventure, la nuit
  ctx.fillStyle = '#3e2716'; ctx.fillRect(-700, -500, 3320, 2200);
  for (let x = -660; x < 2620; x += 130) line(x, -500, x, 760, '#2e1c0f', 6);
  line(-700, 120, 2620, 120, '#2e1c0f', 18);
  rr(1500, 220, 240, 200, 100); fs('#0e1838', OUT, 8); circle(1560, 280, 3, '#fff6cf'); circle(1650, 330, 2, '#fff6cf');
  ctx.fillStyle = '#2a190c'; ctx.fillRect(-700, 760, 3320, 1000);
  lantern(960, 160, t, 1.1, 1);
}
function cabinTable() { rr(300, 760, 1320, 70, 10); fs('#6b3f1d', OUT, 6); rr(380, 830, 60, 300, 6); fs('#4e2d12', OUT, 5); rr(1480, 830, 60, 300, 6); fs('#4e2d12', OUT, 5); }
function holdL(t, o = {}) { // cale sombre, tonneaux de poudre
  ctx.fillStyle = '#1e140c'; ctx.fillRect(-700, -500, 3320, 2200);
  for (let x = -600; x < 2620; x += 220) { ctx.beginPath(); ctx.arc(x + 110, 1400, 900, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = '#2e1f12'; ctx.lineWidth = 30; ctx.stroke(); }
  ctx.fillStyle = '#2a1c10'; ctx.fillRect(-700, 860, 3320, 900);
  [[300, 860, 1.1], [540, 860, 1.1], [420, 700, 1.1], [1500, 860, 1.2], [1740, 860, 1.2]].forEach(([x, y, s]) => keg(x, y, s, true));
  if (o.light !== false) { const g = ctx.createRadialGradient(o.lx || 960, o.ly || 600, 20, o.lx || 960, o.ly || 600, 700); g.addColorStop(0, 'rgba(255,190,90,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(-700, -500, 3320, 2200); }
}
function keg(x, y, s = 1, powder = false) { // tonneau (bas au point y)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-80, 0); ctx.quadraticCurveTo(-100, -95, -80, -190); ctx.lineTo(80, -190); ctx.quadraticCurveTo(100, -95, 80, 0); ctx.closePath(); fs('#8a5527', OUT, 5);
  [-40, -150].forEach(yy => { rr(-94, yy - 8, 188, 16, 4); fs('#4a4a4a', OUT, 3); });
  ellipse(0, -190, 80, 18, 0, '#a8743a', OUT, 4);
  if (powder) { ctx.fillStyle = '#1b1b1b'; ctx.font = '900 40px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('POUDRE', 0, -95); }
  ctx.restore();
}
function underwater(t) {
  const g = ctx.createLinearGradient(0, -300, 0, 1200); g.addColorStop(0, '#2a8fc4'); g.addColorStop(1, '#0b2d4f'); ctx.fillStyle = g; ctx.fillRect(-700, -500, 3320, 2200);
  ctx.save(); ctx.globalAlpha = 0.12; for (let i = 0; i < 6; i++) { const x = 200 + i * 340 + Math.sin(t * 0.5 + i) * 40; poly([[x, -300], [x + 120, -300], [x + 380, 1100], [x + 180, 1100]], '#ffffff'); } ctx.restore();
  ctx.beginPath(); ctx.moveTo(-700, 900); for (let x = -700; x <= 2620; x += 80) ctx.lineTo(x, 900 + Math.sin(x * 0.01) * 20); ctx.lineTo(2620, 1700); ctx.lineTo(-700, 1700); ctx.closePath(); fs('#c9b27a', OUT, 5);
  for (let i = 0; i < 9; i++) { const u = ((t * 0.25 + i / 9) % 1); circle(200 + i * 190 + Math.sin(u * 9 + i) * 20, 900 - u * 1000, 6 + (i % 3) * 3, null, 'rgba(255,255,255,.6)', 3); }
  [[400, 500, 1], [1500, 380, -1]].forEach(([fx, fy, d], i) => { const x = fx + ((t * 60 * d) % 600); ctx.save(); ctx.translate(x, fy + Math.sin(t * 2 + i) * 20); ctx.scale(d, 1); ellipse(0, 0, 44, 22, 0, '#f2a93b', OUT, 4); poly([[-40, 0], [-74, -22], [-74, 22]], '#f2a93b', OUT, 4); circle(22, -6, 5, OUT); ctx.restore(); });
}
function courtroom(t) {
  ctx.fillStyle = '#7a5434'; ctx.fillRect(-700, -500, 3320, 2200);
  for (let x = -600; x < 2620; x += 300) { rr(x, 60, 30, 700, 6); fs('#5d3a1d', OUT, 4); }
  rr(1380, 60, 480, 170, 16); fs('#8b1a1a', OUT, 7); ctx.fillStyle = '#f3c64d'; ctx.font = '900 50px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WILLIAMSBURG', 1620, 125); ctx.font = '700 34px SignSC'; ctx.fillText('— 1719 —', 1620, 190);
  ctx.fillStyle = '#4e2d12'; ctx.fillRect(-700, 860, 3320, 900);
}
function tribune(x = 960) { rr(x - 440, 560, 880, 320, 10); fs('#6b3f1d', OUT, 7); rr(x - 400, 600, 800, 60, 6); fs('#8a5527', OUT, 4); }
// ---------- carte ----------
const PLACES = {
  virginie: [1250, 170, 'VIRGINIE'], williamsburg: [1200, 150, 'Williamsburg'], hampton: [1280, 190, 'Hampton'], bath: [1180, 292, 'Bath'], ocracoke: [1312, 330, 'Ocracoke'],
  beaufort: [1228, 372, 'Beaufort'], charleston: [1040, 470, 'Charleston'], nassau: [1180, 742, 'Nassau'], martinique: [1720, 1010, 'Martinique'],
};
function mapLand(t) {
  ctx.fillStyle = '#9fc9d4'; ctx.fillRect(-700, -500, 3320, 2200);
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3; for (let r = 0; r < 18; r++) for (let x = (r % 2) * 90; x < 2400; x += 180) { const y = -100 + r * 70; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y - 8, x + 40, y); ctx.stroke(); }
  const land = '#e9d39a';
  poly([[-700, -500], [1360, -500], [1330, 60], [1262, 120], [1300, 160], [1278, 230], [1300, 300], [1258, 350], [1190, 400], [1100, 440], [1020, 500], [960, 560], [935, 650], [965, 760], [935, 850], [890, 800], [860, 700], [800, 640], [600, 620], [380, 640], [200, 700], [120, 820], [180, 980], [300, 1060], [420, 1100], [500, 1300], [-700, 1300]], land, '#7a5a2a', 5);
  // bancs extérieurs (Outer Banks) + Pamlico
  ctx.beginPath(); ctx.moveTo(1290, 220); ctx.quadraticCurveTo(1345, 290, 1318, 340); ctx.quadraticCurveTo(1290, 372, 1240, 384); ctx.strokeStyle = land; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 2; ctx.stroke();
  poly([[620, 860], [780, 845], [960, 870], [1090, 900], [1080, 915], [900, 905], [700, 890], [610, 880]], land, '#7a5a2a', 4);  // Cuba
  poly([[1190, 900], [1300, 885], [1400, 905], [1390, 945], [1280, 950], [1200, 935]], land, '#7a5a2a', 4);  // Hispaniola
  poly([[1470, 940], [1560, 935], [1565, 958], [1475, 962]], land, '#7a5a2a', 4);  // Porto Rico
  [[1660, 960], [1690, 985], [1720, 1010], [1735, 1040], [1700, 1065]].forEach(([x, y]) => ellipse(x, y, 12, 9, 0, land, '#7a5a2a', 3));
  [[1110, 690], [1150, 715], [1180, 742], [1215, 770], [1250, 800], [1140, 760]].forEach(([x, y], i) => ellipse(x, y, 16 + (i % 2) * 6, 8, 0.5, land, '#7a5a2a', 3));
  // rose des vents
  ctx.save(); ctx.translate(1700, 220); for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); poly([[0, -90], [16, -16], [0, 0], [-16, -16]], i % 2 ? '#c8202e' : '#3a2a1a'); } circle(0, 0, 12, '#f3e2b8', OUT, 3); ctx.restore();
  ctx.fillStyle = '#3a2a1a'; ctx.font = '900 30px SignSC'; ctx.textAlign = 'center'; ctx.fillText('N', 1700, 110);
  ctx.save(); ctx.globalAlpha = 0.5; ctx.font = '900 44px SignSC'; ctx.fillStyle = '#3a6b80'; ctx.fillText('OCÉAN ATLANTIQUE', 1560, 560); ctx.fillText('MER DES CARAÏBES', 900, 1020); ctx.restore();
}
// carte animée : o.places (noms), o.route [noms], o.u (0..1 avancée), o.focus nom, o.border, o.ship
function mapL(t, o = {}) {
  mapLand(t);
  ctx.fillStyle = 'rgba(120,80,30,.08)'; ctx.fillRect(-700, -500, 3320, 2200);
  if (o.border) { const k = clamp(o.border, 0, 1); ctx.save(); ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.moveTo(700, 236); ctx.lineTo(700 + 590 * k, 236); ctx.strokeStyle = '#c8202e'; ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
    if (k > 0.8) { ctx.fillStyle = '#c8202e'; ctx.font = '900 34px Pop'; ctx.textAlign = 'right'; ctx.fillText('VIRGINIE', 1170, 210); ctx.fillText('CAROLINE DU NORD', 1150, 280); } }
  if (o.route && o.route.length > 1) {
    const pts = o.route.map(n => PLACES[n]), seg = []; let L = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let rem = L * clamp(o.u === undefined ? 1 : o.u, 0, 1), end = pts[0];
    ctx.save(); ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 30; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); end = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; ctx.lineTo(end[0], end[1]); rem -= seg[i - 1]; }
    ctx.strokeStyle = '#8b1a1a'; ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
    if (o.ship !== false) { ctx.save(); ctx.translate(end[0], end[1] - 30); ctx.scale(0.28, 0.28); drawShip(-180, 0, 1, t, { flag: o.flag || 'pirate' }); ctx.restore(); }
  }
  (o.places || []).forEach(n => { const [x, y, name] = PLACES[n]; const hot = n === o.focus;
    if (hot) { const p = 1 + 0.25 * Math.sin(t * 6); circle(x, y, 34 * p, null, '#c8202e', 6); }
    circle(x, y, 11, hot ? '#c8202e' : '#3a2a1a', OUT, 3);
    ctx.font = `900 ${hot ? 40 : 30}px SignSC`; ctx.textAlign = x > 1500 ? 'right' : 'left'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 8; ctx.strokeStyle = '#f3e2b8'; ctx.strokeText(name, x + (x > 1500 ? -24 : 24), y); ctx.fillStyle = hot ? '#8b1a1a' : '#3a2a1a'; ctx.fillText(name, x + (x > 1500 ? -24 : 24), y); });
}
// ---------- accessoires ----------
function medChest(x, y, s, open, t) { // coffre de médicaments
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-200, -60, 400, 200, 14); fs('#7a4a22', OUT, 7); circle(0, 40, 46, '#f4f4f4', OUT, 4); rr(-12, 10, 24, 60, 3); fs('#c8202e'); rr(-30, 28, 60, 24, 3); fs('#c8202e');
  if (open > 0) { const k = backOut(clamp(open * 1.4 - 0.3, 0, 1));
    [[-140, '#7cc8f2'], [-80, '#7ce36a'], [-20, '#f2a93b'], [40, '#c39bd3'], [100, '#7cc8f2'], [150, '#f28fa6']].forEach(([bx, col], i) => { const h = 90 + (i % 3) * 25; ctx.save(); ctx.translate(bx, -60 - k * (40 + (i % 2) * 30)); rr(-20, -h, 40, h, 8); fs(col, OUT, 4); rr(-10, -h - 26, 20, 28, 4); fs('#a8743a', OUT, 3); ctx.restore(); }); }
  ctx.save(); ctx.translate(0, -60); ctx.rotate(-1.9 * clamp(open, 0, 1)); rr(-200, -80, 400, 80, 26); fs('#8a5527', OUT, 7); ctx.restore();
  ctx.restore();
}
function syringe(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-160, -30, 260, 60, 14); fs('rgba(220,240,255,.9)', OUT, 6); rr(-150, -20, 150, 40, 8); fs('#bfe3ff');
  for (let i = 0; i < 5; i++) line(-120 + i * 40, -30, -120 + i * 40, -12, OUT, 4);
  rr(100, -12, 70, 24, 6); fs('#c9ced3', OUT, 4); line(170, 0, 280, 0, '#8d969d', 6);
  rr(-230, -10, 72, 20, 6); fs('#c9ced3', OUT, 4); rr(-250, -40, 22, 80, 6); fs('#c9ced3', OUT, 4);
  ctx.restore();
}
function bottleBomb(x, y, s, rot = 0, lit = true, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-26, -40, 52, 80, 16); fs('#4d7a46', OUT, 4); rr(-10, -64, 20, 28, 4); fs('#4d7a46', OUT, 3);
  if (lit) { line(0, -64, 8, -86, '#6b5a3a', 4); circle(8, -88, 7 + Math.sin(t * 40) * 2, '#ffb02e'); }
  ctx.restore();
}
function campfire(x, y, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, -60, 10, 0, -60, 520); g.addColorStop(0, 'rgba(255,170,70,.45)'); g.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = g; ctx.fillRect(-520, -580, 1040, 1040);
  rr(-90, -14, 180, 26, 12); fs('#6b3f1d', OUT, 4); ctx.save(); ctx.rotate(0.5); rr(-90, -14, 180, 26, 12); fs('#7a4a22', OUT, 4); ctx.restore();
  for (let i = 0; i < 5; i++) { const f = Math.sin(t * 13 + i * 2) * 12; poly([[-60 + i * 30, -10], [-40 + i * 30 + f * 0.4, -120 - (i % 2) * 60 - f], [-20 + i * 30, -10]], i % 2 ? '#ff9f1c' : '#ffcf3e', '#e0601a', 3); }
  for (let j = 0; j < 4; j++) { const u = ((t * 0.7 + j / 4) % 1); circle(Math.sin(u * 9 + j) * 30, -150 - u * 260, 4, `rgba(255,200,90,${1 - u})`); }
  ctx.restore();
}
function wanted(x, y, s, t, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.04 + Math.sin(t * 1.5) * 0.01); ctx.scale(s * k, s * k);
  rr(-260, -340, 520, 680, 10); fs('#f0dcae', OUT, 7);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#3a2a1a'; ctx.font = '900 70px SignSC'; ctx.fillText('RECHERCHÉ', 0, -270);
  rr(-170, -210, 340, 300, 6); fs('#e3cf9c', OUT, 4);
  ctx.save(); ctx.beginPath(); rr(-170, -210, 340, 300, 6); ctx.clip(); drawNPC(t, 'teach', { x: 0, y: 30, s: 0.75, m: 0, still: true }); ctx.restore();
  ctx.fillStyle = '#3a2a1a'; ctx.font = '900 48px SignSC'; ctx.fillText('BARBE NOIRE', 0, 140); ctx.fillStyle = '#8b1a1a'; ctx.font = '900 92px SignSC'; ctx.fillText('100 £', 0, 250);
  ctx.restore();
}
function book(cx, cy, s, t, lines, col = '#2a4d6b') {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.06 + Math.sin(t * 2) * 0.02); ctx.scale(s, s);
  rr(-250, -330, 500, 660, 18); fs(col, OUT, 8); rr(-250, -330, 40, 660, 10); fs('rgba(0,0,0,.25)', OUT, 6); rr(-190, -280, 400, 560, 10); fs(null, GOLD, 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f7e3a1';
  lines.forEach(([w, sz], i) => { ctx.font = `900 ${sz}px SignSC`; ctx.fillText(w, 10, -170 + i * 80, 360); });
  ctx.restore();
}
function halo(x, y, s, t) { ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 6); ctx.scale(s, s); ellipse(0, 0, 110, 26, 0, null, '#ffe066', 14); ctx.restore(); }
function bulb(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 60, '#ffe066', OUT, 6); rr(-26, 50, 52, 40, 6); fs('#9aa3ab', OUT, 5); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; line(Math.cos(a) * 80, Math.sin(a) * 80, Math.cos(a) * (110 + Math.sin(t * 10) * 8), Math.sin(a) * (110 + Math.sin(t * 10) * 8), '#ffe066', 7); } ctx.restore(); }
function gallowsFar(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = 'rgba(40,25,15,.8)'; ctx.fillRect(-10, -300, 20, 300); ctx.fillRect(-10, -300, 160, 18); ctx.fillRect(130, -300, 6, 80); ctx.fillRect(-80, -10, 260, 20); ctx.restore(); }
function hatFloat(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(0, 250); ctx.beginPath(); ctx.moveTo(-150, -205); ctx.lineTo(-115, -300); ctx.quadraticCurveTo(-55, -276, 0, -288); ctx.quadraticCurveTo(55, -276, 120, -305); ctx.lineTo(152, -205); ctx.quadraticCurveTo(0, -185, -150, -205); ctx.closePath(); fs('#141414', '#7a6a4a', 7); ctx.restore(); }
// ---------- personnages ----------
function wig(t, o) { // perruque blanche bouclée
  for (let i = -1; i <= 1; i += 2) for (let k = 0; k < 4; k++) circle(i * (92 + (k % 2) * 8), -190 + k * 40, 30, '#f2f0ea', OUT, 4);
  ctx.beginPath(); ctx.arc(0, -180, 104, Math.PI * 1.05, Math.PI * 1.95); ctx.quadraticCurveTo(0, -250, -100, -200); ctx.closePath(); fs('#f2f0ea', OUT, 4);
}
function wigTricorne(t, o) { wig(t, o); ctx.save(); ctx.translate(0, -14); ctx.beginPath(); ctx.moveTo(-150, -205); ctx.lineTo(-115, -300); ctx.quadraticCurveTo(-55, -276, 0, -288); ctx.quadraticCurveTo(55, -276, 120, -305); ctx.lineTo(152, -205); ctx.quadraticCurveTo(0, -185, -150, -205); ctx.closePath(); fs('#1b1b2b', GOLD, 6); ctx.restore(); }
function judgeWig(t, o) { for (let i = -1; i <= 1; i += 2) for (let k = 0; k < 7; k++) circle(i * (96 + (k % 2) * 10), -200 + k * 42, 32, '#f2f0ea', OUT, 4); ctx.beginPath(); ctx.arc(0, -180, 108, Math.PI, 0); ctx.closePath(); fs('#f2f0ea', OUT, 4); }
function redScarf(t, o) { ctx.beginPath(); ctx.arc(0, -185, 104, Math.PI, 0); ctx.closePath(); fs('#c8202e', OUT, 5); poly([[90, -200], [150, -170], [120, -140]], '#c8202e', OUT, 4); }
Object.assign(NPC, {
  teachCalm: { ...NPC.teach, fuses: false },
  vane:  { name: 'Charles Vane', coat: '#2f4f6f', hat: 'wide', beard: 'mustache', scarf: '#2e7d4f' },
  eden:  { name: 'Charles Eden', coat: '#5a2a6b', drawExtra: wig, shirt: '#f4efe4' },
  spots: { name: 'Alexander Spotswood', coat: '#24406b', drawExtra: wigTricorne, shirt: '#f4efe4', sash: '#c8202e' },
  gov:   { name: 'Le gouverneur', coat: '#8b1a1a', drawExtra: wig, shirt: '#f4efe4' },
  wragg: { name: 'Samuel Wragg', coat: '#c9b27a', drawExtra: wig, shirt: '#f4efe4' },
  judge: { name: 'Le juge', coat: '#151515', drawExtra: judgeWig, shirt: '#f4efe4' },
  hands: { name: 'Israel Hands', coat: '#6b4a2a', hat: 'wide', beard: 'goatee', scarf: '#2457c5' },
  caesar: { name: 'Caesar', coat: '#4b6b3a', shirt: '#f4efe4', skin: '#8d5a3b', drawExtra: redScarf },
  sailorP: { name: '', coat: '#f4efe4', beard: 'mustache', drawExtra: redScarf },
  prisoner: { name: '', coat: '#8a7a5a', beard: 'mustache', hat: 'wide', shirt: '#f4efe4' },
});
function npc(t, who, x, y, s, o = {}) { drawNPC(t, who, { x, y, s, m: o.m === undefined ? 0 : o.m, mood: o.mood, arms: o.arms, flip: o.flip, step: o.step, still: o.still, alpha: o.alpha, pistol: o.pistol }); }
// le lieutenant Maynard : officier bleu, tricorne bordé d'or
function maynard(t, x, y, s, o = {}) {
  drawCaptain(t, { x, y, s, flip: o.flip, mood: o.mood, arms: o.arms, sword: o.sword, swordAng: o.swordAng, hat: false, m: o.m || 0, still: o.still });
  const sway = o.still ? 0 : Math.sin(t * 2.4) * 3;
  ctx.save(); ctx.translate(x, y + sway * s); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.translate(0, 8); ctx.scale(0.95, 0.95);
  ctx.beginPath(); ctx.moveTo(-150, -205); ctx.lineTo(-115, -300); ctx.quadraticCurveTo(-55, -276, 0, -288); ctx.quadraticCurveTo(55, -276, 120, -305); ctx.lineTo(152, -205); ctx.quadraticCurveTo(0, -185, -150, -205); ctx.closePath(); fs('#151515', GOLD, 7);
  ctx.restore();
}
function sailor(t, x, y, s, o = {}) { drawSailor(t, x, y, s, o); if (o.tam) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ellipse(0, -92, 66, 22, 0.08, '#2a3f7a', OUT, 4); circle(0, -116, 12, '#c8202e', OUT, 3); ctx.restore(); } }
// Bob jeune (avant 1722 : deux vraies jambes). Bouche fermée dans les flash-backs.
function bobYoung(t, x, y, s, pose, mood, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  line(-38, 355, -40, 562, OUT, 11); ellipse(-28, 568, 40, 14, 0, OUT); line(40, 355, 42, 562, OUT, 11); ellipse(54, 568, 40, 14, 0, OUT); ctx.restore();
  drawBobFigure(t, { x, y, s, pose, mood, m: o.m || 0, flip: o.flip, legs: 'none', coco: o.coco, extra: o.extra });
}
// ---------- textes à l'écran (repère écran) ----------
function stampL(t, t0, x, y, txt, w = 700, col = '#d3202b') {
  const u = clamp((t - t0) / 0.16, 0, 1); if (u <= 0) return; const s = lerp(2.2, 1, easeOut(u));
  ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * u; ctx.translate(x, y); ctx.rotate(-0.08); ctx.scale(s, s);
  rr(-w / 2, -62, w, 124, 16); fs('rgba(255,255,255,.88)', col, 12); ctx.fillStyle = col; ctx.font = '900 60px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 6, w - 40); ctx.restore();
}
function topTitle(text, t, a, b, sub) { // gros titre en haut de l'écran (question)
  const al = vis(t, a, b, 0.2, 0.3); if (al <= 0) return; const k = a <= 0 ? 1 : backOut(clamp((t - a) / 0.3, 0, 1));
  ctx.save(); ctx.globalAlpha = al; ctx.translate(960, 105); ctx.scale(k, k); ctx.font = '900 70px Pop'; const w = Math.min(1700, ctx.measureText(text).width + 90);
  rr(-w / 2, -64, w, 128, 30); fs('rgba(20,20,24,.88)'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFD93B'; ctx.fillText(text, 0, 4, w - 60);
  if (sub) { ctx.font = '800 34px Pop'; ctx.fillStyle = '#fff'; rr(-w / 2 + 40, 64, w - 80, 54, 14); fs('rgba(20,20,24,.75)'); ctx.fillStyle = '#fff'; ctx.fillText(sub, 0, 92); }
  ctx.restore();
}
function nameTag(text, x, y, t, t0, col = '#FFD93B', size = 44) { // étiquette nom (pop)
  if (t < t0) return; const k = backOut(clamp((t - t0) / 0.25, 0, 1));
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = `900 ${size}px Pop`; const w = ctx.measureText(text).width + 50;
  rr(-w / 2, -size * 0.75, w, size * 1.5, 14); fs('rgba(20,20,24,.85)'); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 3); ctx.restore();
}
function chapterCard(t, lt, n, title) { // carte de chapitre plein écran (parchemin)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#efdcae'; ctx.fillRect(0, 0, 1920, 1080);
  ctx.save(); ctx.globalAlpha = 0.18; for (let i = 0; i < 40; i++) circle((i * 397) % 1920, (i * 263) % 1080, 30 + (i % 5) * 20, '#b8925a'); ctx.restore();
  rr(60, 60, 1800, 960, 30); fs(null, '#7a5a2a', 10);
  const k = backOut(clamp(lt / 0.45, 0, 1)), k2 = backOut(clamp((lt - 0.25) / 0.45, 0, 1));
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(960, 380); ctx.scale(k, k); ctx.fillStyle = '#8b1a1a'; ctx.font = '900 70px SignSC'; ctx.fillText('CHAPITRE ' + n, 0, 0); ctx.restore();
  ctx.save(); ctx.translate(960, 560); ctx.scale(k2, k2); ctx.font = '900 120px Pop'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 18; ctx.strokeText(title, 0, 0, 1650); ctx.fillStyle = '#FFD93B'; ctx.fillText(title, 0, 0, 1650); ctx.restore();
  if (k2 > 0.5) { ctx.save(); ctx.translate(960, 790); skullMark(0, 0, 1.4); ctx.restore(); }
  abSword(700 + 0 * t, 800, -0.4, 1.4); ctx.save(); ctx.translate(1920, 0); ctx.scale(-1, 1); abSword(700, 800, -0.4, 1.4); ctx.restore();
}
