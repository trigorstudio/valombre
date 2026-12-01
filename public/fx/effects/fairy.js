/* ASSET BOOK · status / fairy
   Three states: the fairy appears, circles the target, then leaves. */
(function () {
  'use strict';

  window.EffectLab.register('fairy', function (w, h, fx) {
    var cx = w * 0.5;
    var cy = h * 0.46;
    var TAU = Math.PI * 2;

    function pos(t, scale, lift) {
      var a = t * TAU * 2 + 0.6;
      return {
        x: cx + Math.cos(a) * 36 * scale,
        y: cy + Math.sin(a * 2) * 13 * scale - 2 - lift,
        a: a
      };
    }

    function fairy(ctx, x, y, s, a, flap) {
      fx.glow(ctx, x, y, 30 * s, '#ffb8f0', 0.4 * a);
      // wings
      ctx.save();
      ctx.translate(x, y);
      for (var side = -1; side <= 1; side += 2) {
        ctx.save();
        ctx.rotate(side * (0.5 + flap * 0.35));
        ctx.beginPath();
        ctx.ellipse(side * 8 * s, -4 * s, 11 * s, 5.4 * s, side * 0.35, 0, TAU);
        ctx.fillStyle = fx.rgba('#eaffff', 0.55 * a);
        ctx.fill();
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = fx.rgba('#ffffff', 0.65 * a);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      fx.blob(ctx, x, y, 4.8 * s, '#fff6ff', 0.95 * a);
      fx.blob(ctx, x, y + 3 * s, 3.2 * s, '#ffb8f0', 0.85 * a);
      fx.star(ctx, x, y, 4, 3.2 * s, 1.3 * s, flap * 3, '#eaffff', 0.8 * a);
    }

    function trail(ctx, t, a, s) {
      for (var k = 1; k <= 6; k++) {
        var p = pos(t - k * 0.028, s, 0);
        fx.blob(ctx, p.x, p.y, (3.2 - k * 0.36) * s, k % 2 ? '#ffd6f8' : '#c8ffe8', (0.5 - k * 0.07) * a);
      }
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        var p = pos(0, 1, 0);
        fx.glow(ctx, cx, cy, 46 * e, '#ffb8f0', 0.18 * e);
        trail(ctx, t * 0.4, e, e);
        fairy(ctx, p.x, p.y, e, e, t * 3);
        for (var i = 0; i < 5; i++) {
          var ang = i * 1.26 + t * 2;
          fx.blob(ctx, cx + Math.cos(ang) * 24 * e, cy + Math.sin(ang) * 24 * e, 2.2, '#eaffff', 0.5 * e);
        }
      },
      loop: function (ctx, t) {
        var p = pos(t, 1, 0);
        fx.glow(ctx, cx, cy, 42, '#ffb8f0', 0.14);
        trail(ctx, t, 1, 1);
        fairy(ctx, p.x, p.y, 1, 1, Math.sin(t * TAU * 6) * 0.5 + 0.5);
        fx.blob(ctx, p.x, p.y, 2.2, '#ffffff', 0.8);
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        var p = pos(0.2, 1, 46 * fx.ease.inCubic(t));
        trail(ctx, 0.2, a * 0.6, 1);
        fairy(ctx, p.x, p.y, 1 - 0.3 * t, a, 1);
        fx.blob(ctx, p.x, p.y - 8 * t, 4 + 8 * t, '#eaffff', 0.15 * a);
      }
    };
  });
})();
