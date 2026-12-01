/* ASSET BOOK · status / haste
   Three states: wind spirals in, rushes in a loop, dissipates. */
(function () {
  'use strict';

  window.EffectLab.register('haste', function (w, h, fx) {
    var cx = w * 0.5;
    var cy = h * 0.5;
    var TAU = Math.PI * 2;

    function wind(ctx, t, a, spin) {
      for (var i = 0; i < 4; i++) {
        var r = 26 + i * 9;
        var dir = i % 2 ? -1 : 1;
        var a0 = t * TAU * spin * dir + i * 1.7;
        var a1 = a0 + 1.15 + 0.3 * Math.sin(i + t * Math.PI * 2);
        fx.crescent(ctx, 0, 0, r, 2.4 - i * 0.25, a0, a1,
          i % 2 ? '#6fe9ff' : '#bff8ff', (0.55 - i * 0.08) * a);
      }
      for (var k = 0; k < 3; k++) {
        var ang = t * TAU * 2 + k * 2.1;
        var x = Math.cos(ang) * 38;
        var y = Math.sin(ang) * 30;
        fx.streak(ctx, x - 10, y - 3, x + 10, y + 3, 4, 1.6, '#e0fbff', 0.35 * a, 1);
      }
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        fx.glow(ctx, cx, cy, 54 * e, '#3fd0ee', 0.22 * e);
        fx.ring(ctx, cx, cy, 12 + 34 * e, 2 * (1 - t) + 0.3, '#bff8ff', 0.5 * e);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(e, e);
        wind(ctx, t * 0.5, e, 2.2);
        ctx.restore();
      },
      loop: function (ctx, t) {
        fx.glow(ctx, cx, cy, 50, '#3fd0ee', 0.16);
        ctx.save();
        ctx.translate(cx, cy);
        var s = 0.96 + 0.04 * Math.sin(t * TAU);
        ctx.scale(1, s);
        wind(ctx, t, 1, 1);
        ctx.restore();
        fx.star(ctx, cx, cy, 4, 2.2, 0.9, t * Math.PI * 2, '#e0fbff', 0.35);
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        fx.glow(ctx, cx, cy, 34 * a + 6, '#3fd0ee', 0.12 * a);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1 + 0.25 * t, 1 + 0.25 * t);
        wind(ctx, t * 0.4, a * 0.7, 0.8);
        ctx.restore();
      }
    };
  });
})();
