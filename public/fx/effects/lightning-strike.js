/* ASSET BOOK · lightning / lightning-strike
   Branching bolt from the sky to the ground, then an electric impact. */
(function () {
  'use strict';

  window.EffectLab.register('lightning-strike', function (w, h, fx) {
    var cx = w * 0.52;
    var impactY = h * 0.74;
    var rnd = fx.rng(70707);

    var branches = [];
    for (var i = 0; i < 5; i++) {
      branches.push({
        t0: 0.15 + rnd() * 0.4,
        dir: rnd() < 0.5 ? -1 : 1,
        len: 26 + rnd() * 34,
        drop: 18 + rnd() * 30,
        seed: 900 + i * 37,
        delay: rnd() * 0.06
      });
    }

    var sparks = [];
    for (var s = 0; s < 22; s++) {
      sparks.push({
        ang: -Math.PI * 0.95 + rnd() * Math.PI * 1.9,
        speed: 26 + rnd() * 66,
        len: 3 + rnd() * 7,
        width: 0.6 + rnd() * 1.2,
        life: 0.3 + rnd() * 0.3,
        delay: 0.04 + rnd() * 0.06
      });
    }

    return {
      draw: function (ctx, t) {
        var flash = 1 - fx.ease.outCubic(fx.clamp01(t / 0.5));
        var flick = 0.55 + 0.45 * Math.sin(t * 110) * Math.sin(t * 47);
        var alive = 1 - fx.ease.inQuad(fx.clamp01((t - 0.3) / 0.6));
        var alpha = flash * (0.75 + 0.25 * flick);
        if (alpha <= 0.01) return;

        var topX = cx + 26;
        var startY = -8;

        // residual sky glow
        fx.glow(ctx, cx, h * 0.3, 90, '#9a8cff', 0.12 * alpha);

        // wide halo, then hot core, then white centre
        var boltA = Math.max(alpha * 0.5, alive * (0.5 + 0.5 * flick));
        fx.bolt(ctx, topX, startY, cx, impactY, 4101, 12, 26, '#7d5cff', 10, 0.20 * boltA, 0.8 + 0.2 * flick);
        fx.bolt(ctx, topX, startY, cx, impactY, 4101, 12, 26, '#c7b8ff', 4.5, 0.55 * boltA, 0.8 + 0.2 * flick);
        fx.bolt(ctx, topX, startY, cx, impactY, 4101, 12, 26, '#ffffff', 1.8, 1 * boltA, 0.8 + 0.2 * flick);

        // branches, attached to points along the bolt
        for (var b = 0; b < branches.length; b++) {
          var br = branches[b];
          var age = fx.clamp01((t - br.delay) / 0.5);
          if (age <= 0) continue;
          var bx = topX + (cx - topX) * br.t0;
          var by = startY + (impactY - startY) * br.t0;
          var ex = bx + br.dir * br.len * fx.ease.outExpo(age);
          var ey = by + br.drop * fx.ease.outExpo(age);
          var ba = (1 - age) * alpha;
          fx.bolt(ctx, bx, by, ex, ey, br.seed, 6, 11, '#a98cff', 3.2, 0.4 * ba, 0.7 + 0.3 * flick);
          fx.bolt(ctx, bx, by, ex, ey, br.seed, 6, 11, '#f2ecff', 1.2, 0.9 * ba, 0.7 + 0.3 * flick);
        }

        // impact
        var glowT = fx.clamp01(t / 0.55);
        fx.glow(ctx, cx, impactY, 20 + 36 * (1 - glowT), '#c9b8ff', 0.55 * alpha);
        fx.glow(ctx, cx, impactY, 6 + 8 * (1 - glowT), '#ffffff', 0.85 * alpha);
        if (t < 0.12) {
          fx.shine(ctx, cx, impactY, 28 * (1 - t / 0.12), 2.4, '#ffffff', 0.9);
        }
        if (glowT < 1) {
          var e = fx.ease.outQuint(glowT);
          fx.ring(ctx, cx, impactY, 4 + 58 * e, 4 * (1 - glowT) + 0.4, '#b7a4ff', 0.45 * (1 - glowT));
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, impactY, 20 + 46 * e, (20 + 46 * e) * 0.3, 0, 0, Math.PI * 2);
          ctx.lineWidth = 2;
          ctx.strokeStyle = fx.rgba('#dcd2ff', 0.4 * (1 - glowT));
          ctx.stroke();
          ctx.restore();
        }

        for (var i = 0; i < sparks.length; i++) {
          var sp = sparks[i];
          var sa = fx.clamp01((t - sp.delay) / sp.life);
          if (sa <= 0 || sa >= 1) continue;
          var d = sp.speed * sa;
          var x = cx + Math.cos(sp.ang) * d;
          var y = impactY + Math.sin(sp.ang) * d * 0.8 + 30 * sa * sa;
          fx.spark(ctx, x, y, x + Math.cos(sp.ang) * sp.len, y + Math.sin(sp.ang) * sp.len,
            sp.width * (1 - sa * 0.5), sa < 0.3 ? '#ffffff' : '#b9a6ff', (1 - sa) * (1 - sa));
        }
      }
    };
  });
})();
