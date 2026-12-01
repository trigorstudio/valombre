/* ASSET BOOK · status / focus
   Three states: rings settle, runes orbit, then everything dissolves. */
(function () {
  'use strict';

  window.EffectLab.register('focus', function (w, h, fx) {
    var cx = w * 0.5;
    var cy = h * 0.5;
    var TAU = Math.PI * 2;

    function ringGapped(ctx, r, rot, gap, a) {
      for (var seg = 0; seg < 2; seg++) {
        var a0 = rot + seg * Math.PI + gap;
        ctx.beginPath();
        ctx.arc(cx, cy, r, a0, a0 + Math.PI - gap * 2);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = fx.rgba('#c9b8ff', 0.55 * a);
        ctx.stroke();
      }
    }

    function runes(ctx, t, a, scale) {
      for (var i = 0; i < 4; i++) {
        var ang = t * TAU + i * (TAU / 4) + 0.4;
        var x = cx + Math.cos(ang) * 36 * scale;
        var y = cy + Math.sin(ang) * 26 * scale;
        fx.star(ctx, x, y, 4, 4.4 * scale, 1.5 * scale, ang * 2, '#e8e0ff', 0.8 * a);
        fx.blob(ctx, x, y, 3 * scale, '#a98cff', 0.3 * a);
      }
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        fx.glow(ctx, cx, cy, 58 * e, '#7f5cff', 0.22 * e);
        ringGapped(ctx, 18 + 26 * e, t * 0.4, 0.4, e);
        ringGapped(ctx, 28 + 30 * e, -t * 0.3, 0.3, e * 0.7);
        runes(ctx, 0, e, e);
        fx.ring(ctx, cx, cy, 10 + 30 * e, 1.6 * (1 - t) + 0.3, '#c9b8ff', 0.4 * e);
      },
      loop: function (ctx, t) {
        var breathe = 1 + 0.04 * Math.sin(t * TAU);
        fx.glow(ctx, cx, cy, 52 * breathe, '#7f5cff', 0.16);
        ringGapped(ctx, 44 * breathe, t * TAU, 0.38, 1);
        ringGapped(ctx, 56 * breathe, -t * TAU, 0.3, 0.6);
        ringGapped(ctx, 30 * breathe, t * Math.PI * 4, 0.5, 0.5);
        runes(ctx, t, 1, 1);
        fx.shine(ctx, cx, cy, 16, 1.2, '#ffffff', 0.2 + 0.12 * Math.sin(t * TAU * 2), 0.6);
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        fx.glow(ctx, cx, cy, 46 * a + 4, '#7f5cff', 0.16 * a);
        ringGapped(ctx, 44 + 14 * t, t * 0.2, 0.38 + 0.2 * t, a * 0.6);
        ringGapped(ctx, 56 + 18 * t, -t * 0.2, 0.3 + 0.2 * t, a * 0.4);
        runes(ctx, t * 0.4, a * 0.6, 1 + 0.2 * t);
        ctx.beginPath();
        ctx.arc(cx, cy, 12 + 44 * fx.ease.outCubic(t), 0, TAU);
        ctx.lineWidth = 1.2 * (1 - t);
        ctx.strokeStyle = fx.rgba('#e8e0ff', 0.4 * a);
        ctx.stroke();
      }
    };
  });
})();
