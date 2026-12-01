/* ASSET BOOK · combat / slash-arc
   One tapered crescent blade sweeping across the stage. */
(function () {
  'use strict';

  window.EffectLab.register('slash-arc', function (w, h, fx) {
    // centre sits below the stage so the blade crosses the middle
    var cx = w * 0.5, cy = h * 1.18;
    var R = h * 0.78;
    var A0 = -2.3, A1 = -0.85;
    var rnd = fx.rng(9127);
    var sparks = [];
    for (var i = 0; i < 20; i++) {
      sparks.push({
        a: A0 + (A1 - A0) * rnd(),
        rad: R + (rnd() - 0.5) * 14,
        v: 14 + rnd() * 40,
        spin: (rnd() - 0.5) * 0.5,
        len: 3 + rnd() * 7,
        width: 0.7 + rnd() * 1.2,
        life: 0.3 + rnd() * 0.35
      });
    }

    return {
      draw: function (ctx, t) {
        var sweep = fx.ease.outQuint(fx.clamp01(t / 0.3));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.5) / 0.5));
        if (fade <= 0) return;

        var end = A0 + (A1 - A0) * sweep;
        var drift = 7 * fx.ease.outCubic(fx.clamp01((t - 0.25) / 0.75));
        var r = R + drift;
        ctx.lineCap = 'round';

        fx.bladeArc(ctx, cx, cy, r, A0, end, 26, 2.4, '#ff3d18', 0.10 * fade);
        fx.bladeArc(ctx, cx, cy, r, A0, end, 14, 1.4, '#ff9c4a', 0.30 * fade);
        fx.bladeArc(ctx, cx, cy, r, A0, end, 6.5, 0.6, '#fff3dc', 0.95 * fade);
        // cold-white edge on the inside of the arc
        fx.bladeArc(ctx, cx, cy, r - 3.4, A0 + 0.03, end, 1.6, 0.3, '#ffffff', 0.8 * fade);

        var hx = cx + Math.cos(end) * r;
        var hy = cy + Math.sin(end) * r;
        fx.glow(ctx, hx, hy, 18, '#fff2d2', 0.8 * fade);
        fx.shine(ctx, hx, hy, 9, 1.4, '#ffffff', 0.85 * fade, end);

        if (t < 0.18) {
          var wind = 1 - fx.clamp01(t / 0.18);
          var sx = cx + Math.cos(A0) * r, sy = cy + Math.sin(A0) * r;
          fx.glow(ctx, sx, sy, 12, '#ffd9a0', 0.5 * wind);
        }

        for (var i = 0; i < sparks.length; i++) {
          var s = sparks[i];
          var delay = 0.3 * ((s.a - A0) / (A1 - A0));
          if (t < delay) continue;
          var age = fx.clamp01((t - delay) / s.life);
          var ang = s.a + age * s.spin;
          var rad = s.rad + s.v * age;
          var x = cx + Math.cos(ang) * rad;
          var y = cy + Math.sin(ang) * rad;
          var alpha = (1 - age) * (1 - age) * fade;
          var len = s.len * (1 - 0.4 * age);
          fx.spark(ctx, x, y,
            x + Math.cos(ang) * len, y + Math.sin(ang) * len,
            s.width * (1 - 0.5 * age),
            age < 0.3 ? '#fff6e2' : '#ffb46a', alpha);
        }
      }
    };
  });
})();
