// ================= « Les vraies règles d'un équipage pirate » : plage d'une île, articles, accessoires =================

// ---------- décor : plage des Caraïbes (jour / nuit) ----------
const SAND_Y = 1300;   // haut de la plage (pieds des personnages vers 1500)
function beach(t, o = {}) {
  const night = !!o.night;
  // ciel
  const g = ctx.createLinearGradient(0, -400, 0, 1050);
  if (night) { g.addColorStop(0, '#0b1b45'); g.addColorStop(1, '#2b4a8a'); } else { g.addColorStop(0, '#3fa9ee'); g.addColorStop(1, '#bfe9ff'); }
  ctx.fillStyle = g; ctx.fillRect(-800, -800, 2700, 1900);
  if (night) {
    for (let i = 0; i < 60; i++) { const x = (i * 197) % 1700 - 300, y = (i * 113) % 900 - 200, tw = 0.5 + 0.5 * Math.sin(t * 3 + i); circle(x, y, 2 + (i % 3), `rgba(255,255,230,${0.4 + 0.6 * tw})`); }
    circle(820, 180, 80, '#fff6cf', OUT, 5); circle(850, 160, 70, '#0b1b45');
  } else {
    circle(860, 170, 95, '#ffe066', '#f2b632', 8);
    [[80, 120, 1.0], [430, 60, 0.75], [700, 330, 0.9]].forEach(([x, y, s], i) => {
      const xx = (((x + t * 10) % 1700) + 1700) % 1700 - 300; ctx.save(); ctx.translate(xx, y); ctx.scale(s, s);
      ctx.beginPath(); ctx.arc(0, 30, 45, 0, 7); ctx.arc(55, 5, 60, 0, 7); ctx.arc(115, 30, 45, 0, 7); ctx.rect(0, 30, 115, 45); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
    });
  }
  // mer turquoise + le Joli Rouge au mouillage
  const hz = 1000;
  ctx.fillStyle = night ? '#16336b' : '#1f9ad6'; ctx.fillRect(-800, hz, 2700, SAND_Y - hz + 40);
  ctx.fillStyle = night ? '#1f4585' : '#3cc4d8'; ctx.fillRect(-800, SAND_Y - 120, 2700, 160);
  ctx.strokeStyle = night ? 'rgba(200,220,255,.5)' : 'rgba(255,255,255,.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let r = 0; r < 5; r++) { const y = hz + 40 + r * 55, off = ((t * 30 * (1 + r * 0.3) + r * 70) % 170 + 170) % 170;
    for (let x = -400 - off; x < 1500; x += 170) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 24, y - 10, x + 48, y); ctx.stroke(); } }
  if (!o.noShip) drawShip(o.shipX === undefined ? 560 : o.shipX, 960, 0.55, t, { flag: 'pirate', label: 'JOLI ROUGE' });
  // sable + écume qui va et vient
  const fo = Math.sin(t * 1.3) * 14;
  ctx.beginPath(); ctx.moveTo(-800, SAND_Y + fo);
  for (let x = -800; x <= 1900; x += 60) ctx.lineTo(x, SAND_Y + fo + Math.sin(x * 0.012 + t) * 12);
  ctx.lineTo(1900, 2600); ctx.lineTo(-800, 2600); ctx.closePath(); fs(night ? '#8a7f6a' : '#f3dba0', OUT, 6);
  ctx.beginPath(); for (let x = -800; x <= 1900; x += 60) ctx.lineTo(x, SAND_Y + fo + Math.sin(x * 0.012 + t) * 12 + 10); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 10; ctx.stroke();
  // petits détails dans le sable
  [[120, 1700], [880, 1780], [420, 1880], [980, 1620]].forEach(([x, y], i) => { if (i % 2) shell(x, y); else { ellipse(x, y, 30, 10, 0, night ? '#7a705e' : '#e5c886'); } });
  if (!o.noPalms) { palm(-40, 1420, t, 1.0); palm(1110, 1440, t, 0.95, true); }
  if (night) { ctx.fillStyle = 'rgba(10,20,60,.28)'; ctx.fillRect(-800, -800, 2700, 3400); }
}
function shell(x, y) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(-26, 10); ctx.quadraticCurveTo(0, -40, 26, 10); ctx.closePath(); fs('#f7a6a0', OUT, 4); for (const a of [-14, 0, 14]) line(0, 8, a, -16, '#d9776f', 3); ctx.restore(); }
function palm(x, y, t, s = 1, flip = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (flip ? -1 : 1), s);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -420, 160, -760); ctx.lineWidth = 46; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 34; ctx.strokeStyle = '#a8743a'; ctx.stroke();
  for (let k = 0; k < 7; k++) { const u = k / 7; const px = 6 + 150 * u * u, py = -110 * k; line(px - 18, py, px + 18, py - 14, '#7d5226', 4); }
  const sw = Math.sin(t * 1.5 + x) * 0.05;
  [-2.8, -2.2, -1.6, -1.0, -0.4, 0.2].forEach(a => { ctx.save(); ctx.translate(160, -760); ctx.rotate(a + sw); ellipse(110, 0, 125, 30, 0, '#34a853', OUT, 5); line(0, 0, 220, 0, '#1f7a38', 4); ctx.restore(); });
  circle(150, -730, 26, '#6b4a2a', OUT, 4); circle(184, -722, 24, '#6b4a2a', OUT, 4);
  ctx.restore();
}
// panneau de bois planté dans le sable (même style que les enseignes)
function signBoard(cx, y, title, sub, t, t0 = -99) {
  const k = t0 < -50 ? 1 : backOut(clamp((t - t0) / 0.3, 0, 1)); if (k <= 0) return;
  ctx.save(); ctx.translate(cx, y); ctx.scale(k, k); ctx.rotate(Math.sin(t * 1.7) * 0.015);
  ctx.font = '900 72px SignSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = Math.min(760, Math.max(420, ctx.measureText(title).width + 90));
  rr(-tw / 2 + 40, 60, 26, 900, 4); fs('#6b3f1d', OUT, 5); rr(tw / 2 - 66, 60, 26, 900, 4); fs('#6b3f1d', OUT, 5);
  rr(-tw / 2, -60, tw, 120, 8); fs('#7a4a22', OUT, 6); rr(-tw / 2 + 10, -50, tw - 20, 100, 4); fs(null, '#c9962f', 4);
  ctx.fillStyle = '#f7ead2'; ctx.fillText(title, 0, 4, tw - 50);
  if (sub) {
    ctx.font = '700 40px SignSC'; const sw = Math.min(820, Math.max(380, ctx.measureText(sub).width + 60));
    rr(-sw / 2, 70, sw, 70, 6); fs('#f4ead6', OUT, 5); ctx.fillStyle = '#2a2a2a'; ctx.fillText(sub, 0, 107, sw - 30);
  }
  ctx.restore();
}

