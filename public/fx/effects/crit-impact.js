/* ASSET BOOK · combat / crit-impact
   Slow, heavy critical hit: layered flash, double shockwave, star flare. */
(function () {
  'use strict';

  window.EffectLab.register('crit-impact', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.47;
    var rnd = fx.rng(77713);

    var sparks = [];
    for (var i = 0; i < 42; i++) {
      var ang = rnd() * Math.PI * 2;
      sparks.push({
        ang: ang,
        speed: 22 + rnd() * 80,
        len: 4 + rnd() * 10,
        width: 0.7 + rnd() * 1.6,
        life: 0.4 + rnd() * 0.45,
        delay: 0.02 + rnd() * 0.1,
        gold: rnd() < 0.6
      });
    }

    var debris = [];
    for (var d = 0; d < 11; d++) {
      debris.push({
        ang: rnd() * Math.PI * 2,
        speed: 26 + rnd() * 52,
        size: 1.4 + rnd() * 3,
        spin: (rnd() - 0.5) * 20,
        g: 150,
        life: 0.5 + rnd() * 0.45
      });
    }

    var streaks = [];
    for (var s = 0; s < 9; s++) {
      streaks.push({ a: (s / 9) * Math.PI * 2 + rnd() * 0.25, len: 18 + rnd() * 44, w: 0.4 + rnd() * 0.7 });
    }

    return {
      draw: function (ctx, t) {
        var flash = 1 - fx.ease.outCubic(fx.clamp01(t / 0.28));
        var starFade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.16) / 0.72));
        var ring1 = fx.ease.outQuint(fx.clamp01(t / 0.5));
        var ring2 = fx.ease.outQuint(fx.clamp01((t - 0.1) / 0.6));

        if (flash > 0.005) {
          fx.glow(ctx, cx, cy, 46 + 40 * flash, '#ffb03a', 0.30 * flash);
          fx.glow(ctx, cx, cy, 22 + 16 * flash, '#fff2cf', 0.95 * flash);
          fx.blob(ctx, cx, cy, 7 + 10 * flash, '#ffffff', 0.95 * flash);
        }

        // rotating 12-point star
        if (starFade > 0) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.5);
          fx.star(ctx, 0, 0, 12, 15 + 9 * (1 - starFade), 3.8, 0, '#ffe6a5', 0.45 * starFade);
          fx.star(ctx, 0, 0, 4, 32 + 30 * (1 - starFade), 2.0, 0.4, '#fff8e8', 0.6 * starFade);
          ctx.restore();
        }

        // radial speed streaks, thin and short-lived
        for (var i = 0; i < streaks.length; i++) {
          var st = streaks[i];
          var lp = fx.clamp01((t - 0.04) / 0.26);
          var inner = 20 + 44 * fx.ease.outExpo(lp);
          var alpha = (1 - lp) * 0.22;
          if (alpha <= 0) continue;
          fx.spark(ctx, cx + Math.cos(st.a) * inner, cy + Math.sin(st.a) * inner,
            cx + Math.cos(st.a) * (inner + st.len), cy + Math.sin(st.a) * (inner + st.len),
            st.w * (1 - lp * 0.7), i % 3 ? '#ffcf72' : '#ff8a5c', alpha);
        }

        if (ring1 < 1) fx.ring(ctx, cx, cy, 8 + 86 * ring1, 5 * (1 - ring1) + 0.6, '#ffce7a', (1 - ring1) * 0.85);
        if (ring2 < 1) fx.ring(ctx, cx, cy, 4 + 60 * ring2, 2.4 * (1 - ring2), '#fff0c9', (1 - ring2) * 0.6);

        for (var k = 0; k < sparks.length; k++) {
          var sp = sparks[k];
          var age = fx.clamp01((t - sp.delay) / sp.life);
          if (age <= 0 || age >= 1) continue;
          var dist = sp.speed * age * (1 - age * 0.4);
          var x = cx + Math.cos(sp.ang) * dist;
          var y = cy + Math.sin(sp.ang) * dist + 16 * age * age;
          var al = (1 - age) * (1 - age);
          fx.spark(ctx, x, y, x + Math.cos(sp.ang) * sp.len * (1 - age * 0.7),
            y + Math.sin(sp.ang) * sp.len * (1 - age * 0.7),
            sp.width * (1 - age * 0.5), sp.gold ? '#ffd489' : '#fff3dd', al);
        }

        for (var b = 0; b < debris.length; b++) {
          var db = debris[b];
          var dAge = fx.clamp01((t - 0.06) / db.life);
          if (dAge <= 0 || dAge >= 1) continue;
          var dx = Math.cos(db.ang) * db.speed * dAge;
          var dy = Math.sin(db.ang) * db.speed * dAge + 0.5 * db.g * dAge * dAge;
          ctx.save();
          ctx.translate(cx + dx, cy + dy);
          ctx.rotate(db.spin * dAge);
          ctx.fillStyle = fx.rgba('#ffc06b', (1 - dAge) * 0.8);
          ctx.fillRect(-db.size / 2, -db.size / 2, db.size, db.size * 0.65);
          ctx.restore();
        }
      }
    };
  });
})();
