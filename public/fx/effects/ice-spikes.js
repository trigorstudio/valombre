/* ASSET BOOK · ice / ice-spikes
   Spikes erupting from the ground in a quick sequence. */
(function () {
  'use strict';

  window.EffectLab.register('ice-spikes', function (w, h, fx) {
    var ground = h * 0.82;
    var rnd = fx.rng(6161);

    var spikes = [];
    var xs = [0.16, 0.28, 0.4, 0.53, 0.65, 0.78, 0.88];
    for (var i = 0; i < xs.length; i++) {
      spikes.push({
        x: xs[i] * w + (rnd() - 0.5) * 8,
        h: h * (0.18 + rnd() * 0.24) * (i === 3 ? 1.25 : 1),
        w: 5 + rnd() * 4,
        lean: (rnd() - 0.5) * 10,
        delay: i * 0.055 + rnd() * 0.03
      });
    }

    var dust = [];
    for (var d = 0; d < 34; d++) {
      dust.push({
        sp: spikes[Math.floor(rnd() * spikes.length)],
        vx: (rnd() - 0.5) * 60,
        vy: -(6 + rnd() * 26),
        size: 0.7 + rnd() * 1.7,
        life: 0.4 + rnd() * 0.4,
        delay: rnd() * 0.35
      });
    }

    return {
      draw: function (ctx, t) {
        // ground glow
        var gg = ctx.createLinearGradient(0, ground, 0, ground - 40);
        gg.addColorStop(0, 'rgba(120,220,255,0.14)');
        gg.addColorStop(1, 'rgba(120,220,255,0)');
        ctx.fillStyle = gg;
        ctx.fillRect(0, ground - 40, w, 40);

        for (var i = 0; i < spikes.length; i++) {
          var s = spikes[i];
          var g = fx.ease.outBack(fx.clamp01((t - s.delay) / 0.3));
          if (g <= 0) continue;
          var hh = s.h * g;
          var base = s.w * (0.9 + g * 0.3);
          var x = s.x;
          var tipX = x + s.lean;
          var tipY = ground - hh;
          var alpha = fx.clamp01(1 - (t - 0.72 - s.delay) / 0.23);

          fx.poly(ctx, [[x - base, ground + 1], [x + base * 0.92, ground + 1], [tipX + 1, tipY]], '#7fd6f4', 0.35 * alpha);
          fx.poly(ctx, [[x - base * 0.55, ground + 1], [x + base * 0.5, ground + 1], [tipX, tipY]], '#d9f7ff', 0.55 * alpha);
          fx.poly(ctx, [[x - base * 0.2, ground], [x + base * 0.28, ground], [tipX, tipY]], '#ffffff', 0.5 * alpha);
          // highlight edge
          fx.spark(ctx, x + base * 0.8, ground, tipX, tipY, 0.8, '#ffffff', 0.5 * alpha);
          fx.glow(ctx, x, ground - hh * 0.4, s.w * 2.2, '#a5e8ff', 0.16 * alpha);

          // cracked base
          for (var c = 0; c < 3; c++) {
            var dir = c === 0 ? -1 : c === 1 ? 1 : 0;
            fx.spark(ctx, x, ground, x + dir * (6 + c * 3), ground + 2 + c,
              0.9, '#cdefff', 0.35 * alpha);
          }
        }

        for (var k = 0; k < dust.length; k++) {
          var du = dust[k];
          var age = fx.clamp01((t - du.delay) / du.life);
          if (age <= 0 || age >= 1) continue;
          var x2 = du.sp.x + du.vx * age;
          var y2 = ground + du.vy * age + 30 * age * age;
          fx.blob(ctx, x2, y2, du.size * (1 - age * 0.3), '#dff8ff', (1 - age) * 0.75);
        }
      }
    };
  });
})();
