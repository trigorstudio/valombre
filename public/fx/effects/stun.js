/* ASSET BOOK · status / stun
   Three states: stars pop in, orbit, then fall away. */
(function () {
  'use strict';

  window.EffectLab.register('stun', function (w, h, fx) {
    var cx = w * 0.5;
    var cy = h * 0.48;

    function stars(ctx, t, a, grow, drop) {
      for (var i = 0; i < 4; i++) {
        var ang = t * Math.PI * 2 + i * (Math.PI / 2) + 0.5;
        var r = 24 * grow;
        var x = cx + Math.cos(ang) * r;
        var y = cy - 14 + Math.sin(ang) * r * 0.45 + drop * i * 5;
        fx.star(ctx, x, y, 5, 6 * grow, 2.4 * grow, ang * 1.3, '#ffd76a', 0.9 * a);
        fx.blob(ctx, x, y, 3.2 * grow, '#fff4c8', 0.6 * a);
      }
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        fx.glow(ctx, cx, cy - 12, 46 * e, '#ffcf5a', 0.25 * e);
        fx.ring(ctx, cx, cy - 12, 10 + 26 * e, 2.4 * (1 - t) + 0.4, '#ffe6a0', 0.5 * e);
        stars(ctx, 0, e, e, 0);
        for (var i = 0; i < 3; i++) {
          var a = i * 2.1 + 1.4;
          fx.bolt(ctx, cx + Math.cos(a) * 18, cy - 4 + Math.sin(a) * 10,
            cx + Math.cos(a) * 8, cy - 14 + Math.sin(a) * 6,
            40 + i, 4, 5, '#fff0b0', 1.4, 0.5 * e, 0.6);
        }
      },
      loop: function (ctx, t) {
        fx.glow(ctx, cx, cy - 12, 40, '#ffcf5a', 0.2);
        var a = 0.85 + 0.15 * Math.sin(t * Math.PI * 2);
        stars(ctx, t, a, 1, 0);
        for (var i = 0; i < 2; i++) {
          var p = (t + i * 0.5) % 1;
          var ang = p * Math.PI * 2 + i * 2.4;
          fx.bolt(ctx, cx + Math.cos(ang) * 20, cy - 10 + Math.sin(ang) * 8,
            cx + Math.cos(ang + 0.5) * 26, cy - 18 + Math.sin(ang + 0.5) * 10,
            70 + i * 7, 3, 4, '#fff0b0', 1.1, 0.55 * (1 - p), 0.5);
        }
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        stars(ctx, 0.2, a, 1 + 0.7 * t, t * 22);
        fx.glow(ctx, cx, cy - 12, 30 * (1 - t) + 6, '#ffcf5a', 0.2 * a);
        fx.ring(ctx, cx, cy - 12, 14 + 46 * fx.ease.outCubic(t), 1.4 * (1 - t) + 0.2, '#ffe6a0', 0.35 * a);
      }
    };
  });
})();
