// ================= Livre « Les énigmes du Capitaine Bob » : dessins en haute définition pour l'impression =================
// Chargé après engine.js. Le dessin se fait en coordonnées « vidéo » (≈ 1080 de large) puis tout est multiplié par K.
window.KK = 1; window.LW = 1080; window.LH = 1920;
(function () {
  const P = CanvasRenderingContext2D.prototype, st = P.setTransform;
  P.setTransform = function (a, b, c, d, e, f) { const K = window.KK; if (typeof a === 'object') return st.call(this, a.a * K, a.b * K, a.c * K, a.d * K, a.e * K, a.f * K); return st.call(this, a * K, b * K, c * K, d * K, e * K, f * K); };
  P.resetTransform = function () { st.call(this, window.KK, 0, 0, window.KK, 0, 0); };
})();
window.abCam = function (cx, cy, z, sx = 0, sy = 0) { ctx.setTransform(z, 0, 0, z, LW / 2 - cx * z + sx, LH / 2 - cy * z + sy); };
window.ART = {};
// pw × ph pixels (300 DPI), largeur logique lw ; fond transparent si l'art ne peint pas tout
window.renderArt = function (name, pw, ph, lw) {
  cv.width = pw; cv.height = ph; window.KK = pw / lw; window.LW = lw; window.LH = ph / window.KK;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, LW, LH);
  ctx.save(); ART[name](); ctx.restore();
  return cv.toDataURL('image/png');
};
