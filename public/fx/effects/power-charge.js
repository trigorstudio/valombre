/* ASSET BOOK · status / power-charge
   Three states: the aura bursts, streams upward, then fades. */
(function () {
  'use strict';

  window.EffectLab.register('power-charge', function (w, h, fx) {
    var cx = w * 0.5;
    var base = h * 0.84;
    var top = h * 0.06;
    var rnd = fx.rng(3317);

    var streams = [];
    for (var i = 0; i < 30; i++) {
      streams.push({
        x: (rnd() - 0.5) * 58,
        w: 0.7 + rnd() * 1.6,
        len: 10 + rnd() * 26,
        speed: rnd() < 0.5 ? 1 : 2,
        phase: rnd(),
        wob: 1 + rnd() * 3
      });
    }

    function column(ctx, t, a, scale, lift) {
      fx.glow(ctx, cx, h * 0.52 - lift * 0.5, 74 * scale, '#ffcf4a', 0.2 * a);
      for (var i = 0; i < streams.length; i++) {
        var s = streams[i];
        var age = (t * s.speed + s.phase) % 1;
        var y = base - (base - top) * age - lift;
        var x = cx + s.x * (1 - age * 0.2) + Math.sin(age * 9 + s.phase * 6) * s.wob;
        var len = s.len * (1 + age * 0.6) * scale;
        fx.streak(ctx, x, y + len, x, y, 3, s.w * scale * (1 - age * 0.4), '#ffe066', 0.55 * a * (1 - age), 1);
      }
      fx.blob(ctx, cx, h * 0.55 - lift * 0.6, 11 * scale, '#fff6c8', 0.55 * a);
      fx.glow(ctx, cx, h * 0.55 - lift * 0.6, 34 * scale, '#ffe9a0', 0.4 * a);
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        fx.glow(ctx, cx, base - 20, 70 * e, '#ffcf4a', 0.36 * e);
        column(ctx, t * 0.6, e, e, (1 - e) * 24);
        fx.ring(ctx, cx, base, 10 + 50 * e, 2.6 * (1 - t) + 0.3, '#ffe9a0', 0.5 * e);
        for (var k = -1; k <= 1; k += 2) {
          fx.bolt(ctx, cx + k * 24, base - 8, cx + k * 36, h * 0.3, 90 + k, 4, 6, '#fff6c8', 1.4, 0.6 * e, 0.7);
        }
      },
      loop: function (ctx, t) {
        var flick = 0.75 + 0.25 * Math.sin(t * Math.PI * 6);
        fx.glow(ctx, cx, base - 24, 74, '#ffcf4a', 0.3 * flick);
        column(ctx, t, 1, 1, 0);
        for (var k = 0; k < 2; k++) {
          var p = (t + k * 0.5) % 1;
          var side = k ? 1 : -1;
          fx.bolt(ctx, cx + side * 20, base - 14, cx + side * (26 + 16 * p), base - 70 - p * 30,
            110 + k * 17, 4, 5, '#fff6c8', 1.2, 0.5 * (1 - p), 0.6);
        }
        fx.ring(ctx, cx, base, 26 + 12 * Math.sin(t * Math.PI * 2), 6, '#ffd76a', 0.18);
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        var lift = 40 * fx.ease.inCubic(t);
        fx.glow(ctx, cx, base - 24 - lift, 56 * a + 6, '#ffcf4a', 0.24 * a);
        column(ctx, t * 0.4, a * 0.8, 1 - 0.25 * t, lift);
        fx.ring(ctx, cx, base - lift, 14 + 44 * fx.ease.outCubic(t), 1.4 * (1 - t), '#ffe9a0', 0.32 * a);
      }
    };
  });
})();
