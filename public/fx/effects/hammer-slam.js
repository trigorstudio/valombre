/* ASSET BOOK · weapons / hammer-slam
   Heavy hammer swing into the ground, with dust and debris. */
(function () {
  'use strict';

  window.EffectLab.register('hammer-slam', function (w, h, fx) {
    var pivot = { x: 176, y: 18 };
    var handle = 128;
    var rnd = fx.rng(9091);

    var debris = [];
    for (var d = 0; d < 12; d++) {
      debris.push({
        ang: -Math.PI * 0.15 - rnd() * Math.PI * 0.7,
        speed: 40 + rnd() * 90,
        size: 1.6 + rnd() * 3,
        spin: (rnd() - 0.5) * 18,
        g: 240,
        life: 0.5 + rnd() * 0.35
      });
    }

    function hammer(ctx, ang, alpha) {
      ctx.save();
      ctx.translate(pivot.x, pivot.y);
      ctx.rotate(ang);
      // shaft
      ctx.fillStyle = fx.rgba('#6b4a2c', 0.95 * alpha);
      ctx.fillRect(6, -3.5, handle - 24, 7);
      ctx.fillStyle = fx.rgba('#a8783f', 0.9 * alpha);
      ctx.fillRect(6, -1.5, handle - 24, 1.6);
      // head
      ctx.translate(handle - 6, 0);
      ctx.fillStyle = fx.rgba('#9aa4b2', 0.95 * alpha);
      ctx.fillRect(-15, -17, 30, 34);
      ctx.fillStyle = fx.rgba('#d6dee9', 0.9 * alpha);
      ctx.fillRect(-15, -17, 30, 6);
      ctx.fillStyle = fx.rgba('#5c6672', 0.95 * alpha);
      ctx.fillRect(-15, 8, 30, 9);
      ctx.fillStyle = fx.rgba('#3f4753', 0.9 * alpha);
      ctx.fillRect(-15, -3, 4, 12);
      ctx.restore();
    }

    return {
      draw: function (ctx, t) {
        var swing = fx.ease.inCubic(fx.clamp01(t / 0.46));
        var ang = -1.05 + swing * 2.35;
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.72) / 0.28));

        // swing arc
        if (t < 0.55) {
          fx.bladeArc(ctx, pivot.x, pivot.y, handle, -1.05, ang, 10, 2, '#ffd9a0', 0.10 * (1 - t / 0.55));
        }

        hammer(ctx, ang, fade);

        var impactX = pivot.x + Math.cos(ang) * (handle - 6);
        var impactY = pivot.y + Math.sin(ang) * (handle - 6);
        var hit = fx.clamp01((t - 0.44) / 0.4);

        if (hit > 0 && hit < 1) {
          var burst = 1 - fx.ease.outQuad(hit);
          fx.glow(ctx, impactX, impactY, 40 * burst + 6, '#ffcf8a', 0.7 * burst);
          fx.shine(ctx, impactX, impactY, 26 * burst, 2, '#fff6e0', 0.8 * burst, 0);
          fx.ring(ctx, impactX, impactY, 6 + 46 * fx.ease.outQuint(hit), 4 * (1 - hit), '#ffd9a0', 0.5 * (1 - hit));
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(impactX, impactY + 4, 10 + 52 * fx.ease.outQuint(hit), (10 + 52 * fx.ease.outQuint(hit)) * 0.32, 0, 0, Math.PI * 2);
          ctx.lineWidth = 2;
          ctx.strokeStyle = fx.rgba('#ffe6c2', 0.4 * (1 - hit));
          ctx.stroke();
          ctx.restore();
          // dust puffs
          for (var p = 0; p < 6; p++) {
            var px = impactX + (p - 2.5) * 12;
            fx.blob(ctx, px + (p % 2 ? 6 : -6) * hit, impactY + 3 - 8 * hit,
              8 + 12 * hit, '#8a7a6a', 0.16 * (1 - hit));
          }
        }

        for (var k = 0; k < debris.length; k++) {
          var db = debris[k];
          var age = fx.clamp01((t - 0.46) / db.life);
          if (age <= 0 || age >= 1) continue;
          var dx = Math.cos(db.ang) * db.speed * age;
          var dy = Math.sin(db.ang) * db.speed * age + 0.5 * db.g * age * age;
          ctx.save();
          ctx.translate(impactX + dx, impactY + dy);
          ctx.rotate(db.spin * age);
          ctx.fillStyle = fx.rgba('#c9b592', (1 - age) * 0.7);
          ctx.fillRect(-db.size / 2, -db.size / 2, db.size, db.size * 0.65);
          ctx.restore();
        }
      }
    };
  });
})();
