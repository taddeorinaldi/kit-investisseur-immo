// ================= « Pourquoi un sapin à Noël ? » : décor (cour d'un château enneigé) + accessoires =================

// ---------- cour du château enneigé : ciel d'hiver, collines blanches, remparts et tours, sol de neige ----------
function castleSnow(t, o = {}) {
  const gy = o.groundY || 1400;
  const g = ctx.createLinearGradient(0, -500, 0, 1200); g.addColorStop(0, '#6fb8f0'); g.addColorStop(1, '#eaf6ff');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2300);
  if (!o.noSun) circle(860, 160, 80, '#fff3c4', '#f6d77a', 6);
  // collines enneigées + sapins au loin
  ctx.beginPath(); ctx.moveTo(-900, 1100); ctx.quadraticCurveTo(-200, 860, 400, 1000); ctx.quadraticCurveTo(900, 880, 2000, 1040); ctx.lineTo(2000, gy); ctx.lineTo(-900, gy); ctx.closePath(); fs('#f4f9ff', '#9fb6c9', 5);
  for (let i = 0; i < 9; i++) { const x = -300 + i * 190, y = 1010 + (i % 3) * 18; poly([[x, y - 120], [x - 50, y], [x + 50, y]], '#2f7a4a', OUT, 3); poly([[x, y - 120], [x - 22, y - 70], [x + 22, y - 70]], '#ffffff'); }
  // remparts du château
  if (!o.noCastle) {
    const wy = o.wallY || 1120;
    ctx.fillStyle = '#c9c2b4'; ctx.fillRect(-900, wy, 2900, gy - wy); bricks(-900, wy, 2900, gy - wy, 60, 130); line(-900, wy, 2000, wy, OUT, 6);
    for (let x = -880; x < 2000; x += 200) { rr(x, wy - 70, 120, 74, 4); fs('#d3ccbe', OUT, 5); snowCap(x, wy - 70, 120, 20); }
    [[-60, 560], [1000, 600]].forEach(([tx, ty]) => { rr(tx - 110, ty, 220, wy - ty + 4, 4); fs('#cfc8ba', OUT, 6); bricks(tx - 110, ty, 220, wy - ty, 60, 110); rr(tx - 110, ty, 220, wy - ty + 4, 4); fs(null, OUT, 6);
      poly([[tx - 140, ty], [tx, ty - 240], [tx + 140, ty]], '#3f5f9e', OUT, 6); poly([[tx - 60, ty - 130], [tx, ty - 240], [tx + 60, ty - 130]], '#ffffff', OUT, 3);
      line(tx, ty - 240, tx, ty - 330, OUT, 5); poly([[tx, ty - 330], [tx + 60, ty - 312], [tx, ty - 294]], '#d3202b', OUT, 3);
      rr(tx - 26, ty + 120, 52, 80, 26); fs('#2b3b55', OUT, 4); });
  }
  // sol de neige
  ctx.beginPath(); ctx.moveTo(-900, gy); for (let x = -900; x <= 2000; x += 60) ctx.lineTo(x, gy + Math.sin(x * 0.015) * 10); ctx.lineTo(2000, 2600); ctx.lineTo(-900, 2600); ctx.closePath(); fs('#ffffff', '#a9c2d6', 5);
  for (let i = 0; i < 10; i++) ellipse(-500 + i * 260, gy + 160 + (i * 131) % 420, 60, 12, 0, '#e3eef7');
  if (!o.noSnow) snowfall(t, o.snowN || 45, 0.8);
}
// ---------- le grand sapin (o : apples, balls, roses, sweets, snow, star, bare) ----------
function firTree(t, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(t * 1.3 + x * 0.01) * 0.012; ctx.rotate(sw);
  rr(-40, -40, 80, 90, 6); fs('#7a4a22', OUT, 6);
  const tiers = [[-80, 340, 260], [-280, 280, 240], [-470, 210, 220], [-640, 140, 200]];
  tiers.forEach(([ty, w, h]) => {
    ctx.beginPath(); ctx.moveTo(0, ty - h); ctx.quadraticCurveTo(w * 0.4, ty - h * 0.4, w, ty); ctx.quadraticCurveTo(0, ty + 40, -w, ty); ctx.quadraticCurveTo(-w * 0.4, ty - h * 0.4, 0, ty - h); ctx.closePath(); fs('#2f8a4e', OUT, 7);
    line(-w * 0.6, ty - 10, 0, ty - h * 0.55, '#24703d', 5); line(w * 0.6, ty - 10, 0, ty - h * 0.55, '#24703d', 5);
    if (o.snow) { ctx.beginPath(); ctx.moveTo(-w + 20, ty - 4); ctx.quadraticCurveTo(0, ty + 30, w - 20, ty - 4); ctx.quadraticCurveTo(0, ty - 30, -w + 20, ty - 4); fs('#ffffff', OUT, 3); }
  });
  const spots = [[-150, -130], [130, -150], [0, -60], [-100, -330], [110, -340], [-60, -520], [70, -540], [0, -700], [-210, -110], [200, -100]];
  const n = (k, def) => o[k] === undefined ? 0 : (o[k] === true ? def : o[k]);
  const na = n('apples', 6), nb = n('balls', 8), nr = n('roses', 5), ns = n('sweets', 4);
  spots.slice(0, na).forEach(([px, py], i) => apple(px, py, 0.9, o.pop ? popScale(t, o.pop + i * 0.08) : 1));
  spots.slice(0, nb).forEach(([px, py], i) => glassBall(px + 8, py + 6, 0.9, ['#d3202b', '#f2c94c', '#2d6fd0', '#c0c6cc'][i % 4], t, o.pop ? popScale(t, o.pop + i * 0.08) : 1));
  spots.slice(4, 4 + nr).forEach(([px, py], i) => paperRose(px + 40, py + 20, 0.8, ['#e85d9a', '#f2c94c', '#ffffff', '#ff7a3a'][i % 4], o.popR ? popScale(t, o.popR + i * 0.1) : 1));
  spots.slice(1, 1 + ns).forEach(([px, py], i) => sweet(px - 40, py + 30, 0.8, ['#ff4b6e', '#6fd0ff', '#ffd93b'][i % 3], o.popS ? popScale(t, o.popS + i * 0.1) : 1));
  if (o.star) { ctx.save(); ctx.translate(0, -840); ctx.rotate(Math.sin(t * 2) * 0.08); const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 30 : 70; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(pts, '#ffd93b', OUT, 5); ctx.restore(); }
  ctx.restore();
}
function apple(x, y, s = 1, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); line(0, -30, 6, -50, '#6b4a2a', 6); ellipse(18, -44, 18, 8, -0.5, '#4f9a3a', OUT, 3); ctx.beginPath(); ctx.moveTo(0, -24); ctx.bezierCurveTo(-46, -46, -52, 30, 0, 36); ctx.bezierCurveTo(52, 30, 46, -46, 0, -24); fs('#d3202b', OUT, 5); ellipse(-14, -8, 8, 14, 0.3, 'rgba(255,255,255,.55)'); ctx.restore(); }
function glassBall(x, y, s, col, t, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); line(0, -46, 0, -30, '#999', 4); rr(-10, -34, 20, 12, 3); fs('#d9b44a', OUT, 3); circle(0, 0, 32, col, OUT, 5); ellipse(-11, -11, 7, 12, 0.5, 'rgba(255,255,255,.8)'); ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 5 + x); circle(10, 12, 4, '#ffffff'); ctx.restore(); ctx.restore(); }
function paperRose(x, y, s, col, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ellipse(0, -18, 14, 20, 0, col, OUT, 3); ctx.restore(); } circle(0, 0, 12, col, OUT, 3); ctx.restore(); }
function sweet(x, y, s, col, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); poly([[-44, -18], [-24, 0], [-44, 18]], col, OUT, 3); poly([[44, -18], [24, 0], [44, 18]], col, OUT, 3); ellipse(0, 0, 28, 20, 0, col, OUT, 4); line(-14, -14, 10, 16, '#ffffff', 5); ctx.restore(); }
// tas de neige qui tombe (k : 0 → 1 chute, puis reste posé)
function snowDump(x, y, s, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y + (1 - Math.min(1, k)) * -260 * s); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-140, 20); for (let i = 0; i <= 8; i++) ctx.quadraticCurveTo(-140 + i * 35 - 17, -70 - 30 * Math.sin(i * 1.7), -140 + i * 35, -40 + 20 * Math.sin(i)); ctx.lineTo(140, 20); ctx.closePath(); fs('#ffffff', OUT, 5); ctx.restore(); }
// étoiles qui tournent (choc sur la tête)
function dizzy(t, x, y, s = 1) { for (let i = 0; i < 4; i++) { const a = t * 6 + i * Math.PI / 2; const px = x + Math.cos(a) * 90 * s, py = y + Math.sin(a) * 26 * s; const pts = []; for (let j = 0; j < 10; j++) { const b = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 9 : 22; pts.push([px + Math.cos(b) * r * s, py + Math.sin(b) * r * s]); } poly(pts, '#ffd93b', OUT, 3); } }
// petite scène de théâtre médiévale devant un portail d'église (curtain : 0 fermé → 1 ouvert)
function mysteryStage(t, x, y, s = 1, curtain = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // portail en pierre derrière
  ctx.beginPath(); ctx.moveTo(-260, -200); ctx.lineTo(-260, -620); ctx.quadraticCurveTo(0, -900, 260, -620); ctx.lineTo(260, -200); ctx.closePath(); fs('#d8cfbd', OUT, 6);
  ctx.beginPath(); ctx.moveTo(-170, -200); ctx.lineTo(-170, -560); ctx.quadraticCurveTo(0, -760, 170, -560); ctx.lineTo(170, -200); ctx.closePath(); fs('#6b4a2a', OUT, 5);
  circle(0, -660, 40, '#9fd3f2', OUT, 4);
  // estrade en bois
  rr(-420, -220, 840, 230, 8); fs('#a8743a', OUT, 6); for (let i = -3; i <= 3; i++) line(i * 120, -220, i * 120, 10, '#7a4a22', 4);
  // l'arbre du paradis sur scène
  firTree(t, 0, -230, 0.55, { apples: 7 });
  // rideaux rouges
  const c = clamp(curtain, 0, 1);
  [[-1], [1]].forEach(([d]) => { const w = lerp(420, 110, c); ctx.beginPath(); ctx.moveTo(d * 440, -760); ctx.lineTo(d * (440 - w), -760); ctx.quadraticCurveTo(d * (440 - w * 0.7), -480, d * (440 - w), -220); ctx.lineTo(d * 440, -220); ctx.closePath(); fs('#b3202b', OUT, 6); });
  rr(-460, -800, 920, 60, 10); fs('#7a1a22', OUT, 6);
  ctx.restore();
}
// garde forestier alsacien (vert, hallebarde), tourné vers la gauche
function forestGuard(t, x, y, s, step = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = Math.sin(t * 9 + x) * step;
  line(-14, 140, -24 - g * 20, 260, OUT, 12); line(14, 140, 24 + g * 20, 260, OUT, 12);
  rr(-50, 0, 100, 150, 18); fs('#3f7a3a', OUT, 6); rr(-50, 66, 100, 16, 4); fs('#6b4a2a', OUT, 3);
  circle(0, -40, 46, SKIN, OUT, 5); circle(-16, -42, 6, OUT); line(-30, -18, 0, -16, '#6b4a2a', 8);
  ellipse(0, -80, 70, 20, 0, '#5a3a1e', OUT, 4); rr(-36, -130, 72, 52, 12); fs('#5a3a1e', OUT, 4); line(20, -126, 50, -160, '#d3202b', 6);
  line(-72, 260, -72, -220, '#7a4a22', 9); poly([[-72, -270], [-92, -214], [-52, -214]], '#cfd4da', OUT, 4); ellipse(-96, -200, 26, 34, 0, '#cfd4da', OUT, 4); line(-72, 60, -42, 70, OUT, 10);
  ctx.restore();
}
// voleur de sapin (silhouette masquée qui traîne un petit sapin), tourné vers la gauche
function treeThief(t, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = Math.sin(t * 14);
  line(-14, 130, -30 - g * 24, 250, OUT, 12); line(14, 130, 30 + g * 24, 250, OUT, 12);
  rr(-46, 0, 92, 140, 18); fs('#3a3a46', OUT, 6);
  circle(0, -40, 44, SKIN, OUT, 5); rr(-46, -56, 92, 26, 8); fs('#1b1b1b'); circle(-16, -44, 6, '#fff'); circle(14, -44, 6, '#fff');
  ctx.beginPath(); ctx.arc(0, -52, 46, Math.PI, 0); ctx.closePath(); fs('#3a3a46', OUT, 4);
  ctx.restore();
  firTree(t, x + 170 * s, y + 230 * s, 0.32 * s, { snow: true });
}
// parchemin des comptes de Sélestat
function ledger(t, x, y, s, k) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.rotate(-0.04);
  rr(-300, -230, 600, 460, 16); fs('#f3e2b8', OUT, 7); ellipse(-300, 0, 26, 230, 0, '#e2cc98', OUT, 5); ellipse(300, 0, 26, 230, 0, '#e2cc98', OUT, 5);
  ctx.fillStyle = '#5a3a1e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 64px SignSC'; ctx.fillText('1521', 0, -140);
  ctx.font = '700 40px SignSC'; ctx.fillText('Sélestat', 0, -70);
  for (let i = 0; i < 4; i++) line(-220, 0 + i * 46, 220 - (i % 2) * 60, 0 + i * 46, '#b9a274', 5);
  ctx.restore();
}
// cathédrale de Strasbourg (silhouette, une seule flèche)
function cathedral(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-220, -420, 440, 420, 6); fs('#d49a8a', OUT, 6); // grès rose
  rr(40, -900, 140, 500, 4); fs('#d49a8a', OUT, 6); poly([[40, -900], [110, -1180], [180, -900]], '#c88676', OUT, 6);
  circle(-40, -300, 70, '#9fd3f2', OUT, 5); for (let i = 0; i < 6; i++) line(-40, -300, -40 + Math.cos(i) * 70, -300 + Math.sin(i) * 70, OUT, 3);
  rr(-90, -160, 100, 160, 50); fs('#6b4a2a', OUT, 4);
  ctx.restore();
}
// soleil de sécheresse + pommier sans pommes, sol craquelé
function drought(t, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-400, 0, 800, 160, 10); fs('#d9b77a', OUT, 5); [[-300, 40, -200, 120], [-100, 20, 0, 140], [100, 30, 200, 110], [250, 60, 340, 130]].forEach(([a, b, c, d]) => { line(a, b, (a + c) / 2 + 20, (b + d) / 2, '#8a6a3a', 5); line((a + c) / 2 + 20, (b + d) / 2, c, d, '#8a6a3a', 5); });
  line(0, 0, 0, -260, '#6b4a2a', 26); line(0, -200, -120, -360, '#6b4a2a', 16); line(0, -220, 130, -380, '#6b4a2a', 16); line(-60, -280, -40, -420, '#6b4a2a', 12);
  ctx.restore();
}
// verrier qui souffle une boule (k : taille de la bulle 0 → 1, chaude puis colorée)
function glassBlow(t, x, y, s, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(-320, 0, 0, 0, '#5a5f66', 14); line(-320, 0, 0, 0, OUT, 3);
  const r = 20 + 90 * clamp(k, 0, 1), hot = clamp(1 - (k - 0.6) / 0.4, 0, 1);
  const g = ctx.createRadialGradient(r, 0, 4, r, 0, r * 1.8); g.addColorStop(0, `rgba(255,170,60,${0.6 * hot})`); g.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(r, 0, r * 1.8, 0, 7); ctx.fill();
  const c0 = [255, 150, 50], c1 = [211, 32, 43], c = c0.map((v, i) => Math.round(lerp(c1[i], v, hot)));
  circle(r + 4, 0, r, `rgb(${c})`, OUT, 5); ellipse(r - r * 0.3, -r * 0.35, r * 0.2, r * 0.3, 0.5, 'rgba(255,255,255,.75)');
  ctx.restore();
}
// faux sapin en plastique avec étiquette de prix
function plasticTree(t, x, y, s) { firTree(t, x, y, s, { balls: 5 }); ctx.save(); ctx.translate(x + 120 * s, y - 300 * s); ctx.rotate(0.2); rr(-60 * s, -34 * s, 120 * s, 68 * s, 8); fs('#ffffff', OUT, 4); ctx.fillStyle = '#d3202b'; ctx.font = `900 ${Math.round(40 * s)}px Pop`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('29 €', 0, 2); ctx.restore(); }
// calendrier « NOVEMBRE »
function calendarPage(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.06); rr(-130, -150, 260, 300, 14); fs('#ffffff', OUT, 6); rr(-130, -150, 260, 80, 14); fs('#d3202b', OUT, 6); ctx.fillStyle = '#fff'; ctx.font = '900 40px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NOVEMBRE', 0, -108); ctx.fillStyle = '#222'; ctx.font = '900 110px Pop'; ctx.fillText('15', 0, 40); ctx.restore(); }
