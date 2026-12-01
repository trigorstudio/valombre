/* ASSET BOOK · ice / frost-nova
   Expanding frost ring with crystals growing on its edge. */
(function () {
  'use strict';

  window.EffectLab.register('frost-nova', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.62;
    var squash = 0.44;
    var rnd = fx.rng(7712);

    var crystals = [];
    for (var i = 0; i < 22; i++) {
      crystals.push({
        a: (i / 22) * Math.PI * 2 + rnd() * 0.16,
        h: 8 + rnd() * 16,
        w: 2.5 + rnd() * 3,
        delay: 0.12 + rnd() * 0.22,
        tilt: (rnd() - 0.5) * 0.5
      });
    }

    var flakes = [];
    for (var f = 0; f < 46; f++) {
      flakes.push({
        a: rnd() * Math.PI * 2,
        dist: rnd() * 18,
        speed: 16 + rnd() * 44,
        size: 0.5 + rnd() * 1.6,
        life: 0.5 + rnd() * 0.5,
        delay: rnd() * 0.12
      });
    }

    return {
      draw: function (ctx, t) {
        var grow = fx.ease.outQuint(fx.clamp01(t / 0.45));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.55) / 0.45));
        if (fade <= 0) return;
        var radius = 8 + 74 * grow;

        fx.glow(ctx, cx, cy, radius * 1.05, '#3ea9d8', 0.22 * fade);
        fx.glow(ctx, cx, cy, 10 + 22 * fade, '#e6fbff', 0.6 * (1 - grow));

        // ground rings
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius, radius * squash, 0, 0, Math.PI * 2);
        ctx.lineWidth = 12 * (1 - grow) + 2;
        ctx.strokeStyle = fx.rgba('#9fe6ff', 0.35 * fade);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius * 0.82, radius * 0.82 * squash, 0, 0, Math.PI * 2);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = fx.rgba('#ffffff', 0.5 * fade);
        ctx.stroke();
        ctx.restore();

        // crystals on the ring
        for (var c = 0; c < crystals.length; c++) {
          var cr = crystals[c];
          var g = fx.ease.outCubic(fx.clamp01((t - cr.delay) / 0.4));
          if (g <= 0) continue;
          var x = cx + Math.cos(cr.a) * radius;
          var y = cy + Math.sin(cr.a) * radius * squash;
          var hh = cr.h * g;
          var ww = cr.w * (0.4 + g * 0.6);
          var lean = Math.cos(cr.a) * 5 + cr.tilt * 6;
          var alpha = (0.9 - g * 0.5) * fade;
          fx.poly(ctx, [
            [x - ww, y], [x + ww * 0.8, y], [x + lean, y - hh]
          ], '#8fdcff', 0.45 * alpha);
          fx.poly(ctx, [
            [x - ww * 0.5, y], [x + ww * 0.35, y], [x + lean, y - hh]
          ], '#ffffff', 0.65 * alpha);
        }

        for (var i = 0; i < flakes.length; i++) {
          var fl = flakes[i];
          var age = fx.clamp01((t - fl.delay) / fl.life);
          if (age <= 0 || age >= 1) continue;
          var d = fl.dist + fl.speed * age;
          var fx2 = cx + Math.cos(fl.a) * d;
          var fy = cy + Math.sin(fl.a) * d * squash - 20 * age * age + 8 * age;
          fx.blob(ctx, fx2, fy, fl.size, '#e8fbff', (1 - age) * 0.8 * fade);
        }

        // central burst
        var cb = 1 - fx.clamp01(t / 0.35);
        if (cb > 0) {
          fx.star(ctx, cx, cy, 6, 20 * cb + 3, 3, 0.4, '#ffffff', 0.5 * cb);
          fx.shine(ctx, cx, cy, 22 * cb, 1.6, '#ffffff', 0.7 * cb, 0.7);
        }
      }
    };
  });
})();
