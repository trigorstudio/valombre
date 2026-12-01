/* ASSET BOOK · legendary / storm-hammer
   Hammer falls from the sky, lightning discharges on impact. */
(function () {
  'use strict';

  window.EffectLab.register('storm-hammer', function (w, h, fx) {
    var cx = w * 0.58;
    var ground = h * 0.8;
    var rnd = fx.rng(6121);

    var debris = [];
    for (var i = 0; i < 22; i++) {
      debris.push({
        ang: -Math.PI / 2 + (rnd() - 0.5) * 2.2,
        speed: 30 + rnd() * 70,
        size: 0.8 + rnd() * 1.8,
        phase: rnd()
      });
    }

    function hammer(ctx, x, y, rot, a) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      // handle
      fx.streak(ctx, 0, -70, 0, 0, 0, 6, '#7a6a58', 0.85 * a, 1);
      fx.streak(ctx, 0, -70, 0, 0, 0, 2, '#c9b48f', 0.6 * a, 1);
      // head
      ctx.fillStyle = fx.rgba('#6f7488', 0.95 * a);
      ctx.fillRect(-24, -10, 48, 22);
      ctx.fillStyle = fx.rgba('#98a0b8', 0.9 * a);
      ctx.fillRect(-24, -10, 48, 8);
      ctx.fillStyle = fx.rgba('#c8d4ff', 0.8 * a);
      ctx.fillRect(-16, -6, 32, 3);
      // rune
      fx.star(ctx, 0, 0, 4, 5, 1.4, rot * 2, '#e8f6ff', 0.8 * a);
      fx.glow(ctx, 0, 0, 30, '#8f9bff', 0.4 * a);
      ctx.restore();
    }

    return {
      draw: function (ctx, t) {
        var fall = fx.clamp01(t / 0.42);
        var hit = fx.clamp01((t - 0.42) / 0.58);
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.8) / 0.2));

        // descent
        if (t < 0.46) {
          var y = -30 + (ground + 6) * fx.ease.inQuad(fall);
          hammer(ctx, cx, y, -0.5 + 0.8 * fall, 1);
          // lightning following the hammer
          for (var k = 0; k < 2; k++) {
            fx.bolt(ctx, cx + (k ? 18 : -16), 0, cx + (k ? 10 : -8), y - 16, 300 + k, 6, 12,
              '#b9a3ff', 1.6, 0.5, 0.8);
          }
        } else {
          // resting hammer, small bounce
          var bounce = Math.sin(Math.min(1, (t - 0.46) * 8) * Math.PI) * 4;
          hammer(ctx, cx, ground + 2 - bounce * 0.4, 0.3, fade);
        }

        if (hit > 0) {
          var pop = 1 - fx.ease.outQuad(hit);
          // crater flash
          fx.glow(ctx, cx, ground, 44 * pop + 10, '#8f9bff', 0.5 * pop * fade);
          fx.shine(ctx, cx, ground - 6, 34 * pop, 3 * pop, '#ffffff', 0.7 * pop * fade, 0.15);
          // shockwaves
          for (var s = 0; s < 2; s++) {
            var p = fx.clamp01((hit - s * 0.12) / (1 - s * 0.1));
            if (p <= 0 || p >= 1) continue;
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(cx, ground, 14 + 92 * fx.ease.outQuint(p), (14 + 92 * fx.ease.outQuint(p)) * 0.26, 0, 0, Math.PI * 2);
            ctx.lineWidth = 2.6 * (1 - p) + 0.3;
            ctx.strokeStyle = fx.rgba(s ? '#d8f6ff' : '#b9a3ff', 0.55 * (1 - p) * fade);
            ctx.stroke();
            ctx.restore();
          }
          // radiating bolts
          for (var b = 0; b < 6; b++) {
            var ang = -Math.PI + (b / 5) * Math.PI;
            fx.bolt(ctx, cx, ground - 4, cx + Math.cos(ang) * 60, ground + Math.sin(ang) * 40 - 8,
              700 + b * 13, 5, 10, '#cbbcff', 1.4, 0.8 * pop * fade, 0.7);
          }
          // debris
          for (var d = 0; d < debris.length; d++) {
            var db = debris[d];
            var age = fx.clamp01(hit * 1.1 - db.phase * 0.2);
            if (age <= 0 || age >= 1) continue;
            var dx = cx + Math.cos(db.ang) * db.speed * age;
            var dy = ground + Math.sin(db.ang) * db.speed * age + 60 * age * age;
            fx.blob(ctx, dx, dy, db.size * 1.6, '#8f9bff', 0.5 * (1 - age) * fade);
          }
        }
      }
    };
  });
})();
