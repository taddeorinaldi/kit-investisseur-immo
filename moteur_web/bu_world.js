// ================= « D'où vient la bûche de Noël ? » (Énigme pirate n°12) : décors et accessoires =================
// ---------- taverne de Noël : guirlandes, couronne, neige à la fenêtre ----------
function xmasTavern(t) {
  tavern(t, { noSign: true });
  ctx.save(); rr(80, 300, 380, 300, 8); ctx.clip();
  for (let i = 0; i < 40; i++) { const x = 80 + ((i * 97 + t * 30) % 380), y = 300 + ((i * 53 + t * 90) % 300); circle(x, y, 4 + (i % 3), '#ffffff'); }
  ctx.restore();
  for (let k = 0; k < 2; k++) { // guirlandes de houx sous la poutre
    ctx.beginPath(); for (let x = -600; x <= 1700; x += 20) ctx.lineTo(x, 175 + k * 18 + Math.sin(x / 90) * 26); ctx.strokeStyle = k ? '#2f8f46' : '#1f6b33'; ctx.lineWidth = 22; ctx.stroke();
  }
  for (let x = -560; x < 1700; x += 130) circle(x, 198 + Math.sin(x / 90) * 26, 14, ['#d3202b', '#ffd93b', '#2453b8'][Math.abs(x / 130 | 0) % 3], OUT, 3);
  ctx.beginPath(); ctx.arc(760, 820, 70, 0, 7); ctx.strokeStyle = '#1f6b33'; ctx.lineWidth = 34; ctx.stroke(); // couronne
  for (let i = 0; i < 8; i++) circle(760 + Math.cos(i * 0.785) * 70, 820 + Math.sin(i * 0.785) * 70, 9, '#d3202b', OUT, 2);
  poly([[730, 750], [760, 772], [790, 750], [776, 790], [744, 790]], '#d3202b', OUT, 3);
}
// ---------- la bûche (gâteau) ----------
function buche(x, y, s, t, burnt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(0, 14, 220, 30, 0, '#f4f4f4', OUT, 5);
  const c1 = burnt ? '#2a1a10' : '#5b3417', c2 = burnt ? '#1b110a' : '#7a4a22';
  rr(-60, -150, 44, 70, 16); fs(c1, OUT, 5); ellipse(-38, -150, 22, 12, 0, c2, OUT, 4);   // petite branche
  rr(-180, -96, 340, 106, 46); fs(c1, OUT, 6);
  for (let i = 0; i < 5; i++) { ctx.beginPath(); for (let u = 0; u <= 1; u += 0.1) ctx.lineTo(-150 + i * 62 + Math.sin(u * 8 + i) * 8, -84 + u * 82); ctx.strokeStyle = burnt ? '#0d0806' : '#3e2210'; ctx.lineWidth = 4; ctx.stroke(); }
  ellipse(158, -42, 36, 52, 0, c2, OUT, 5); ctx.beginPath(); for (let a = 0; a < 14; a += 0.3) ctx.lineTo(158 + Math.cos(a) * a * 2.2, -42 + Math.sin(a) * a * 3.2); ctx.strokeStyle = '#3e2210'; ctx.lineWidth = 3; ctx.stroke();
  if (!burnt) {
    ellipse(-110, -104, 34, 16, 0.4, '#2f8f46', OUT, 4); ellipse(-70, -108, 34, 16, -0.4, '#2f8f46', OUT, 4); [[-92, -112], [-80, -100], [-100, -98]].forEach(([a, b]) => circle(a, b, 9, '#d3202b', OUT, 3));
    [[60, -10], [100, -6]].forEach(([a, b], i) => { rr(a - 6, b - 4, 12, 24, 4); fs('#f6f0e4', OUT, 3); ellipse(a, b - 6, 22, 14, 0, '#fffaf0', OUT, 3); });
    for (let i = 0; i < 18; i++) circle(-160 + (i * 41) % 300, -90 + (i * 23) % 20, 3, '#ffffff');
  }
  ctx.restore();
}
function pitcher(x, y, s, ang) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); rr(-46, -70, 92, 120, 24); fs('#c9962f', OUT, 6); poly([[40, -70], [78, -86], [46, -50]], '#c9962f', OUT, 5); ctx.beginPath(); ctx.arc(-56, -10, 30, 1.6, 4.7); ctx.strokeStyle = OUT; ctx.lineWidth = 10; ctx.stroke(); rr(-46, -30, 92, 16, 4); fs('#7a1e2e'); ctx.restore(); }
function soot(x, y, s) { ctx.save(); ctx.globalAlpha = 0.55; [[-40, -150, 34], [30, -120, 28], [60, -190, 22], [-10, -90, 24]].forEach(([a, b, r]) => circle(x + a * s, y + b * s, r * s, '#2b2b2b')); ctx.restore(); }
function xmasTable(x, y, w) { tavernTable(x, y, w); ctx.beginPath(); ctx.moveTo(x - w / 2 - 10, y - 4);
  for (let i = 0; i <= 12; i++) { const u = i / 12; ctx.lineTo(x - w / 2 + u * w, y + 150 + (i % 2) * 40); } ctx.lineTo(x + w / 2 + 10, y - 4); ctx.closePath(); fs('#c8202e', OUT, 6);
  for (let i = 0; i < 12; i++) { const xx = x - w / 2 + (i + 0.5) * w / 12; circle(xx, y + 100 + (i % 2) * 20, 10, '#ffffff'); }
  rr(x - w / 2 - 10, y - 8, w + 20, 26, 6); fs('#f6f0e4', OUT, 5); }
