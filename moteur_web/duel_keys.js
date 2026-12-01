
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, 'abordage.html'));
  const r = await p.evaluate(() => { initDuel(); const o = []; const sets = { duel1: [BOB_KEYS, CAP_KEYS, [0.62, 1.02]], bind: [BIND_BOB, BIND_CAP, [0.0, 0.3, 0.55]], duck: [DUCK_BOB, DUCK_CAP, [0.68]], final: [FIN_BOB, FIN_CAP, [0.42, 0.62]] };
    for (const [n, [bk, ck, ts]] of Object.entries(sets)) for (const t of ts) { const raw = { B: interpTrack(bk, t), C: interpTrack(ck, t) }, S = duelStates(bk, ck, t);
      let m = 1e9; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) { const a = bladePoint(S.B, 0.8, false, i / 20), c = bladePoint(S.C, 0.82, true, j / 20); m = Math.min(m, Math.hypot(a[0] - c[0], a[1] - c[1])); }
      o.push(`${n}@${t}: contact ${Math.round(m)}px  déviation Bob ${(raw.B.sw - S.B.sw).toFixed(2)} cap ${(raw.C.sw - S.C.sw).toFixed(2)}`); }
    return o; }); console.log(r.join('\n')); await b.close(); })();
