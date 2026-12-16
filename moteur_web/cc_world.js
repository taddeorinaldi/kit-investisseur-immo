// ================= « Le cerveau en compote » : décors (cambuse du Joli Rouge, cuisine de château, bureau de Voltaire) + accessoires =================

// ---------- cambuse claire du Joli Rouge ----------
function galley(t, o = {}) {
  // murs blanchis à la chaux + poutres claires
  ctx.fillStyle = '#f7ecd6'; ctx.fillRect(-900, -900, 2900, 3000);
  for (let x = -880; x < 2000; x += 260) { rr(x, -900, 34, 2400, 4); fs('#e4c48e', OUT, 4); }
  rr(-900, 120, 2900, 60, 0); fs('#d9a85f', OUT, 5);
  // hublot avec la mer
  ctx.save(); ctx.beginPath(); ctx.arc(830, 470, 150, 0, 7); ctx.clip();
  const g = ctx.createLinearGradient(0, 320, 0, 620); g.addColorStop(0, '#6ec6ff'); g.addColorStop(0.55, '#bfe9ff'); g.addColorStop(0.56, '#1f8fcf'); g.addColorStop(1, '#1670aa');
  ctx.fillStyle = g; ctx.fillRect(670, 310, 320, 320);
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 5; for (let r = 0; r < 3; r++) { const y = 520 + r * 30, off = ((t * 30 + r * 40) % 90 + 90) % 90; for (let x = 640 - off; x < 1000; x += 90) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 18, y - 8, x + 36, y); ctx.stroke(); } }
  ctx.restore(); circle(830, 470, 150, null, '#c9962f', 22); circle(830, 470, 150, null, OUT, 5); circle(830, 470, 172, null, OUT, 4);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; circle(830 + Math.cos(a) * 161, 470 + Math.sin(a) * 161, 7, '#8c6326', OUT, 2); }
  // étagère de bocaux
  if (!o.noShelf) {
    rr(-140, 560, 640, 26, 4); fs('#c98c46', OUT, 5); rr(-140, 330, 640, 26, 4); fs('#c98c46', OUT, 5);
    [[-80, 560, '#f2a33a'], [40, 560, '#e2543b'], [160, 560, '#f2c94c'], [280, 560, '#8fbf3f'], [400, 560, '#f2a33a'], [-40, 330, '#e2543b'], [110, 330, '#f2a33a'], [260, 330, '#8fbf3f']].forEach(([x, y, c]) => jar(x, y, 0.55, c));
  }
  // casseroles de cuivre suspendues
  if (!o.noPots) [[120, 190, 1], [260, 190, 0.8], [600, 190, 0.9]].forEach(([x, y, s], i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.4 + i) * 0.06); line(0, 0, 0, 70 * s, '#6b4a2a', 4); circle(0, 70 * s + 60 * s, 60 * s, '#e08a4a', OUT, 5); circle(-18 * s, 70 * s + 42 * s, 14 * s, 'rgba(255,255,255,.55)'); rr(-8 * s, 70 * s, 16 * s, 26 * s, 4); fs('#8c5a2b', OUT, 3); ctx.restore(); });
  // fourneau de briques + marmite
  if (!o.noStove) stove(t, o.stoveX === undefined ? 180 : o.stoveX, 1300, o.stoveS || 1);
  // plancher
  ctx.fillStyle = '#e3b977'; ctx.fillRect(-900, 1500, 2900, 1400); line(-900, 1500, 2000, 1500, OUT, 6);
  for (let x = -880; x < 2000; x += 150) line(x, 1500, x - 70, 2800, '#c99a5a', 5);
}
function jar(x, bottom, s, col, label, noLid) { // bocal de compote (bas au point bottom)
  ctx.save(); ctx.translate(x, bottom); ctx.scale(s, s);
  rr(-70, -200, 140, 200, 26); fs('rgba(230,245,255,.75)', OUT, 6);
  ctx.save(); rr(-62, -150, 124, 142, 20); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(-70, -150, 140, 160); for (let i = 0; i < 5; i++) circle(-40 + i * 20, -110 + (i % 2) * 40, 10, 'rgba(255,255,255,.25)'); ctx.restore();
  if (!noLid) { rr(-80, -232, 160, 40, 10); fs('#d3202b', OUT, 5); for (let i = -60; i <= 60; i += 30) circle(i, -212, 7, '#ffffff'); }
  if (label) { rr(-55, -110, 110, 50, 6); fs('#fff8e6', OUT, 3); ctx.fillStyle = '#3a2a1a'; ctx.font = '900 26px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, -84, 100); }
  ctx.restore();
}
function stove(t, x, y, s = 1) { // fourneau en briques avec marmite qui bout
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-200, -200, 400, 400, 10); fs('#c8553b'); ctx.save(); rr(-200, -200, 400, 400, 10); ctx.clip(); for (let r = 0; r < 7; r++) for (let c = -1; c < 5; c++) rr(-196 + c * 80 + (r % 2) * 40, -196 + r * 66, 76, 62, 3), fs(null, '#a3402a', 3); ctx.restore(); rr(-200, -200, 400, 400, 10); fs(null, OUT, 6);
  rr(-90, -40, 180, 130, 50); fs('#2b1b10', OUT, 5); fireBlaze(0, 88, 0.42, t, 1);
  ctx.restore();
  pot(t, x, y - 200 * s, s * 1.0);
}
function pot(t, x, y, s = 1, o = {}) { // marmite noire (bas au point y), bouillonne
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.inside) { ctx.save(); ctx.beginPath(); ctx.rect(-200, -420, 400, 300); ctx.clip(); o.inside(); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-170, -150); ctx.quadraticCurveTo(-190, 0, -120, 0); ctx.lineTo(120, 0); ctx.quadraticCurveTo(190, 0, 170, -150); ctx.closePath(); fs('#2f2f35', OUT, 6);
  ellipse(0, -150, 175, 34, 0, '#3d3d45', OUT, 6); ellipse(0, -150, 150, 22, 0, o.soup || '#e0a04a');
  for (let i = 0; i < 6; i++) { const u = (t * 1.6 + i / 6) % 1; circle(-110 + i * 44, -152 - Math.sin(u * Math.PI) * 6, 6 + 10 * Math.sin(u * Math.PI), o.bubble || '#f4c27a', OUT, 2); }
  for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; ctx.save(); ctx.globalAlpha = 0.6 * (1 - u); circle(-60 + i * 40 + Math.sin(u * 6 + i) * 30, -200 - u * 320, 30 + u * 40, '#ffffff'); ctx.restore(); }
  rr(-200, -132, 34, 20, 8); fs('#2f2f35', OUT, 4); rr(166, -132, 34, 20, 8); fs('#2f2f35', OUT, 4);
  ctx.restore();
}