// ---------- accessoires ----------
function lantern(x, y, t, s = 1, lit = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit > 0) { const g = ctx.createRadialGradient(0, 30, 10, 0, 30, 240); g.addColorStop(0, `rgba(255,214,120,${0.6 * lit})`); g.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = g; ctx.fillRect(-240, -210, 480, 480); }
  line(0, -60, 0, -10, '#2b2b2b', 6); ctx.beginPath(); ctx.arc(0, -66, 16, 0, 7); ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 6; ctx.stroke();
  rr(-46, -10, 92, 16, 4); fs('#2b2b2b'); rr(-38, 6, 76, 96, 10); fs(lit > 0 ? '#ffe08a' : '#7a8894', OUT, 6);
  line(-38, 54, 38, 54, OUT, 3); line(0, 6, 0, 102, OUT, 3); rr(-46, 100, 92, 16, 4); fs('#2b2b2b');
  if (lit > 0) { ctx.save(); ctx.globalAlpha = lit; const f = Math.sin(t * 25) * 3; ellipse(0, 50 + f * 0.3, 12, 22 + f, 0, '#ff9f1c'); ellipse(0, 56, 6, 12, 0, '#fff3b0'); ctx.restore(); }
  ctx.restore();
}
function smokePuff(x, y, t, t0, s = 1) { // petite fumée quand on souffle une flamme
  const u = (t - t0) / 1.1; if (u < 0 || u > 1) return;
  ctx.save(); ctx.globalAlpha = (1 - u) * 0.8;
  for (let i = 0; i < 4; i++) circle(x + Math.sin(u * 6 + i) * 20 * s, y - u * 180 * s - i * 26 * s, (14 + u * 30 + i * 4) * s, '#d9dde2');
  ctx.restore();
}
function nightcap(x, y, s, t, ang = 0) { // bonnet de nuit à pompon
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  const sw = Math.sin(t * 4) * 10;
  ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(-60, -150, 40, -170); ctx.quadraticCurveTo(150, -180, 200 + sw, -60); ctx.quadraticCurveTo(120, -90, 120, 0); ctx.closePath(); fs('#3f6fd8', OUT, 6);
  for (const sx of [-60, 0, 60]) circle(sx, -80, 9, '#ffffff');
  rr(-130, -20, 260, 40, 18); fs('#ffffff', OUT, 5);
  circle(205 + sw, -55, 30, '#ffffff', OUT, 5);
  ctx.restore();
}
function zzz(x, y, t) { ['z', 'z', 'Z'].forEach((c, i) => { const u = ((t * 0.6 + i / 3) % 1); ctx.save(); ctx.globalAlpha = 1 - u; ctx.font = `900 ${40 + i * 14}px Pop`; ctx.fillStyle = '#fff'; ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.textAlign = 'center'; ctx.strokeText(c, x + u * 70 + i * 20, y - u * 140 - i * 30); ctx.fillText(c, x + u * 70 + i * 20, y - u * 140 - i * 30); ctx.restore(); }); }
// parchemin des articles (u = déroulement 0..1)
function scroll(cx, cy, w, h, u, lines, t) {
  const hh = Math.max(40, h * easeOut(clamp(u, 0, 1)));
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.02);
  rr(-w / 2, -hh / 2, w, hh, 6); fs('#f3e2b8', OUT, 6);
  ctx.save(); rr(-w / 2, -hh / 2, w, hh, 6); ctx.clip();
  ctx.fillStyle = 'rgba(160,110,50,.18)'; for (let i = 0; i < 9; i++) ctx.fillRect(-w / 2, -h / 2 + i * h / 9 + 30, w, 6);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach(([txt, sz, col, y]) => { ctx.font = `900 ${sz}px SignSC`; ctx.fillStyle = col || '#3a2a1a'; ctx.fillText(txt, 0, y, w - 80); });
  ctx.restore();
  for (const sy of [-hh / 2, hh / 2]) { rr(-w / 2 - 30, sy - 26, w + 60, 52, 26); fs('#e2c48a', OUT, 6); circle(-w / 2 - 30, sy, 26, '#c9a66b', OUT, 5); circle(w / 2 + 30, sy, 26, '#c9a66b', OUT, 5); }
  ctx.restore();
}
function skullMark(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, -10, 34, '#3a2a1a'); rr(-20, 14, 40, 22, 6); fs('#3a2a1a'); circle(-12, -12, 9, '#f3e2b8'); circle(12, -12, 9, '#f3e2b8'); line(-44, 44, 44, 70, '#3a2a1a', 10); line(44, 44, -44, 70, '#3a2a1a', 10); ctx.restore(); }
function barrelTop(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-260, 0, 520, 600, 30); fs('#8a5527', OUT, 7); for (const yy of [120, 420]) { ctx.fillStyle = '#4e2d12'; ctx.fillRect(-260, yy, 520, 30); } ellipse(0, 0, 260, 70, 0, '#a8743a', OUT, 7); for (const xx of [-150, -50, 50, 150]) line(xx, -60, xx, 60, '#7d5226', 4); ctx.restore(); }
function die(x, y, s, rot, face) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rr(-50, -50, 100, 100, 18); fs('#fffdf5', OUT, 6);
  const P = { 1: [[0, 0]], 3: [[-24, -24], [0, 0], [24, 24]], 5: [[-24, -24], [24, -24], [0, 0], [-24, 24], [24, 24]], 6: [[-24, -26], [24, -26], [-24, 0], [24, 0], [-24, 26], [24, 26]] };
  (P[face] || P[5]).forEach(([a, b]) => circle(a, b, 9, OUT)); ctx.restore();
}
function card(x, y, s, rot, suit) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rr(-60, -85, 120, 170, 12); fs('#ffffff', OUT, 5); ctx.fillStyle = suit === 'c' ? '#d3202b' : OUT; ctx.font = '900 70px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(suit === 'c' ? '♥' : '♠', 0, 8); ctx.font = '900 34px Pop'; ctx.fillText('A', -34, -54); ctx.restore(); }
function coin(x, y, s, spin) { ctx.save(); ctx.translate(x, y); ctx.scale(s * Math.max(0.15, Math.abs(Math.cos(spin))), s); circle(0, 0, 34, '#f3c63c', '#b8860b', 5); circle(0, 0, 22, null, '#d9a520', 4); ctx.fillStyle = '#b8860b'; ctx.font = '900 30px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('8', 0, 2); ctx.restore(); }
function coinRain(t, t0, dur, n = 26) {
  if (t < t0) return;
  for (let i = 0; i < n; i++) { const d = (i * 0.137) % 1 * dur * 0.7, u = (t - t0 - d) * 1.6; if (u < 0) continue;
    const x = 80 + (i * 389) % 920, y = -80 + Math.min(u, 1.45) * 1100 + (i % 5) * 30; coin(x, y, 1.1, t * 9 + i); }
}
function pistol(x, y, ang, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); rr(-10, -14, 120, 24, 6); fs('#5f6670', OUT, 4); rr(-34, -8, 34, 58, 10); fs('#7a4a22', OUT, 4); ctx.restore(); }
function bigBook(cx, cy, s, t) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.06 + Math.sin(t * 2) * 0.02); ctx.scale(s, s);
  rr(-250, -330, 500, 660, 18); fs('#7b1e3a', OUT, 8); rr(-250, -330, 40, 660, 10); fs('#5a1229', OUT, 6);
  rr(-190, -280, 400, 560, 10); fs(null, GOLD, 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f7e3a1';
  ctx.font = '900 46px SignSC'; ['A GENERAL', 'HISTORY', 'OF THE', 'PYRATES'].forEach((w, i) => ctx.fillText(w, 10, -170 + i * 62, 360));
  skullMark(10, 110, 0.9); ctx.font = '900 54px SignSC'; ctx.fillText('1724', 10, 230);
  ctx.restore();
}
// le quartier-maître : bandana rouge, grosse moustache, ceinture dorée
function bandanaRed(t, o) { ctx.beginPath(); ctx.arc(0, -185, 104, Math.PI, 0); ctx.closePath(); fs('#c8202e', OUT, 5); for (const [x, y] of [[-50, -240], [0, -260], [50, -240], [-20, -215], [30, -215]]) circle(x, y, 8, '#ffffff'); poly([[96, -200], [160, -170], [140, -130], [100, -170]], '#c8202e', OUT, 4); }
Object.assign(NPC, {
  qm: { name: 'Le quartier-maître', coat: '#4b6b3a', shirt: '#f4efe4', sash: '#e0ad2e', beard: 'mustache', earring: true, drawExtra: bandanaRed },
});
