/* ASSET BOOK · legendary / katana-draw
   One clean iai cut, silver-blue, with a blade glint. */
(function () {
  'use strict';

  window.EffectLab.register('katana-draw', function (w, h, fx) {
    var y0 = h * 0.46;
    var x0 = w * 0.1;
    var x1 = w * 0.9;

    return {
      draw: function (ctx, t) {
        var trim = fx.clamp01(t / 0.34);
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.55) / 0.45));
        var bow = 5;

        // afterimages
        for (var k = 3; k >= 1; k--) {
          var off = k * 3.2;
          fx.streak(ctx, x0, y0 - off, x1, y0 + off, bow, 6 - k, '#7fd4ff', 0.12 * fade * trim, trim);
        }

        // main blade
        fx.streak(ctx, x0, y0, x1, y0, bow + 2, 13, '#7fd4ff', 0.35 * fade, trim);
        fx.streak(ctx, x0, y0, x1, y0, bow, 6.5, '#d8f6ff', 0.85 * fade, trim);
        fx.streak(ctx, x0 + 6, y0, x1 - 6, y0, bow * 0.4, 2.2, '#ffffff', 0.95 * fade, trim);

        // leading glint
        if (trim < 1) {
          var hx = x0 + (x1 - x0) * trim;
          fx.star(ctx, hx, y0, 5, 14, 2.4, t * 6, '#ffffff', 0.85);
          fx.glow(ctx, hx, y0, 26, '#9fe8ff', 0.55);
        }

        // trailing sparks
        var tail = fx.ease.outCubic(fx.clamp01((t - 0.18) / 0.5));
        if (tail > 0) {
          for (var i = 0; i < 10; i++) {
            var p = i / 10;
            var sx = x0 + (x1 - x0) * p;
            var sy = y0 + Math.sin(p * 9 + t * 8) * 8;
            fx.blob(ctx, sx, sy, 1.2 + (1 - p) * 1.6, i % 3 ? '#9fe8ff' : '#ffffff', 0.5 * fade * tail);
          }
        }

        // draw flash at the origin
        var flash = 1 - fx.ease.outCubic(fx.clamp01(t / 0.3));
        if (flash > 0) {
          fx.shine(ctx, x0 + 4, y0, 30, 2.4, '#e8fbff', 0.5 * flash, 0.1);
          fx.ring(ctx, x0 + 4, y0, 6 + 18 * (1 - flash), 2 * flash, '#9fe8ff', 0.5 * flash);
        }
      }
    };
  });
})();
