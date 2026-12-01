/* ASSET BOOK · dark / shadow-bolt
   Wobbling shadow projectile with a violet wisp trail. */
(function () {
  'use strict';

  window.EffectLab.register('shadow-bolt', function (w, h, fx) {
    var sx = w * 0.1, sy = h * 0.72;
    var ex = w * 0.68, ey = h * 0.45;
    var rnd = fx.rng(6611);

    var sparks = [];
    for (var i = 0; i < 20; i++) {
      sparks.push({
        ang: rnd() * Math.PI * 2,
        v: 26 + rnd() * 60,
        len: 3 + rnd() * 7,
        width: 0.7 + rnd() * 1.1,
        life: 0.3 + rnd() * 0.3
      });
    }

    var wisps = [];
    for (var w2 = 0; w2 < 5; w2++) {
      wisps.push({ phase: rnd() * 6, amp: 6 + rnd() * 10, size: 3 + rnd() * 4, spin: (rnd() - 0.5) * 2 });
    }

    function pathAt(p) {
      return {
        x: sx + (ex - sx) * p + Math.sin(p * 12) * 5,
        y: sy + (ey - sy) * p + Math.cos(p * 9) * 7
      };
    }

    return {
      draw: function (ctx, t) {
        var prog = fx.ease.outCubic(fx.clamp01(t / 0.52));
        var pos = pathAt(prog);

        // trail
        for (var g = 12; g >= 1; g--) {
          var p = Math.max(0, prog - g * 0.022);
          var q = pathAt(p);
          var a = (1 - g / 13) * 0.5;
          fx.blob(ctx, q.x, q.y, 8 - g * 0.4, '#5a2ab0', a * 0.5);
          fx.blob(ctx, q.x, q.y, 3.2 - g * 0.15, '#c8a8ff', a * 0.6);
        }

        // orb + tendrils
        fx.glow(ctx, pos.x, pos.y, 24, '#7a3cff', 0.5);
        fx.blob(ctx, pos.x, pos.y, 10, '#2a0f4a', 0.85);
        fx.blob(ctx, pos.x, pos.y, 4.5, '#ffe8ff', 0.95);
        for (var k = 0; k < wisps.length; k++) {
          var wi = wisps[k];
          var ang = t * 8 * wi.spin + wi.phase;
          fx.bolt(ctx, pos.x, pos.y,
            pos.x + Math.cos(ang) * (12 + wi.size), pos.y + Math.sin(ang) * (12 + wi.size),
            500 + k, 5, 4, '#b98cff', 2, 0.4);
        }

        // impact
        var hit = fx.clamp01((t - 0.52) / 0.3);
        if (hit > 0 && hit < 1) {
          var burst = 1 - fx.ease.outQuad(hit);
          fx.glow(ctx, ex, ey, 36 * burst + 5, '#8a4bff', 0.75 * burst);
          fx.blob(ctx, ex, ey, 6 + 6 * burst, '#e8d8ff', 0.8 * burst);
          fx.shine(ctx, ex, ey, 22 * burst, 1.6, '#f2e8ff', 0.8 * burst, 0.4);
          fx.ring(ctx, ex, ey, 4 + 40 * fx.ease.outQuint(hit), 2.4 * (1 - hit), '#b98cff', 0.6 * (1 - hit));
          for (var b = 0; b < 3; b++) {
            var ba = b * 2.1 + 0.4;
            fx.bolt(ctx, ex, ey, ex + Math.cos(ba) * 26 * burst, ey + Math.sin(ba) * 26 * burst,
              900 + b, 5, 5, '#8a4bff', 2.4, 0.5 * burst);
          }
          for (var i = 0; i < sparks.length; i++) {
            var s = sparks[i];
            var age = fx.clamp01((t - 0.54) / s.life);
            if (age <= 0 || age >= 1) continue;
            var d = s.v * age;
            fx.spark(ctx, ex + Math.cos(s.ang) * d, ey + Math.sin(s.ang) * d,
              ex + Math.cos(s.ang) * (d + s.len), ey + Math.sin(s.ang) * (d + s.len),
              s.width * (1 - age), '#d8bcff', (1 - age) * (1 - age));
          }
        }
      }
    };
  });
})();
