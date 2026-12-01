/* ASSET BOOK · nature / poison-bubble
   Bubbling toxic pool with rising, popping bubbles. */
(function () {
  'use strict';

  window.EffectLab.register('poison-bubble', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.74;
    var rnd = fx.rng(7135);

    var bubbles = [];
    for (var i = 0; i < 18; i++) {
      bubbles.push({
        x: cx + (rnd() - 0.5) * 72,
        r: 2.6 + rnd() * 7,
        rise: 26 + rnd() * 48,
        delay: rnd() * 0.55,
        life: 0.45 + rnd() * 0.4,
        wob: 2 + rnd() * 5,
        phase: rnd() * 6
      });
    }

    var drops = [];
    for (var d = 0; d < 16; d++) {
      drops.push({
        x: cx + (rnd() - 0.5) * 60,
        vx: (rnd() - 0.5) * 30,
        vy: -30 - rnd() * 34,
        size: 0.9 + rnd() * 1.6,
        delay: 0.15 + rnd() * 0.5,
        life: 0.4 + rnd() * 0.3
      });
    }

    return {
      draw: function (ctx, t) {
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.85) / 0.15));
        if (fade <= 0) return;

        // pool
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, 64, 18, 0, 0, Math.PI * 2);
        ctx.fillStyle = fx.rgba('#2a5a1a', 0.5 * fade);
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = fx.rgba('#8fe060', 0.5 * fade);
        ctx.stroke();
        ctx.restore();
        fx.glow(ctx, cx, cy, 70, '#4fae35', 0.22 * fade);
        fx.glow(ctx, cx, cy, 26, '#c8ff90', 0.18 * fade);

        // small popping bubbles at the surface
        for (var s = 0; s < 5; s++) {
          var bp = (t * 1.6 + s * 0.19) % 1;
          fx.ring(ctx, cx + Math.sin(s * 2.7) * 40, cy + Math.cos(s * 1.7) * 8,
            2 + 8 * bp, 1.2 * (1 - bp), '#b6f58a', 0.4 * (1 - bp) * fade);
        }

        for (var i = 0; i < bubbles.length; i++) {
          var b = bubbles[i];
          var age = fx.clamp01((t - b.delay) / b.life);
          if (age <= 0 || age >= 1) continue;
          var x = b.x + Math.sin(age * 7 + b.phase) * b.wob;
          var y = cy - 4 - b.rise * fx.ease.outCubic(age);
          var r = b.r * (0.55 + 0.45 * Math.sin(Math.PI * age));
          ctx.save();
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = fx.rgba('#9df06a', 0.22 * fade);
          ctx.fill();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = fx.rgba('#d8ffb0', 0.8 * fade);
          ctx.stroke();
          ctx.restore();
          fx.blob(ctx, x - r * 0.35, y - r * 0.35, r * 0.45, '#f0ffd8', 0.7 * fade);
          if (age > 0.82) {
            var pop = (age - 0.82) / 0.18;
            fx.ring(ctx, x, y, r + 6 * pop, 1.4 * (1 - pop), '#d8ffb0', 0.7 * (1 - pop) * fade);
          }
        }

        for (var k = 0; k < drops.length; k++) {
          var dr = drops[k];
          var da = fx.clamp01((t - dr.delay) / dr.life);
          if (da <= 0 || da >= 1) continue;
          var dx = dr.x + dr.vx * da;
          var dy = cy - 10 + dr.vy * da + 70 * da * da;
          fx.blob(ctx, dx, dy, dr.size, '#c8ff90', (1 - da) * 0.8 * fade);
        }

        // toxic haze
        for (var m = 0; m < 3; m++) {
          fx.blob(ctx, cx + Math.sin(t * 3 + m) * 30, cy - 18 - m * 6, 24,
            '#5fae3a', 0.05 * fade);
        }
      }
    };
  });
})();