// ---------- cuisine de château (les pigeons en compote) ----------
function castleKitchen(t) {
  ctx.fillStyle = '#d9d2c3'; ctx.fillRect(-900, -900, 2900, 3000);
  for (let r = 0, y = -880; y < 1500; r++, y += 90) for (let x = -900 + (r % 2) * 90; x < 2000; x += 180) rr(x, y, 176, 86, 8), fs('#e7e0d1', '#bdb4a2', 3);
  // grande cheminée
  rr(80, 380, 920, 1120, 10); fs('#b8ae9a', OUT, 7); rr(180, 620, 720, 880, 60); fs('#3a2a1e', OUT, 6); rr(40, 330, 1000, 80, 8); fs('#9c917c', OUT, 6);
  // jambon et oignons suspendus
  [[-60, 300], [1140, 320]].forEach(([x, y], i) => { line(x, 0, x, y, '#6b4a2a', 5); ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.quadraticCurveTo(x - 70, y + 180, x, y + 220); ctx.quadraticCurveTo(x + 70, y + 180, x + 50, y); ctx.closePath(); fs(i ? '#e8c35a' : '#c9503a', OUT, 5); });
  ctx.fillStyle = '#b39a74'; ctx.fillRect(-900, 1500, 2900, 1400); line(-900, 1500, 2000, 1500, OUT, 6);
  for (let r = 0, y = 1520; y < 2700; r++, y += 80) for (let x = -900 + (r % 2) * 80; x < 2000; x += 160) rr(x, y, 154, 74, 6), fs('#c2aa84');
}
function hourglass(x, y, s, t) { // sablier qui tourne : « des heures »
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.floor(t * 1.5) * Math.PI + clamp((t * 1.5 % 1) * 4, 0, 1) * Math.PI); ctx.scale(s, s);
  rr(-80, -130, 160, 22, 6); fs('#8c5a2b', OUT, 5); rr(-80, 108, 160, 22, 6); fs('#8c5a2b', OUT, 5);
  ctx.beginPath(); ctx.moveTo(-60, -108); ctx.lineTo(60, -108); ctx.lineTo(8, 0); ctx.lineTo(60, 108); ctx.lineTo(-60, 108); ctx.lineTo(-8, 0); ctx.closePath(); fs('rgba(220,240,255,.8)', OUT, 5);
  poly([[-40, 108], [40, 108], [0, 60]], '#f2c94c'); poly([[-34, -80], [34, -80], [0, -20]], '#f2c94c');
  ctx.restore();
}
function lard(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-90, -40, 180, 80, 14); fs('#f6c9b8', OUT, 5); line(-80, -8, 80, -8, '#e88a8a', 10); line(-80, 18, 80, 18, '#e88a8a', 8); ctx.restore(); }
function spiceJar(x, y, s, c) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-34, -60, 68, 90, 10); fs(c, OUT, 4); rr(-38, -76, 76, 22, 6); fs('#8c5a2b', OUT, 4); ctx.restore(); }

