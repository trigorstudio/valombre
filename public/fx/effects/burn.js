/* ASSET BOOK · status / burn
   Flames float in the air as if a body were burning behind them. */
(function () {
  'use strict';

  window.EffectLab.register('burn', function (w, h, fx) {
    var cx = w * 0.5;
    var cy = h * 0.52;
    var rnd = fx.rng(7741);

    // fixed flame clusters hugging an invisible body (torso, shoulders, head)
    var flames = [
      { x: -26, y: -2, h: 24, w: 4.6, ph: 0.4 },
      { x: -16, y: -16, h: 38, w: 5.8, ph: 1.7 },
      { x: -5, y: -22, h: 48, w: 7.0, ph: 2.6 },
      { x: 7, y: -18, h: 42, w: 6.4, ph: 3.4 },
      { x: 18, y: -8, h: 32, w: 5.2, ph: 4.2 },
      { x: 27, y: 2, h: 22, w: 4.2, ph: 5.1 },
      { x: -20, y: 22, h: 18, w: 3.8, ph: 0.9 },
      { x: 21, y: 24, h: 17, w: 3.6, ph: 2.1 },
      { x: -3, y: 30, h: 22, w: 4.4, ph: 3.8 }
    ];

    var embers = [];
    for (var i = 0; i < 24; i++) {
      embers.push({
        x: (rnd() - 0.5) * 56,
        y0: (rnd() - 0.5) * 54,
        rise: 18 + rnd() * 40,
        sway: 2 + rnd() * 7,
        phase: rnd() * 6,
        size: 0.8 + rnd() * 1.7,
        speed: rnd() < 0.5 ? 1 : 2
      });
    }

    function tongue(ctx, x, baseY, hgt, wid, t, a) {
      var flick = 0.8 + 0.2 * Math.sin(t * Math.PI * 4 + x * 0.4);
      var sway = Math.sin(t * Math.PI * 2 + x * 0.2) * wid * 0.45;
      ctx.beginPath();
      ctx.moveTo(x - wid, baseY);
      ctx.quadraticCurveTo(x - wid * 0.85, baseY - hgt * 0.5, x + sway, baseY - hgt * flick);
      ctx.quadraticCurveTo(x + wid * 0.85, baseY - hgt * 0.45, x + wid, baseY);
      ctx.closePath();
      ctx.fillStyle = fx.rgba('#ff6a1e', 0.4 * a);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - wid * 0.4, baseY);
      ctx.quadraticCurveTo(x - wid * 0.3, baseY - hgt * 0.45, x + sway * 0.6, baseY - hgt * 0.68 * flick);
      ctx.quadraticCurveTo(x + wid * 0.35, baseY - hgt * 0.4, x + wid * 0.4, baseY);
      ctx.closePath();
      ctx.fillStyle = fx.rgba('#ffc46a', 0.68 * a);
      ctx.fill();
      fx.glow(ctx, x, baseY - hgt * 0.25, wid * 3.4, '#ff8a3c', 0.14 * a);
    }

    function body(ctx, t, a, grow) {
      for (var i = 0; i < flames.length; i++) {
        var f = flames[i];
        var fl = 0.85 + 0.15 * Math.sin(t * Math.PI * 4 + f.ph);
        var x = cx + f.x + Math.sin(t * Math.PI * 2 + f.ph) * 1.6;
        var y = cy + f.y;
        tongue(ctx, x, y, f.h * grow * fl, f.w * grow, t + f.ph, a);
      }
    }

    function emberField(ctx, t, a, grow) {
      for (var i = 0; i < embers.length; i++) {
        var e = embers[i];
        var age = (t * e.speed + e.phase) % 1;
        var x = cx + e.x + Math.sin(age * 6 + e.phase) * e.sway;
        var y = cy + e.y0 - e.rise * age;
        fx.blob(ctx, x, y, e.size * 2, '#ff8a3c', 0.18 * (1 - age) * a * grow);
        fx.blob(ctx, x, y, e.size * 0.8, '#ffe0a8', 0.85 * (1 - age) * a * grow);
      }
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        fx.glow(ctx, cx, cy, 64 * e, '#ff7a2a', 0.24 * e);
        body(ctx, 0.2, e, e);
        emberField(ctx, 0, e, e);
        fx.shine(ctx, cx, cy, 30 * e, 2 * e, '#ffd9a0', 0.4 * e, -0.4);
      },
      loop: function (ctx, t) {
        fx.glow(ctx, cx, cy, 66, '#ff7a2a', 0.2);
        body(ctx, t, 1, 1);
        emberField(ctx, t, 1, 1);
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        fx.glow(ctx, cx, cy - 10 * t, 54 * a + 4, '#ff7a2a', 0.16 * a);
        body(ctx, t * 0.5, a, 1 - 0.4 * t);
        emberField(ctx, t * 0.4, a * 0.7, 1 - 0.3 * t);
        for (var s = 0; s < 4; s++) {
          var dx = (s - 1.5) * 11;
          fx.blob(ctx, cx + dx, cy - 26 - t * 36 - s * 6, 4 + t * 7, '#5a5560', 0.1 * t * a);
        }
      }
    };
  });
})();
