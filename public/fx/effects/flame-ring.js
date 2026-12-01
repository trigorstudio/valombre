/* ASSET BOOK · fire / flame-ring
   Ground-level ring of fire expanding outward. */
(function () {
  'use strict';

  window.EffectLab.register('flame-ring', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.66;
    var squash = 0.46;
    var rnd = fx.rng(6061);

    var flames = [];
    for (var i = 0; i < 30; i++) {
      flames.push({
        a: (i / 30) * Math.PI * 2 + rnd() * 0.12,
        r0: 10 + rnd() * 8,
        len: 14 + rnd() * 20,
        w: 3.5 + rnd() * 5,
        delay: rnd() * 0.12,
        spin: (rnd() - 0.5) * 0.16,
        wob: rnd() * 2
      });
    }

    var embers = [];
    for (var e = 0; e < 24; e++) {
      var ang = rnd() * Math.PI * 2;
      embers.push({
        a: ang,
        speed: 30 + rnd() * 50,
        rise: 14 + rnd() * 26,
        size: 0.7 + rnd() * 1.5,
        life: 0.4 + rnd() * 0.4,
        delay: 0.1 + rnd() * 0.2
      });
    }

    return {
      draw: function (ctx, t) {
        var grow = fx.ease.outQuint(fx.clamp01(t / 0.5));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.55) / 0.45));
        if (fade <= 0) return;
        var radius = 8 + 66 * grow;

        // scorched ground + glow
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        fx.glow(ctx, cx, cy, radius * 0.9, '#ff5a18', 0.20 * fade);
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius * 0.95, radius * 0.95 * squash, 0, 0, Math.PI * 2);
        ctx.lineWidth = 10 * (1 - grow) + 2;
        ctx.strokeStyle = fx.rgba('#ff8a2e', 0.18 * fade);
        ctx.stroke();
        ctx.restore();

        for (var f = 0; f < flames.length; f++) {
          var fl = flames[f];
          var p = fx.clamp01((t - fl.delay) / 0.8);
          if (p <= 0) continue;
          var ang = fl.a + fl.spin * grow;
          var rr = fl.r0 + 62 * grow;
          var flick = 0.72 + 0.28 * Math.sin(t * 42 + fl.wob * 7);
          var x = cx + Math.cos(ang) * rr;
          var y = cy + Math.sin(ang) * rr * squash;
          var len = fl.len * flick * (1 - p * 0.35);
          var tipX = x + Math.cos(ang) * len * 0.7;
          var tipY = y + Math.sin(ang) * len * 0.35 - len * 0.85;
          var alpha = fade * (1 - p) * 0.9;

          fx.streak(ctx, x, y, tipX, tipY, 4, fl.w * 2.2, '#ff5a14', 0.18 * alpha, 1);
          fx.streak(ctx, x, y, tipX, tipY, 4, fl.w, '#ffa53c', 0.55 * alpha, 1);
          fx.blob(ctx, x, y, fl.w * 0.75, '#ffe6a8', 0.7 * alpha);
          fx.blob(ctx, tipX, tipY, fl.w * 0.5, '#ffcf6e', 0.5 * alpha);
        }

        // inner ring highlight
        fx.ring(ctx, cx, cy * 1, radius * 0.66, 2, '#ffd27a', 0.22 * fade);

        for (var i = 0; i < embers.length; i++) {
          var em = embers[i];
          var age = fx.clamp01((t - em.delay) / em.life);
          if (age <= 0 || age >= 1) continue;
          var d = em.speed * age;
          var x2 = cx + Math.cos(em.a) * d;
          var y2 = cy + Math.sin(em.a) * d * squash - em.rise * age;
          fx.blob(ctx, x2, y2, em.size * (1 - age * 0.4), '#ffb457', (1 - age) * 0.8);
        }
      }
    };
  });
})();
