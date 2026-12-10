// « La dernière bataille de Barbe Noire » — plans de combat animés (remplacent les versions statiques d'oc_shots.js)
let FT = null; const FTm = () => FT || (FT = ocFightTimes());
const K0L = (o = {}) => ({ t: 0, hx: 230, hy: 1338, lean: 0.05, fF: [350, FLOOR], fB: [120, FLOOR], aR: GUARD, aL: BAL, sw: -0.55, mood: 'angry', m: 0, ...o });
const K0R = (o = {}) => ({ t: 0, hx: 800, hy: 1338, lean: 0.05, fF: [680, FLOOR], fB: [910, FLOOR], aR: GUARD, aL: BAL, sw: -0.55, mood: 'angry', m: 0, ...o });
const AIM = [170, -40, 300, -60], KICK = [160, -75, 270, -120];
function muzzle(st, side) { const F = FENCE[side]; return fencerMap(st, F.s, F.flip, [st.aR[2] + Math.cos(st.sw) * 125, st.aR[3] + Math.sin(st.sw) * 125]); }

// 1) LE SIGNAL : les marins jaillissent de la cale, puis mêlée générale sur le pont
const SH_ambush0 = SH.c5_ambush;
SH.c5_ambush = (t, lt, o) => {
  const F = FTm(), m0 = F.sig + 0.95;
  if (t < m0) return SH_ambush0(t, lt, o);
  const u = t - m0; cam(1.02 + 0.02 * u, 960, 560, ...shake(u, 0, 18, 0.4));
  deckL(t, { mood: 'dawn', hatch: 1, hatchX: 960 });
  for (let i = 0; i < 3; i++) abSmoke(250 + i * 700, 650, t, t - ((u + i * 0.5) % 1.5), 1.3);
  ocMelee(t, [[720, 0.5, 1, 0.8], [1290, 0.5, 2, 2.0]]);
  ocMelee(t, [[420, 0.9, 0, 0], [1020, 0.95, 1, 1.3], [1560, 0.9, 2, 2.6]]);
  if (u < 0.05) { scr(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, 0, 1920, 1080); }
  scr(); abTitle('À L\'ABORDAGE !', '#FFD93B', 960, 160, 100, t, m0 + 0.1, m0 + 1.4);
};

// 2) FACE À FACE : deux coups de pistolet, Barbe Noire touché… mais il tient debout
SH.c5_face = (t, lt) => {
  const F = FTm(), a = F.fc[0], P1 = F.p1 - a, P2 = P1 + 0.35, ST = Math.max(F.stand - a, P2 + 1.0);
  const LK = [K0L({ hx: 140, fF: [260, FLOOR], fB: [30, FLOOR] }), { t: 0.7, hx: 230, fF: [350, FLOOR], fB: [120, FLOOR] },
    { t: Math.max(0.8, P2 - 0.9), pistol: true, aR: GUARD, sw: -0.55 }, { t: Math.max(0.9, P2 - 0.35), aR: AIM, sw: 0.0 },
    { t: P2, aR: AIM, sw: 0.0 }, { t: P2 + 0.07, aR: KICK, sw: -0.55, lean: -0.08 }, { t: P2 + 0.5, aR: AIM, sw: -0.05, lean: 0.03 }];
  const RK = [K0R({ hx: 900, fF: [780, FLOOR], fB: [1010, FLOOR] }), { t: 0.7, hx: 800, fF: [680, FLOOR], fB: [910, FLOOR] },
    { t: Math.max(0.8, P1 - 0.8), pistol: true, aR: GUARD, sw: -0.55 }, { t: Math.max(0.9, P1 - 0.3), aR: AIM, sw: 0.0 },
    { t: P1, aR: AIM, sw: 0.0 }, { t: P1 + 0.07, aR: KICK, sw: -0.55, lean: -0.05 },
    { t: P2 + 0.04, hx: 800, lean: 0.05, mood: 'angry' }, { t: P2 + 0.16, hx: 860, hy: 1352, lean: -0.32, mood: 'shock', fF: [730, FLOOR], fB: [930, FLOOR], aR: [150, 40, 240, 100], sw: 0.6 },
    { t: ST - 0.2, hx: 850, lean: -0.22 }, { t: ST + 0.25, hx: 810, hy: 1338, lean: 0.12, mood: 'happy', m: 0.6, fF: [690, FLOOR], fB: [920, FLOOR], aR: [150, -125, 180, -280], sw: -1.4 }];
  const z = lt < P1 - 0.2 ? 1.04 + 0.02 * lt : 1.14;
  ocDuel(t, lt, LK, RK, [P1, P2], { raw: true, z, cy: 560, cx: 960, shake: 18, melee: true,
    after: (S) => {
      [[P1, 'R', S.C], [P2, 'L', S.B]].forEach(([p, side, st]) => { const q = muzzle(st, side); abFlash(q[0], q[1], lt, p, 0.9); abSmoke(q[0], q[1], lt, p, 0.8, side === 'L' ? 1 : -1); });
      if (lt > P2 && lt < P2 + 0.3) { const q = fencerMap(S.C, 0.82, true, [0, 60]); abSpark(q[0], q[1], lt, P2 + 0.03, 0.8); }
    } });
  scr(); if (lt > ST) stampL(t, a + ST, 1320, 900, 'IL TIENT DEBOUT !', 640);
};