// ---------- le pigeon (vivant, vexé : c'est un gag) ----------
function pigeon(t, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const fl = o.flap ? Math.sin(t * 30) : 0, bob_ = Math.sin(t * 6) * 4;
  // aile arrière
  ctx.save(); ctx.translate(-10, -10); ctx.rotate(-0.3 - fl * 0.6); ellipse(-60, -10, 80, 34, -0.3, '#8e97a8', OUT, 4); ctx.restore();
  ellipse(0, 20, 95, 70, 0, '#aab3c2', OUT, 5);
  poly([[-90, 20], [-170, 0], [-160, 50]], '#6f7889', OUT, 4); // queue
  // cou irisé + tête
  ctx.beginPath(); ctx.moveTo(30, -30); ctx.quadraticCurveTo(60, -70, 70, -90); ctx.lineTo(110, -60); ctx.quadraticCurveTo(90, -10, 60, 10); ctx.closePath(); fs('#4f9a7a', OUT, 4);
  ctx.save(); ctx.translate(0, bob_);
  circle(85, -100, 44, '#9aa3b4', OUT, 5); poly([[124, -104], [160, -92], [124, -86]], '#e8a33a', OUT, 3);
  circle(98, -112, 13, '#fff', OUT, 3); circle(102, -112, 6, o.dizzy ? '#000' : '#d3202b');
  if (o.mood === 'angry') line(80, -134, 114, -124, OUT, 6);
  if (o.mood === 'sad') { line(84, -128, 112, -134, OUT, 5); ellipse(110, -88 + ((t * 2) % 1) * 30, 5, 8, 0, '#7cc8f2'); }
  if (o.dizzy) for (let k = 0; k < 3; k++) { const a = t * 6 + k * 2.1; star(85 + Math.cos(a) * 60, -170 + Math.sin(a) * 16, 14); }
  ctx.restore();
  // aile avant
  ctx.save(); ctx.translate(0, 0); ctx.rotate(-0.2 - fl * 0.8); ellipse(-30, 0, 85, 36, -0.2, '#c2c9d6', OUT, 4); line(-90, 10, -10, 0, '#8e97a8', 4); ctx.restore();
  if (!o.noLegs) { line(-10, 85, -14, 130, '#e8705a', 6); line(30, 85, 34, 130, '#e8705a', 6); }
  if (o.steam) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.7 * (1 - u); circle(70 + Math.sin(u * 6 + i) * 20, -170 - u * 160, 18 + u * 26, '#ffffff', '#cfcfcf', 2); ctx.restore(); }
  ctx.restore();
}
function star(x, y, r, c = '#ffd93b') { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr2 = i % 2 ? r * 0.45 : r; p.push([x + Math.cos(a) * rr2, y + Math.sin(a) * rr2]); } poly(p, c, OUT, 2); }

