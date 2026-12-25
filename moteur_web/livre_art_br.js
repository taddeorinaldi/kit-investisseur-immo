// dessins du livre : « Pourquoi dit-on tirer à boulets rouges ? »
ART.main = () => { const t = 2.0;
  abCam(540, 1150, 0.8); fortScene(t, { shipX: 610, shipS: 0.75, fire: 1, wallY: 1500 });
  bigCannon(t, 60, 1480, 0.8, -0.15, -99);
  furnace(t, 900, 1660, 0.72, 1);
  bob(99, 380, 1230, 0.9, HOLD, 'happy', { coco: false });
  const [hx, hy] = HAND(380, 1230, 0.9, HOLD); tongs(hx - 18, hy + 9, 0.02, 0.9); redBall(hx + 180, hy + 14, 50, t, 1);
  smokeFeathers(t, 960, 1260, 0.55); drawCocoTalk(t, 960, 1330, 0.55, 0.7);
};
ART.coco = () => { abCam(-10, -90, 1.45); smokeFeathers(2.0, 0, -100, 0.8); drawCocoTalk(2.0, 0, 0, 0.8, 0.7); };
ART.bob = () => { abCam(0, -150, 1.5); bob(99, 0, 0, 0.9, EXPLAIN, 'smug', { coco: false }); };
