/* ASSET BOOK · chaos / wild-surge
   Three unstable energy columns erupting in sequence. */
(function () {
  'use strict';

  window.EffectLab.register('wild-surge', function (w, h, fx) {
    var ground = h * 0.86;
    var cols = [
      { x: w * 0.22, delay: 0.05, seed: 311 },
      { x: w * 0.5, delay: 0.3, seed: 573 },
      { x: w * 0.78, delay: 0.55, seed: 859 }
    ];
    var rnd = fx.rng(1912);

    var sparks = [];
    for (var i = 0; i < 42; i++) {
      var col = Math.floor(rnd() * 3);
      sparks.push({
        col: col,
        ang: -Math.PI / 2 + (rnd() - 0.5) * 2.4,
        v: 40 + rnd() * 100,
        len: 3 + rnd() * 8,
        width: 0.6 + rnd() * 1.2,
        life: 0.35 + rnd() * 0.35,
        teal: rnd() < 0.4
      });
    }

    return {
      draw: function (ctx, t) {
        for (var c = 0; c < cols.length; c++) {
          var col = cols[c];
          var local = fx.clamp01((t - col.delay) / 0.45);
          if (local <= 0) continue;
          var fade = 1 - fx.ease.inQuad(local);
          var flick = 0.6 + 0.4 * Math.sin(t * 120 + c);
          var top = ground - (140 + c * 10) * fx.ease.outExpo(local);
          var x = col.x;

          // column glow
          fx.glow(ctx, x, ground - 40, 30, '#ff3d7f', 0.22 * fade);
          // main bolt
          fx.bolt(ctx, x, ground, x, top, col.seed, 9, 16, '#ff3d7f', 8, 0.25 * fade * flick, 1);
          fx.bolt(ctx, x, ground, x, top, col.seed, 9, 16, '#ffd0e0', 3.2, 0.7 * fade, 1);
          fx.bolt(ctx, x, ground, x, top, col.seed, 9, 16, '#ffffff', 1.2, 0.9 * fade * flick, 1);
          // side arcs
          for (var b = 0; b < 3; b++) {
            var by = ground - 30 - b * 28;
            fx.bolt(ctx, x, by, x + (b % 2 ? 26 : -26) * flick, by - 16,
              col.seed + b, 5, 6, '#9dffb0', 1.6, 0.35 * fade);
          }

          // ground ring
          fx.ring(ctx, x, ground, 6 + 34 * fx.ease.outQuint(local), 2.4 * (1 - local), '#ff8ab8', 0.5 * (1 - local));
          // sparks
          for (var i = 0; i < sparks.length; i++) {
            var s = sparks[i];
            if (s.col !== c) continue;
            var age = fx.clamp01((t - col.delay - 0.05) / s.life);
            if (age <= 0 || age >= 1) continue;
            var d = s.v * age;
            var sx = x + Math.cos(s.ang) * d;
            var sy = ground - 10 + Math.sin(s.ang) * d + 90 * age * age;
            fx.spark(ctx, sx, sy, sx + Math.cos(s.ang) * s.len, sy + Math.sin(s.ang) * s.len,
              s.width, s.teal ? '#baffc8' : '#ffb0cc', (1 - age) * (1 - age) * fade);
          }
        }
      }
    };
  });
})();