// ---------- cerveau cartoon ----------
function brain(t, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.spin ? Math.sin(t * 8) * 0.25 : 0); ctx.scale(s, s);
  const wob = o.mush ? Math.sin(t * 9) * 8 : 0;
  ctx.beginPath(); ctx.moveTo(-150, 20);
  [[-160, -70], [-100, -130], [-20, -140], [60, -138], [130, -100], [165, -20], [150, 50], [80, 90 + wob], [-40, 95 - wob], [-130, 70]].forEach(([a, b], i) => ctx.quadraticCurveTo(a - 20, b - 10, a, b));
  ctx.closePath(); fs(o.mush ? '#f2a0b0' : '#f7b6c2', OUT, 6);
  ctx.strokeStyle = '#d97a8e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  [[[-110, -40], [-60, -80], [-30, -40]], [[0, -110], [20, -60], [60, -90]], [[70, -30], [110, -50], [120, 10]], [[-90, 30], [-40, 10], [0, 50]], [[30, 20], [70, 50], [100, 30]]].forEach(c => { ctx.beginPath(); ctx.moveTo(...c[0]); ctx.quadraticCurveTo(...c[1], ...c[2]); ctx.stroke(); });
  line(0, -130, 0, 80, '#d97a8e', 5);
  if (o.face) { circle(-45, -10, 16, '#fff', OUT, 3); circle(45, -10, 16, '#fff', OUT, 3); circle(-45 + Math.sin(t * 9) * 5, -10, 7, OUT); circle(45 - Math.sin(t * 9) * 5, -10, 7, OUT); ctx.beginPath(); ctx.moveTo(-30, 40); ctx.quadraticCurveTo(-10, 25, 0, 40); ctx.quadraticCurveTo(10, 55, 30, 40); ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.stroke(); }
  if (o.spin) for (let k = 0; k < 4; k++) { const a = t * 5 + k * 1.57; star(Math.cos(a) * 190, -150 + Math.sin(a) * 30, 20); }
  ctx.restore();
}

