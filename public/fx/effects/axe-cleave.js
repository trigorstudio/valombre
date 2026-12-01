/* ASSET BOOK · weapons / axe-cleave
   Wide axe swing with chips and a ground ring. */
(function () {
  'use strict';

  window.EffectLab.register('axe-cleave', function (w, h, fx) {
    var pivot = { x: 232, y: 16 };
    var reach = 116;
    var rnd = fx.rng(8181);

    var chips = [];
    for (var i = 0; i < 14; i++) {
      chips.push({
        ang: -Math.PI * 0.1 - rnd() * Math.PI * 0.85,
        speed: 36 + rnd() * 76,
        size: 1.4 + rnd() * 2.6,
        spin: (rnd() - 0.5) * 20,
        g: 210,
        life: 0.45 + rnd() * 0.35
      });
    }

    function axe(ctx, ang, alpha) {
      ctx.save();
      ctx.translate(pivot.x, pivot.y);
      ctx.rotate(ang);
      // handle
      ctx.fillStyle = fx.rgba('#6a4a2c', 0.95 * alpha);
      ctx.fillRect(-8, -3.5, 92, 7);
      ctx.fillStyle = fx.rgba('#a87a44', 0.8 * alpha);
      ctx.fillRect(-8, -1.4, 92, 1.4);
      // head
      ctx.translate(84, 0);
      ctx.fillStyle = fx.rgba('#8f9aa8', 0.95 * alpha);
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(16, -22);
      ctx.lineTo(30, -8);
      ctx.lineTo(30, 12);
      ctx.lineTo(14, 22);
      ctx.lineTo(-6, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = fx.rgba('#e0e8f2', 0.9 * alpha);
      ctx.beginPath();
      ctx.moveTo(18, -19);
      ctx.lineTo(30, -8);
      ctx.lineTo(30, 10);
      ctx.lineTo(20, 18);
      ctx.lineTo(24, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = fx.rgba('#4a525e', 0.9 * alpha);
      ctx.fillRect(-8, -5, 10, 10);
      ctx.restore();
    }

    return {
      draw: function (ctx, t) {
        var swing = fx.ease.inCubic(fx.clamp01(t / 0.42));
        var ang = -1.1 + swing * 2.15;
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.7) / 0.3));

        if (t < 0.5) {
          fx.bladeArc(ctx, pivot.x, pivot.y, reach - 24, -1.1, ang, 8, 2, '#ffd9a0', 0.09 * (1 - t / 0.5));
        }
        axe(ctx, ang, fade);

        var hx = pivot.x + Math.cos(ang) * (reach - 32);
        var hy = pivot.y + Math.sin(ang) * (reach - 32);
        var hit = fx.clamp01((t - 0.4) / 0.34);

        if (hit > 0 && hit < 1) {
          var burst = 1 - fx.ease.outQuad(hit);
          fx.glow(ctx, hx, hy, 34 * burst + 5, '#ffcf8a', 0.7 * burst);
          fx.shine(ctx, hx, hy, 24 * burst, 1.8, '#fff4dc', 0.8 * burst, ang);
          fx.ring(ctx, hx, hy, 5 + 40 * fx.ease.outQuint(hit), 3 * (1 - hit), '#ffd9a0', 0.5 * (1 - hit));
        }

        for (var k = 0; k < chips.length; k++) {
          var c = chips[k];
          var age = fx.clamp01((t - 0.44) / c.life);
          if (age <= 0 || age >= 1) continue;
          var dx = Math.cos(c.ang) * c.speed * age;
          var dy = Math.sin(c.ang) * c.speed * age + 0.5 * c.g * age * age;
          ctx.save();
          ctx.translate(hx + dx, hy + dy);
          ctx.rotate(c.spin * age);
          ctx.fillStyle = fx.rgba('#e4d4b4', (1 - age) * 0.75);
          ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.5);
          ctx.restore();
        }
      }
    };
  });
})();
