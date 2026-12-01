/* ASSET BOOK · nature / thorn-whip
   A tapered green lash sweeping across the stage, studded with thorns. */
(function () {
  'use strict';

  window.EffectLab.register('thorn-whip', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 1.3;
    var R = h * 0.95;
    var A0 = -2.05, A1 = -0.72;
    var rnd = fx.rng(6162);

    var sparks = [];
    for (var i = 0; i < 18; i++) {
      sparks.push({
        along: rnd(),
        v: 18 + rnd() * 46,
        len: 3 + rnd() * 6,
        width: 0.7 + rnd() * 1.0,
        life: 0.3 + rnd() * 0.3
      });
    }

    return {
      draw: function (ctx, t) {
        var sweep = fx.ease.outQuint(fx.clamp01(t / 0.26));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.5) / 0.5));
        if (fade <= 0) return;
        var end = A0 + (A1 - A0) * sweep;
        var r = R;
        ctx.lineCap = 'round';

        fx.bladeArc(ctx, cx, cy, r, A0, end, 24, 2, '#2e5a26', 0.2 * fade);
        fx.bladeArc(ctx, cx, cy, r, A0, end, 13, 1.4, '#5fbf5a', 0.5 * fade);
        fx.bladeArc(ctx, cx, cy, r, A0, end, 5.5, 0.5, '#d8ffb0', 0.95 * fade);

        // thorns along the lash
        var n = 18;
        for (var i = 0; i < n; i++) {
          var a = A0 + (end - A0) * (i / n);
          var x = cx + Math.cos(a) * (r + 4);
          var y = cy + Math.sin(a) * (r + 4);
          var alpha = fade * (0.5 + 0.5 * Math.sin(t * 20 + i));
          fx.poly(ctx, [
            [x - Math.cos(a + 1.57) * 2, y - Math.sin(a + 1.57) * 2],
            [x + Math.cos(a + 1.57) * 2, y + Math.sin(a + 1.57) * 2],
            [x + Math.cos(a) * 9, y + Math.sin(a) * 9]
          ], '#a8e07a', 0.8 * alpha);
        }

        var hx = cx + Math.cos(end) * r;
        var hy = cy + Math.sin(end) * r;
        fx.glow(ctx, hx, hy, 16, '#d8ffb0', 0.6 * fade);

        for (var k = 0; k < sparks.length; k++) {
          var s = sparks[k];
          var sa = (s.along - (1 - sweep)) * 0.6;
          if (sa < 0) continue;
          var ang = A0 + (A1 - A0) * s.along;
          var d = r + 6 + s.v * sa;
          var x2 = cx + Math.cos(ang) * d;
          var y2 = cy + Math.sin(ang) * d;
          fx.spark(ctx, x2, y2,
            x2 + Math.cos(ang) * s.len, y2 + Math.sin(ang) * s.len,
            s.width, '#b6f58a', (1 - sa) * (1 - sa) * 0.7 * fade);
        }

        // hit burst at the end of the sweep
        var hit = fx.clamp01((t - 0.4) / 0.24);
        if (hit > 0 && hit < 1) {
          var ex = cx + Math.cos(A1) * r;
          var ey = cy + Math.sin(A1) * r;
          var burst = 1 - fx.ease.outQuad(hit);
          fx.glow(ctx, ex, ey, 26 * burst + 4, '#a8e07a', 0.6 * burst);
          fx.ring(ctx, ex, ey, 4 + 26 * fx.ease.outQuint(hit), 2 * (1 - hit), '#d8ffb0', 0.5 * (1 - hit));
        }
      }
    };
  });
})();
