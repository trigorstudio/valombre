/* ASSET BOOK · fire / phoenix-mend
   Warm embers spiralling up: healing flame. */
(function () {
  'use strict';

  window.EffectLab.register('phoenix-mend', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.78;
    var rnd = fx.rng(9022);

    var embers = [];
    for (var i = 0; i < 40; i++) {
      embers.push({
        ang: rnd() * Math.PI * 2,
        rad: 8 + rnd() * 34,
        rise: 24 + rnd() * 62,
        spin: 1.4 + rnd() * 3,
        size: 0.8 + rnd() * 2,
        delay: rnd() * 0.5,
        life: 0.55 + rnd() * 0.4,
        hot: rnd() < 0.4
      });
    }

    var feathers = [];
    for (var f = 0; f < 4; f++) {
      feathers.push({
        phase: rnd() * 6,
        rise: 40 + rnd() * 40,
        amp: 8 + rnd() * 14,
        delay: f * 0.08,
        size: 10 + rnd() * 10
      });
    }

    return {
      draw: function (ctx, t) {
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.88) / 0.12));
        if (fade <= 0) return;
        var rise = fx.ease.outCubic(fx.clamp01(t / 0.45));

        fx.glow(ctx, cx, cy, 62 + 14 * rise, '#ff7a2a', 0.3 * fade);
        fx.glow(ctx, cx, cy - 10, 26, '#ffe6b0', 0.32 * fade);

        // warm rings
        for (var r = 0; r < 3; r++) {
          var rp = fx.clamp01((t - r * 0.12) / 0.65);
          if (rp <= 0 || rp >= 1) continue;
          var rr = 10 + 42 * fx.ease.outQuint(rp);
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, cy - 40 * rp, rr, rr * 0.34, 0, 0, Math.PI * 2);
          ctx.lineWidth = 2 * (1 - rp) + 0.3;
          ctx.strokeStyle = fx.rgba('#ffcf8a', 0.5 * (1 - rp) * fade);
          ctx.stroke();
          ctx.restore();
        }

        // flame feathers
        for (var k = 0; k < feathers.length; k++) {
          var ft = feathers[k];
          var p = fx.clamp01((t - ft.delay) / 1.05);
          if (p <= 0) continue;
          var y = cy - ft.rise * fx.ease.outCubic(p);
          var x = cx + Math.sin(p * 5 + ft.phase) * ft.amp;
          var a = Math.sin(Math.PI * p) * fade;
          fx.streak(ctx, x, y + ft.size, x + Math.sin(p * 4 + ft.phase) * 4, y - ft.size,
            6, ft.size * 0.8, '#ffb457', 0.35 * a, 1);
          fx.streak(ctx, x, y + ft.size * 0.6, x, y - ft.size,
            4, ft.size * 0.35, '#ffe6b0', 0.6 * a, 1);
        }

        // bloom pulse
        var hp = fx.clamp01((t - 0.42) / 0.3);
        if (hp > 0 && hp < 1) {
          fx.glow(ctx, cx, cy - 16, 30 * (1 - hp) + 6, '#ffd27a', 0.5 * (1 - hp));
          fx.shine(ctx, cx, cy - 16, 24 * (1 - hp), 1.8, '#fff3cf', 0.55 * (1 - hp), 0.2);
        }

        for (var i = 0; i < embers.length; i++) {
          var em = embers[i];
          var age = fx.clamp01((t - em.delay) / em.life);
          if (age <= 0 || age >= 1) continue;
          var ang = em.ang + age * em.spin;
          var x2 = cx + Math.cos(ang) * em.rad * (1 - age * 0.25);
          var y2 = cy - 4 - em.rise * fx.ease.outCubic(age) + Math.sin(ang) * em.rad * 0.3;
          var alpha = Math.sin(Math.PI * age) * fade;
          fx.blob(ctx, x2, y2, em.size * 2.2, em.hot ? '#ffd27a' : '#ff8a2a', alpha * 0.25);
          fx.blob(ctx, x2, y2, em.size * 0.8, em.hot ? '#fff3cf' : '#ffcf8a', alpha * 0.9);
        }
      }
    };
  });
})();
