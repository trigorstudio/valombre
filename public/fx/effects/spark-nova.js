/* ASSET BOOK · lightning / spark-nova
   Radial burst of electric arcs from a single point. */
(function () {
  'use strict';

  window.EffectLab.register('spark-nova', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.5;
    var rnd = fx.rng(5150);

    var arcs = [];
    for (var i = 0; i < 16; i++) {
      arcs.push({
        ang: (i / 16) * Math.PI * 2 + (rnd() - 0.5) * 0.25,
        inner: 8 + rnd() * 6,
        len: 34 + rnd() * 46,
        jitter: 6 + rnd() * 9,
        delay: rnd() * 0.1,
        seed: 1200 + i * 7,
        bend: (rnd() - 0.5) * 0.35
      });
    }

    var sparks = [];
    for (var s = 0; s < 24; s++) {
      sparks.push({
        ang: rnd() * Math.PI * 2,
        dist: 10 + rnd() * 30,
        speed: 20 + rnd() * 50,
        size: 0.7 + rnd() * 1.6,
        life: 0.3 + rnd() * 0.3,
        delay: 0.05 + rnd() * 0.1
      });
    }

    return {
      draw: function (ctx, t) {
        var flash = 1 - fx.ease.outCubic(fx.clamp01(t / 0.25));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.45) / 0.55));
        var flick = 0.65 + 0.35 * Math.sin(t * 90);

        fx.glow(ctx, cx, cy, 22 + 34 * flash, '#9b7dff', 0.45 * flash);
        fx.glow(ctx, cx, cy, 10 + 14 * flash, '#ffffff', 0.85 * flash);
        fx.blob(ctx, cx, cy, 2 + 5 * flash, '#ffffff', 0.9 * flash);
        if (flash > 0.03) fx.shine(ctx, cx, cy, 18 + 20 * flash, 2, '#ffffff', flash * 0.9, 0.4);

        for (var i = 0; i < arcs.length; i++) {
          var a = arcs[i];
          var p = fx.ease.outExpo(fx.clamp01((t - a.delay) / 0.22));
          if (p <= 0) continue;
          var r0 = a.inner * (0.4 + p * 0.6);
          var r1 = a.inner + a.len * p;
          var x1 = cx + Math.cos(a.ang) * r0, y1 = cy + Math.sin(a.ang) * r0;
          var x2 = cx + Math.cos(a.ang + a.bend) * r1, y2 = cy + Math.sin(a.ang + a.bend) * r1;
          var al = (1 - fx.clamp01((t - a.delay) / 0.7)) * fade * flick;
          if (al <= 0) continue;
          fx.bolt(ctx, x1, y1, x2, y2, a.seed, 7, a.jitter, '#8a6cff', 4.5, 0.35 * al, 0.85);
          fx.bolt(ctx, x1, y1, x2, y2, a.seed, 7, a.jitter, '#d9cfff', 1.8, 0.8 * al, 0.85);
          fx.bolt(ctx, x1, y1, x2, y2, a.seed, 7, a.jitter, '#ffffff', 0.8, al, 0.85);
        }

        var rt = fx.clamp01(t / 0.4);
        if (rt < 1) {
          fx.ring(ctx, cx, cy, 6 + 62 * fx.ease.outQuint(rt), 3 * (1 - rt) + 0.4, '#b4a2ff', 0.5 * (1 - rt));
        }

        for (var k = 0; k < sparks.length; k++) {
          var sp = sparks[k];
          var age = fx.clamp01((t - sp.delay) / sp.life);
          if (age <= 0 || age >= 1) continue;
          var d = sp.dist + sp.speed * age;
          fx.blob(ctx, cx + Math.cos(sp.ang) * d, cy + Math.sin(sp.ang) * d,
            sp.size * (1 - age * 0.4), '#e3dcff', (1 - age) * 0.8);
        }
      }
    };
  });
})();
