// Décor « Pourquoi dit-on bâbord et tribord ? » (énigme n°14) : port hollandais en plein jour (maisons à pignons,
// moulin, drapeau), pont du navire de Bob, nef médiévale vue de l'arrière (aviron de gouverne à droite), panneaux.
const BT_RED = '#e0262f', BT_GREEN = '#1fa64a';
// ---------- une maison hollandaise à pignon à redents ----------
function gabledHouse(x, base, w, h, col, i, s = 1) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  const st = 4, sw = w / (2 * st + 2), gh = 150;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h);
  for (let k = 0; k < st; k++) { ctx.lineTo(sw * (k + 1) * 0.5 + k * sw * 0.5, -h); ctx.lineTo(sw * (k + 1) * 0.5 + k * sw * 0.5, -h - gh * (k + 1) / st); }
  const mid = w / 2; ctx.lineTo(mid - sw * 0.6, -h - gh); ctx.lineTo(mid - sw * 0.6, -h - gh - 30); ctx.lineTo(mid + sw * 0.6, -h - gh - 30); ctx.lineTo(mid + sw * 0.6, -h - gh);
  for (let k = st - 1; k >= 0; k--) { const xx = w - (sw * (k + 1) * 0.5 + k * sw * 0.5); ctx.lineTo(xx, -h - gh * (k + 1) / st); ctx.lineTo(xx, -h); }
  ctx.lineTo(w, -h); ctx.lineTo(w, 0); ctx.closePath(); fs(col, OUT, 5);
  // fenêtres blanches à petits carreaux
  const cols = 2, rows = Math.max(2, Math.floor(h / 120));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = w * (0.18 + c * 0.42), wy = -h + 40 + r * 120; rr(wx, wy, w * 0.22, 80, 4); fs('#dff3ff', '#ffffff', 7);
    line(wx + w * 0.11, wy, wx + w * 0.11, wy + 80, '#ffffff', 4); line(wx, wy + 40, wx + w * 0.22, wy + 40, '#ffffff', 4); rr(wx, wy, w * 0.22, 80, 4); fs(null, OUT, 3);
  }
  rr(mid - 34, -h - gh + 40, 68, 60, 30); fs('#dff3ff', '#ffffff', 6);   // œil-de-bœuf du pignon
  line(mid, -h - gh - 30, mid, -h - gh - 70, OUT, 6); line(mid, -h - gh - 70, mid + 40, -h - gh - 70, OUT, 6);   // poutre à poulie
  if (i % 2 === 0) { rr(mid - 30, -110, 60, 110, 26); fs('#2b5f3a', OUT, 4); }   // porte verte
  ctx.restore();
}
// ---------- le moulin à vent ----------
function windmill(x, y, s, t, speed = 0.6) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-110, 0], [-70, -420], [70, -420], [110, 0]], '#7a5b3e', OUT, 6);
  for (let k = 1; k < 7; k++) line(-110 + k * 3.5, -k * 60, 110 - k * 3.5, -k * 60, 'rgba(0,0,0,.18)', 4);
  rr(-26, -90, 52, 90, 24); fs('#3c2a1c', OUT, 4); rr(-20, -300, 40, 50, 18); fs('#dff3ff', '#ffffff', 5);
  ctx.beginPath(); ctx.moveTo(-90, -415); ctx.quadraticCurveTo(0, -520, 90, -415); ctx.closePath(); fs('#4a3626', OUT, 6);
  ctx.save(); ctx.translate(0, -440); ctx.rotate(t * speed);
  for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(k * Math.PI / 2);
    line(0, 0, 0, -330, '#5a4030', 10); rr(6, -320, 64, 250, 4); fs('rgba(255,255,255,.92)', OUT, 4);
    for (let j = 1; j < 6; j++) line(6, -320 + j * 42, 70, -320 + j * 42, 'rgba(0,0,0,.25)', 3);
    ctx.restore(); }
  circle(0, 0, 22, '#3c2a1c', OUT, 5); ctx.restore();
  ctx.restore();
}
// ---------- drapeau hollandais (rouge, blanc, bleu) ----------
function dutchFlag(t, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(0, 0, 0, 330, '#5a4030', 10); circle(0, -6, 12, '#f3c64d', OUT, 4);
  const fw = 230, fh = 150, wave = u => Math.sin(t * 5 + u * 6) * 10 * u;
  ['#c8202e', '#ffffff', '#21468b'].forEach((c, k) => {
    ctx.beginPath(); for (let i = 0; i <= 10; i++) { const u = i / 10; ctx.lineTo(fw * u, 10 + k * fh / 3 + wave(u)); }
    for (let i = 10; i >= 0; i--) { const u = i / 10; ctx.lineTo(fw * u, 10 + (k + 1) * fh / 3 + wave(u)); } ctx.closePath(); fs(c);
  });
  ctx.beginPath(); for (let i = 0; i <= 10; i++) { const u = i / 10; ctx.lineTo(fw * u, 10 + wave(u)); } for (let i = 10; i >= 0; i--) { const u = i / 10; ctx.lineTo(fw * u, 10 + fh + wave(u)); } ctx.closePath(); fs(null, OUT, 4);
  ctx.restore();
}
// ---------- tulipes en jardinière ----------
function tulips(x, y, n = 6, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < n; i++) { const xx = i * 46 + 20; line(xx, 0, xx, -70, '#2f8f3a', 6);
    ctx.beginPath(); ctx.moveTo(xx - 18, -70); ctx.lineTo(xx - 18, -100); ctx.lineTo(xx - 8, -88); ctx.lineTo(xx, -104); ctx.lineTo(xx + 8, -88); ctx.lineTo(xx + 18, -100); ctx.lineTo(xx + 18, -70); ctx.quadraticCurveTo(xx, -56, xx - 18, -70); fs(['#ff3b4e', '#ffd93b', '#ff8a1e', '#ff5fa2'][i % 4], OUT, 3); }
  rr(0, -6, n * 46 + 4, 46, 8); fs('#8a5527', OUT, 5);
  ctx.restore();
}
// ---------- le port d'Amsterdam (fond), H0 = ligne de l'eau ----------
function dutchPort(t, o = {}) {
  const H0 = o.h0 || 1100;
  abSky(t, o.pan || 0, H0);
  const C = ['#b5462f', '#d9822b', '#2f7f86', '#a8322d', '#e3b23c', '#5b6fb5', '#c2553a', '#3f8f5c'];
  const ws = [150, 130, 160, 140, 150, 130, 160, 140, 150];
  let x = -320; ws.forEach((w, i) => { gabledHouse(x, H0, w, 300 + ((i * 37) % 3) * 70, C[i % C.length], i); x += w + 6; });
  if (!o.noMill) windmill(o.millX ?? 900, H0 - 40, o.millS || 0.62, t, o.millSpeed ?? 0.6);
  // le canal / la mer : eau turquoise, vaguelettes
  ctx.fillStyle = '#2a9ad4'; ctx.fillRect(-800, H0, 2700, 1600); ctx.fillStyle = '#7ac8ee'; ctx.fillRect(-800, H0, 2700, 10);
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let r = 0; r < 10; r++) { const y = H0 + 40 + r * 55, off = ((t * (30 + r * 10) + r * 70) % 170 + 170) % 170;
    for (let xx = -400 - off; xx < 1500; xx += 170) { ctx.beginPath(); ctx.moveTo(xx, y); ctx.quadraticCurveTo(xx + 24, y - 10, xx + 48, y); ctx.stroke(); } }
  if (o.flag !== false) dutchFlag(t, o.flagX ?? 120, H0 - 520, 0.9);
}
// ---------- le pont du navire de Bob, à quai à Amsterdam ----------
function dutchDeck(t, o = {}) {
  dutchPort(t, { h0: 1000, millX: o.millX ?? 860, millS: 0.55, flagX: o.flagX ?? 40, pan: o.pan });
  abRail(1330); abDeck(t, 1330);
  if (!o.noTulips) tulips(760, 1324, 5, 0.9);
}
// ---------- seau, balai-brosse, bulles de savon ----------
function bucket(x, y, s = 1, tilt = 0, water = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  poly([[-70, -110], [70, -110], [55, 0], [-55, 0]], '#9a6a35', OUT, 6);
  [-80, -30].forEach(yy => { rr(-72 + (yy + 110) * 0.12, yy, 144 - (yy + 110) * 0.24, 14, 4); fs('#7a8088', OUT, 3); });
  ctx.beginPath(); ctx.arc(0, -110, 80, Math.PI, 0); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke();
  if (water) ellipse(0, -110, 70, 16, 0, '#7ac8ee', OUT, 4);
  ctx.restore();
}
function scrubBrush(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-12, -360, 24, 330, 10); fs('#c7955c', OUT, 5);
  rr(-90, -40, 180, 40, 10); fs('#8a5527', OUT, 5);
  for (let i = -80; i <= 80; i += 16) line(i, 0, i, 26, '#e9c46a', 6);
  ctx.restore();
}
function soapBubbles(t, x, y, n = 7, s = 1) {
  for (let i = 0; i < n; i++) { const u = ((t * 0.5 + i / n) % 1), bx = x + Math.sin(i * 2.3 + t * 2) * 90 * s, by = y - u * 260 * s, r = (12 + (i % 3) * 8) * s;
    ctx.globalAlpha = 1 - u; circle(bx, by, r, 'rgba(255,255,255,.35)', '#ffffff', 4); circle(bx - r * 0.35, by - r * 0.35, r * 0.25, '#ffffff'); ctx.globalAlpha = 1; }
}
// ---------- éclaboussure (seau renversé) ----------
function bigSplash(t, t0, x, y, s = 1) {
  const u = (t - t0) / 0.7; if (u < 0 || u > 1) return;
  for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 13), d = (80 + (i % 4) * 60) * easeOut(u) * s;
    ctx.globalAlpha = 1 - u * 0.8; ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d + 200 * u * u * s, 20 * s, 30 * s, a, '#7ac8ee', '#ffffff', 4); }
  ctx.globalAlpha = 1;
}
// ---------- feux de navigation : rouge à bâbord, vert à tribord ----------
function navLight(x, y, col, t, s = 1) {
  const k = 0.8 + 0.2 * Math.sin(t * 6 + x);
  circle(x, y, 70 * s, col === 'r' ? `rgba(255,60,60,${0.25 * k})` : `rgba(60,255,120,${0.25 * k})`);
  rr(x - 26 * s, y - 34 * s, 52 * s, 68 * s, 10 * s); fs('#3a3f46', OUT, 4);
  circle(x, y, 20 * s, col === 'r' ? '#ff3b3b' : '#33e06a', OUT, 3);
}
// ---------- une flèche + étiquette de côté (BÂBORD à gauche en rouge, TRIBORD à droite en vert) ----------
function sideArrow(x, y, dir, txt, col, k = 1, s = 1) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  ctx.font = '900 54px Pop'; const W = Math.max(150, ctx.measureText(txt).width - 30); // la flèche s'allonge pour contenir le mot
  ctx.beginPath(); ctx.moveTo(dir * 190, 0); ctx.lineTo(dir * 90, -80); ctx.lineTo(dir * 90, -44); ctx.lineTo(-dir * W, -44); ctx.lineTo(-dir * W, 44); ctx.lineTo(dir * 90, 44); ctx.lineTo(dir * 90, 80); ctx.closePath(); fs(col, OUT, 8);
  ctx.font = '900 54px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = 10;
  const cx = dir * (112 - W) / 2; ctx.strokeText(txt, cx, 4); ctx.fillStyle = '#ffffff'; ctx.fillText(txt, cx, 4);
  ctx.restore();
}
// ---------- tuile de mot (planche de bois) : « STIER », « BOORD », « BAK »… ----------
function wordTile(t, t0, x, y, txt, col = '#FFD93B', w = 380, sub = '') {
  const k = popScale(t, t0); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(Math.sin(x) * 0.04);
  rr(-w / 2, -80, w, 160, 22); fs('#a8743a', OUT, 8);
  for (let i = -1; i <= 1; i++) line(-w / 2 + 16, i * 42, w / 2 - 16, i * 42, 'rgba(0,0,0,.15)', 4);
  [[-w / 2 + 26, -54], [w / 2 - 26, -54], [-w / 2 + 26, 54], [w / 2 - 26, 54]].forEach(([a, b]) => circle(a, b, 8, '#5a4030'));
  ctx.font = '900 92px Pop'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = 14;
  ctx.strokeText(txt, 0, sub ? -12 : 6, w - 40); ctx.fillStyle = col; ctx.fillText(txt, 0, sub ? -12 : 6, w - 40);
  if (sub) { ctx.font = '800 40px Pop'; ctx.lineWidth = 8; ctx.strokeText(sub, 0, 52, w - 40); ctx.fillStyle = '#ffffff'; ctx.fillText(sub, 0, 52, w - 40); }
  ctx.restore();
}
// ---------- la nef médiévale vue de l'ARRIÈRE : l'aviron de gouverne est à droite (tribord) ----------
// o.oar : 1 = aviron visible ; o.helm : barreur (tient l'aviron, dos tourné à gauche) ; o.sepia : teinte ancienne
function sternShip(t, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.5) * 4); ctx.rotate(Math.sin(t * 1.2) * 0.015); ctx.scale(s, s);
  const W1 = '#9a6a35', W2 = '#7a4a22';
  line(0, -40, 0, -760, '#6b3f1b', 18);   // le mât
  // la voile carrée rayée
  ctx.beginPath(); ctx.moveTo(-250, -700); ctx.quadraticCurveTo(0, -690, 250, -700); ctx.quadraticCurveTo(275, -520, 240, -330); ctx.quadraticCurveTo(0, -300, -240, -330); ctx.quadraticCurveTo(-275, -520, -250, -700); ctx.closePath(); fs('#f4ead2', OUT, 6);
  ctx.save(); ctx.clip(); for (let i = -3; i <= 3; i += 2) { ctx.fillStyle = '#c8202e'; ctx.fillRect(i * 70 - 35, -720, 70, 420); } ctx.restore();
  ctx.beginPath(); ctx.moveTo(-250, -700); ctx.quadraticCurveTo(0, -690, 250, -700); ctx.quadraticCurveTo(275, -520, 240, -330); ctx.quadraticCurveTo(0, -300, -240, -330); ctx.quadraticCurveTo(-275, -520, -250, -700); ctx.closePath(); fs(null, OUT, 6);
  line(-270, -705, 270, -705, '#6b3f1b', 14);
  // la coque vue de l'arrière (en forme de U) + château arrière
  ctx.beginPath(); ctx.moveTo(-300, -150); ctx.lineTo(300, -150); ctx.quadraticCurveTo(290, 60, 0, 120); ctx.quadraticCurveTo(-290, 60, -300, -150); ctx.closePath(); fs(W1, OUT, 7);
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-296 + k * 18, -100 + k * 50); ctx.quadraticCurveTo(0, -60 + k * 60, 296 - k * 18, -100 + k * 50); ctx.strokeStyle = W2; ctx.lineWidth = 5; ctx.stroke(); }
  rr(-230, -290, 460, 150, 10); fs(W2, OUT, 6); for (let k = -2; k <= 2; k++) { rr(k * 82 - 22, -270, 44, 60, 20); fs('#3c2a1c', OUT, 3); }
  rr(-250, -300, 500, 26, 6); fs('#5a3a1c', OUT, 5);
  // l'aviron de gouverne sur le flanc droit
  if (o.oar !== 0) {
    const sw = Math.sin(t * 1.4) * 0.04;
    ctx.save(); ctx.translate(290, -220); ctx.rotate(0.18 + sw);
    rr(-14, 0, 28, 420, 12); fs('#c7955c', OUT, 6);
    ctx.beginPath(); ctx.moveTo(-14, 300); ctx.quadraticCurveTo(-60, 420, -40, 560); ctx.lineTo(40, 560); ctx.quadraticCurveTo(60, 420, 14, 300); ctx.closePath(); fs('#c7955c', OUT, 6);
    ctx.restore();
    if (o.glow) { ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 8); ctx.beginPath(); ctx.ellipse(330, 80, 90, 330, 0.18, 0, 7); ctx.strokeStyle = '#FFD93B'; ctx.lineWidth = 14; ctx.stroke(); ctx.restore(); }
  }
  // le barreur : debout à droite, il regarde vers l'aviron (tourné vers la droite), son dos est vers la gauche
  if (o.helm) {
    ctx.save(); ctx.translate(170, -300);
    line(-14, -10, -18, -100, OUT, 9); line(14, -10, 18, -100, OUT, 9);
    rr(-40, -250, 80, 150, 16); fs('#2d6db5', OUT, 5);
    circle(4, -290, 42, SKIN, OUT, 5); ctx.beginPath(); ctx.arc(-6, -300, 44, Math.PI * 0.9, Math.PI * 1.9); fs('#6b3f1b', OUT, 4);
    circle(26, -292, 5, OUT);   // un œil, tourné vers la droite
    line(30, -200, 120, -160, OUT, 9); line(20, -150, 120, -120, OUT, 9); circle(120, -160, 13, SKIN, OUT, 4); circle(120, -120, 13, SKIN, OUT, 4);
    ctx.restore();
  }
  ctx.restore();
}
// ---------- vieux parchemin (filtre « autrefois ») ----------
function oldTint(a = 0.32) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(150,105,50,${a})`; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
