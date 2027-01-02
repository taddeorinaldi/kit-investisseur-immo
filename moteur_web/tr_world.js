// Décor « île au trésor » (énigme n°16) : lagon, rocher-crâne avec cascade, jungle, croix rouge dans le sable, carte, coffre.
function skullRock(t, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-300, 20); ctx.bezierCurveTo(-330, -120, -250, -170, -235, -250); ctx.bezierCurveTo(-260, -470, -100, -560, 20, -555); ctx.bezierCurveTo(170, -550, 270, -440, 235, -250);
  ctx.bezierCurveTo(260, -170, 320, -110, 300, 20); ctx.closePath(); fs('#a79bb5', OUT, 8);
  ctx.save(); ctx.clip(); ctx.beginPath(); ctx.moveTo(90, -600); ctx.bezierCurveTo(190, -400, 120, -200, 200, 40); ctx.lineTo(420, 40); ctx.lineTo(420, -600); ctx.closePath(); ctx.fillStyle = 'rgba(70,50,100,.28)'; ctx.fill();
  [[-190, -330, -120, -360], [-60, -500, 20, -515], [-250, -90, -180, -110], [60, -60, 130, -80]].forEach(a => line(...a, 'rgba(50,40,70,.5)', 7)); ctx.restore();
  ellipse(-105, -300, 78, 88, 0.12, '#2d2340', OUT, 7); ellipse(105, -300, 78, 88, -0.12, '#2d2340', OUT, 7); poly([[0, -225], [-34, -160], [34, -160]], '#2d2340', OUT, 6);
  for (let i = 0; i < 5; i++) { rr(-120 + i * 50, -112, 40, 62, 8); fs('#d8cfe2', OUT, 5); }
  // cascade dans l'œil
  ctx.beginPath(); ctx.moveTo(72, -262); ctx.bezierCurveTo(66, -180, 62, -60, 50, 30); ctx.lineTo(166, 30); ctx.bezierCurveTo(150, -60, 142, -180, 136, -262); ctx.closePath(); fs('#9fe8ff', OUT, 5);
  for (let i = 0; i < 7; i++) { const u = (t * 1.3 + i / 7) % 1, xx = 84 + (i * 17) % 50; line(xx, -250 + u * 230, xx - 2, -215 + u * 230, '#ffffff', 7); }
  for (let i = 0; i < 6; i++) circle(50 + i * 24, 26 + Math.sin(t * 9 + i) * 6, 17, '#ffffff');
  // jungle sur le crâne
  [[-170, -470, 62], [-95, -540, 70], [-5, -575, 78], [95, -550, 66], [175, -480, 56]].forEach(([a, b, r], i) => circle(a, b + Math.sin(t * 1.6 + i) * 3, r, i % 2 ? '#2f9e4f' : '#3bb85f', OUT, 6));
  [-205, 205].forEach((vx, i) => { ctx.beginPath(); ctx.moveTo(vx, -440); ctx.quadraticCurveTo(vx * 1.12 + Math.sin(t * 1.4 + i) * 8, -330, vx * 1.02, -215); ctx.strokeStyle = '#2f9e4f'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke(); });
  ctx.restore();
}
function treasureIsle(t, o = {}) {
  const H0 = o.h0 || 1180, g = ctx.createLinearGradient(0, -200, 0, H0); g.addColorStop(0, '#17a9e6'); g.addColorStop(0.7, '#a9ecff'); g.addColorStop(1, '#fff3c9');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, H0 + 900);
  ctx.save(); ctx.translate(170, 430); for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.save(); ctx.rotate(t * 0.12); poly([[-16, -120], [16, -120], [0, -190]], '#ffe066'); ctx.restore(); } ctx.restore(); circle(170, 430, 96, '#ffe066', '#f2b632', 8);
  [[40, 640, 0.8], [620, 300, 1], [980, 560, 0.7]].forEach(([x, y, s]) => cloud(((x + t * 12 + 500) % 1900) - 400, y, s, '#fff'));
  // collines de jungle + rocher-crâne
  for (let i = 0; i < 17; i++) { const x = -420 + i * 118, h = 90 + ((i * 47) % 4) * 34; circle(x, H0 - 120 - h * 0.5, 96 + (i % 3) * 18, i % 2 ? '#2a8f4a' : '#34a658', OUT, 6); }
  if (!o.noSkull) skullRock(t, o.skullX === undefined ? 770 : o.skullX, H0 - 60, o.skullS || 0.92);
  // lagon
  ctx.fillStyle = '#22c3d6'; ctx.fillRect(-900, H0 - 90, 2900, 190); line(-900, H0 - 90, 2000, H0 - 90, OUT, 5); ctx.fillStyle = '#6fe6e2'; ctx.fillRect(-900, H0 - 20, 2900, 120);
  ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let r = 0; r < 3; r++) { const y = H0 - 62 + r * 34, off = (t * (26 + r * 12) + r * 60) % 160; for (let x = -500 - off; x < 1600; x += 160) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 22, y - 9, x + 44, y); ctx.stroke(); } }
  // sable
  const sy = x => H0 + 34 + Math.sin(x * 0.009 + 1) * 16 + Math.sin(t * 1.3) * 6;
  ctx.beginPath(); ctx.moveTo(-900, sy(-900)); for (let x = -900; x <= 2000; x += 50) ctx.lineTo(x, sy(x)); ctx.lineTo(2000, 3200); ctx.lineTo(-900, 3200); ctx.closePath(); fs('#ffe2a0', OUT, 6);
  ctx.beginPath(); for (let x = -900; x <= 2000; x += 50) ctx.lineTo(x, sy(x) + 11); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.stroke();
  for (let i = 0; i < 26; i++) { const x = -300 + (i * 263) % 1700, y = H0 + 110 + (i * 97) % 620; ellipse(x, y, 20 + (i % 3) * 8, 6, 0, '#f0cc80'); }
  if (!o.noPalms) { palm(-70, H0 + 190, t, 1.02); palm(1150, H0 + 210, t, 0.94, true); }
}
function redCross(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s * 0.52); ctx.rotate(rot); [0.785, -0.785].forEach(a => { ctx.save(); ctx.rotate(a); rr(-120, -24, 240, 48, 12); fs('#e0262e', OUT, 9); ctx.restore(); }); ctx.restore(); }
function dottedPath(pts, k = 1) { const n = Math.floor((pts.length - 1) * 5 * k); for (let i = 0; i < n; i++) { const a = Math.floor(i / 5), u = (i % 5) / 5, p = pts[a], q = pts[a + 1]; ellipse(lerp(p[0], q[0], u), lerp(p[1], q[1], u), 13, 7, 0, '#c8202e'); } }
function sandHole(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ellipse(0, 0, 250, 62, 0, '#8f6a34', OUT, 6); ellipse(0, 12, 215, 44, 0, '#5f4320'); ctx.restore(); }
function sandHeap(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-150, 0); ctx.quadraticCurveTo(-90, -130, 0, -142); ctx.quadraticCurveTo(95, -125, 155, 0); ctx.closePath(); fs('#f3cd84', OUT, 6); [[-50, -50], [20, -90], [60, -40], [-10, -24]].forEach(([a, b]) => ellipse(a, b, 13, 5, 0, '#d9ae5f')); ctx.restore(); }
function sandSpray(t, t0, x, y, n = 20, s = 1) { const u = t - t0; if (u < 0 || u > 1.1) return; for (let i = 0; i < n; i++) { const a = -Math.PI * (0.15 + 0.7 * ((i * 0.618) % 1)), v = (420 + (i * 131) % 420) * s; circle(x + Math.cos(a) * v * u, y + Math.sin(a) * v * u + 1100 * u * u, (7 + (i % 4) * 4) * s * (1 - u * 0.6), i % 3 ? '#f3cd84' : '#d9ae5f', i % 4 ? null : OUT, 3); } }
function shovel(x, y, rot, s = 1) { // (x, y) = poignée ; la lame est 420 px plus bas
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); line(0, 0, 0, 320, OUT, 30); line(0, 0, 0, 320, '#a8743a', 18); rr(-46, -20, 92, 30, 14); fs('#a8743a', OUT, 6);
  ctx.beginPath(); ctx.moveTo(-62, 300); ctx.lineTo(62, 300); ctx.quadraticCurveTo(66, 400, 0, 440); ctx.quadraticCurveTo(-66, 400, -62, 300); ctx.closePath(); fs('#b9c4cf', OUT, 7); line(0, 318, 0, 400, '#8794a1', 8); ctx.restore();
}
function trChest(t, x, y, s, open, o = {}) { // coffre vu de face, couvercle qui bascule en arrière ; o.glow = lumière, o.fill = contenu (fonction)
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); const k = clamp(open, 0, 1);
  if (k > 0) { // couvercle ouvert (derrière)
    const h = 150 * k; ctx.beginPath(); ctx.moveTo(-200, -70); ctx.lineTo(-186, -70 - h); ctx.quadraticCurveTo(0, -120 - h, 186, -70 - h); ctx.lineTo(200, -70); ctx.closePath(); fs('#6b3f1c', OUT, 8); [-120, 120].forEach(b => line(b, -74, b * 0.95, -84 - h, GOLD, 22));
    ellipse(0, -66, 188, 24, 0, '#2b180a', OUT, 5);
    if (o.glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -90, 20, 0, -90, 520); g.addColorStop(0, `rgba(255,230,120,${0.85 * o.glow})`); g.addColorStop(1, 'rgba(255,220,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-180, -66); ctx.lineTo(-430, -620); ctx.lineTo(430, -620); ctx.lineTo(180, -66); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (o.fill) o.fill();
  }
  rr(-200, -66, 400, 210, 16); fs('#9a5f2c', OUT, 8); [-6, 58].forEach(b => line(-194, b, 194, b, '#6b3f1c', 6)); [-120, 120].forEach(b => { ctx.fillStyle = GOLD; ctx.fillRect(b - 16, -62, 32, 202); [-40, 30, 110].forEach(q => circle(b, q, 6, '#a77a14')); }); rr(-200, -66, 400, 210, 16); fs(null, OUT, 8);
  if (k <= 0) { ctx.beginPath(); ctx.moveTo(-206, -62); ctx.lineTo(-206, -110); ctx.quadraticCurveTo(-196, -184, -110, -190); ctx.lineTo(110, -190); ctx.quadraticCurveTo(196, -184, 206, -110); ctx.lineTo(206, -62); ctx.closePath(); fs('#ab6c34', OUT, 8); [-120, 120].forEach(b => { ctx.fillStyle = GOLD; ctx.fillRect(b - 16, -186, 32, 122); }); }
  rr(-34, -92, 68, 78, 12); fs(GOLD, OUT, 6); circle(0, -60, 11, OUT); rr(-5, -58, 10, 26, 4); fs(OUT); ctx.restore();
}
function treasureMap(t, x, y, s, o = {}) { // carte au trésor ; o.k = apparition, o.path = tracé (0..1), o.cross = taille de la croix
  const k = o.k === undefined ? 1 : o.k, p = o.path === undefined ? 1 : o.path, c = o.cross === undefined ? 1 : o.cross; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot || -0.04) + Math.sin(t * 2) * 0.012); ctx.scale(s * k, s);
  const E = []; for (let i = 0; i < 40; i++) { const side = Math.floor(i / 10), u = (i % 10) / 10, j = ((i * 37) % 17) - 8; E.push(side === 0 ? [-380 + 760 * u, -290 + j] : side === 1 ? [380 + j, -290 + 580 * u] : side === 2 ? [380 - 760 * u, 290 + j] : [-380 + j, 290 - 580 * u]); }
  poly(E, '#f2d9a0', '#7d5226', 14); ctx.save(); ctx.scale(0.95, 0.94); poly(E, null, 'rgba(160,110,50,.45)', 10); ctx.restore();
  for (let i = 0; i < 8; i++) { const xx = -300 + (i * 211) % 620, yy = -220 + (i * 137) % 450; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 16, yy - 12, xx + 32, yy); ctx.quadraticCurveTo(xx + 48, yy + 12, xx + 64, yy); ctx.strokeStyle = 'rgba(60,120,150,.55)'; ctx.lineWidth = 5; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-240, 40); ctx.bezierCurveTo(-280, -120, -130, -210, -10, -170); ctx.bezierCurveTo(90, -230, 250, -150, 250, -20); ctx.bezierCurveTo(300, 90, 190, 190, 60, 170); ctx.bezierCurveTo(-60, 220, -230, 180, -240, 40); ctx.closePath(); fs('#a8cf7c', '#5b7a35', 9);
  [[-130, -70], [-90, -95], [-50, -68]].forEach(([a, b]) => poly([[a - 34, b + 40], [a, b - 26], [a + 34, b + 40]], '#c9a06a', '#7d5226', 5)); [[120, -110], [165, -80], [90, -70]].forEach(([a, b]) => { line(a, b + 26, a, b, '#7d5226', 7); circle(a, b - 6, 20, '#4f9e4a', '#2f6b2f', 4); });
  dottedPath([[-190, 90], [-110, 60], [-50, 100], [20, 60], [90, 90], [140, 60]], p);
  if (c > 0) { ctx.save(); ctx.translate(150, 55); ctx.scale(c, c); line(-44, -40, 44, 40, '#7d0f16', 30); line(44, -40, -44, 40, '#7d0f16', 30); line(-44, -40, 44, 40, '#e0262e', 20); line(44, -40, -44, 40, '#e0262e', 20); ctx.restore(); }
  ctx.save(); ctx.translate(-285, -205); [0, 1, 2, 3].forEach(i => { ctx.save(); ctx.rotate(i * Math.PI / 2); poly([[-10, 0], [0, -52], [10, 0]], i ? '#7d5226' : '#c8202e', '#4e2d12', 3); ctx.restore(); }); ctx.restore();
  ctx.restore();
}
function pirateShade(t, x, y, s) { // silhouette mystère : grand chapeau, barbe, mèches rougeoyantes
  ctx.save(); ctx.filter = 'brightness(0)'; drawNPC(t, o_barbe(), { x, y, s, m: 0, still: true }); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); [[-134, -162], [-94, -152], [104, -152], [139, -164]].forEach(([a, b], i) => { circle(a, b, 13 + Math.sin(t * 24 + i * 2) * 4, 'rgba(255,120,30,.55)'); circle(a, b, 6, '#ffd36a'); }); [-36, 36].forEach(a => ellipse(a, -170, 13, 8, a > 0 ? -0.25 : 0.25, '#ffdf5a')); ctx.restore();
}
function o_barbe() { return Object.keys(NPC).find(k => NPC[k].fuses) || 'barbe'; }
