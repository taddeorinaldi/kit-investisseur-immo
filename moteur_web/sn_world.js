// ================= « Les surnoms pirates » : La Havane + personnages =================

// ---------- décor : une rue de La Havane ----------
const HAV_COLORS = ['#f2c94c', '#5ec3c7', '#f28fa6', '#8ec5f0', '#f4a261', '#b8e07a', '#e9a6e0', '#f7d794'];
const SHUTTERS = ['#2e7d6b', '#2453b8', '#7a4a22', '#c8202e'];
const BW = 560;                       // largeur d'une façade + ruelle
const GROUND = 1500;                  // niveau des pieds
function havSky(t) {
  const g = ctx.createLinearGradient(0, -600, 0, 900); g.addColorStop(0, '#59b4ee'); g.addColorStop(1, '#ffe2b8');
  ctx.fillStyle = g; ctx.fillRect(-3000, -1500, 40000, 2600);
}
function havFar(t, camx) { // mer, Morro et cathédrale au loin (parallaxe)
  ctx.save(); ctx.translate(camx * 0.75, 0);
  ctx.fillStyle = '#2a9ad4'; ctx.fillRect(-3000 - camx, 560, 40000, 200);
  // phare du Morro
  const mx = 300 + Math.floor((camx * 0.25) / 2400) * 2400;
  for (const ox of [mx - 2400, mx, mx + 2400]) {
    poly([[ox - 160, 600], [ox - 60, 470], [ox + 120, 470], [ox + 220, 600]], '#c9b48a', OUT, 4);
    rr(ox - 10, 300, 60, 180, 6); fs('#efe6d2', OUT, 4); rr(ox - 22, 280, 84, 30, 6); fs('#c9b48a', OUT, 4); circle(ox + 20, 268, 14, '#ffd84a', OUT, 3);
  }
  ctx.restore();
}
function havBuilding(k, x, t, sign) {
  const col = HAV_COLORS[k % HAV_COLORS.length], sh = SHUTTERS[(k * 3) % SHUTTERS.length];
  const top = 260 + (k % 3) * 40, w = BW - 40;
  rr(x, top, w, GROUND - 60 - top, 4); fs(col, OUT, 6);
  // corniche
  rr(x - 14, top - 26, w + 28, 40, 6); fs('#f4ecdc', OUT, 5);
  ctx.fillStyle = '#c2643a'; ctx.fillRect(x - 10, top - 44, w + 20, 18); line(x - 10, top - 44, x + w + 10, top - 44, OUT, 4);
  // fenêtres + balcon
  for (const fx of [x + 70, x + w - 170]) {
    rr(fx, top + 110, 100, 170, 50); fs('#3a2a1a', OUT, 5);
    rr(fx - 26, top + 110, 26, 170, 3); fs(sh, OUT, 3); rr(fx + 100, top + 110, 26, 170, 3); fs(sh, OUT, 3);
  }
  rr(x + 40, top + 280, w - 80, 14, 3); fs('#2b2b2b');
  for (let bx = x + 46; bx < x + w - 44; bx += 22) line(bx, top + 290, bx, top + 360, '#2b2b2b', 4);
  line(x + 40, top + 360, x + w - 40, top + 360, '#2b2b2b', 6);
  // porte en arche
  const dx = x + w / 2 - 90;
  ctx.beginPath(); ctx.moveTo(dx, GROUND - 60); ctx.lineTo(dx, GROUND - 330); ctx.arc(dx + 90, GROUND - 330, 90, Math.PI, 0); ctx.lineTo(dx + 180, GROUND - 60); ctx.closePath(); fs('#5a3a1e', OUT, 6);
  line(dx + 90, GROUND - 420, dx + 90, GROUND - 60, '#3a2512', 4);
  // plantes
  [[x + 20, GROUND - 60], [x + w - 20, GROUND - 60]].forEach(([px, py]) => { rr(px - 26, py - 50, 52, 50, 6); fs('#b5532a', OUT, 4); circle(px - 10, py - 70, 26, '#3aa649', OUT, 4); circle(px + 14, py - 78, 24, '#3aa649', OUT, 4); });
  if (sign) havSign(x + w / 2, top + 400, sign, t);
}
// enseigne suspendue (même style que le panneau du fort)
function havSign(cx, y, s, t) {
  const sw = Math.sin(t * 1.6 + cx) * 0.03;
  line(cx - 250, y - 40, cx + 250, y - 40, '#2b2b2b', 8);
  ctx.save(); ctx.translate(cx, y - 40); ctx.rotate(sw);
  line(-150, 0, -150, 30, '#3b2a1a', 4); line(150, 0, 150, 30, '#3b2a1a', 4);
  ctx.font = '900 64px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = Math.min(520, Math.max(380, ctx.measureText(s.title).width + 80));
  rr(-tw / 2, 30, tw, 100, 6); fs('#6b3f1d', OUT, 6); rr(-tw / 2 + 10, 40, tw - 20, 80, 3); fs(null, '#c9962f', 4);
  ctx.fillStyle = '#f7ead2'; ctx.fillText(s.title, 0, 83, tw - 40);
  line(-120, 130, -120, 162, '#3b2a1a', 3); line(120, 130, 120, 162, '#3b2a1a', 3);
  ctx.font = '700 34px SignSC'; const sw2 = Math.min(500, Math.max(320, ctx.measureText(s.sub).width + 50));
  rr(-sw2 / 2, 162, sw2, 56, 4); fs('#f4ead6', OUT, 4); ctx.fillStyle = '#2a2a2a'; ctx.fillText(s.sub, 0, 191, sw2 - 30);
  ctx.restore();
}
function havPalm(x, t) {
  ctx.beginPath(); ctx.moveTo(x, GROUND - 40); ctx.quadraticCurveTo(x - 30, GROUND - 400, x + 20, GROUND - 720); ctx.lineWidth = 30; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 20; ctx.strokeStyle = '#9b6a35'; ctx.stroke();
  const s = Math.sin(t * 1.5 + x) * 0.05;
  [-2.7, -2.1, -1.5, -0.9, -0.3, 0.3].forEach(a => { ctx.save(); ctx.translate(x + 20, GROUND - 720); ctx.rotate(a + s); ellipse(90, 0, 100, 24, 0, '#3aa649', OUT, 5); ctx.restore(); });
}
function havStreet(t, camx) {
  ctx.fillStyle = '#d9c7a8'; ctx.fillRect(camx - 1500, GROUND - 60, 4000, 120);
  line(camx - 1500, GROUND - 60, camx + 2500, GROUND - 60, OUT, 5);
  ctx.fillStyle = '#b9a58a'; ctx.fillRect(camx - 1500, GROUND + 60, 4000, 1400);
  for (let r = 0, y = GROUND + 80; y < 2400; r++, y += 52) for (let x = Math.floor((camx - 1500) / 90) * 90 + (r % 2) * 45; x < camx + 2500; x += 90) { ellipse(x, y, 38, 20, 0, '#cbb796', '#9e8a6e', 3); }
  line(camx - 1500, GROUND + 60, camx + 2500, GROUND + 60, OUT, 5);
}
// rue complète vue par une caméra centrée sur camx
function havScene(t, camx, signs = {}) {
  havSky(t); havFar(t, camx);
  const k0 = Math.floor((camx - 1400) / BW), k1 = Math.ceil((camx + 1400) / BW);
  for (let k = k0; k <= k1; k++) { havBuilding(((k % 97) + 97) % 97, k * BW, t, signs[k]); if (k % 3 === 0 && (k < 3 || k > 14)) havPalm(k * BW - 20, t); }   // pas de palmier derrière les personnages
  havStreet(t, camx);
}