// 3) LES SABRES : échanges rapides, le sabre de Maynard frappe la cartouchière et se tord, Barbe Noire lève le sien
const BEND_L = [K0L({ m: 0.5 }), { t: 0.22, aR: [60, -30, 30, -80], sw: -0.4, lean: -0.06 },
  { t: 0.45, hx: 300, hy: 1372, lean: 0.24, fF: [460, FLOOR], fB: [160, FLOOR], aR: [190, 0, 320, -20], sw: -0.12, m: 0 },
  { t: 0.95, hx: 285, hy: 1352, lean: 0.1, mood: 'shock', aR: [170, 20, 280, 20] }];
const BEND_R = [K0R({ hx: 770, fF: [650, FLOOR], fB: [880, FLOOR] }), { t: 0.45, hx: 770, lean: 0.05 }, { t: 0.56, hx: 795, lean: -0.1 }, { t: 1.0, hx: 778, lean: 0.02, mood: 'happy' }];
const RAISE_L = [K0L({ hx: 285, hy: 1352, lean: 0.1, fF: [400, FLOOR], fB: [160, FLOOR], aR: [170, 20, 280, 20], sw: 0.25, mood: 'shock', bent: 125 }),
  { t: 0.5, hx: 225, hy: 1345, lean: -0.16, fF: [345, FLOOR], fB: [100, FLOOR], aR: [150, 40, 230, 80], aL: [-140, -60, -190, -170], sw: 0.35 }];
const RAISE_R = [K0R({ hx: 778, lean: 0.02, mood: 'angry', m: 0.3, fF: [655, FLOOR], fB: [885, FLOOR] }),
  { t: 0.35, aR: [140, -125, 150, -300], aL: [-140, -60, -180, -150], sw: -1.55, lean: -0.12, hy: 1322, m: 0.8 },
  { t: 3.0, aR: [140, -130, 145, -312], sw: -1.62, lean: -0.15 }];
function beltPt(C) { return fencerMap(C, 0.82, true, [10, 140]); }
function aimBelt(B, C) { const h = fencerMap(B, 0.8, false, [B.aR[2], B.aR[3]]), q = beltPt(C); B.sw = Math.atan2(q[1] - h[1], q[0] - h[0]) - B.lean; return Math.hypot(q[0] - h[0], q[1] - h[1]) / 0.8; }
SH.c5_swords = (t, lt) => {
  const F = FTm();
  if (t < F.tb) return playPlan(t, F.swPlan, { smoke: true });
  if (t < F.lift - 0.15) { // le coup dans la cartouchière
    const u = t - F.tb;
    ocDuel(t, u, BEND_L, BEND_R, [], { raw: true, z: 1.25, cx: 540 + DX, cy: 520, melee: false,
      mod: S => { const d = aimBelt(S.B, S.C); if (u >= 0.45) S.B.bent = Math.min(160, d); },
      after: (S) => { const q = beltPt(S.C); abSpark(q[0], q[1], u, 0.45, 1.1); } });
    if (u < 1 / 30) { scr(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1920, 1080); }
    scr(); abTitle('TCHING !', '#ffffff', 700, 200, 100, u, 0.45, 0.9); nameTag('LE SABRE SE TORD !', 960, 960, t, F.tb + 0.6, '#FFD93B', 54);
    if (u > 0.5) { const q = beltPt(interpTrack(BEND_R, u)), sx = (q[0] + DX - 540 - DX) * 1.25 + 960, sy = (q[1] + DY - 520) * 1.25 + 540; arrowTag('LA CARTOUCHIÈRE', sx, sy, t, F.tb + 0.5); }
    return;
  }
  const u = t - (F.lift - 0.15); // Barbe Noire lève son sabre
  ocDuel(t, u, RAISE_L, RAISE_R, [], { raw: true, z: 1.08 + 0.04 * u, cx: 520 + DX, cy: 500, melee: true });
  if (u < 1 / 30) { scr(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1920, 1080); }
};

