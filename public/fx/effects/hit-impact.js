/* ASSET BOOK · combat / hit-impact
   Snappy hit: hot flash, shock rings, radial burst, sparks, debris. */
(function () {
  'use strict';

  window.EffectLab.register('hit-impact', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.46;
    var rnd = fx.rng(33551);

    var sparks = [];
    for (var i = 0; i < 26; i++) {
      sparks.push({
        ang: rnd() * Math.PI * 2,
        speed: 26 + rnd() * 58,
        len: 3 + rnd() * 7,
        width: 0.7 + rnd() * 1.3,
        life: 0.3 + rnd() * 0.35,
        delay: 0.02 + rnd() * 0.05
      });
    }

    var debris = [];
    for (var d = 0; d < 8; d++) {
      debris.push({
        ang: rnd() * Math.PI * 2,
        speed: 24 + rnd() * 38,
        size: 1.6 + rnd() * 2.6,
        spin: (rnd() - 0.5) * 16,
        g: 140,
        life: 0.42 + rnd() * 0.3
      });
    }

    return {
      draw: function (ctx, t) {
        var flash = 1 - fx.ease.outCubic(fx.clamp01(t / 0.46));
        var ringT = fx.clamp01(t / 0.34);
        var flare = 1 - fx.clamp01(t / 0.2);
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.45) / 0.55));

        fx.glow(ctx, cx, cy, 76 + 46 * flash, '#ff8a2e', 0.34 * flash);
        fx.glow(ctx, cx, cy, 34 + 24 * flash, '#fff4d6', 0.95 * flash);
        fx.blob(ctx, cx, cy, 7 + 13 * flash, '#ffffff', 0.96 * flash);
        if (flare > 0) {
          fx.shine(ctx, cx, cy, 32 * flare + 5, 2.6 * flare + 0.4, '#fffdf4', flare * 0.9, 0.2);
          fx.star(ctx, cx, cy, 8, 30 * flare, 3.5, 0.22, '#fff6df', 0.35 * flare);
        }

        if (ringT < 1) {
          var e = fx.ease.outQuint(ringT);
          fx.ring(ctx, cx, cy, 10 + 64 * e, 13 * (1 - ringT) + 0.6, '#ffb968', 0.38 * (1 - ringT));
          fx.ring(ctx, cx, cy, 5 + 44 * e, 3.4 * (1 - ringT) + 0.2, '#fff8e8', 0.8 * (1 - ringT));
        }

        // short thick impact rays
        if (t < 0.3) {
          var rp = fx.ease.outExpo(fx.clamp01(t / 0.3));
          for (var s = 0; s < 8; s++) {
            var a = s * (Math.PI * 2 / 8) + 0.35;
            var r0 = 10 + 17 * rp;
            var r1 = r0 + 19 * (1 - rp);
            fx.spark(ctx, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0,
              cx + Math.cos(a) * r1, cy + Math.sin(a) * r1,
              3.2 * (1 - rp), '#ffe7bd', 0.8 * (1 - rp));
          }
        }

        for (var i = 0; i < sparks.length; i++) {
          var sp = sparks[i];
          var age = fx.clamp01((t - sp.delay) / sp.life);
          if (age <= 0 || age >= 1) continue;
          var dist = sp.speed * age * (1 - age * 0.35);
          var x = cx + Math.cos(sp.ang) * dist;
          var y = cy + Math.sin(sp.ang) * dist + 12 * age * age;
          var alpha = (1 - age) * (1 - age) * fade;
          fx.spark(ctx, x, y, x + Math.cos(sp.ang) * sp.len * (1 - age),
            y + Math.sin(sp.ang) * sp.len * (1 - age) + 1.5,
            sp.width * (1 - age * 0.6), age < 0.35 ? '#fff6e0' : '#ffb469', alpha);
        }

        for (var k = 0; k < debris.length; k++) {
          var db = debris[k];
          var dAge = fx.clamp01((t - 0.05) / db.life);
          if (dAge <= 0 || dAge >= 1) continue;
          var dxx = Math.cos(db.ang) * db.speed * dAge;
          var dyy = Math.sin(db.ang) * db.speed * dAge + 0.5 * db.g * dAge * dAge;
          ctx.save();
          ctx.translate(cx + dxx, cy + dyy);
          ctx.rotate(db.spin * dAge + db.ang);
          ctx.fillStyle = fx.rgba('#ffca8a', (1 - dAge) * 0.85);
          ctx.fillRect(-db.size / 2, -db.size / 2, db.size, db.size * 0.7);
          ctx.restore();
        }
      }
    };
  });
})();