// ---------- bureau de Voltaire ----------
function study(t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1500); g.addColorStop(0, '#7fb2d9'); g.addColorStop(1, '#cfe4f2'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 3000);
  for (let x = -880; x < 2000; x += 220) rr(x, 200, 180, 1000, 10), fs(null, 'rgba(255,255,255,.5)', 6);
  // fenêtre et bibliothèque
  rr(640, 260, 340, 520, 10); fs('#fff6d8', OUT, 7); line(810, 260, 810, 780, OUT, 6); line(640, 520, 980, 520, OUT, 6);
  rr(-120, 240, 520, 760, 8); fs('#8c5a2b', OUT, 6);
  for (let r = 0; r < 4; r++) { rr(-110, 420 + r * 190, 500, 16, 3); fs('#6b3f1d'); for (let k = 0; k < 9; k++) rr(-100 + k * 54, 270 + r * 190, 40, 150, 4), fs(['#c8202e', '#2e5d8a', '#2e7d4f', '#e0ad2e'][(k + r) % 4], OUT, 3); }
  ctx.fillStyle = '#b07a46'; ctx.fillRect(-900, 1500, 2900, 1400); line(-900, 1500, 2000, 1500, OUT, 6);
}
function desk(t, x, y) {
  rr(x - 380, y, 760, 60, 10); fs('#8c5a2b', OUT, 6); rr(x - 340, y + 60, 50, 340, 6); fs('#6b3f1d', OUT, 5); rr(x + 290, y + 60, 50, 340, 6); fs('#6b3f1d', OUT, 5);
  rr(x - 200, y - 18, 250, 22, 3); fs('#f8f1de', OUT, 4); // lettre
  line(x + 120, y - 10, x + 190, y - 150, '#ffffff', 8); line(x + 120, y - 10, x + 190, y - 150, OUT, 2); // plume
  // bougie
  rr(x + 240, y - 120, 40, 120, 6); fs('#fbf3d6', OUT, 4); ellipse(x + 260, y - 140 + Math.sin(t * 20) * 2, 12, 22, 0, '#ffb02e'); ellipse(x + 260, y - 136, 5, 10, 0, '#fff6a8');
}
function ccWig(t, o) { // perruque blanche bouclée (Voltaire)
  for (let i = -1; i <= 1; i += 2) for (let k = 0; k < 5; k++) circle(i * (98 + (k % 2) * 8), -210 + k * 38, 30, '#f2f0ea', OUT, 4);
  ctx.beginPath(); ctx.arc(0, -185, 106, Math.PI, 0); ctx.closePath(); fs('#f2f0ea', OUT, 4);
}
Object.assign(NPC, {
  voltaire: { name: 'Voltaire', coat: '#2e5d8a', shirt: '#f4efe4', ruff: true, drawExtra: (t, o) => {
    ccWig(t, o);
    if (o.puffy) { [[-36, -170], [36, -170]].forEach(([ex, ey]) => { ellipse(ex, ey + 6, 30, 24, 0, '#e8858a', OUT, 3); ellipse(ex, ey, 14, 5, 0, OUT); }); }
  } },
});
// purée (bol) pour la question A/B
function mash(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-130, -20); ctx.quadraticCurveTo(-120, 90, 0, 100); ctx.quadraticCurveTo(120, 90, 130, -20); ctx.closePath(); fs('#2e7d4f', OUT, 6); ctx.beginPath(); ctx.moveTo(-120, -20); ctx.quadraticCurveTo(-60, -110, 0, -80); ctx.quadraticCurveTo(60, -120, 120, -20); ctx.closePath(); fs('#f7e3a1', OUT, 5); rr(-20, -78, 40, 26, 6); fs('#ffd93b', OUT, 3); ctx.restore(); }
function apple(x, y, s, c = '#e2343b') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(-22, 0, 52, c, OUT, 5); circle(22, 0, 52, c, OUT, 5); ellipse(0, 0, 50, 48, 0, c); line(0, -46, 6, -78, '#6b3f1d', 7); ellipse(30, -70, 24, 12, -0.5, '#4f9a3a', OUT, 3); circle(-30, -18, 12, 'rgba(255,255,255,.5)'); ctx.restore(); }
function drumstick(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ellipse(-30, 0, 90, 66, 0, '#c9772f', OUT, 6); rr(50, -14, 90, 28, 10); fs('#f7f2e2', OUT, 4); circle(146, -16, 18, '#f7f2e2', OUT, 4); circle(146, 16, 18, '#f7f2e2', OUT, 4); circle(-60, -24, 14, 'rgba(255,255,255,.35)'); ctx.restore(); }
function chatBubble(x, y, w, lines, t, t0) { // bulle de message d'une abonnée
  const k = backOut(clamp((t - t0) / 0.3, 0, 1)); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const h = 70 + lines.length * 64; rr(-w / 2, -h / 2, w, h, 36); fs('#ffffff', OUT, 6); poly([[-w / 2 + 60, h / 2 - 4], [-w / 2 + 40, h / 2 + 50], [-w / 2 + 120, h / 2 - 4]], '#ffffff', OUT, 6); rr(-w / 2 + 50, h / 2 - 14, 80, 16, 0); fs('#ffffff');
  circle(-w / 2 + 70, -h / 2 + 60, 34, '#f2a0c0', OUT, 4); ctx.fillStyle = '#ffffff'; ctx.font = '900 34px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('A', -w / 2 + 70, -h / 2 + 62);
  ctx.textAlign = 'left'; lines.forEach(([txt, col], i) => { ctx.font = '800 46px Pop'; ctx.fillStyle = col || '#222'; ctx.fillText(txt, -w / 2 + 130, -h / 2 + 62 + i * 64, w - 170); });
  ctx.restore();
}
