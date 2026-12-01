/* ASSET BOOK · fire / fire-impact
   Fireball burst: white core, flame tongues, embers, warm smoke. */
(function () {
  'use strict';

  window.EffectLab.register('fire-impact', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.56;
    var rnd = fx.rng(1201);

    var embers = [];
    for (var i = 0; i < 40; i++) {
      embers.push({
        ang: rnd() * Math.PI * 2,
        speed: 16 + rnd() * 74,
        rise: 8 + rnd() * 34,
        size: 0.7 + rnd() * 2.0,
        life: 0.35 + rnd() * 0.55,
        delay: 0.02 + rnd() * 0.16,
        hot: rnd() < 0.55
      });
    }

    var smoke = [];
    for (var s = 0; s < 10; s++) {
      smoke.push({
        ang: rnd() * Math.PI * 2,
        dist: 4 + rnd() * 14,
        drift: 6 + rnd() * 18,
        rise: 10 + rnd() * 24,
        size: 8 + rnd() * 12,
        life: 0.5 + rnd() * 0.5,
        delay: rnd() * 0.1
      });
    }

    var tongues = [];
    for (var f = 0; f < 11; f++) {
      tongues.push({
        ang: (f / 11) * Math.PI * 2 + rnd() * 0.3,
        len: 14 + rnd() * 20,
        width: 4 + rnd() * 5,
        delay: 0.02 + rnd() * 0.14
      });
    }

    return {
      draw: function (ctx, t) {
        var flash = 1 - fx.ease.outCubic(fx.clamp01(t / 0.32));
        var grow = fx.ease.outQuint(fx.clamp01(t / 0.3));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.45) / 0.55));
        if (fade <= 0) return;

        // smoke first, behind the fire
        for (var k = 0; k < smoke.length; k++) {
          var sm = smoke[k];
          var sa = fx.clamp01((t - sm.delay) / sm.life);
          if (sa <= 0 || sa >= 1) continue;
          var sdist = sm.dist + sm.drift * sa;
          var sx = cx + Math.cos(sm.ang) * sdist;
          var sy = cy + Math.sin(sm.ang) * sdist - sm.rise * sa;
          fx.blob(ctx, sx, sy, sm.size * (0.5 + sa * 1.5), '#8a4526', 0.16 * (1 - sa) * (1 - sa));
        }

        // core
        fx.glow(ctx, cx, cy, 12 + 58 * grow, '#ff4d15', 0.45 * fade);
        fx.glow(ctx, cx, cy, 6 + 30 * grow, '#ffab3c', 0.7 * fade);
        fx.blob(ctx, cx, cy, 3 + 13 * grow, '#fff3cc', 0.9 * flash * fade);
        if (flash > 0.02) fx.glow(ctx, cx, cy, 26 + 22 * flash, '#ffffff', 0.9 * flash);

        // flame tongues
        for (var f = 0; f < tongues.length; f++) {
          var tg = tongues[f];
          var ta = fx.clamp01((t - tg.delay) / 0.6);
          if (ta <= 0) continue;
          var flick = 0.7 + 0.3 * Math.sin(t * 46 + f * 1.7);
          var rr = 10 + tg.len * fx.ease.outQuint(ta) * flick;
          var txx = cx + Math.cos(tg.ang) * rr;
          var tyy = cy + Math.sin(tg.ang) * rr;
          fx.blob(ctx, txx, tyy, tg.width * (1 - ta * 0.4), '#ff6a1e', 0.5 * fade * (1 - ta));
          fx.blob(ctx, cx + Math.cos(tg.ang) * rr * 0.7, cy + Math.sin(tg.ang) * rr * 0.7,
            tg.width * 0.6, '#ffd27a', 0.6 * fade * (1 - ta));
        }

        // shock ring
        var rt = fx.clamp01(t / 0.42);
        if (rt < 1) {
          var e = fx.ease.outQuint(rt);
          fx.ring(ctx, cx, cy, 8 + 62 * e, 8 * (1 - rt) + 0.6, '#ffb25a', 0.4 * (1 - rt));
          fx.ring(ctx, cx, cy, 4 + 46 * e, 2.4 * (1 - rt), '#fff0c8', 0.55 * (1 - rt));
        }

        for (var i = 0; i < embers.length; i++) {
          var em = embers[i];
          var age = fx.clamp01((t - em.delay) / em.life);
          if (age <= 0 || age >= 1) continue;
          var d = em.speed * age * (1 - age * 0.25);
          var x = cx + Math.cos(em.ang) * d;
          var y = cy + Math.sin(em.ang) * d - em.rise * age;
          var al = (1 - age) * (1 - age);
          var flick2 = 0.7 + 0.3 * Math.sin(age * 30 + i);
          fx.blob(ctx, x, y, em.size * flick2, em.hot ? '#ffd88a' : '#ff7a2a', al * 0.9);
        }
      }
    };
  });
})();
