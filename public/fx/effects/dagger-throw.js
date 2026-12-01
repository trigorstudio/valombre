/* ASSET BOOK · weapons / dagger-throw
   Spinning knife thrown from a random 360° direction toward the target. */
(function () {
  'use strict';

  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  window.EffectLab.register('dagger-throw', function (w, h, fx) {
    var rnd = fx.rng(3011);

    var sparks = [];
    for (var i = 0; i < 16; i++) {
      sparks.push({
        ang: rnd() * Math.PI * 2,
        v: 24 + rnd() * 52,
        len: 3 + rnd() * 6,
        width: 0.7 + rnd() * 1.1,
        life: 0.28 + rnd() * 0.3
      });
    }

    function knife(ctx, x, y, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      fx.poly(ctx, [[-2, -2.2], [15, -3], [23, 0], [15, 3], [-2, 2.2]], '#dfe9f5', 0.95 * alpha);
      fx.poly(ctx, [[3, -1.8], [15, -2.1], [20, 0], [15, 1.4]], '#ffffff', 0.85 * alpha);
      ctx.fillStyle = fx.rgba('#4a3424', 0.95 * alpha);
      ctx.fillRect(-11, -2.6, 9, 5.2);
      ctx.fillStyle = fx.rgba('#a8823f', 0.9 * alpha);
      ctx.fillRect(-13.5, -1.4, 3, 2.8);
      ctx.restore();
    }

    return {
      draw: function (ctx, t, time, cycle, rep) {
        var tx = w * 0.6, ty = h * 0.46;
        var dir = hash((cycle || 0) * 131 + (rep || 0) * 29 + 7) * Math.PI * 2;
        var dist = 260;
        var sx = tx - Math.cos(dir) * dist;
        var sy = ty - Math.sin(dir) * dist;
        var baseAng = dir;

        var prog = fx.ease.outCubic(fx.clamp01(t / 0.55));
        var x = sx + (tx - sx) * prog;
        var y = sy + (ty - sy) * prog;
        var rot = baseAng + (1 - prog) * 2.4 + Math.sin(t * 30) * 0.06;

        for (var g = 4; g >= 1; g--) {
          var gp = Math.max(0, prog - g * 0.05);
          knife(ctx, sx + (tx - sx) * gp, sy + (ty - sy) * gp, rot, 0.10 * (5 - g) / 4);
        }
        knife(ctx, x, y, rot, 1);

        var hit = fx.clamp01((t - 0.58) / 0.24);
        if (hit > 0 && hit < 1) {
          var burst = 1 - fx.ease.outQuad(hit);
          fx.glow(ctx, tx, ty, 30 * burst + 4, '#ffd9a0', 0.8 * burst);
          fx.shine(ctx, tx, ty, 20 * burst, 1.6, '#ffffff', 0.85 * burst, baseAng);
          fx.ring(ctx, tx, ty, 4 + 26 * fx.ease.outQuint(hit), 2 * (1 - hit), '#ffe3b0', 0.7 * (1 - hit));
          for (var i = 0; i < sparks.length; i++) {
            var s = sparks[i];
            var age = fx.clamp01((t - 0.6) / s.life);
            if (age <= 0 || age >= 1) continue;
            var d = s.v * age;
            fx.spark(ctx, tx + Math.cos(s.ang) * d, ty + Math.sin(s.ang) * d + 18 * age * age,
              tx + Math.cos(s.ang) * (d + s.len), ty + Math.sin(s.ang) * (d + s.len) + 18 * age * age,
              s.width * (1 - age), '#ffe8c0', (1 - age) * (1 - age));
          }
        }

        if (t > 0.62) {
          var stay = 1 - fx.ease.inQuad(fx.clamp01((t - 0.82) / 0.18));
          if (stay > 0) knife(ctx, tx, ty, baseAng, 0.9 * stay);
        }
      }
    };
  });
})();
