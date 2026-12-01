/* ASSET BOOK · weapons / spear-thrust
   Thrust arriving from a random 360° direction. */
(function () {
  'use strict';

  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  window.EffectLab.register('spear-thrust', function (w, h, fx) {
    var rnd = fx.rng(5519);

    var sparks = [];
    for (var i = 0; i < 18; i++) {
      sparks.push({
        off: (rnd() - 0.5) * 2.2,
        v: 30 + rnd() * 60,
        len: 3 + rnd() * 7,
        width: 0.7 + rnd() * 1.0,
        life: 0.25 + rnd() * 0.25
      });
    }

    function spear(ctx, tipX, tipY, ang, alpha) {
      var dx = Math.cos(ang), dy = Math.sin(ang);
      var nx = -dy, ny = dx;
      var shaft = 112;
      var bx = tipX - dx * shaft, by = tipY - dy * shaft;

      fx.spark(ctx, bx, by, tipX - dx * 18, tipY - dy * 18, 6, '#7a5230', 0.9 * alpha);
      fx.spark(ctx, bx, by, tipX - dx * 18, tipY - dy * 18, 2, '#c49a62', 0.85 * alpha);

      ctx.fillStyle = fx.rgba('#e0c37a', 0.9 * alpha);
      ctx.beginPath();
      ctx.arc(tipX - dx * 19, tipY - dy * 19, 3.4, 0, Math.PI * 2);
      ctx.fill();

      fx.poly(ctx, [
        [tipX + dx * 26, tipY + dy * 26],
        [tipX - dx * 8 + nx * 7, tipY - dy * 8 + ny * 7],
        [tipX - dx * 2, tipY - dy * 2],
        [tipX - dx * 8 - nx * 7, tipY - dy * 8 - ny * 7]
      ], '#dfe9f5', 0.95 * alpha);
      fx.poly(ctx, [
        [tipX + dx * 22, tipY + dy * 22],
        [tipX - dx * 5 + nx * 2.5, tipY - dy * 5 + ny * 2.5],
        [tipX - dx * 2, tipY - dy * 2]
      ], '#ffffff', 0.9 * alpha);

      for (var s = 1; s <= 3; s++) {
        var off = (s - 2) * 9;
        fx.spark(ctx, bx - dx * 16 + nx * off, by - dy * 16 + ny * off,
          bx - dx * 48 + nx * off, by - dy * 48 + ny * off,
          1.2, '#ffe6c2', 0.25 * alpha);
      }
    }

    return {
      draw: function (ctx, t, time, cycle, rep) {
        var tx = w * 0.52, ty = h * 0.5;
        var dir = hash((cycle || 0) * 197 + (rep || 0) * 43 + 3) * Math.PI * 2;
        var dist = 240;
        var sx = tx - Math.cos(dir) * dist;
        var sy = ty - Math.sin(dir) * dist;

        var out = fx.ease.outExpo(fx.clamp01(t / 0.3));
        var back = fx.ease.inCubic(fx.clamp01((t - 0.62) / 0.3));
        var reach = out * (1 - back);
        var tipX = sx + (tx - sx) * reach;
        var tipY = sy + (ty - sy) * reach;

        var ghost = 1 - fx.clamp01(t / 0.25);
        if (ghost > 0) {
          fx.streak(ctx, sx, sy, sx + (tx - sx) * 0.6, sy + (ty - sy) * 0.6, 4, 10, '#ffe6c2', 0.10 * ghost, 1);
        }

        spear(ctx, tipX, tipY, dir, 1);

        var hit = fx.clamp01((t - 0.34) / 0.26);
        if (hit > 0 && hit < 1) {
          var burst = 1 - fx.ease.outQuad(hit);
          fx.glow(ctx, tx, ty, 32 * burst + 4, '#ffe0b0', 0.85 * burst);
          fx.shine(ctx, tx, ty, 24 * burst, 1.8, '#ffffff', 0.9 * burst, dir);
          fx.ring(ctx, tx, ty, 4 + 30 * fx.ease.outQuint(hit), 2.4 * (1 - hit), '#ffe6c2', 0.75 * (1 - hit));
          for (var i = 0; i < sparks.length; i++) {
            var s = sparks[i];
            var age = fx.clamp01((t - 0.36) / s.life);
            if (age <= 0 || age >= 1) continue;
            var a = dir + s.off;
            var d = s.v * age;
            fx.spark(ctx, tx + Math.cos(a) * d, ty + Math.sin(a) * d + 14 * age * age,
              tx + Math.cos(a) * (d + s.len), ty + Math.sin(a) * (d + s.len) + 14 * age * age,
              s.width * (1 - age), '#fff0d2', (1 - age) * (1 - age));
          }
        }
      }
    };
  });
})();
