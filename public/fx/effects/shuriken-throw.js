/* ASSET BOOK · weapons / shuriken-throw
   Spinning star thrown from a random 360° direction. */
(function () {
  'use strict';

  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  window.EffectLab.register('shuriken-throw', function (w, h, fx) {
    var rnd = fx.rng(7077);

    var sparks = [];
    for (var i = 0; i < 20; i++) {
      sparks.push({
        ang: rnd() * Math.PI * 2,
        v: 26 + rnd() * 56,
        len: 3 + rnd() * 7,
        width: 0.6 + rnd() * 1.0,
        life: 0.3 + rnd() * 0.3
      });
    }

    function star4(ctx, x, y, rot, r, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      fx.star(ctx, 0, 0, 4, r, r * 0.32, 0, '#cfe8f2', 0.95 * alpha);
      fx.star(ctx, 0, 0, 4, r * 0.62, r * 0.2, 0.4, '#8fbfd0', 0.85 * alpha);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = fx.rgba('#0a0d12', 0.9 * alpha);
      ctx.fill();
      ctx.restore();
    }

    return {
      draw: function (ctx, t, time, cycle, rep) {
        var tx = w * 0.56, ty = h * 0.5;
        var dir = hash((cycle || 0) * 173 + (rep || 0) * 41 + 11) * Math.PI * 2;
        var dist = 280;
        var sx = tx - Math.cos(dir) * dist;
        var sy = ty - Math.sin(dir) * dist;

        var prog = fx.ease.outCubic(fx.clamp01(t / 0.52));
        var x = sx + (tx - sx) * prog;
        var y = sy + (ty - sy) * prog;
        var spin = t * 26;

        for (var g = 3; g >= 1; g--) {
          var gp = Math.max(0, prog - g * 0.055);
          star4(ctx, sx + (tx - sx) * gp, sy + (ty - sy) * gp, spin - g * 0.5, 11, 0.14 * (4 - g) / 3);
        }
        star4(ctx, x, y, spin, 12, 1);

        fx.streak(ctx, x - Math.cos(dir) * 46, y - Math.sin(dir) * 46, x, y, 2, 7, '#d8f4ff', 0.4, 1);

        var hit = fx.clamp01((t - 0.54) / 0.28);
        if (hit > 0 && hit < 1) {
          var burst = 1 - fx.ease.outQuad(hit);
          fx.glow(ctx, tx, ty, 28 * burst + 4, '#cdefff', 0.8 * burst);
          fx.shine(ctx, tx, ty, 22 * burst, 1.7, '#ffffff', 0.85 * burst, dir);
          fx.ring(ctx, tx, ty, 4 + 30 * fx.ease.outQuint(hit), 2.2 * (1 - hit), '#d8f4ff', 0.7 * (1 - hit));
          for (var i = 0; i < sparks.length; i++) {
            var s = sparks[i];
            var age = fx.clamp01((t - 0.56) / s.life);
            if (age <= 0 || age >= 1) continue;
            var d = s.v * age;
            fx.spark(ctx, tx + Math.cos(s.ang) * d, ty + Math.sin(s.ang) * d + 20 * age * age,
              tx + Math.cos(s.ang) * (d + s.len), ty + Math.sin(s.ang) * (d + s.len) + 20 * age * age,
              s.width * (1 - age), '#e8fbff', (1 - age) * (1 - age));
          }
        }

        if (t > 0.6) {
          var stay = 1 - fx.ease.inQuad(fx.clamp01((t - 0.86) / 0.14));
          if (stay > 0) star4(ctx, tx, ty, spin + 1, 11, 0.8 * stay);
        }
      }
    };
  });
})();
