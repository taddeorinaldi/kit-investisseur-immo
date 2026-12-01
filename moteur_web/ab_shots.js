// ================= Les plans du bonus « À l'abordage ! » (temps local lt de chaque plan) =================
const SH = {};
// lèvres : Bob = window.MOUTH (via mouthAt), capitaine = window.MOUTH2
function capM(t) { const M = window.MOUTH2; if (!M || !M.length) return 0; return M[Math.min(Math.round(t * 30), M.length - 1)] || 0; }
function duelBg(t) { abSky(t, 0, 1150); abSea(t, 1150, 50); line(980, -200, 980, 1200, '#7a4a22', 40); abRail(1350); abDeck(t, 1350); }
function bgMelee(t, s = 0.5) { drawMeleePair(t, 170, 1255, s, 0, 0); drawMeleePair(t, 900, 1262, s, 1, 1.7); }

SH.chasse = (t, lt) => {
  const z = lerp(1.75, 1.3, easeOut(lt / 0.7)); const [sx, sy] = abShake(lt, 0.25, 26);
  abCam(560, 1180, z, sx, sy);
  abSky(t, t * 60, 1100); abSea(t, 1100, 120);
  drawShip(560, 1110, 1.25, t, { flag: 'corsair' });
  abFlash(770, 1095, lt, 0.22, 1.1); abSmoke(780, 1095, lt, 0.25, 1.1, -1);
  if (lt > 0.22 && lt < 0.7) { const u = (lt - 0.22) / 0.48; abBall(lerp(750, 600, u), lerp(1090, 1250, u) - Math.sin(Math.PI * u) * 180, 20, 70, Math.PI); }
  drawSplash(lt, 600, 1260, 0.7, 2.0);
  for (let i = 0; i < 5; i++) ellipse(-60 - i * 70 + (t * 300) % 70, 1460 + i * 6, 80, 16, 0, 'rgba(255,255,255,.8)');
  drawShip(-420, 1400, 2.4, t + 0.5, { flag: 'pirate', label: 'JOLI ROUGE' });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  boxCard([['QUI VA GAGNER', '#FFFFFF'], ["L'ABORDAGE ?", '#FFD93B']], lt, -99, 2.35);
};
SH.longuevue = (t, lt) => {
  abCam(540, 960, 1.0 + 0.03 * lt);
  abSky(t, t * 400, 1250); abSea(t, 1250, 260);
  drawShip(760, 1240, 0.5, t, { flag: 'corsair' });
  abSpeedLines(t, 10, 0, 'rgba(255,255,255,.55)');
  drawPirate(t, 150, 1390, 0.8, { v: 0, act: 'point' }); drawPirate(t, 930, 1375, 0.78, { v: 1, act: lt > 1.2 ? 'cheer' : 'idle', flip: true });
  const up = lt < 0.55;
  const pose = up ? pz([[-110, 60], [-40, 140]], [[150, -70], [76, -188]]) : pz([[-150, 85], [-82, 190]], [[150, 85], [82, 190]]);
  drawBobFigure(t, { x: 500, y: 1180, s: 1.05, pose, mood: up ? 'serious' : 'mis',
    extra: p => { if (up) { ctx.save(); ctx.translate(p.R[1][0], p.R[1][1] + 2); rr(-10, -16, 90, 32, 6); fs('#8a5527', OUT, 4); rr(78, -20, 80, 40, 6); fs(GOLD, OUT, 4); rr(156, -24, 30, 48, 6); fs('#8a5527', OUT, 4); ctx.restore(); } } });
  abBulwark(t, 1560);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('EN VUE !', '#FFD93B', 300, 620, 96, lt, 0.05, 0.45);
  abTitle('HÉ HÉ…', '#FFFFFF', 300, 620, 84, lt, 0.6, 1.95);
};
SH.canons = (t, lt) => {
  let [sx, sy] = [0, 0]; [0.3, 0.5, 0.7].forEach(f => { const s2 = abShake(lt, f, 26, 0.3); sx += s2[0]; sy += s2[1]; });
  abCam(540, 960, 1.05, sx, sy);
  abSky(t, 0, 600); abSea(t, 600, 60);
  ctx.save(); ctx.translate(540, 1000); ctx.rotate(-0.12);
  rr(-900, -340, 1800, 1500, 20); fs('#8a5527', OUT, 8);
  for (let yy = -300; yy < 1100; yy += 70) line(-900, yy, 900, yy, '#6b3f1b', 5);
  rr(-900, -360, 1800, 40, 8); fs('#6b3f1b', OUT, 6);
  [[-420, -120, 0.3], [0, 140, 0.5], [420, 400, 0.7]].forEach(([x, y, f]) => {
    const rec = lt > f ? Math.max(0, 1 - (lt - f) / 0.35) : 0;
    rr(x - 85, y - 85, 170, 170, 10); fs('#2a1a0d', OUT, 6);
    ctx.save(); ctx.translate(x - 40 * rec, y);
    rr(-30, -46, 210, 92, 40); fs('#3d3f44', OUT, 6); ellipse(180, 0, 22, 46, 0, '#3d3f44', OUT, 6); ellipse(184, 0, 11, 24, 0, '#121212');
    ctx.restore();
    if (lt > f - 0.25 && lt < f) circle(x - 20, y - 60, 8 + Math.sin(t * 80) * 4, '#ffcf3b');
    abFlash(x + 230, y, lt, f, 1.3); abSmoke(x + 260, y, lt, f + 0.02, 1.4, 1);
  });
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('BOUM !', '#FF4B4B', 540, 380, 150, lt, 0.3, 1.35);
};
SH.boulet = (t, lt) => {
  const hit = 1.3, after = lt - hit;
  const [sx, sy] = abShake(lt, hit, 30, 0.4);
  abCam(540, 960, 1.0, sx, sy);
  abSky(t, lt * 2200, 2000);
  abSpeedLines(t, 12, 0.08);
  const mx = after < 0 ? lerp(1500, 650, clamp((lt - 0.75) / 0.55, 0, 1)) : 650;
  ctx.save(); ctx.translate(mx, 0);
  rr(-30, 820, 60, 1300, 10); fs('#7a4a22', OUT, 6);
  const top = () => { rr(-30, -200, 60, 1020, 10); fs('#7a4a22', OUT, 6); ctx.beginPath(); ctx.moveTo(-220, 200); ctx.quadraticCurveTo(0, 240, 220, 200); ctx.lineTo(240, 600); ctx.lineTo(-240, 600); ctx.closePath(); fs('#f4ead2', '#8c7d5c', 5); };
  if (after < 0) top(); else { ctx.save(); ctx.translate(0, 820); ctx.rotate(Math.min(1.5, after * after * 3.5)); ctx.translate(0, -820 - after * after * 300); top(); ctx.restore(); }
  ctx.restore();
  if (after < 0) abBall(lt < 0.75 ? 420 : lerp(420, mx - 60, (lt - 0.75) / 0.55), 830, 44, 160, 0);
  abFlash(mx - 20, 830, lt, hit, 1.5); abDebris(mx, 830, lt, hit, 12, 1.2);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('CRAC !', '#FFD93B', 380, 520, 150, lt, hit, 1.75);
};
SH.riposte = (t, lt) => {
  const [sx, sy] = abShake(lt, 1.15, 24, 0.35);
  abCam(540, 960, 1.0 + 0.04 * lt, sx, sy);
  abSky(t, 0, 1150); abSea(t, 1150, 50);
  abRail(1300); abDeck(t, 1300);
  drawSailor(t, 200, 1080, 0.85, { panic: true }); drawSailor(t, 880, 1100, 0.8, { panic: true, flip: true });
  const angry = lt > 0.6;
  drawCaptain(t, { x: 560, y: 1050, s: 1.05, mood: angry ? 'angry' : 'shock', m: capM(t),
    arms: angry ? { L: [[-110, 90], [-120, 200]], R: [[160, -40], [300, -120]] } : { L: [[-140, -60], [-180, -200]], R: [[140, -60], [180, -200]] },
    sword: angry, swordAng: -0.6 });
  ctx.save(); ctx.translate(140, 1620); ctx.rotate(0.1);
  const rec = lt > 1.15 ? Math.max(0, 1 - (lt - 1.15) / 0.35) : 0; ctx.translate(40 * rec, 0);
  rr(-20, -50, 320, 100, 45); fs('#3d3f44', OUT, 6); ctx.restore();
  rr(60, 1640, 300, 120, 10); fs('#8a5527', OUT, 6); circle(120, 1770, 60, '#8a5527', OUT, 6); circle(300, 1770, 60, '#8a5527', OUT, 6);
  abFlash(-140, 1590, lt, 1.15, 1.4); abSmoke(-120, 1590, lt, 1.17, 1.4, -1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('?!', '#FFFFFF', 300, 560, 140, lt, 0.05, 0.55);
  abTitle('FEU !', '#FF4B4B', 330, 560, 130, lt, 0.65, 1.55);
};
SH.chapeau = (t, lt) => {
  const knock = 0.4, land = 1.2;
  abCam(540, 960, 1.0);
  abSky(t, t * 120, 1300); abSea(t, 1300, 80);
  drawPirate(t, 880, 1345, 0.8, { v: 2, act: lt > land ? 'laugh' : 'idle', flip: true });
  drawPirate(t, 170, 1350, 0.8, { v: 0, act: lt > land ? 'laugh' : 'idle' });
  const flying = lt > knock && lt < land;
  const hop = flying ? Math.sin(Math.PI * clamp((lt - knock) / 0.3, 0, 1)) * 50 : 0;
  const bx = 540, by = 1120 - hop, bs = 1.15;
  drawBobFigure(t, { x: bx, y: by, s: bs, pose: flying ? pz([[-140, -60], [-185, -200]], [[140, -60], [185, -200]]) : pz([[-150, 85], [-82, 190]], [[150, 85], [82, 190]]),
    mood: flying ? 'shock' : (lt > land ? 'smug' : 'mis'), hat: !flying });
  if (flying) { const u = (lt - knock) / (land - knock); ctx.save(); ctx.translate(bx, by - Math.sin(u * Math.PI) * 520 * bs); ctx.rotate(u * Math.PI * 4); ctx.scale(bs, bs); ctx.translate(0, 240); drawHatShape(); ctx.restore(); }
  if (lt > 0.2 && lt < 0.6) { const u = (lt - 0.2) / 0.4; abBall(lerp(1300, -200, u), 760, 30, 200, 0); }
  abBulwark(t, 1560);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('RATÉ !', '#FFD93B', 300, 560, 120, lt, land + 0.05, 2.1);
};
SH.grappins = (t, lt) => {
  const close = easeOut(clamp((lt - 0.75) / 0.5, 0, 1)) * 140;
  abCam(540, 1020, 1.3 + 0.05 * lt);
  abSky(t, t * 30, 1150); abSea(t, 1150, 40);
  drawShip(-470 + close, 1190, 1.95, t, { flag: 'pirate', label: 'JOLI ROUGE' });
  [[60, 0], [150, 1], [235, 2]].forEach(([px, v]) => drawPirate(t, px + close, 1060, 0.32, { v, act: 'throw' }));
  abShipFlip(1560 - close, 1190, 1.95, t + 1, { flag: 'corsair' });
  [[0.1, 860], [0.25, 790], [0.4, 930]].forEach(([d, tx]) => {
    const u = clamp((lt - d) / 0.4, 0, 1); if (u <= 0) return;
    const ox = 210 + close * 0.5, oy = 1040, ex = tx - close * 0.5, ey = 1110;
    const hx = lerp(ox, ex, u), hy = lerp(oy, ey, u) - Math.sin(Math.PI * u) * 280;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo((ox + hx) / 2, Math.min(oy, hy) - (u < 1 ? 120 : 10), hx, hy); ctx.strokeStyle = '#d8c9a3'; ctx.lineWidth = 6; ctx.stroke();
    abHook(hx, hy, u < 1 ? u * 12 : 0.3, 1.1);
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('CLONK !', '#FFFFFF', 540, 520, 110, lt, 0.5, 1.2);
};
SH.cri = (t, lt) => {
  const [sx, sy] = abShake(lt, 0.1, 14, 1.3);
  abCam(540, 960, 1.0 + 0.06 * lt, sx, sy);
  abBurst(t, 540, 900);
  drawBobFigure(t, { x: 540, y: 1330, s: 1.95, pose: pz([[-150, 60], [-90, 160]], [[160, -130], [205, -300]]), mood: 'angry', still: true,
    extra: p => abSword(p.R[1][0], p.R[1][1], -1.45, 1.1) });
  drawPirate(t, 110, 1640, 1.05, { v: 0, act: 'cheer' }); drawPirate(t, 975, 1620, 1.05, { v: 1, act: 'cheer', flip: true }); drawPirate(t, 300, 1760, 0.95, { v: 2, act: 'cheer' });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle("À L'ABORDAGE !", '#FFD93B', 540, 360, 112, lt, 0.1, 1.25);
};
SH.corde = (t, lt) => {
  const land = 1.5;
  const [sx, sy] = abShake(lt, land, 24, 0.35);
  abCam(540, 960, 1.0, sx, sy);
  abSky(t, lt * 900, 1400); abSea(t, 1400, 120);
  abBulwark(t, 1600, -400, 260); abBulwark(t, 1600, 820, 1500, '#7b4a20');
  // deux pirates de l'équipage se balancent aussi, en arrière-plan
  [[300, -0.22, 0], [800, 0.18, 1]].forEach(([px, dt, v]) => {
    const u = ease(clamp((lt + dt) / land, 0, 1)), ang = lerp(-0.4, 0.4, u), L = 1000;
    const ex = px + Math.sin(ang) * L, ey = -350 + Math.cos(ang) * L;
    line(px, -350, ex, ey, '#d8c9a3', 5);
    drawPirate(t, ex - 10, ey + 150 * 0.62, 0.62, { v, act: 'swing' });
  });
  line(540, -350, 540, -150, '#6b3f1b', 14);
  if (lt < land) {
    const u = ease(lt / land), ang = lerp(-0.42, 0.42, u), L = 1100;
    const ex = 540 + Math.sin(ang) * L, ey = -350 + Math.cos(ang) * L;
    line(540, -350, ex, ey, '#d8c9a3', 7);
    abSpeedLines(t, 8, ang * 0.6, 'rgba(255,255,255,.6)');
    const s = 0.95, rot = ang * 0.55, hx = 60 * s, hy = -330 * s;
    const ox = ex - (Math.cos(rot) * hx - Math.sin(rot) * hy), oy = ey - (Math.sin(rot) * hx + Math.cos(rot) * hy);
    drawBobFigure(t, { x: ox, y: oy, s, rot, pose: pz([[-170, 20], [-300, -40]], [[100, -150], [60, -330]]), mood: 'mis', m: 0, legs: 'swing', still: true,
      extra: p => abSword(p.L[1][0], p.L[1][1], -0.3, 1.0) });
  } else {
    const u = clamp((lt - land) / 0.15, 0, 1);
    drawBobFigure(t, { x: 900, y: lerp(980, 1040, u), s: 0.95, pose: pz([[-150, 85], [-82, 190]], [[160, -60], [215, -170]]), mood: 'mis', m: 0, still: true,
      extra: p => abSword(p.R[1][0], p.R[1][1], -1.3, 1.0) });
    abSmoke(900, 1590, lt, land, 0.9, 1); abSmoke(900, 1590, lt, land, 0.9, -1);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('HOP !', '#FFD93B', 330, 560, 120, lt, land, 1.95);
};
SH.melee = (t, lt) => {
  abCam(540, 1000, 1.05 + 0.08 * lt);
  duelBg(t);
  drawMeleePair(t, 210, 1300, 0.72, 0, 0.4); drawMeleePair(t, 870, 1315, 0.72, 2, 2.2);
  drawCaptain(t, { x: 820, y: 1090, s: 0.82, flip: true, mood: 'angry', arms: { L: [[-110, 90], [-120, 200]], R: [[150, 40], [250, 30]] }, sword: true, swordAng: -0.4 });
  const st = Math.sin(t * 16);
  drawBobFigure(t, { x: lerp(60, 400, easeOut(lt / 0.9)), y: 1080, s: 0.82, pose: pz([[-150, 60], [-210, -40]], [[160, -40], [260, -60]]), mood: 'angry', m: 0, legs: 'run', step: st, still: true, rot: 0.12,
    extra: p => abSword(p.R[1][0], p.R[1][1], -0.5, 1.0) });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('CHARGE !', '#FFD93B', 330, 560, 120, lt, 0.05, 0.95);
};
function bladeContact(B, C) { // point le plus proche entre les deux lames
  let best = [1e9, [540, 900]];
  for (let i = 2; i <= 20; i++) { const a = bladePoint(B, 0.8, false, i / 20 * 1.02);
    for (let j = 2; j <= 20; j++) { const c = bladePoint(C, 0.82, true, j / 20 * 1.02), d = Math.hypot(a[0] - c[0], a[1] - c[1]); if (d < best[0]) best = [d, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]]; } }
  return best[1];
}
function duelShot(t, lt, bobK, capK, cam, clashes, opts = {}) {
  // positions du moment (pour la caméra et les étincelles)
  const b = interpTrack(bobK, lt), c = interpTrack(capK, lt);
  let [sx, sy] = [0, 0], punch = 1;
  clashes.forEach(f => { const s2 = abShake(lt, f, opts.shake || 16, 0.25); sx += s2[0]; sy += s2[1]; if (lt > f && lt < f + 0.1) punch = 1.06; });
  const cx = cam.follow ? (b.hx + c.hx) / 2 : cam.x;
  abCam(cx, cam.y, cam.z * punch, sx, sy);
  duelBg(t);
  if (opts.melee !== false) bgMelee(t, 0.5);
  if (opts.jitter) { const j = Math.sin(lt * 70) * 5; bobK = bobK.map(k => k.hx !== undefined && k.t < opts.jitter ? { ...k, hx: k.hx + j } : k); capK = capK.map(k => k.hx !== undefined && k.t < opts.jitter ? { ...k, hx: k.hx - j } : k); }
  const { B, C } = drawDuelPair(t, bobK, capK, lt);
  // étincelles au point de contact réel des deux lames
  clashes.forEach(f => { if (lt >= f && lt < f + 0.3) { const S = duelStates(bobK, capK, f), q = bladeContact(S.B, S.C); abSpark(q[0], q[1], lt, f, 1.3); } });
  if (opts.grind && lt < opts.grind) { const q = bladeContact(B, C); abSpark(q[0], q[1], (lt * 30) % 1, 0, 0.7); }
  return { B, C };
}
SH.duel1 = (t, lt) => {
  duelShot(t, lt, BOB_KEYS, CAP_KEYS, { follow: true, y: 1150, z: 1.12 }, [0.62, 1.02]);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('CLANG !', '#FFFFFF', 540, 470, 120, lt, 0.62, 0.95); abTitle('CLANG !', '#FFD93B', 540, 470, 130, lt, 1.02, 1.38);
};
SH.bind = (t, lt) => {
  duelShot(t, lt, BIND_BOB, BIND_CAP, { x: 550, y: 1030, z: 1.6 }, [0.62], { jitter: 0.55, grind: 0.58, melee: false, shake: 22 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('GRRR…', '#FFFFFF', 540, 330, 110, lt, 0.08, 0.6);
};
SH.duck = (t, lt) => {
  duelShot(t, lt, DUCK_BOB, DUCK_CAP, { follow: true, y: 1200, z: 1.15 }, [], {});
  // souffle du coup de taille au-dessus de la tête de Bob
  if (lt > 0.3 && lt < 0.5) { ctx.save(); ctx.globalAlpha = 1 - (lt - 0.3) / 0.2; ctx.beginPath(); ctx.arc(640, 1200, 330, Math.PI * 1.05, Math.PI * 1.45); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 18; ctx.stroke(); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('ESQUIVÉ !', '#FFFFFF', 540, 470, 110, lt, 0.24, 0.36);
  abTitle('HA !', '#FFD93B', 540, 470, 130, lt, 0.58, 0.98);
};
SH.coco = (t, lt) => {
  const hit = 0.28;
  abCam(540, 960, 1.0);
  duelBg(t);
  const hatOff = lt > hit;
  drawCaptain(t, { x: 560, y: 1250, s: 1.45, flip: true, mood: hatOff ? 'shock' : 'angry', hat: !hatOff,
    arms: { L: [[-110, 90], [-120, 200]], R: [[160, -90], [230, -230]] }, sword: true, swordAng: -1.4 });
  if (hatOff) { const u = lt - hit; ctx.save(); ctx.translate(560 + u * 700, 1250 - 228 * 1.45 - u * 900 + u * u * 900); ctx.rotate(u * 9); ctx.scale(1.45, 1.45); ctx.translate(0, 228); drawBicorne(); ctx.restore();
    for (let i = 0; i < 5; i++) { const fx = 600 + Math.sin(i * 2.1) * 140 * (1 + u), fy = 900 + u * 260 + i * 30; ctx.save(); ctx.translate(fx, fy); ctx.rotate(t * 5 + i); ellipse(0, 0, 10, 24, 0, i % 2 ? '#2ea84e' : '#e22a2a', OUT, 2); ctx.restore(); } }
  const cu = clamp(lt / hit, 0, 1);
  abCoco(t, lerp(-150, 520, cu) + (hatOff ? (lt - hit) * 900 : 0), lerp(1100, 860, cu) - (hatOff ? (lt - hit) * 600 : 0), 1.2, -0.2);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('COCO !', '#7CE36A', 330, 520, 120, lt, hit, 0.68);
};
SH.final = (t, lt) => {
  const { C } = duelShot(t, lt, FIN_BOB, FIN_CAP, { follow: true, y: 1130, z: 1.12 }, [0.42], { shake: 30 });
  // l'épée du capitaine s'envole en tournoyant
  if (lt > 0.84) { const st = interpTrack(FIN_CAP, 0.84), h = bladePoint(st, 0.82, true, 0); const u = lt - 0.84; abSword(h[0] + u * 150, h[1] - u * 1700, -1.6 + u * 24, 0.82); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('CLANG !', '#FFD93B', 540, 470, 140, lt, 0.42, 0.8);
  abTitle('ZIP !', '#FFFFFF', 540, 470, 120, lt, 0.86, 1.18);
};
SH.tchak = (t, lt) => {
  const hit = 0.35; const [sx, sy] = abShake(lt, hit, 16, 0.3);
  abCam(540, 960, 1.0, sx, sy);
  abSky(t, 0, 700); abSea(t, 700, 50); abDeck(t, 900);
  rr(120, 1100, 180, 900, 30); fs('#f2f2f2', OUT, 6); rr(780, 1100, 180, 900, 30); fs('#f2f2f2', OUT, 6);
  rr(90, 1560, 250, 420, 40); fs('#1b1b1b', OUT, 6); rr(740, 1560, 250, 420, 40); fs('#1b1b1b', OUT, 6);
  if (lt < hit) abSword(540, lerp(-500, 1020, (lt / hit) ** 2), Math.PI / 2, 2.4);
  else { const w = Math.sin((lt - hit) * 45) * Math.exp(-(lt - hit) * 5) * 0.12; ctx.save(); ctx.translate(540, 1500); ctx.rotate(w); abSword(0, -480, Math.PI / 2, 2.4); ctx.restore(); ellipse(540, 1505, 70, 14, 0, 'rgba(60,30,10,.5)'); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('TCHAK !', '#FFD93B', 540, 520, 130, lt, hit, 1.15);
};
SH.reddition = (t, lt) => {
  abCam(540, 960, 1.0 + 0.025 * lt);
  duelBg(t);
  drawSailor(t, 180, 1100, 0.75, { up: true }); drawSailor(t, 900, 1110, 0.72, { up: true, flip: true });
  drawPirate(t, 330, 1200, 0.7, { v: 0, act: 'hold' }); drawPirate(t, 1010, 1210, 0.66, { v: 2, act: 'hold', flip: true });
  drawCaptain(t, { x: 600, y: 1080, s: 1.0, flip: true, mood: 'sad', hat: false, m: capM(t), arms: { L: [[-140, -60], [-180, -200]], R: [[140, -60], [180, -210]] }, hanky: true });
  drawBobFigure(t, { x: 40, y: 1500, s: 1.25, pose: pz([[-150, 85], [-82, 190]], [[170, -20], [300, -60]]), mood: 'smug', m: 0,
    extra: p => abSword(p.R[1][0], p.R[1][1], -0.25, 1.0) });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('JE ME RENDS !', '#FFFFFF', 600, 520, 92, lt, 0.2, 2.15);
};
SH.drapeau = (t, lt) => {
  abCam(540, 960, 1.0);
  abSky(t, 0, 1300); abSea(t, 1300, 40);
  rr(510, -200, 40, 2000, 8); fs('#7a4a22', OUT, 6);
  let kind = 'corsair', y = 250;
  if (lt < 0.6) y = lerp(250, 900, ease(lt / 0.6)); else { kind = 'jolly'; y = lerp(900, 250, ease((lt - 0.6) / 0.6)); }
  wavingFlag(560, y, 330, 220, t, kind);
  abRail(1600); abDeck(t, 1600);
  const won = lt > 1.2;
  drawPirate(t, 780, 1330, 0.8, { v: 1, act: won ? 'cheer' : 'idle', flip: true }); drawPirate(t, 960, 1350, 0.78, { v: 2, act: won ? 'cheer' : 'idle', flip: true });
  drawBobFigure(t, { x: 280, y: 1180, s: 0.9, pose: !won ? pz([[-110, 95], [-122, 205]], [[160, -40], [215, -170]]) : pz([[-140, -125], [-190, -265]], [[140, -125], [190, -265]]), mood: 'happy' });
  if (won) for (let i = 0; i < 24; i++) { const u = lt - 1.2, cx = (i * 97) % 1080, cy = -50 + u * (500 + (i * 53) % 400); ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 6 + i); ctx.fillStyle = ['#FFD93B', '#FF4B4B', '#7CE36A', '#ffffff'][i % 4]; ctx.fillRect(-10, -5, 20, 10); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('VICTOIRE !', '#7CE36A', 540, 480, 120, lt, 1.2, 2.1);
};
SH.tresor = (t, lt) => {
  const op = clamp((lt - 0.4) / 0.5, 0, 1);
  abCam(540, 960, 1.0 + 0.04 * lt);
  abSky(t, 0, 1150); abSea(t, 1150, 40); abRail(1350); abDeck(t, 1350);
  drawPirate(t, 150, 1180, 0.85, { v: 0, act: op >= 1 ? 'cheer' : 'idle' }); drawPirate(t, 940, 1200, 0.8, { v: 2, act: op >= 1 ? 'cheer' : 'idle', flip: true });
  drawBobFigure(t, { x: 540, y: 960, s: 1.0, pose: op < 1 ? pz([[-140, 120], [-150, 250]], [[140, 120], [150, 250]]) : pz([[-140, -125], [-190, -265]], [[140, -125], [190, -265]]),
    mood: op < 1 ? 'curious' : 'shock' });
  abChest(t, 540, 1560, 1.25, ease(op), op);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  abTitle('LE VRAI TRÉSOR…', '#FFD93B', 540, 430, 92, lt, 0.9, 3.0);
  abTitle('LE FROMAGE !', '#FFFFFF', 540, 540, 92, lt, 2.55, 3.0);
};
SH.fin = (t, lt) => {
  abCam(540, 960, 1.0);
  abSky(t, t * 20, 1150); abSea(t, 1150, 30); abRail(1350); abDeck(t, 1350);
  drawPirate(t, 150, 1170, 0.82, { v: 1, act: 'cheer' }); drawPirate(t, 940, 1190, 0.82, { v: 0, act: 'cheer', flip: true });
  drawBobFigure(t, { x: 540, y: 1000, s: 1.0, pose: pz([[-105, 95], [-122, 205]], [[150, -110], [200 + Math.sin(t * 14) * 30, -250]]), mood: 'happy' });
  abChest(t, 540, 1600, 1.0, 1, 0.6);
  drawPirate(t, 260, 1700, 0.9, { v: 2, act: 'cheer' });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  boxCard([['ABONNE-TOI,', '#FFD93B'], ['MOUSSAILLON !', '#FFD93B']], lt, 0.0001, 99, 'Prochain abordage très bientôt…');
};

function abFrame(t) {
  initDuel();
  let i = SHOTS.length - 1; while (i > 0 && t < SHOTS[i][1]) i--;
  const [name, a] = SHOTS[i];
  ctx.save(); SH[name](t, t - a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && t - a < 1 / 30) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, 0, 1080, 1920); }
  if (t > EP.total - 0.4) { ctx.fillStyle = `rgba(0,0,0,${(t - (EP.total - 0.4)) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
}
