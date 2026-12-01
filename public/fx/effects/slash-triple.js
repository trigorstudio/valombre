/* ASSET BOOK · combat / slash-triple
   Three nested crescent cuts, staggered left to right. */
(function () {
  'use strict';

  window.EffectLab.register('slash-triple', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 1.45;
    var rnd = fx.rng(8081);

    var cuts = [
      { r: h * 0.78, a0: -2.2, a1: -1.15, delay: 0.0, dur: 0.2, w: 12, core: '#eafcff', halo: '#4fc3ff' },
      { r: h * 0.92, a0: -2.05, a1: -1.0, delay: 0.11, dur: 0.21, w: 13, core: '#ffffff', halo: '#5bb2ff' },
      { r: h * 1.06, a0: -1.9, a1: -0.9, delay: 0.23, dur: 0.23, w: 15, core: '#ffffff', halo: '#8fe0ff' }
    ];

    var sparks = [];
    for (var i = 0; i < 26; i++) {
      sparks.push({
        cut: i % 3,
        along: rnd(),
        v: 14 + rnd() * 34,
        ang: (rnd() - 0.5) * 0.8,
        len: 3 + rnd() * 6,
        width: 0.6 + rnd() * 1.0,
        life: 0.28 + rnd() * 0.3
      });
    }

    return {
      draw: function (ctx, t) {
        var fadeAll = 1 - fx.ease.inQuad(fx.clamp01((t - 0.6) / 0.4));
        ctx.lineCap = 'round';

        for (var c = 0; c < cuts.length; c++) {
          var cut = cuts[c];
          var p = fx.ease.outQuint(fx.clamp01((t - cut.delay) / cut.dur));
          if (p <= 0) continue;
          var local = fx.clamp01((t - cut.delay) / (cut.dur + 0.32));
          var fade = (1 - fx.ease.inQuad(local)) * fadeAll;
          var end = cut.a0 + (cut.a1 - cut.a0) * p;

          fx.bladeArc(ctx, cx, cy, cut.r, cut.a0, end, cut.w * 2.4, 2, cut.halo, 0.10 * fade);
          fx.bladeArc(ctx, cx, cy, cut.r, cut.a0, end, cut.w, 1.2, cut.halo, 0.30 * fade);
          fx.bladeArc(ctx, cx, cy, cut.r, cut.a0, end, cut.w * 0.5, 0.5, cut.core, 0.92 * fade);

          var hx = cx + Math.cos(end) * cut.r;
          var hy = cy + Math.sin(end) * cut.r;
          fx.glow(ctx, hx, hy, 15, '#eafcff', 0.7 * fade);
          fx.shine(ctx, hx, hy, 8, 1.2, '#ffffff', 0.75 * fade, end);
        }

        for (var i = 0; i < sparks.length; i++) {
          var s = sparks[i];
          var cutRef = cuts[s.cut];
          var when = cutRef.delay + cutRef.dur * 0.55 + s.along * 0.2;
          var age = fx.clamp01((t - when) / s.life);
          if (age <= 0 || age >= 1) continue;
          var sA0 = cutRef.a0 + (cutRef.a1 - cutRef.a0) * s.along;
          var d = cutRef.r + 4 + s.v * age;
          var ang = sA0 + s.ang * age;
          var x = cx + Math.cos(ang) * d;
          var y = cy + Math.sin(ang) * d;
          fx.spark(ctx, x, y,
            x + Math.cos(ang) * s.len, y + Math.sin(ang) * s.len,
            s.width * (1 - age * 0.6), '#d9f4ff', (1 - age) * fadeAll * 0.9);
        }
      }
    };
  });
})();
