/* ASSET BOOK · status / might
   Three states: the rage aura ignites, pulses, then fades. */
(function () {
  'use strict';

  window.EffectLab.register('might', function (w, h, fx) {
    var cx = w * 0.5;
    var cy = h * 0.52;
    var TAU = Math.PI * 2;
    var rnd = fx.rng(8845);

    var embers = [];
    for (var i = 0; i < 22; i++) {
      embers.push({
        x: (rnd() - 0.5) * 54,
        rise: 26 + rnd() * 46,
        sway: 2 + rnd() * 7,
        speed: rnd() < 0.5 ? 1 : 2,
        phase: rnd(),
        size: 0.8 + rnd() * 1.6
      });
    }

    function waves(ctx, t, a, radius) {
      for (var k = 0; k < 3; k++) {
        var p = (t + k / 3) % 1;
        var r = radius * (0.4 + 0.6 * p);
        ctx.beginPath();
        ctx.ellipse(cx, cy + 18, r, r * 0.42, 0, 0, TAU);
        ctx.lineWidth = 2.4 * (1 - p) + 0.3;
        ctx.strokeStyle = fx.rgba('#ffb36a', 0.4 * (1 - p) * a);
        ctx.stroke();
      }
    }

    function emberField(ctx, t, a) {
      for (var i = 0; i < embers.length; i++) {
        var e = embers[i];
        var age = (t * e.speed + e.phase) % 1;
        var x = cx + e.x + Math.sin(age * 6 + e.phase * 5) * e.sway;
        var y = cy + 26 - e.rise * age;
        fx.blob(ctx, x, y, e.size * 2.2, '#ff5a4a', 0.18 * (1 - age) * a);
        fx.blob(ctx, x, y, e.size * 0.8, '#ffd0a0', 0.75 * (1 - age) * a);
      }
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        fx.glow(ctx, cx, cy, 62 * e, '#ff3d2e', 0.32 * e);
        ctx.beginPath();
        ctx.ellipse(cx, cy + 6, 26 * e, 40 * e, 0, 0, TAU);
        ctx.fillStyle = fx.rgba('#ff5a4a', 0.1 * e);
        ctx.fill();
        waves(ctx, t * 0.5, e, 46);
        emberField(ctx, t * 0.6, e);
        fx.ring(ctx, cx, cy + 18, 8 + 34 * e, 2 * (1 - t) + 0.3, '#ffd0a0', 0.45 * e);
      },
      loop: function (ctx, t) {
        var pulse = 0.85 + 0.15 * Math.sin(t * TAU * 2);
        fx.glow(ctx, cx, cy, 58, '#ff3d2e', 0.28 * pulse);
        ctx.beginPath();
        ctx.ellipse(cx, cy + 6, 26, 40 * pulse, 0, 0, TAU);
        ctx.fillStyle = fx.rgba('#ff5a4a', 0.1);
        ctx.fill();
        waves(ctx, t, 1, 48);
        emberField(ctx, t, 1);
        fx.crescent(ctx, cx, cy, 34, 2, -0.8 + t * TAU, 0.1 + t * TAU, '#ffb36a', 0.25);
        fx.crescent(ctx, cx, cy, 40, 1.6, 2.2 + t * TAU, 3 + t * TAU, '#ff8a6a', 0.2);
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        fx.glow(ctx, cx, cy, 50 * a + 4, '#ff3d2e', 0.22 * a);
        waves(ctx, t * 0.5, a * 0.8, 48);
        emberField(ctx, t * 0.5, a * 0.7);
        fx.ring(ctx, cx, cy + 18, 12 + 40 * fx.ease.outCubic(t), 1.2 * (1 - t), '#ffd0a0', 0.3 * a);
      }
    };
  });
})();
