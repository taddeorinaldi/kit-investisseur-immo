// ================= « Tirer à boulets rouges » : décor (fort en bord de mer) + accessoires =================

// ---------- le fort : ciel clair, mer, navire au loin, parapet de granit avec créneaux ----------
function fortScene(t, o = {}) {
  const hz = o.horizon || 1080;
  abSky(t, 0, hz); abSea(t, hz, 30);
  // côte au loin (phare)
  ctx.beginPath(); ctx.moveTo(-800, hz); ctx.quadraticCurveTo(-300, hz - 120, 120, hz - 40); ctx.lineTo(200, hz); ctx.closePath(); fs('#8fb86a', OUT, 4);
  rr(-120, hz - 230, 50, 150, 6); fs('#ffffff', OUT, 4); rr(-120, hz - 190, 50, 30, 0); fs('#d3202b'); rr(-130, hz - 260, 70, 34, 8); fs('#3a3a3a', OUT, 4);
  // le navire ennemi
  if (!o.noShip) brShip(t, o.shipX === undefined ? 560 : o.shipX, hz + 20, o.shipS || 0.9, o.fire || 0);
  // parapet du fort
  if (!o.noWall) {
    const y = o.wallY || 1360;
    ctx.fillStyle = '#c9c1b2'; ctx.fillRect(-900, y, 2900, 2600 - y);
    bricks(-900, y, 2900, 2600 - y, 70, 150);
    for (let x = -880; x < 2000; x += 300) { rr(x, y - 120, 190, 124, 6); fs('#d6cfc1', OUT, 6); bricks(x, y - 120, 190, 124, 62, 95); rr(x, y - 120, 190, 124, 6); fs(null, OUT, 6); }
    line(-900, y, 2000, y, OUT, 6);
  }
  // mouettes
  for (let i = 0; i < 2; i++) { const x = ((t * 60 + i * 520) % 1500) - 200, y = 260 + i * 120 + Math.sin(t * 3 + i) * 14; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.quadraticCurveTo(x - 14, y - 18, x, y); ctx.quadraticCurveTo(x + 14, y - 18, x + 30, y); ctx.stroke(); }
}
// navire en bois (fire : 0 → 1, la voile prend feu)
function brShip(t, cx, y, s, fire = 0) {
  drawShip(cx - 180 * s, y, s, t, { flag: 'red' });
  if (fire > 0) {
    fireBlaze(cx + 15 * s, y - 95 * s, 0.32 * s, t, clamp(fire, 0, 1));
    if (fire > 0.5) fireBlaze(cx - 90 * s, y - 70 * s, 0.22 * s, t + 1, clamp((fire - 0.5) * 2, 0, 1));
    for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; ctx.save(); ctx.globalAlpha = 0.5 * (1 - u) * clamp(fire, 0, 1); circle(cx + Math.sin(u * 5 + i) * 30 * s, y - 220 * s - u * 300 * s, (30 + u * 50) * s, '#6b6b6b'); ctx.restore(); }
  }
}
// boulet chauffé au rouge (heat 0 = froid, 1 = rouge cerise) avec halo et chaleur qui ondule
function redBall(x, y, r, t, heat = 1) {
  if (heat > 0.05) {
    const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 2.4); g.addColorStop(0, `rgba(255,120,30,${0.55 * heat})`); g.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 7); ctx.fill();
  }
  const c0 = [43, 44, 48], c1 = [226, 52, 32], c = c0.map((v, i) => Math.round(lerp(v, c1[i], heat)));
  circle(x, y, r, `rgb(${c})`, OUT, Math.max(3, r * 0.12));
  circle(x - r * 0.3, y - r * 0.35, r * 0.28, heat > 0.5 ? '#ffd27a' : '#5d6067');
  if (heat > 0.6) for (let i = 0; i < 3; i++) { // ondes de chaleur
    const u = (t * 1.4 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.6 * (1 - u); ctx.strokeStyle = '#ffb02e'; ctx.lineWidth = Math.max(3, r * 0.1);
    const yy = y - r * 1.3 - u * r * 2.2, xx = x + (i - 1) * r * 0.6; ctx.beginPath(); ctx.moveTo(xx, yy + r * 0.4); ctx.quadraticCurveTo(xx + r * 0.25, yy + r * 0.2, xx, yy); ctx.quadraticCurveTo(xx - r * 0.25, yy - r * 0.2, xx, yy - r * 0.4); ctx.stroke(); ctx.restore();
  }
}
// pince de forgeron (pointe en x,y, rot = angle du manche)
function tongs(x, y, rot, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line(0, -40, 260, -14, '#4a4a50', 14); line(0, 40, 260, 14, '#4a4a50', 14); line(0, -40, 260, -14, OUT, 3); line(0, 40, 260, 14, OUT, 3);
  ctx.beginPath(); ctx.arc(0, 0, 44, -1.2, 1.2); ctx.strokeStyle = '#4a4a50'; ctx.lineWidth = 12; ctx.stroke();
  circle(200, 0, 10, '#2b2b2b');
  ctx.restore();
}
// four à boulets (briques, grille, boulets qui rougissent)
function furnace(t, x, y, s = 1, heat = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-260, -420, 520, 420, 18); fs('#c8553b'); ctx.save(); rr(-260, -420, 520, 420, 18); ctx.clip();
  for (let r = 0; r < 8; r++) for (let c = -1; c < 8; c++) rr(-256 + c * 80 + (r % 2) * 40, -416 + r * 54, 76, 50, 3), fs(null, '#a3402a', 3); ctx.restore();
  rr(-260, -420, 520, 420, 18); fs(null, OUT, 7);
  rr(-80, -560, 160, 150, 6); fs('#a3402a', OUT, 6); // cheminée
  for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.55 * (1 - u); circle(Math.sin(u * 6 + i) * 30, -600 - u * 260, 34 + u * 50, '#9a9a9a'); ctx.restore(); }
  // gueule du four
  ctx.beginPath(); ctx.moveTo(-190, -40); ctx.lineTo(-190, -230); ctx.quadraticCurveTo(0, -330, 190, -230); ctx.lineTo(190, -40); ctx.closePath(); fs('#2b1308', OUT, 6);
  ctx.save(); ctx.clip();
  const g = ctx.createRadialGradient(0, -100, 20, 0, -100, 260); g.addColorStop(0, `rgba(255,190,60,${0.9 * heat})`); g.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = g; ctx.fillRect(-200, -340, 400, 320);
  ctx.restore();
  fireBlaze(0, -36, 0.42, t, 0.7 * heat + 0.15);
  line(-180, -120, 180, -120, '#555', 8); // grille
  [-120, -40, 40, 120].forEach((bx, i) => redBall(bx, -158, 38, t + i, heat));
  ctx.restore();
}
// gros canon sur affût, bouche vers la droite (rot négatif = vise en haut)
function bigCannon(t, x, y, s = 1, rot = -0.12, fireT = -99) {
  const rec = fireT > -50 ? Math.max(0, 1 - Math.abs(t - fireT - 0.06) / 0.25) * 40 : 0;
  ctx.save(); ctx.translate(x - rec * s, y); ctx.scale(s, s);
  rr(-200, -40, 380, 90, 10); fs('#8a5527', OUT, 6);
  [[-120, 70], [110, 70]].forEach(([wx, wy]) => { circle(wx, wy, 62, '#8a5527', OUT, 6); circle(wx, wy, 16, '#3d3f44'); });
  ctx.save(); ctx.translate(-40, -40); ctx.rotate(rot);
  rr(-200, -56, 480, 112, 46); fs('#3d3f44', OUT, 7); rr(-150, -60, 36, 120, 8); fs('#2b2c30', OUT, 4); rr(160, -64, 30, 128, 8); fs('#2b2c30', OUT, 4);
  ellipse(285, 0, 26, 62, 0, '#3d3f44', OUT, 6); ellipse(288, 0, 13, 34, 0, '#121212');
  ctx.restore(); ctx.restore();
}
// coupe du canon : gargousse de poudre, tampon mouillé, boulet rouge
function cannonCut(t, x, y, s, k = 1, wet = 1, steam = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-440, -120, 880, 240, 110); fs('#3d3f44', OUT, 8);
  rr(-400, -84, 820, 168, 70); fs('#1a1a1c');
  // poudre
  rr(-390, -76, 300, 152, 60); fs('#d9c38a', OUT, 5); ctx.fillStyle = '#5a4a2a'; ctx.font = '900 48px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('POUDRE', -240, 4);
  // tampon mouillé
  if (k > 0) { const xx = lerp(500, -40, easeOut(k)); rr(xx - 50, -76, 100, 152, 20); fs(wet ? '#7aa0b8' : '#c9a35a', OUT, 5); if (wet) for (let i = 0; i < 4; i++) { const u = (t * 1.5 + i / 4) % 1; ellipse(xx - 30 + i * 20, -60 + u * 120, 6, 10, 0, '#bfe6ff'); } }
  if (steam > 0) for (let i = 0; i < 5; i++) { const u = (t * 0.9 + i / 5) % 1; ctx.save(); ctx.globalAlpha = 0.7 * (1 - u) * steam; circle(-40 + Math.sin(u * 6 + i) * 30, -100 - u * 260, 24 + u * 40, '#ffffff', '#cfcfcf', 2); ctx.restore(); }
  ctx.restore();
}
// batterie flottante (gros radeau blindé, toit en pente)
function floatBattery(t, x, y, s, fire = 0) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.5 + x) * 3); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-220, -40); ctx.lineTo(220, -40); ctx.lineTo(190, 40); ctx.lineTo(-190, 40); ctx.closePath(); fs('#7a4a22', OUT, 5);
  poly([[-200, -40], [-150, -120], [150, -120], [200, -40]], '#5b3517', OUT, 5);
  for (let i = -2; i <= 2; i++) { rr(i * 70 - 14, -20, 28, 26, 4); fs('#1b1b1b'); }
  line(0, -120, 0, -260, WOOD_D, 7); poly([[0, -255], [70, -235], [0, -215]], '#f2c94c', OUT, 3);
  ctx.restore();
  if (fire > 0) fireBlaze(x, y - 110 * s, 0.4 * s, t + x * 0.01, clamp(fire, 0, 1));
}
// Coco aux plumes qui fument
function smokeFeathers(t, x, y, s) {
  for (let i = 0; i < 4; i++) { const u = (t * 1.1 + i / 4) % 1; ctx.save(); ctx.globalAlpha = 0.75 * (1 - u); circle(x + (i - 1.5) * 40 * s + Math.sin(u * 6 + i) * 18 * s, y - u * 220 * s, (16 + u * 30) * s, '#8a8a8a'); ctx.restore(); }
}
// thermomètre « rouge cerise »
function heatGauge(x, y, s, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-34, -300, 68, 340, 34); fs('#ffffff', OUT, 6); circle(0, 60, 60, '#e2343b', OUT, 6);
  rr(-16, -280 + 300 * (1 - k), 32, 300 * k + 10, 16); fs('#e2343b');
  ctx.restore();
}
// cerise
function cherry(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line(0, -40, 30, -110, '#4f7a2a', 7); circle(0, 0, 44, '#c8102e', OUT, 5); circle(-14, -14, 10, 'rgba(255,255,255,.6)'); ellipse(44, -104, 28, 12, -0.4, '#4f9a3a', OUT, 3); ctx.restore(); }
// lettre / mots « brûlants » qui volent comme des boulets
function hotWord(x, y, txt, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 6 + x) * 0.08);
  ctx.font = '900 70px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(txt).width + 50;
  rr(-w / 2, -50, w, 100, 50); fs('#e2343b', OUT, 6); ctx.fillStyle = '#fff3c2'; ctx.fillText(txt, 0, 4);
  ctx.restore();
  fireBlaze(x - 10, y - 40 * s, 0.14 * s, t + x, 1);
}
