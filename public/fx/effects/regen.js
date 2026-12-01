/* ASSET BOOK · status / regen
   Three states: motes bloom, keep rising, then settle. */
(function () {
  'use strict';

  window.EffectLab.register('regen', function (w, h, fx) {
    var cx = w * 0.5;
    var cy = h * 0.72;
    var rnd = fx.rng(9081);

    var motes = [];
    for (var i = 0; i < 30; i++) {
      motes.push({
        x: (rnd() - 0.5) * 62,
        rad: 6 + rnd() * 18,
        rise: 30 + rnd() * 54,
        sway: 2 + rnd() * 6,
        phase: rnd(),
        size: 0.9 + rnd() * 1.8,
        speed: rnd() < 0.5 ? 1 : 2,
        gold: rnd() < 0.3
      });
    }

    function field(ctx, t, a, grow) {
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        var age = (t * m.speed + m.phase) % 1;
        var ang = age * 6 + m.phase * 6;
        var x = cx + m.x + Math.cos(ang) * m.rad * 0.4;
        var y = cy - 4 - m.rise * age + Math.sin(ang) * 4;
        var s = Math.sin(Math.PI * age) * a;
        fx.blob(ctx, x, y, m.size * 2.2 * grow, m.gold ? '#ffe9a8' : '#4fc47c', 0.22 * s);
        fx.blob(ctx, x, y, m.size * grow, m.gold ? '#fff3cf' : '#c8ffd6', 0.85 * s);
      }
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        fx.glow(ctx, cx, cy - 12, 56 * e, '#4fc47c', 0.26 * e);
        fx.ring(ctx, cx, cy - 6, 10 + 40 * e, 2.2 * (1 - t) + 0.4, '#c8ffb0', 0.5 * e);
        field(ctx, t * 0.7, e, e);
      },
      loop: function (ctx, t) {
        fx.glow(ctx, cx, cy - 12, 54, '#4fc47c', 0.22);
        fx.ring(ctx, cx, cy - 30, 20 + 30 * t, 1.4 * (1 - t) + 0.2, '#c8ffb0', 0.28 * (1 - t));
        field(ctx, t, 1, 1);
        fx.shine(ctx, cx, cy - 26, 18, 1.4, '#ffffff', 0.18 + 0.14 * Math.sin(t * Math.PI * 2), 0.5);
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        fx.glow(ctx, cx, cy - 12, 46 * a + 4, '#4fc47c', 0.18 * a);
        field(ctx, t * 0.5, a * 0.7, 1 - 0.2 * t);
        fx.ring(ctx, cx, cy - 6, 12 + 44 * fx.ease.outCubic(t), 1.2 * (1 - t), '#c8ffb0', 0.3 * a);
      }
    };
  });
})();
