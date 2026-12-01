/* ASSET BOOK · legendary / flame-sword
   Diagonal cleave with a burning blade. */
(function () {
  'use strict';

  window.EffectLab.register('flame-sword', function (w, h, fx) {
    var x0 = w * 0.12, y0 = h * 0.8;
    var x1 = w * 0.86, y1 = h * 0.28;
    var rnd = fx.rng(4471);

    var embers = [];
    for (var i = 0; i < 30; i++) {
      embers.push({
        p: rnd(),
        off: (rnd() - 0.5) * 22,
        rise: 10 + rnd() * 34,
        phase: rnd() * 6,
        size: 0.7 + rnd() * 1.6
      });
    }

    return {
      draw: function (ctx, t) {
        var trim = fx.clamp01(t / 0.32);
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.6) / 0.4));
        var nx = (y1 - y0), ny = -(x1 - x0);
        var nlen = Math.hypot(nx, ny) || 1;
        nx /= nlen; ny /= nlen;

        // fire trail behind the blade
        fx.streak(ctx, x0, y0, x1, y1, 10, 20, '#ff5a1e', 0.4 * fade, trim);
        // blade
        fx.streak(ctx, x0, y0, x1, y1, 6, 9, '#ff9a3c', 0.75 * fade, trim);
        fx.streak(ctx, x0 + 10, y0 - 4, x1 - 10, y1 + 4, 4, 3.2, '#ffe6c2', 0.9 * fade, trim);

        // flames along the cut
        for (var i = 0; i < 16; i++) {
          var p = i / 16;
          if (p > trim) break;
          var bx = x0 + (x1 - x0) * p;
          var by = y0 + (y1 - y0) * p;
          var fl = 0.7 + 0.3 * Math.sin(t * Math.PI * 6 + i * 1.7);
          var ox = nx * (6 + 8 * Math.sin(i * 2.1 + t * 7));
          var oy = ny * (6 + 8 * Math.sin(i * 2.1 + t * 7));
          fx.blob(ctx, bx + ox, by + oy, (3.4 + 2.4 * Math.sin(i)) * fl, '#ff6a1e', 0.18 * fade);
          fx.blob(ctx, bx + ox * 0.7, by + oy * 0.7, 2.1 * fl, '#ffd27a', 0.5 * fade);
        }

        // embers peel off the blade
        for (var k = 0; k < embers.length; k++) {
          var e = embers[k];
          var px = x0 + (x1 - x0) * e.p;
          var py = y0 + (y1 - y0) * e.p;
          var age = (t * 1.2 + e.phase) % 1;
          if (e.p > trim) continue;
          fx.blob(ctx, px + nx * e.off + Math.sin(age * 6 + e.phase) * 4, py + ny * e.off - e.rise * age,
            e.size * 1.2, '#ffb36a', 0.6 * (1 - age) * fade);
        }

        // tip burst at the end of the cut
        var burst = fx.clamp01((t - 0.26) / 0.34);
        if (burst > 0 && burst < 1) {
          var k2 = 1 - fx.ease.outQuad(burst);
          fx.glow(ctx, x1, y1, 34 * k2 + 8, '#ff9a3c', 0.5 * k2);
          fx.shine(ctx, x1, y1, 26 * k2, 2.4 * k2, '#fff3cf', 0.7 * k2, -0.7);
          fx.ring(ctx, x1, y1, 8 + 44 * fx.ease.outQuint(burst), 2.4 * (1 - burst), '#ffcf8a', 0.5 * k2);
          for (var d = 0; d < 6; d++) {
            var a = d * 1.1 + 0.4;
            fx.spark(ctx, x1, y1, x1 + Math.cos(a) * (16 + 26 * burst), y1 + Math.sin(a) * (16 + 26 * burst),
              1.4, '#ffe6c2', 0.5 * k2);
          }
        }
      }
    };
  });
})();
