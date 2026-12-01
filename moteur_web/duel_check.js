// Diagnostic du duel : contact lame/lame et lame/corps, image par image
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, 'abordage.html'));
  const res = await p.evaluate(() => { initDuel();
    const segD = (p1, p2, q1, q2) => { // distance entre deux segments (échantillonnée)
      let m = 1e9; for (let i = 0; i <= 20; i++) { const a = [p1[0] + (p2[0] - p1[0]) * i / 20, p1[1] + (p2[1] - p1[1]) * i / 20];
        for (let j = 0; j <= 20; j++) { const c = [q1[0] + (q2[0] - q1[0]) * j / 20, q1[1] + (q2[1] - q1[1]) * j / 20]; m = Math.min(m, Math.hypot(a[0] - c[0], a[1] - c[1])); } } return m; };
    const inPoly = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) c = !c; } return c; };
    const body = (st, who) => { const bob = who === 'bob', s = bob ? 0.8 : 0.82, f = !bob;
      const coat = (bob ? [[-64, -42], [64, -42], [120, 360], [-120, 360]] : [[-60, -40], [60, -40], [105, 340], [-105, 340]]).map(q => fencerMap(st, s, f, q));
      const head = fencerMap(st, s, f, bob ? [0, -150] : [0, -140]), hr = (bob ? 110 : 95) * s; return { coat, head, hr }; };
    const hits = (st, who, opp, oppWho) => { const s = who === 'bob' ? 0.8 : 0.82, f = who !== 'bob'; const B = body(opp, oppWho); let worst = 0;
      for (let k = 3; k <= 10; k++) { const q = bladePoint(st, s, f, k / 10); if (inPoly(q, B.coat) || Math.hypot(q[0] - B.head[0], q[1] - B.head[1]) < B.hr) worst = k / 10; } return worst; };
    const shots = { duel1: [BOB_KEYS, CAP_KEYS, 1.4], bind: [BIND_BOB, BIND_CAP, 0.9], duck: [DUCK_BOB, DUCK_CAP, 1.0], final: [FIN_BOB, FIN_CAP, 1.2] };
    const out = {};
    for (const [n, [bk, ck, d]] of Object.entries(shots)) {
      out[n] = [];
      for (let lt = 0; lt <= d + 1e-6; lt += 1 / 30) {
        const S = duelStates(bk, ck, lt), B = S.B, C = S.C;
        const bh = bladePoint(B, 0.8, false, 0), bt = bladePoint(B, 0.8, false, 1.02), ch = bladePoint(C, 0.82, true, 0), ct = bladePoint(C, 0.82, true, 1.02);
        out[n].push([+lt.toFixed(2), Math.round(segD(bh, bt, ch, ct)), hits(B, 'bob', C, 'cap'), C.armed === false ? -1 : hits(C, 'cap', B, 'bob')]);
      }
    }
    return out;
  });
  for (const [n, rows] of Object.entries(res)) {
    console.log('==', n, '(t, distance lames px, lame de Bob dans le capitaine, lame du capitaine dans Bob)');
    console.log(rows.filter((r, i) => i % 2 === 0 || r[2] || r[3] > 0).map(r => `${r[0]}:${r[1]}${r[2] ? ' B→C' + r[2] : ''}${r[3] > 0 ? ' C→B' + r[3] : ''}`).join('  '));
  }
  await b.close();
})();