// 4) LE MARIN ÉCOSSAIS : il surgit derrière Barbe Noire et frappe
SH.c5_high = (t, lt) => {
  const F = FTm(), a = F.hi[0], C0 = F.cut - a;
  const RK = [{ ...K0R({ hx: 778, fF: [655, FLOOR], fB: [885, FLOOR] }), aR: [140, -130, 145, -312], aL: [-140, -60, -180, -150], sw: -1.62, lean: -0.15, hy: 1322, m: 0.8 },
    { t: Math.max(0.1, C0), lean: -0.15, mood: 'angry' }, { t: C0 + 0.12, lean: 0.15, hx: 760, mood: 'shock', m: 0, aR: [140, -110, 170, -250], sw: -1.2 },
    { t: C0 + 1.2, lean: 0.05, hx: 765, aR: [150, -60, 220, -150], sw: -0.9 }];
  const LK = [{ ...RAISE_L[1], t: 0, sw: 0.35, mood: 'shock', bent: 125, hx: 225, hy: 1345, lean: -0.16, fF: [345, FLOOR], fB: [100, FLOOR], aR: [150, 40, 230, 80], aL: [-140, -60, -190, -170], m: 0 }];
  const runK = clamp((lt) / Math.max(0.3, C0 - 0.1), 0, 1), sx = lerp(2200, 1430, ease(runK));
  ocDuel(t, lt, LK, RK, [], { raw: true, z: 1.12, cx: 1000, cy: 520, melee: false, shake: 20,
    before: () => sailor(t, sx, 905 - 265 * 1.3, 1.3, { tam: true, flip: true, fight: true }),   // le marin, derrière Barbe Noire
    after: (S) => {
      if (lt > C0 && lt < C0 + 0.3) { const n = fencerMap(S.C, 0.82, true, [0, -60]), k = (lt - C0) / 0.3; ctx.save(); ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(n[0], n[1], 120, -0.4 - k * 0.6, 0.9); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16; ctx.stroke(); ctx.restore(); abSpark(n[0], n[1], lt, C0, 1.0); }
    } });
  scr(); nameTag('UN MARIN ÉCOSSAIS', 1500, 140, t, wordT('l74', /^écossais/, 1), '#ffffff', 50);
  if (lt > C0 && lt < C0 + 0.1) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(0, 0, 1920, 1080); }
};

// 5) LE GÉANT CONTINUE DE SE BATTRE… puis s'écroule en armant un pistolet
SH.c5_fall = (t, lt) => {
  const F = FTm();
  if (t < F.f0) { // c'est le marin écossais (et les autres) qui continuent le combat ; Maynard, sabre tordu, recule
    playPlan(t, F.faPlan, { smoke: true, whoL: 'scot', meleeList: [[270, 0.6, 2, 0.9], [1650, 0.6, 0, 2.3]] });
    if (t - F.fa[0] < 2.2) { scr(); nameTag('LE MARIN ÉCOSSAIS', 520, 140, t, F.fa[0] + 0.1, '#ffffff', 44); }
    return;
  }
  const u = clamp((t - F.f0) / 0.9, 0, 1);
  cam(1.02, 960, 540, ...shake(t, F.f0 + 0.9, 20, 0.5)); deckL(t, { mood: 'dawn', ropes: false });
  ocMelee(t, [[270, 0.6, 2, 1.1]]);
  ctx.save(); ctx.translate(DX, DY); ocFencer(t, 'L', 'maynard', interpTrack([K0L({ hx: 200, fF: [320, FLOOR], fB: [90, FLOOR], mood: 'shock', aR: [150, 40, 230, 80], sw: 0.35, bent: 125 })], 0), []); ctx.restore();
  ctx.save(); ctx.translate(1060, 905); ctx.rotate(ease(u) * 1.42);
  drawNPC(t, 'teach', { x: 0, y: -566 * 0.86, s: 0.86, m: 0, mood: u > 0.5 ? 'shock' : 'angry', arms: ARMS.pistol, still: u > 0, flip: true });
  ctx.save(); ctx.translate(0, -566 * 0.86); ctx.scale(-0.86, 0.86); pistol(290 - 10, -20, -0.15 - 0.3 * Math.sin(Math.min(1, lt * 2) * Math.PI), 1); ctx.restore();
  ctx.restore();
  if (u > 0.2) hatFloat(lerp(1150, 1650, ease((u - 0.2) / 0.8)), 860, 0.5, (u - 0.2) * 6);
  if (t - F.f0 < 1 / 30) { scr(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, 1920, 1080); }
};

// étiquette avec flèche pointant un objet (coordonnées écran)
function arrowTag(txt, x, y, t, t0) {
  const k = clamp((t - t0) / 0.2, 0, 1); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; const lx = x + 170, ly = y + 170;
  line(lx - 40, ly - 40, x + 30, y + 30, '#FFD93B', 9); poly([[x + 12, y + 12], [x + 52, y + 22], [x + 22, y + 52]], '#FFD93B');
  ctx.restore(); nameTag(txt, lx + 120, ly + 10, t, t0, '#FFD93B', 44);
}
