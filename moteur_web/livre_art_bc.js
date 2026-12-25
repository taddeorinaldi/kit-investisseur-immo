// dessins du livre : « D'où vient le mot boucanier ? »
ART.main = () => { const t = 3.2;
  abCam(540, 1100, 0.8); campScene(t, {});
  wildBull(t, 1010, 1350, 0.42, 0, true);
  boucan(t, 790, 1600, 0.95, { smoke: 1.2 });
  bob(99, 300, 1170, 0.95, HOLD, 'happy', { coco: false });
  const [hx, hy] = HAND(300, 1170, 0.95, HOLD); meatStick(t, hx + 66, hy + 5, 0.95, -0.08, 1);
  smoke(t, 790, 1440, 1.0, 6, 0.45);
  drawCocoTalk(t, 850, 1130, 0.6, 0.7); tears(t, 885, 1080, 0.6);
};
ART.coco = () => { abCam(-10, -80, 1.45); drawCocoTalk(3.2, 0, 0, 0.8, 0.7); tears(3.2, 45, -60, 0.8); };
ART.bob = () => { abCam(0, -150, 1.5); bob(99, 0, 0, 0.9, EXPLAIN, 'smug', { coco: false }); };
// couverture (partie avant, fond perdu à droite, en haut et en bas)
ART.cover = () => { const t = 1.3;
  abCam(540, 1010, 0.78); campScene(t, { ship: 'jolly', shipX: 660, shipS: 0.42, noPalms: true });
  palm(-80, 1420, t, 1.15); palm(1180, 1430, t, 1.1, true);
  bob(99, 470, 1210, 1.25, EXPLAIN, 'happy', { coco: false });
  drawCocoTalk(t, 900, 1050, 0.75, 0.75);
  qmarks(t, 860, 780, 0.9);
};
