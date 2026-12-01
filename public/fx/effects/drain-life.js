/* ASSET BOOK · dark / drain-life
   Life threads pulled from the target back to the caster. */
(function () {
  'use strict';

  window.EffectLab.register('drain-life', function (w, h, fx) {
    var tx = w * 0.74, ty = h * 0.42;
    var ex = -24, ey = h * 0.56;
    var bow = -30;
    var rnd = fx.rng(9021);

    var orbs = [];
    for (var i = 0; i < 38; i++) {
      orbs.push({
        phase: rnd(),
        off: (rnd() - 0.5) * 16,
        size: 1.2 + rnd() * 2.2,
        speed: 0.5 + rnd() * 0.5,
        wob: rnd() * 6
      });
    }

    var sparks = [];
    for (var s = 0; s < 22; s++) {
      sparks.push({
        ang: rnd() * Math.PI * 2,
        v: 18 + rnd() * 46,
        len: 2 + rnd() * 5,
        width: 0.6 + rnd() * 1,
        life: 0.3 + rnd() * 0.3
      });
    }

    return {
      draw: function (ctx, t) {
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.92) / 0.08));
        var pulse = 0.8 + 0.2 * Math.sin(t * 26);

        // target aura
        fx.glow(ctx, tx, ty, 40 * pulse, '#8a1040', 0.26 * fade);
        fx.ring(ctx, tx, ty, 16 + 4 * pulse, 1.6, '#ff4d7d', 0.5 * fade);
        fx.ring(ctx, tx, ty, 25, 1, '#c0306a', 0.3 * fade);
        fx.blob(ctx, tx, ty, 7, '#ffb0c0', 0.35 * fade);

        // siphon threads
        for (var k = 0; k < 3; k++) {
          fx.streak(ctx, tx, ty + k * 3 - 3, ex, ey + k * 4 - 4, bow + k * 6, 9,
            '#8a1040', 0.18 * fade, 1);
          fx.streak(ctx, tx, ty + k * 3 - 3, ex, ey + k * 4 - 4, bow + k * 6, 3,
            '#ff9ac0', 0.28 * fade, 1);
        }

        // flowing orbs
        for (var i = 0; i < orbs.length; i++) {
          var o = orbs[i];
          var p = (t * 1.25 + o.phase) % 1;
          var pt = fx.streakPoint(tx, ty, ex, ey, bow + o.off, p);
          var alpha = Math.sin(Math.PI * p) * fade;
          var x = pt.x + Math.sin(p * 9 + o.wob) * 6;
          var y = pt.y + Math.cos(p * 7 + o.wob) * 5;
          fx.blob(ctx, x, y, o.size * 2.6, '#8a1040', alpha * 0.2);
          fx.blob(ctx, x, y, o.size, '#ffc0d0', alpha * 0.85);
        }

        // two pulses of stolen life
        for (var hI = 0; hI < 2; hI++) {
          var start = 0.33 + hI * 0.3;
          var hit = fx.clamp01((t - start) / 0.26);
          if (hit <= 0 || hit >= 1) continue;
          var burst = 1 - fx.ease.outQuad(hit);
          fx.glow(ctx, tx, ty, 30 * burst + 6, '#ff5d8a', 0.6 * burst);
          fx.ring(ctx, tx, ty, 8 + 34 * fx.ease.outQuint(hit), 2 * (1 - hit), '#ff9ac0', 0.6 * (1 - hit));
          for (var s = 0; s < sparks.length; s++) {
            var sp = sparks[s];
            var age = fx.clamp01((t - start - 0.02) / sp.life);
            if (age <= 0 || age >= 1) continue;
            var d = sp.v * age;
            fx.spark(ctx, tx + Math.cos(sp.ang) * d, ty + Math.sin(sp.ang) * d,
              tx + Math.cos(sp.ang) * (d + sp.len), ty + Math.sin(sp.ang) * (d + sp.len),
              sp.width * (1 - age), '#ffc0d0', (1 - age) * (1 - age));
          }
        }
      }
    };
  });
})();