// ---------- personnages (même style que Bob) ----------
// spec : coat, coatPattern, hat, hair, hairCol, beard, peg, woman, ruff, fuses, pistols, skin
const NPC = {
  teach:     { name: 'Barbe Noire', coat: '#3b2a1f', hat: 'tricorne', beard: 'black', fuses: true, pistols: true, brow: 'angry' },
  jack:      { name: 'Calico Jack', coat: '#f0d9a8', coatPattern: 'calico', hat: 'plume', beard: 'goatee', earring: true, sash: '#c8202e' },
  olonnais:  { name: "L'Olonnais", coat: '#6b4a2a', hat: 'wide', beard: 'mustache', scarf: '#c8202e', shirt: '#f4efe4' },
  leclerc:   { name: 'Jambe de Bois', coat: '#b5532a', hat: 'morion', beard: 'pointed', peg: true, ruff: true },
  anne:      { name: 'Anne Dieu-le-Veut', coat: '#7b1e3a', hat: 'tricorneF', woman: true, hair: 'long', hairCol: '#5a3416', pistol: true },
  jacquotte: { name: 'Jacquotte Delahaye', coat: '#2e7d4f', woman: true, hair: 'long', hairCol: '#d9541e', freckles: true },
};
function npcMouth(who, t) {   // bouche : voix réelle si dispo (window.MOUTHS), sinon estimation depuis le texte
  const M = window.MOUTHS && window.MOUTHS[who];
  if (M) { const i = Math.min(Math.round(t * 30), M.open.length - 1); return [M.open[i] || 0, M.shape[i] || 'A']; }
  return estMouth(who, t);
}
function drawNPC(t, who, o) {
  const sp = NPC[who], s = o.s || 1, [m, shp] = o.m !== undefined ? [o.m, 'A'] : npcMouth(who, t);
  const sway = (o.still ? 0 : Math.sin(t * 2.1 + s * 5) * 3) + m * 4;
  ctx.save(); ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  ctx.translate(o.x, o.y - (o.float || 0)); ctx.scale(s * (o.flip ? -1 : 1), s);
  // jambes
  const st = o.step || 0;
  if (o.noLegs) {} else if (sp.woman) { line(-30, 350, -32 - 40 * st, 560, OUT, 11); line(30, 350, 32 + 40 * st, 560, OUT, 11); ellipse(-40 - 40 * st, 566, 32, 12, 0, OUT); ellipse(40 + 40 * st, 566, 32, 12, 0, OUT); }
  else {
    line(-36, 350, -40 - 40 * st, 560, OUT, 11); ellipse(-30 - 40 * st, 566, 40, 14, 0, OUT);
    if (sp.peg) { poly([[22, 350], [52, 350], [46 + 40 * st, 558], [32 + 40 * st, 558]], '#a8743a', OUT, 5); }
    else { line(36, 350, 40 + 40 * st, 560, OUT, 11); ellipse(50 + 40 * st, 566, 40, 14, 0, OUT); }
  }
  ctx.translate(0, sway * 0.5);
  // cheveux longs derrière
  if (sp.hair === 'long') { ctx.beginPath(); ctx.moveTo(-105, -170); ctx.quadraticCurveTo(-140, 20, -95, 90); ctx.lineTo(95, 90); ctx.quadraticCurveTo(140, 20, 105, -170); ctx.closePath(); fs(sp.hairCol, OUT, 5); }
  // manteau
  const coatW = sp.woman ? 150 : 120;
  const coat = () => { ctx.beginPath(); ctx.moveTo(-62, -42); ctx.lineTo(62, -42); ctx.lineTo(coatW, 360); ctx.lineTo(-coatW, 360); ctx.closePath(); };
  coat(); fs(sp.coat, OUT, 6);
  ctx.save(); coat(); ctx.clip();
  if (sp.coatPattern === 'calico') { const cols = ['#c8202e', '#2e9a8a', '#7b3fa0', '#f2a93b']; for (let y = -40, r = 0; y < 370; y += 34, r++) for (let x = -160 + (r % 2) * 17; x < 160; x += 34) circle(x, y, 7, cols[(r + Math.round(x / 34)) & 3]); }
  if (sp.shirt) { poly([[-30, -42], [30, -42], [14, 120], [-14, 120]], sp.shirt); }
  if (sp.woman) { poly([[-34, -42], [34, -42], [0, 90]], '#f4efe4', OUT, 3); }
  if (sp.sash) { ctx.fillStyle = sp.sash; ctx.fillRect(-160, 150, 320, 34); }
  if (sp.pistols) { line(-60, -30, 90, 300, '#3a2512', 16); [[0, 70], [40, 140]].forEach(([px, py]) => { ctx.save(); ctx.translate(px, py); ctx.rotate(0.9); rr(-40, -10, 80, 20, 6); fs('#5f6670', OUT, 3); rr(20, -6, 30, 34, 6); fs('#7a4a22', OUT, 3); ctx.restore(); }); }
  ctx.restore();
  [40, 120, 200].forEach(y => circle(0, y, 7, GOLD, OUT, 3));
  if (sp.ruff) { for (let i = -4; i <= 4; i++) ellipse(i * 20, -40, 16, 22, 0, '#ffffff', OUT, 3); }
  if (sp.scarf) { poly([[-55, -50], [55, -50], [20, 20], [-5, -10]], sp.scarf, OUT, 4); }
  // tête
  circle(0, -150, 100, sp.skin || SKIN, OUT, 6);
  if (sp.freckles) for (const [fx, fy] of [[-50, -130], [-38, -122], [-58, -118], [40, -130], [52, -122], [34, -118]]) circle(fx, fy, 4, '#c97b4e');
  // yeux + sourcils
  const mood = o.mood || 'normal', er = mood === 'shock' ? 15 : 11;
  if (mood === 'shock') { circle(-36, -170, 24, '#fff', OUT, 4); circle(36, -170, 24, '#fff', OUT, 4); }
  const bl = (t + s) % 3.9 < 0.12 ? 0.2 : 1;
  ellipse(-36, -170, er, er * bl, 0, OUT); ellipse(36, -170, er, er * bl, 0, OUT);
  if (sp.woman) { line(-50, -184, -58, -192, OUT, 4); line(50, -184, 58, -192, OUT, 4); }
  const ang = (sp.brow === 'angry' || mood === 'angry') ? 1 : mood === 'happy' ? -0.6 : 0;
  line(-62, -200 - ang * 6, -16, -196 + ang * 8, OUT, 7); line(62, -200 - ang * 6, 16, -196 + ang * 8, OUT, 7);
  // barbe / moustache
  if (sp.beard === 'black') {
    ctx.beginPath(); ctx.moveTo(-98, -150); ctx.bezierCurveTo(-110, -20, -60, 120, 0, 150); ctx.bezierCurveTo(60, 120, 110, -20, 98, -150); ctx.quadraticCurveTo(0, -110, -98, -150); fs('#141414', OUT, 4);
    [[-40, 60], [0, 110], [40, 60]].forEach(([bx, by]) => { poly([[bx - 14, by - 8], [bx, by], [bx - 14, by + 8]], '#e0303a'); poly([[bx + 14, by - 8], [bx, by], [bx + 14, by + 8]], '#e0303a'); });
  }
  if (sp.beard === 'white') {   // grande barbe blanche (saint Nicolas, Père Noël)
    ctx.beginPath(); ctx.moveTo(-100, -150); ctx.bezierCurveTo(-120, -10, -70, 140, 0, 175); ctx.bezierCurveTo(70, 140, 120, -10, 100, -150); ctx.quadraticCurveTo(0, -112, -100, -150); fs('#f6f6f2', OUT, 4);
    ctx.beginPath(); ctx.moveTo(0, -118); ctx.bezierCurveTo(-34, -132, -66, -108, -74, -122); ctx.bezierCurveTo(-60, -92, -24, -96, 0, -106); ctx.bezierCurveTo(24, -96, 60, -92, 74, -122); ctx.bezierCurveTo(66, -108, 34, -132, 0, -118); fs('#ffffff', OUT, 3);
  }
  // bouche
  const mcy = -95;
  if (m > 0.08) {
    let ry = 5 + 22 * m, rx = 22 + 5 * m; if (shp === 'O') { ry = 8 + 18 * m; rx = 12 + 6 * m; } if (shp === 'E') { ry = 4 + 12 * m; rx = 26 + 4 * m; }
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, mcy + ry * 0.3, rx, ry, 0, 0, 7); ctx.fillStyle = '#6a0f14'; ctx.fill(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(-40, mcy + ry * 0.3 - ry, 80, ry * 0.5); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, mcy + ry * 0.3, rx, ry, 0, 0, 7); fs(null, sp.woman ? '#c0303a' : '#0d0d0d', sp.woman ? 5 : 3);
  } else if (mood === 'shock') ellipse(0, mcy + 4, 12, 16, 0, '#6a0f14', OUT, 3);
  else { ctx.beginPath(); ctx.arc(0, mcy - 26, 32, 0.25 * Math.PI, 0.75 * Math.PI); ctx.strokeStyle = sp.beard === 'black' ? '#fff' : (sp.woman ? '#c0303a' : OUT); ctx.lineWidth = 6; ctx.stroke(); }
  if (sp.beard === 'mustache' || sp.beard === 'goatee' || sp.beard === 'pointed') {
    ctx.beginPath(); ctx.moveTo(0, -120); ctx.bezierCurveTo(-30, -130, -55, -112, -62, -126); ctx.bezierCurveTo(-55, -100, -24, -102, 0, -110); ctx.bezierCurveTo(24, -102, 55, -100, 62, -126); ctx.bezierCurveTo(55, -112, 30, -130, 0, -120); fs('#2b1b10');
    if (sp.beard === 'goatee') poly([[-14, -66], [14, -66], [0, -30]], '#2b1b10');
    if (sp.beard === 'pointed') poly([[-30, -70], [30, -70], [0, -10]], '#6b3f1d', OUT, 3);
  }
  if (sp.earring) circle(100, -140, 12, null, GOLD, 5);
  if (sp.hair === 'long') { ctx.beginPath(); ctx.arc(0, -168, 102, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(60, -200); ctx.quadraticCurveTo(0, -230, -70, -190); ctx.closePath(); fs(sp.hairCol, OUT, 4); }
  // chapeaux
  if (sp.hat === 'tricorne' || sp.hat === 'tricorneF') {
    const k = sp.hat === 'tricorneF' ? 0.85 : 1; ctx.save(); ctx.scale(k, k); ctx.translate(0, sp.hat === 'tricorneF' ? -20 : 0);
    ctx.beginPath(); ctx.moveTo(-150, -205); ctx.lineTo(-115, -300); ctx.quadraticCurveTo(-55, -276, 0, -288); ctx.quadraticCurveTo(55, -276, 120, -305); ctx.lineTo(152, -205); ctx.quadraticCurveTo(0, -185, -150, -205); ctx.closePath(); fs('#141414', sp.hat === 'tricorneF' ? '#c8202e' : '#7a6a4a', 7);
    if (sp.hat === 'tricorneF') { ctx.beginPath(); ctx.moveTo(60, -290); ctx.quadraticCurveTo(150, -380, 190, -300); ctx.quadraticCurveTo(130, -330, 70, -280); fs('#c8202e', OUT, 3); }
    ctx.restore();
  }
  if (sp.hat === 'plume') { ctx.beginPath(); ctx.ellipse(0, -232, 160, 34, 0, 0, 7); fs('#2f5d8a', OUT, 5); ctx.beginPath(); ctx.ellipse(0, -262, 80, 50, 0, Math.PI, 0); fs('#2f5d8a', OUT, 5); ctx.beginPath(); ctx.moveTo(40, -290); ctx.quadraticCurveTo(170, -420, 210, -270); ctx.quadraticCurveTo(140, -320, 50, -270); fs('#f2a93b', OUT, 3); }
  if (sp.hat === 'wide') { ctx.beginPath(); ctx.ellipse(0, -235, 175, 36, 0, 0, 7); fs('#5a3a1e', OUT, 5); ctx.beginPath(); ctx.ellipse(0, -262, 85, 55, 0, Math.PI, 0); fs('#5a3a1e', OUT, 5); rr(-85, -262, 170, 14, 3); fs('#2b1b10'); }
  if (sp.hat === 'morion') { ctx.beginPath(); ctx.moveTo(-170, -215); ctx.quadraticCurveTo(-120, -195, -90, -230); ctx.arc(0, -230, 90, Math.PI, 0); ctx.quadraticCurveTo(120, -195, 170, -215); ctx.quadraticCurveTo(0, -180, -170, -215); fs('#b9c2c9', OUT, 5); line(0, -320, 0, -235, '#8d969d', 8); }
  if (sp.drawExtra) sp.drawExtra(t, o, m);   // chapeaux / accessoires propres à un épisode
  if (sp.fuses) { // mèches allumées sous le chapeau + fumée
    [[-120, -210], [-80, -200], [90, -200], [125, -212]].forEach(([fx, fy], i) => {
      line(fx, fy, fx + (i < 2 ? -14 : 14), fy + 46, '#6b5a3a', 6); const tx = fx + (i < 2 ? -14 : 14), ty = fy + 46;
      circle(tx, ty, 8 + Math.sin(t * 30 + i) * 2, '#ffb02e'); circle(tx, ty, 4, '#fff6a8');
      for (let j = 0; j < 3; j++) { const u = ((t * 0.8 + j / 3 + i * 0.21) % 1); ctx.save(); ctx.globalAlpha *= (1 - u) * 0.7; circle(tx + Math.sin(u * 7 + i) * 26, ty - u * 220, 16 + u * 30, '#d7d7d7'); ctx.restore(); }
    });
  }
  ctx.restore();
  // bras (repère du personnage)
  ctx.save(); ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  ctx.translate(o.x, o.y - (o.float || 0) + sway * 0.5 * s); ctx.scale(s * (o.flip ? -1 : 1), s);
  const A = o.arms || { L: [[-110, 90], [-120, 200]], R: [[110, 90], [120, 200]] };
  [['L', [-56, -20]], ['R', [56, -20]]].forEach(([k, sh]) => { const [e, h] = A[k]; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.quadraticCurveTo(e[0], e[1], h[0], h[1]); ctx.strokeStyle = OUT; ctx.lineWidth = 10; ctx.stroke(); circle(h[0], h[1], 21, sp.skin || SKIN, OUT, 5); });
  if (sp.pistol && o.pistol) { const h = A.R[1]; ctx.save(); ctx.translate(h[0], h[1]); rr(-10, -14, 110, 22, 6); fs('#5f6670', OUT, 4); rr(-30, -6, 30, 50, 8); fs('#7a4a22', OUT, 4); ctx.restore(); }
  ctx.restore();
}
