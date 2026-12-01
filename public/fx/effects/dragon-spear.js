/* ASSET BOOK · legendary / dragon-spear
   Thrust with a coiling dragon of energy along the shaft. */
(function () {
  'use strict';

  window.EffectLab.register('dragon-spear', function (w, h, fx) {
    var cy = h * 0.48;
    var x0 = w * 0.08;
    var rnd = fx.rng(5531);

    var sparks = [];
    for (var i = 0; i < 18; i++) {
      sparks.push({ p: rnd(), off: (rnd() - 0.5) * 16, ph: rnd() * 6, size: 0.8 + rnd() * 1.6 });
    }

    return {
      draw: function (ctx, t) {
        var reach = fx.ease.outQuint(fx.clamp01(t / 0.34));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.7) / 0.3));
        var tipX = x0 + (w * 0.87 - x0) * reach;

        // shaft
        fx.streak(ctx, x0 + 6, cy, tipX, cy, 0, 6, '#c9a26a', 0.8 * fade, 1);
        fx.streak(ctx, x0 + 6, cy - 1, tipX, cy - 1, 0, 2, '#ffe9c4', 0.5 * fade, 1);

        // coiling dragon energy around the shaft
        for (var i = 0; i < 14; i++) {
          var p = i / 14;
          var bx = x0 + 10 + (tipX - x0 - 20) * p;
          if (p > reach) break;
          var wob = Math.sin(p * 14 - t * 14) * 9;
          var by = cy - 2 + wob;
          fx.blob(ctx, bx, by, 3 + 2 * Math.sin(p * 9 + t * 8), i % 3 ? '#ffb35c' : '#ffe066', 0.45 * fade);
          fx.blob(ctx, bx, by, 1.4, '#fff3cf', 0.7 * fade);
        }

        // dragon head at the tip
        ctx.save();
        ctx.translate(tipX, cy);
        fx.glow(ctx, 0, 0, 34, '#ffb35c', 0.45 * fade);
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(-8, -10);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-8, 10);
        ctx.closePath();
        ctx.fillStyle = fx.rgba('#ffe066', 0.85 * fade);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.lineTo(-22, -4);
        ctx.lineTo(-22, 4);
        ctx.closePath();
        ctx.fillStyle = fx.rgba('#ffb35c', 0.7 * fade);
        ctx.fill();
        fx.star(ctx, 2, 0, 4, 7, 2, t * 8, '#fff3cf', 0.8 * fade);
        ctx.restore();

        // sparks shed along the path
        for (var k = 0; k < sparks.length; k++) {
          var s = sparks[k];
          if (s.p > reach) continue;
          var sx = x0 + (tipX - x0) * s.p;
          var age = (t * 1.5 + s.ph) % 1;
          fx.blob(ctx, sx + s.off, cy + Math.sin(s.ph + t * 7) * 12 - age * 16, s.size * 1.2,
            '#ffe066', 0.45 * (1 - age) * fade);
        }

        // impact burst
        var hit = fx.clamp01((t - 0.3) / 0.36);
        if (hit > 0 && hit < 1) {
          var k2 = 1 - fx.ease.outQuad(hit);
          var hx = w * 0.87, hy = cy;
          fx.glow(ctx, hx, hy, 40 * k2 + 8, '#ffb35c', 0.55 * k2);
          fx.shine(ctx, hx, hy, 30 * k2, 2.6 * k2, '#fff3cf', 0.75 * k2, 0);
          fx.ring(ctx, hx, hy, 8 + 52 * fx.ease.outQuint(hit), 2.4 * (1 - hit), '#ffe066', 0.5 * k2);
          for (var d = 0; d < 8; d++) {
            var a = d * 0.9 + 0.2;
            fx.spark(ctx, hx, hy, hx + Math.cos(a) * (18 + 30 * hit), hy + Math.sin(a) * (18 + 30 * hit),
              1.5, '#fff3cf', 0.55 * k2);
          }
        }
      }
    };
  });
})();
