/* ASSET BOOK · status / bleed
   Three states: the wound opens, drips in a loop, then clots. */
(function () {
  'use strict';

  window.EffectLab.register('bleed', function (w, h, fx) {
    var cx = w * 0.5;
    var wound = h * 0.4;
    var ground = h * 0.88;
    var rnd = fx.rng(6620);

    var drops = [];
    for (var i = 0; i < 7; i++) {
      drops.push({
        x: (rnd() - 0.5) * 26,
        delay: rnd(),
        speed: rnd() < 0.5 ? 1 : 2,
        size: 1.6 + rnd() * 2.2
      });
    }

    function drop(ctx, x, y, s, a) {
      ctx.beginPath();
      ctx.moveTo(x, y - s * 2.2);
      ctx.quadraticCurveTo(x + s, y - s * 0.4, x, y);
      ctx.quadraticCurveTo(x - s, y - s * 0.4, x, y - s * 2.2);
      ctx.closePath();
      ctx.fillStyle = fx.rgba('#ff5964', 0.85 * a);
      ctx.fill();
      fx.blob(ctx, x, y - s * 0.8, s * 1.2, '#ffc2c8', 0.3 * a);
    }

    function pool(ctx, grow, a) {
      ctx.beginPath();
      ctx.ellipse(cx, ground, 34 * grow, 9 * grow, 0, 0, Math.PI * 2);
      ctx.fillStyle = fx.rgba('#c22b3c', 0.35 * a);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = fx.rgba('#ff8a94', 0.4 * a);
      ctx.stroke();
    }

    function dripping(ctx, t, a, intensity) {
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        if (i / drops.length > intensity) continue;
        var age = (t * d.speed + d.delay) % 1;
        var y = wound + (ground - 6 - wound) * fx.ease.inQuad(age);
        var x = cx + d.x + (d.x > 0 ? 2 : -2) * age;
        if (age < 0.92) drop(ctx, x, y, d.size, a);
        fx.blob(ctx, x, ground - 4, d.size * 1.4, '#ff5964', 0.25 * a * age);
      }
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        fx.glow(ctx, cx, wound, 34 * e, '#d43a48', 0.3 * e);
        fx.ring(ctx, cx, wound, 6 + 18 * e, 1.6 * (1 - t) + 0.3, '#ff8a94', 0.5 * e);
        for (var k = 0; k < 5; k++) {
          var ang = -1.2 + k * 0.55;
          fx.spark(ctx, cx, wound, cx + Math.cos(ang) * 22 * e, wound + Math.sin(ang) * 22 * e,
            1.6, '#ffc2c8', 0.55 * e);
        }
        pool(ctx, e, e);
        dripping(ctx, t * 0.6, e, 0.5);
      },
      loop: function (ctx, t) {
        fx.glow(ctx, cx, wound, 30, '#d43a48', 0.24);
        pool(ctx, 1, 1);
        dripping(ctx, t, 1, 1);
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        fx.glow(ctx, cx, wound, 26 * a + 4, '#d43a48', 0.2 * a);
        pool(ctx, 1 - 0.25 * t, a);
        dripping(ctx, t * 0.35, a * 0.55, 0.35);
        fx.ring(ctx, cx, wound, 8 + 26 * fx.ease.outCubic(t), 1.2 * (1 - t), '#ffc2c8', 0.3 * a);
      }
    };
  });
})();