// ---------- un vrai tronc (écorce + cernes) ----------
function bigLog(x, y, s, rot = 0, burnt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const c = burnt ? '#2a1a10' : '#6b4423';
  rr(-230, -70, 440, 140, 60); fs(c, OUT, 7);
  for (let i = 0; i < 6; i++) { ctx.beginPath(); for (let u = 0; u <= 1; u += 0.1) ctx.lineTo(-200 + u * 380, -40 + i * 16 + Math.sin(u * 9 + i) * 6); ctx.strokeStyle = burnt ? '#120a05' : '#4a2c14'; ctx.lineWidth = 4; ctx.stroke(); }
  rr(-90, -120, 40, 60, 12); fs(c, OUT, 5);
  ellipse(210, 0, 52, 70, 0, burnt ? '#1b110a' : '#d9a65f', OUT, 6);
  [44, 30, 16].forEach(r => { ctx.beginPath(); ctx.ellipse(210, 0, r * 0.75, r, 0, 0, 7); ctx.strokeStyle = burnt ? '#0d0806' : '#a8743a'; ctx.lineWidth = 4; ctx.stroke(); });
  ctx.restore();
}
// ---------- grande cheminée de pierre (âtre) ----------
function hearth(t, x, y, s, fireK = 1, o = {}) { // (x, y) = milieu du sol de l'âtre
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-420, -760, 840, 780, 16); fs('#b9a58a', OUT, 8);                  // manteau de pierre
  for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) { const bx = -400 + c * 140 + (r % 2) * 70, by = -740 + r * 84; if (bx > 400) continue; rr(bx, by, 130, 76, 8); fs(r % 3 ? '#c8b496' : '#a99478', '#7d6a52', 3); }
  rr(-460, -800, 920, 70, 10); fs('#8a6a45', OUT, 7);                   // tablette
  ctx.beginPath(); ctx.moveTo(-300, 0); ctx.lineTo(-300, -380); ctx.quadraticCurveTo(0, -520, 300, -380); ctx.lineTo(300, 0); ctx.closePath(); fs('#1d130c', OUT, 8);  // foyer
  if (!o.noLog) bigLog(0, -60, 0.9, 0, o.burnt);
  if (fireK > 0) { const g = ctx.createRadialGradient(0, -120, 20, 0, -120, 420); g.addColorStop(0, `rgba(255,170,60,${0.5 * fireK})`); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(-420, -540, 840, 560); fireBlaze(0, -80, 0.95, t, fireK); }
  if (o.bricks > 0) { ctx.save(); ctx.beginPath(); ctx.moveTo(-300, 0); ctx.lineTo(-300, -380); ctx.quadraticCurveTo(0, -520, 300, -380); ctx.lineTo(300, 0); ctx.closePath(); ctx.clip();
    const rows = Math.floor(o.bricks * 7); for (let r = 0; r < rows; r++) for (let c = 0; c < 6; c++) { const by = -70 - r * 70, bx = -320 + c * 120 + (r % 2) * 60; rr(bx, by, 112, 64, 6); fs('#b5532a', '#6e2c14', 4); }
    ctx.restore(); }
  ctx.restore();
}
// ---------- poêle en fonte ----------
function castStove(t, x, y, s, k = 1, o = {}) { // (x, y) = sol
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  rr(-24, -900, 48, 520, 6); fs('#2b2b2b', OUT, 6); rr(-36, -420, 72, 40, 6); fs('#3a3a3a', OUT, 5);
  [[-120, 0], [120, 0]].forEach(([a]) => { rr(a - 14, -60, 28, 60, 6); fs('#2b2b2b', OUT, 5); });
  rr(-170, -390, 340, 340, 30); fs('#33302d', OUT, 8); rr(-190, -400, 380, 40, 10); fs('#4a4540', OUT, 6);
  rr(-90, -300, 180, 150, 16); fs(o.cold ? '#1a1a1a' : '#e86a1c', OUT, 6);  // porte (rougeoie)
  if (!o.cold) { const g = ctx.createRadialGradient(0, -225, 10, 0, -225, 200); g.addColorStop(0, 'rgba(255,150,50,.45)'); g.addColorStop(1, 'rgba(255,150,50,0)'); ctx.fillStyle = g; ctx.fillRect(-200, -420, 400, 400); for (let i = 0; i < 4; i++) line(-60 + i * 40, -290, -60 + i * 40, -160, '#33302d', 6); }
  ctx.font = '900 34px SignSC'; ctx.fillStyle = '#c9962f'; ctx.textAlign = 'center'; ctx.fillText('FONTE', 0, -95);
  ctx.restore();
}
// ---------- cuisine provençale (sépia ensuite) ----------
function provenceRoom(t, o = {}) {
  ctx.fillStyle = '#e3b878'; ctx.fillRect(-600, -400, 2300, 2400);
  for (let i = 0; i < 30; i++) { ctx.fillStyle = 'rgba(160,110,60,.12)'; circle((i * 211) % 1600 - 300, (i * 137) % 1300, 40 + (i % 4) * 20, 'rgba(160,110,60,.12)'); }
  for (const x of [-200, 300, 800, 1300]) { rr(x - 30, -400, 60, 280, 4); fs('#7a4a22', OUT, 5); }
  rr(-600, -140, 2300, 60, 4); fs('#7a4a22', OUT, 6);                       // poutre
  [[120, 260], [220, 250], [960, 270]].forEach(([x, y]) => { line(x, -80, x, y - 40, '#5b3417', 4); ellipse(x, y, 26, 40, 0, '#b07a3a', OUT, 4); }); // herbes, ail
  ctx.fillStyle = '#b5532a'; ctx.fillRect(-600, 1420, 2300, 1000);           // tomettes
  for (let y = 1420; y < 2400; y += 80) line(-600, y, 1700, y, '#8a3d1e', 4);
  for (let x = -600; x < 1700; x += 80) line(x, 1420, x, 2400, '#8a3d1e', 3);
  line(-600, 1420, 1700, 1420, OUT, 5);
}
function oldMan(t, x, y, s, o = {}) { npcAt(t, 'papi', x, y, s, { m: 0, arms: o.arms, flip: o.flip, step: o.step, still: o.still }); }
Object.assign(NPC, {
  papi: { name: 'Le grand-père', coat: '#6b4a2a', beard: 'white', shirt: '#f4efe4', sash: '#c8202e', drawExtra: () => { ctx.beginPath(); ctx.ellipse(0, -232, 108, 30, 0, 0, 7); fs('#2b2b2b', OUT, 5); rr(-70, -282, 140, 56, 20); fs('#2b2b2b', OUT, 5); } },
});
// ---------- gros chiffre qui claque ----------
function bigNum(t, t0, x, y, txt, col = '#FFD93B', size = 220) { if (t < t0) return; const k = backOut(clamp((t - t0) / 0.22, 0, 1)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = `900 ${size}px Pop`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#111'; ctx.lineWidth = 22; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); }
// ---------- pot de cendres porte-bonheur ----------
function ashJar(t, x, y, s, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  ctx.beginPath(); ctx.moveTo(-110, -220); ctx.quadraticCurveTo(-170, -80, -100, 0); ctx.lineTo(100, 0); ctx.quadraticCurveTo(170, -80, 110, -220); ctx.closePath(); fs('#c8693a', OUT, 7);
  rr(-120, -250, 240, 40, 12); fs('#a8542c', OUT, 6); ellipse(0, -250, 110, 22, 0, '#7d7d7d', OUT, 4);
  for (let i = 0; i < 9; i++) circle(-70 + i * 18, -258 - (i % 3) * 8, 10, '#9a9a9a');
  rr(-80, -160, 160, 70, 10); fs('#f6f0e4', OUT, 4); ctx.fillStyle = '#3a2a1a'; ctx.font = '900 30px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CENDRES', 0, -124);
  for (let i = 0; i < 5; i++) { const a = t * 2 + i * 1.26, r = 200 + 20 * Math.sin(t * 5 + i); star5(Math.cos(a) * r, -130 + Math.sin(a) * r * 0.6, 18, '#FFD93B'); }
  ctx.restore();
}
function star5(x, y, r, c) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr_ = i % 2 ? r * 0.45 : r; p.push([x + Math.cos(a) * rr_, y + Math.sin(a) * rr_]); } poly(p, c, OUT, 3); }
// ---------- soleil / lune qui défilent (les jours passent) ----------
function daysSky(t, t0, x, y, s) { const u = Math.max(0, t - t0); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const a = u * 3.2; ctx.beginPath(); ctx.arc(0, 0, 170, 0, 7); fs('rgba(20,30,60,.5)', OUT, 5); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 170, 0, 7); ctx.clip(); circle(Math.cos(a) * 110, Math.sin(a) * 110, 40, '#ffd93b', OUT, 4); circle(-Math.cos(a) * 110, -Math.sin(a) * 110, 34, '#f4f4f4', OUT, 4); ctx.restore(); ctx.restore(); }
// ---------- carte de France avec épingles ----------
const FR_PTS = [[-40, -330], [60, -300], [150, -250], [260, -230], [250, -120], [210, -40], [230, 60], [270, 150], [230, 230], [120, 260], [20, 300], [-90, 270], [-160, 230], [-150, 120], [-180, 0], [-210, -90], [-330, -120], [-300, -180], [-200, -190], [-120, -240]];
const FR_CITY = { paris: [10, -180], sg: [-30, -175], lyon: [120, 60] };
function franceMap(t, x, y, s, pins = {}) { // pins : { paris: t0, lyon: t0, sg: t0 }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-420, -420, 840, 820, 30); fs('#bfe3f5', OUT, 8);
  poly(FR_PTS, '#f3e2b8', OUT, 7);
  ctx.beginPath(); ctx.moveTo(-120, -200); ctx.quadraticCurveTo(0, -160, 120, -170); ctx.strokeStyle = '#7cb6d9'; ctx.lineWidth = 6; ctx.stroke(); // Seine (stylisée)
  ctx.beginPath(); ctx.moveTo(150, -100); ctx.quadraticCurveTo(110, 60, 160, 240); ctx.stroke(); // Rhône
  const lab = { paris: 'PARIS', lyon: 'LYON', sg: 'ST-GERMAIN' };
  Object.entries(pins).forEach(([k, t0]) => {
    if (t < t0) return; const [px, py] = FR_CITY[k], u = clamp((t - t0) / 0.25, 0, 1), dy = (1 - easeOut(u)) * -260;
    ctx.save(); ctx.translate(px, py + dy); line(0, 0, 0, -70, '#333', 6); circle(0, -80, 24, k === 'lyon' ? '#2453b8' : k === 'sg' ? '#2f8f46' : '#d3202b', OUT, 4); ctx.restore();
    if (u >= 1) { ctx.font = '900 34px Pop'; ctx.textAlign = k === 'sg' ? 'right' : 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; const lx = k === 'sg' ? px - 40 : px + 34, ly = k === 'sg' ? py - 30 : py - 80; ctx.strokeText(lab[k], lx, ly); ctx.fillStyle = '#222'; ctx.fillText(lab[k], lx, ly); }
  });
  ctx.restore();
}
// ---------- carte portrait du pâtissier ----------
function chefCard(t, x, y, k, name, sub) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.03);
  rr(-300, -380, 600, 760, 30); fs('#fff8e6', OUT, 9); rr(-260, -340, 520, 470, 18); fs('#f2d8b0', '#c9962f', 5);
  // pâtissier : toque + moustache
  poly([[-80, 40], [80, 40], [130, 130], [-130, 130]], '#ffffff', OUT, 5);
  circle(0, -40, 86, SKIN, OUT, 5);
  circle(-28, -50, 9, OUT); circle(28, -50, 9, OUT);
  ctx.beginPath(); ctx.moveTo(-50, -10); ctx.quadraticCurveTo(-25, -30, 0, -14); ctx.quadraticCurveTo(25, -30, 50, -10); ctx.quadraticCurveTo(25, 0, 0, -6); ctx.quadraticCurveTo(-25, 0, -50, -10); fs('#3a2416', OUT, 3);
  rr(-80, -150, 160, 40, 8); fs('#ffffff', OUT, 5); [[-60, -190], [0, -215], [60, -190]].forEach(([a, b]) => circle(a, b, 50, '#ffffff', OUT, 5)); rr(-78, -170, 156, 40, 4); fs('#ffffff');
  ctx.save(); ctx.translate(150, 90); ctx.scale(0.35, 0.35); buche(0, 0, 1, t); ctx.restore();
  ctx.font = '900 54px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c8202e'; ctx.fillText(name, 0, 200, 560);
  ctx.font = '700 40px Pop'; ctx.fillStyle = '#333'; ctx.fillText(sub, 0, 280, 560);
  ctx.restore();
}
function chestnut(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-60, 30); ctx.quadraticCurveTo(-70, -50, 0, -70); ctx.quadraticCurveTo(70, -50, 60, 30); ctx.quadraticCurveTo(0, 60, -60, 30); fs('#7a3e1d', OUT, 5); ellipse(0, 34, 52, 16, 0, '#d9b58a', OUT, 4); ellipse(-20, -30, 12, 20, -0.5, 'rgba(255,255,255,.35)'); ctx.restore(); }
function chocoBar(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.2); rr(-110, -70, 220, 140, 10); fs('#4a2a14', OUT, 5); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { rr(-100 + i * 70, -60 + j * 65, 62, 56, 6); fs('#5b3417', '#2a1608', 3); } rr(-110, 10, 220, 60, 6); fs('#c8202e', OUT, 5); ctx.restore(); }
