/* ASSET BOOK · legendary / frost-glaive
   Wide sweep that leaves ice spikes in its wake. */
(function () {
  'use strict';

  window.EffectLab.register('frost-glaive', function (w, h, fx) {
    var cy = h * 0.5;
    var x0 = w * 0.08, x1 = w * 0.9;
    var rnd = fx.rng(9913);

    var spikes = [];
    for (var i = 0; i < 8; i++) {
      spikes.push({
        x: w * (0.2 + i * 0.085),
        h: h * (0.08 + rnd() * 0.16),
        w: 3 + rnd() * 4,
        delay: 0.16 + i * 0.035,
        lean: (rnd() - 0.5) * 6
      });
    }

    function shard(ctx, x, baseY, hgt, wid, a) {
      ctx.beginPath();
      ctx.moveTo(x - wid, baseY);
      ctx.lineTo(x + wid * 0.35, baseY - hgt);
      ctx.lineTo(x + wid, baseY + 1);
      ctx.closePath();
      ctx.fillStyle = fx.rgba('#8fdcff', 0.28 * a);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = fx.rgba('#eaffff', 0.75 * a);
      ctx.stroke();
    }

    return {
      draw: function (ctx, t) {
        var trim = fx.clamp01(t / 0.34);
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.72) / 0.28));

        // arc of the glaive
        fx.streak(ctx, x0, cy + 16, x1, cy - 6, -14, 16, '#4fc4ee', 0.28 * fade, trim);
        fx.streak(ctx, x0, cy + 12, x1, cy - 10, -12, 7, '#8fdcff', 0.75 * fade, trim);
        fx.streak(ctx, x0 + 8, cy + 8, x1 - 8, cy - 14, -10, 2.4, '#eaffff', 0.9 * fade, trim);

        // frost mist along the path
        for (var m = 0; m < 12; m++) {
          var p = m / 12;
          if (p > trim) break;
          var mx = x0 + (x1 - x0) * p;
          var my = cy + 12 - 18 * p + Math.sin(t * 6 + m) * 5;
          fx.blob(ctx, mx, my, 6 + 4 * Math.sin(m + t * 4), '#bdeeff', 0.18 * fade);
        }

        // ice spikes erupt behind the sweep
        for (var i = 0; i < spikes.length; i++) {
          var s = spikes[i];
          var grow = fx.clamp01((t - s.delay) / 0.26);
          if (grow <= 0) continue;
          var g = fx.ease.outCubic(grow);
          shard(ctx, s.x + s.lean * g, cy + 24, s.h * g, s.w * g, fade);
          fx.glow(ctx, s.x, cy + 22, 12 * g, '#4fc4ee', 0.2 * fade);
        }

        // tip shatter
        var burst = fx.clamp01((t - 0.38) / 0.4);
        if (burst > 0 && burst < 1) {
          var k = 1 - fx.ease.outQuad(burst);
          fx.glow(ctx, x1 - 10, cy - 10, 30 * k + 6, '#8fdcff', 0.45 * k);
          fx.shine(ctx, x1 - 10, cy - 10, 24 * k, 2 * k, '#ffffff', 0.6 * k, -0.5);
          for (var d = 0; d < 8; d++) {
            var a = d * 0.8 + 0.3;
            fx.spark(ctx, x1 - 10, cy - 10, x1 - 10 + Math.cos(a) * (14 + 30 * burst), cy - 10 + Math.sin(a) * (14 + 30 * burst),
              1.3, '#eaffff', 0.5 * k);
          }
        }
      }
    };
  });
})();
