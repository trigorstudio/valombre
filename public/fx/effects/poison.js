/* ASSET BOOK · status / poison
   Three states: bubbles swell in, rise in a loop, then fade. */
(function () {
  'use strict';

  window.EffectLab.register('poison', function (w, h, fx) {
    var cx = w * 0.5;
    var ground = h * 0.82;
    var rnd = fx.rng(4412);

    var bubbles = [];
    for (var i = 0; i < 22; i++) {
      bubbles.push({
        x: (rnd() - 0.5) * 76,
        r: 1.6 + rnd() * 4,
        speed: rnd() < 0.5 ? 1 : 2,
        phase: rnd(),
        sway: 2 + rnd() * 7,
        seed: rnd() * 6
      });
    }

    function bubble(ctx, x, y, r, a) {
      fx.glow(ctx, x, y, r * 2.4, '#6fcf6a', 0.16 * a);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = fx.rgba('#8ee88a', 0.16 * a);
      ctx.fill();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = fx.rgba('#d6ffb0', 0.7 * a);
      ctx.stroke();
      fx.blob(ctx, x - r * 0.32, y - r * 0.32, r * 0.3, '#ecffd6', 0.8 * a);
    }

    function pool(ctx, a, grow) {
      ctx.beginPath();
      ctx.ellipse(cx, ground, 40 * grow, 13 * grow, 0, 0, Math.PI * 2);
      ctx.fillStyle = fx.rgba('#4f9e4a', 0.18 * a);
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = fx.rgba('#a7ef9a', 0.4 * a);
      ctx.stroke();
      fx.glow(ctx, cx, ground, 44 * grow, '#6fcf6a', 0.16 * a);
    }

    function rise(ctx, t, a, grow) {
      for (var i = 0; i < bubbles.length; i++) {
        var b = bubbles[i];
        var age = (t * b.speed + b.phase) % 1;
        var x = cx + b.x + Math.sin(age * 6 + b.seed) * b.sway;
        var y = ground - 8 - (ground - 26) * age;
        var fade = Math.min(1, age * 6) * (1 - age * 0.7);
        bubble(ctx, x, y, b.r * grow, a * fade);
      }
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        fx.glow(ctx, cx, ground - 24, 58 * e, '#4f9e4a', 0.24 * e);
        pool(ctx, e, e);
        rise(ctx, t * 0.5, e, e);
      },
      loop: function (ctx, t) {
        pool(ctx, 1, 1);
        fx.glow(ctx, cx, ground - 26, 52, '#4f9e4a', 0.18);
        rise(ctx, t, 1, 1);
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        rise(ctx, t * 0.6, a * 0.8, 1 + 0.2 * t);
        pool(ctx, a, 1 - 0.35 * t);
      }
    };
  });
})();
