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
  if (!o.noSun) { ctx.save(); ctx.translate(170, 430); for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.save(); ctx.rotate(t * 0.12); poly([[-16, -120], [16, -120], [0, -190]], '#ffe066'); ctx.restore(); } ctx.restore(); circle(170, 430, 96, '#ffe066', '#f2b632', 8); }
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
// ---------- accessoires de l'épisode ----------
NPC.kidd = { name: 'William Kidd', coat: '#1f6f78', shirt: '#f4efe4', sash: '#e0ad2e', drawExtra: wigTricorne };
NPC.trJudge = { name: 'Le juge', coat: '#8b1a1a', shirt: '#f4efe4', brow: 'angry', drawExtra: judgeWig };
const FIOLES = ['#5cc8ff', '#7ce36a', '#ff8a3d', '#d77bff', '#ffd93b', '#ff7aa8'];
function medBottle(x, y, s, rot = 0, col = '#5cc8ff') { // fiole d'apothicaire, étiquette à croix verte
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rr(-16, -98, 32, 30, 5); fs('#b98246', OUT, 5); rr(-14, -76, 28, 34, 4); fs(col, OUT, 5);
  ctx.beginPath(); ctx.moveTo(-16, -48); ctx.quadraticCurveTo(-48, -36, -48, 0); ctx.lineTo(-48, 62); ctx.quadraticCurveTo(-48, 78, -32, 78); ctx.lineTo(32, 78); ctx.quadraticCurveTo(48, 78, 48, 62); ctx.lineTo(48, 0); ctx.quadraticCurveTo(48, -36, 16, -48); ctx.closePath(); fs(col, OUT, 6);
  rr(-36, 2, 72, 54, 6); fs('#fffdf2', OUT, 4); line(0, 12, 0, 46, '#1f9d4d', 12); line(-17, 29, 17, 29, '#1f9d4d', 12); line(-34, -18, -34, -4, 'rgba(255,255,255,.9)', 7); ctx.restore();
}
function medFill(k) { return () => { if (k <= 0) return; [[-145, 0.1, -0.2], [-78, 0.35, 0.05], [-8, 0.5, -0.06], [62, 0.3, 0.1], [138, 0.12, 0.22]].forEach(([x, h, r], i) => medBottle(x, -66 - 70 * k * (0.7 + h), 0.95, r, FIOLES[i])); }; }
function bottleBurst(t, t0, x, y, n = 9, s = 1, dur = 1.5) { // les fioles jaillissent en gerbe
  const u = t - t0; if (u < 0 || u > dur) return; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + ((i * 0.618) % 1 - 0.5) * 1.5, v = (760 + (i * 197) % 420) * s; medBottle(x + Math.cos(a) * v * u, y + Math.sin(a) * v * u + 1000 * s * u * u, 0.8 * s, u * (i % 2 ? 7 : -6) + i, FIOLES[i % 6]); }
}
function coinStack(x, y, n, s = 1) { for (let i = 0; i < n; i++) { const yy = y - i * 17 * s; ellipse(x + Math.sin(i * 2.1) * 3, yy, 42 * s, 15 * s, 0, '#f3c63c', '#8a5f08', 4); } if (n > 0) ellipse(x + Math.sin((n - 1) * 2.1) * 3, y - (n - 1) * 17 * s, 26 * s, 8 * s, 0, '#ffe27a', '#b8860b', 3); }
function tinyIsland(t, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(0, 46 + Math.sin(t * 2) * 4, 330, 58, 0, 'rgba(255,255,255,.75)'); ctx.beginPath(); ctx.moveTo(-290, 40); ctx.bezierCurveTo(-210, -70, 200, -80, 290, 40); ctx.bezierCurveTo(180, 84, -180, 84, -290, 40); ctx.closePath(); fs('#ffe2a0', OUT, 8); [[-120, 10], [60, 26], [150, -6], [-40, 40]].forEach(([a, b]) => ellipse(a, b, 20, 6, 0, '#e5bd6c')); palm(70, 4, t, 0.62); ctx.restore(); }
function openSea(t, hz = 900) { abSky(t, 0, hz); abSea(t, hz, 34); ctx.fillStyle = 'rgba(40,220,230,.28)'; ctx.fillRect(-900, hz, 2900, 2400); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let r = 0; r < 7; r++) { const y = hz + 210 + r * 120, off = (t * (30 + r * 10) + r * 90) % 260; for (let xx = -500 - off; xx < 1600; xx += 260) { ctx.beginPath(); ctx.moveTo(xx, y); ctx.quadraticCurveTo(xx + 36, y - 14, xx + 72, y); ctx.stroke(); } } }
function crab(t, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const d of [-1, 1]) { for (let i = 0; i < 3; i++) line(d * 46, 12 + i * 8, d * (84 + i * 6), 34 + i * 12 + Math.sin(t * 14 + i) * 5, OUT, 8); line(d * 50, -6, d * 92, -44, '#e2452e', 13); ctx.save(); ctx.translate(d * 98, -58 + Math.sin(t * 7 + d) * 8); ctx.rotate(d * (0.3 + 0.25 * Math.sin(t * 9))); ctx.beginPath(); ctx.arc(0, 0, 32, -1.1, 4.2); ctx.lineTo(0, 0); ctx.closePath(); fs('#f0563c', OUT, 6); ctx.restore(); } ellipse(0, 6, 72, 46, 0, '#f0563c', OUT, 7); [-22, 22].forEach(a => { line(a, -34, a, -58, OUT, 7); circle(a, -66, 15, '#fff', OUT, 5); circle(a + 3, -66, 6, OUT); }); ctx.beginPath(); ctx.arc(0, 8, 20, 0.2, Math.PI - 0.2); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); }
function sailBundle(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-230, -74, 460, 118, 56); fs('#fff6dc', OUT, 8); [-140, -40, 60, 150].forEach(a => { ctx.beginPath(); ctx.moveTo(a, -74); ctx.quadraticCurveTo(a + 26, -14, a, 44); ctx.strokeStyle = '#c9b98e'; ctx.lineWidth = 6; ctx.stroke(); }); [-110, 105].forEach(a => { rr(a - 11, -80, 22, 130, 8); fs('#8a5a2b', OUT, 5); }); ellipse(224, -15, 24, 56, 0, '#efe2ba', OUT, 6); ellipse(224, -15, 11, 30, 0, null, '#c9b98e', 5); ctx.restore(); }
function ropeCoil(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 4; i++) { ellipse(0, -i * 30, 130 - i * 4, 40, 0, '#c99a52', OUT, 7); for (let k = -4; k <= 4; k++) line(k * 27 - 8, 14 - i * 30, k * 27 + 8, 30 - i * 30, '#8f6728', 5); } ellipse(0, -96, 64, 17, 0, '#6b4a1c', OUT, 6); ctx.beginPath(); ctx.moveTo(110, 20); ctx.quadraticCurveTo(190, 30, 180, 66); ctx.strokeStyle = OUT; ctx.lineWidth = 26; ctx.stroke(); ctx.strokeStyle = '#c99a52'; ctx.lineWidth = 15; ctx.stroke(); ctx.restore(); }
function sugarBag(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-96, 100); ctx.bezierCurveTo(-140, 10, -96, -66, -50, -84); ctx.lineTo(-70, -132); ctx.lineTo(70, -132); ctx.lineTo(50, -84); ctx.bezierCurveTo(96, -66, 140, 10, 96, 100); ctx.closePath(); fs('#f2e3c2', OUT, 8); line(-54, -84, 54, -84, '#b0452c', 15); ctx.font = '900 54px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#7a4a22'; ctx.fillText('SUCRE', 0, 20, 180); ctx.restore(); }
function sugarBurst(t, t0, x, y, s = 1) { const u = t - t0; if (u < 0 || u > 1.2) return; ctx.save(); ctx.globalAlpha = clamp(1.3 - u, 0, 1); for (let i = 0; i < 30; i++) { const a = (i * 2.399) % 6.283, v = (180 + (i * 83) % 330) * s; circle(x + Math.cos(a) * v * easeOut(u), y + Math.sin(a) * v * 0.8 * easeOut(u) + 190 * u * u, (16 + (i % 4) * 9) * s * (1 - 0.5 * u), '#ffffff', i % 3 ? null : 'rgba(90,90,110,.5)', 4); } ctx.restore(); }
function sugarOn(x, y, s) { [[-60, -190, 34], [0, -226, 40], [64, -204, 34], [96, -150, 24], [-50, 10, 26], [30, 40, 30], [-10, 110, 30]].forEach(([a, b, r]) => circle(x + a * s, y + b * s, r * s, '#ffffff', 'rgba(90,90,110,.55)', 4)); }
function isleNight(t, lx, ly) { // voile de nuit + lueur de la lanterne, posés sur le décor
  ctx.fillStyle = 'rgba(12,18,78,.62)'; ctx.fillRect(-900, -900, 2900, 4000); circle(200, 420, 92, '#fff6cf', OUT, 6); circle(166, 400, 15, '#eadfa8'); circle(228, 452, 20, '#eadfa8'); for (let i = 0; i < 34; i++) circle(-100 + (i * 197) % 1300, 40 + (i * 131) % 620, 3 + (i % 3) * 1.5, `rgba(255,250,210,${0.5 + 0.5 * Math.sin(t * 3 + i)})`);
  const g = ctx.createRadialGradient(lx, ly, 20, lx, ly, 620); g.addColorStop(0, 'rgba(255,205,100,.75)'); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = g; ctx.fillRect(lx - 640, ly - 640, 1280, 1280);
}
function trCourt(t) { // salle d'audience
  ctx.fillStyle = '#8c5b34'; ctx.fillRect(-900, -900, 2900, 3000); for (let x = -840; x < 2000; x += 210) { rr(x, -200, 170, 1420, 10); fs('#9c6a3f', '#5d3a1d', 6); } for (const x of [60, 1020]) { rr(x - 90, 250, 180, 560, 90); fs('#bfe6ff', OUT, 9); line(x, 250, x, 810, OUT, 7); line(x - 90, 520, x + 90, 520, OUT, 7); }
  ctx.fillStyle = '#5d3a1d'; ctx.fillRect(-900, 1330, 2900, 1600); for (let y = 1330; y < 2500; y += 90) line(-900, y, 2000, y, '#45290f', 5); line(-900, 1330, 2000, 1330, OUT, 7);
}
function bench(x, y, w, h) { rr(x - w / 2, y, w, h, 12); fs('#6b3f1d', OUT, 8); rr(x - w / 2 - 24, y - 30, w + 48, 44, 10); fs('#8a5527', OUT, 7); rr(x - w / 2 + 34, y + 44, w - 68, h - 84, 10); fs('#7a4a22', '#45290f', 6); }
function islandBook(t, x, y, s, rot = 0) { // le roman
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(t * 2) * 0.02); ctx.scale(s, s); rr(-262, -350, 548, 724, 16); fs('#f6ecd2', OUT, 8); rr(-280, -360, 548, 724, 18); fs('#b3232c', OUT, 9); rr(-280, -360, 50, 724, 12); fs('#7f141d', OUT, 7); rr(-206, -330, 450, 664, 14); fs(null, GOLD, 8);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe9a6'; ctx.font = '900 86px SignSC'; ctx.fillText("L'ÎLE", 20, -258, 400); ctx.font = '900 62px SignSC'; ctx.fillText('AU TRÉSOR', 20, -170, 410);
  ctx.save(); rr(-176, -112, 390, 396, 14); ctx.clip(); ctx.fillStyle = '#6fd3f0'; ctx.fillRect(-200, -120, 440, 420); circle(140, -40, 42, '#ffe066'); ctx.fillStyle = '#1fa9c9'; ctx.fillRect(-200, 130, 440, 200); ellipse(20, 200, 190, 66, 0, '#ffe2a0', OUT, 6); palm(-96, 200, t, 0.34); ctx.restore(); rr(-176, -112, 390, 396, 14); fs(null, GOLD, 7); trChest(t, 62, 196, 0.42, 0); ctx.restore();
}
function kidMap(t, x, y, s, o = {}) { // la carte de Coco, dessinée à la plume (de perroquet)
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot || 0) + Math.sin(t * 7) * 0.03); ctx.scale(s, s); rr(-210, -160, 420, 320, 12); fs('#fffdf2', OUT, 8); ctx.beginPath(); ctx.ellipse(-10, 20, 140, 84, 0.1, 0, 7); ctx.strokeStyle = '#2a8f4a'; ctx.lineWidth = 11; ctx.stroke();
  line(-100, 60, -60, 10, '#2457c5', 9); line(-60, 10, -10, 50, '#2457c5', 9); line(-10, 50, 40, 0, '#2457c5', 9); line(44, -34, 96, 14, '#e0262e', 17); line(96, -34, 44, 14, '#e0262e', 17); circle(-140, -104, 26, '#ffd93b', '#e59a00', 6); ctx.font = '900 46px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#7b3fa0'; ctx.fillText('TRÉZOR', 46, -108); ctx.restore();
}
function writerRoom(t) { // bureau de l'écrivain, un jour de pluie
  ctx.fillStyle = '#4f7f7a'; ctx.fillRect(-900, -900, 2900, 3000); for (let x = -860; x < 2000; x += 130) line(x, -900, x, 1300, '#47726d', 12); rr(250, 330, 580, 620, 14); fs('#7b93ad', OUT, 10);
  ctx.save(); rr(250, 330, 580, 620, 14); ctx.clip(); ctx.beginPath(); ctx.moveTo(200, 960); ctx.quadraticCurveTo(420, 660, 620, 800); ctx.quadraticCurveTo(740, 700, 900, 880); ctx.lineTo(900, 960); ctx.closePath(); fs('#5c7a62', OUT, 6); for (let i = 0; i < 46; i++) { const u = (t * 1.9 + i * 0.137) % 1, xx = 240 + (i * 71) % 640; line(xx - u * 46, 320 + u * 660, xx - u * 46 - 9, 360 + u * 660, 'rgba(225,240,255,.85)', 5); } ctx.restore();
  line(540, 330, 540, 950, '#f4ead6', 20); line(250, 620, 830, 620, '#f4ead6', 20); rr(250, 330, 580, 620, 14); fs(null, '#f4ead6', 22); rr(238, 318, 604, 644, 18); fs(null, OUT, 7); [[-60, '#b5532a'], [970, '#b5532a']].forEach(([x, c]) => { rr(x, 290, 170, 720, 18); fs(c, OUT, 8); [45, 90, 130].forEach(d => line(x + d, 300, x + d, 1000, '#8a3c1c', 7)); });
  ctx.fillStyle = '#7a4a22'; ctx.fillRect(-900, 1330, 2900, 1500); line(-900, 1330, 2000, 1330, OUT, 7); rr(-40, 1290, 1160, 74, 14); fs('#a8743a', OUT, 8); rr(20, 1364, 1040, 620, 8); fs('#8a5527', OUT, 7);
}
function envelope(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rr(-150, -96, 300, 192, 10); fs('#fff6dc', OUT, 8); line(-146, -90, 0, 20, OUT, 6); line(146, -90, 0, 20, OUT, 6); circle(0, 18, 30, '#c8202e', OUT, 6); ctx.restore(); }
function emptyFrame(t, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-330, -250, 660, 500, 14); fs(GOLD, OUT, 10); rr(-276, -196, 552, 392, 8); fs('#3a3148', OUT, 8); ctx.setLineDash([26, 20]); rr(-230, -152, 460, 304, 8); fs(null, 'rgba(255,255,255,.6)', 7); ctx.setLineDash([]); ctx.font = `900 ${260 + 14 * Math.sin(t * 7)}px Pop`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = 20; ctx.strokeText('?', 0, 14); ctx.fillStyle = '#FFD93B'; ctx.fillText('?', 0, 14); ctx.restore(); }
function purse(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-34, -60); ctx.bezierCurveTo(-130, 10, -110, 110, 0, 110); ctx.bezierCurveTo(110, 110, 130, 10, 34, -60); ctx.closePath(); fs('#8f5a2a', OUT, 8); poly([[-62, -116], [62, -116], [34, -58], [-34, -58]], '#a86d37', OUT, 7); line(-40, -58, 40, -58, '#e0ad2e', 13); ctx.restore(); }
function trMoth(t, x, y, s) { ctx.save(); ctx.translate(x, y + Math.sin(t * 6) * 14); ctx.scale(s, s); const w = 0.35 + 0.65 * Math.abs(Math.sin(t * 19)); for (const d of [-1, 1]) { ctx.save(); ctx.scale(d * w, 1); ellipse(40, -18, 42, 34, -0.4, '#d9c7a3', OUT, 5); ellipse(30, 22, 28, 24, 0.5, '#c4ae84', OUT, 5); circle(44, -20, 11, '#8a7146'); ctx.restore(); } ellipse(0, 0, 13, 36, 0, '#7a6237', OUT, 5); line(-5, -34, -20, -58, OUT, 5); line(5, -34, 20, -58, OUT, 5); ctx.restore(); }
function coinGuy(t, x, y, s, o = {}) { // pièce d'or vivante : dort (o.sleep) ou file à toutes jambes
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); if (!o.sleep) { const a = Math.sin(t * 20); line(-26, 80, -40 - 40 * a, 150, OUT, 12); line(26, 80, 40 + 40 * a, 150, OUT, 12); ellipse(-52 - 40 * a, 152, 26, 11, 0, OUT); ellipse(52 + 40 * a, 152, 26, 11, 0, OUT); line(-88, 10, -130, -20 - 24 * a, OUT, 12); line(88, 10, 130, -20 + 24 * a, OUT, 12); }
  circle(0, 0, 98, '#f6cb3f', OUT, 8); circle(0, 0, 76, null, '#c98f12', 7); if (o.sleep) { [-32, 32].forEach(e => { ctx.beginPath(); ctx.arc(e, -12, 17, 0.2, Math.PI - 0.2); ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.stroke(); }); ellipse(0, 32, 10 + 3 * Math.sin(t * 4), 12, 0, '#7a3b10', OUT, 4); nightcap(-4, -74, 0.72, t, 0.05); } else { [-30, 30].forEach(e => { circle(e, -14, 21, '#fff', OUT, 5); circle(e + 7, -14, 9, OUT); }); ctx.beginPath(); ctx.arc(0, 12, 38, 0.15, Math.PI - 0.15); ctx.closePath(); fs('#7a1b1b', OUT, 6); } ctx.restore();
}
