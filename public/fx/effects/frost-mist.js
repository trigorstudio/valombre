/* ASSET BOOK · ice / frost-mist
   Ambient cold fog, drifting mist and light snow. */
(function () {
  'use strict';

  window.EffectLab.register('frost-mist', function (w, h, fx) {
    var rnd = fx.rng(4404);

    var banks = [];
    for (var i = 0; i < 9; i++) {
      banks.push({
        x: rnd() * w,
        y: h * (0.35 + rnd() * 0.6),
        r: 22 + rnd() * 30,
        drift: 8 + rnd() * 18,
        phase: rnd() * Math.PI * 2,
        alpha: 0.028 + rnd() * 0.04
      });
    }

    var flakes = [];
    for (var f = 0; f < 55; f++) {
      flakes.push({
        x: rnd() * w,
        y: rnd() * h,
        fall: 8 + rnd() * 20,
        sway: 4 + rnd() * 12,
        phase: rnd() * Math.PI * 2,
        size: 0.5 + rnd() * 1.5,
        twinkle: rnd() < 0.3
      });
    }

    var sparks = [];
    for (var s = 0; s < 7; s++) {
      sparks.push({ x: rnd() * w, y: rnd() * h, r: 4 + rnd() * 8, phase: rnd() * 6, size: 1 + rnd() * 2 });
    }

    return {
      draw: function (ctx, t) {
        for (var i = 0; i < banks.length; i++) {
          var b = banks[i];
          var x = b.x + Math.sin(t * Math.PI * 2 + b.phase) * b.drift;
          var y = b.y + Math.cos(t * Math.PI * 2 * 0.7 + b.phase) * 6;
          fx.blob(ctx, x, y, b.r, '#9fdcf2', b.alpha);
          fx.blob(ctx, x + b.r * 0.4, y - b.r * 0.15, b.r * 0.7, '#cbeefc', b.alpha * 0.8);
        }

        for (var k = 0; k < flakes.length; k++) {
          var fl = flakes[k];
          var y2 = (fl.y + t * fl.fall * 2) % (h + 8);
          var x2 = fl.x + Math.sin(t * Math.PI * 2 + fl.phase) * fl.sway;
          var alpha = 0.35 + 0.35 * Math.sin(t * 8 + fl.phase);
          fx.blob(ctx, x2, y2, fl.size, '#e8fbff', alpha * 0.8);
        }

        for (var j = 0; j < sparks.length; j++) {
          var sp = sparks[j];
          var tw = Math.max(0, Math.sin(t * Math.PI * 2 * 2 + sp.phase));
          if (tw <= 0.15) continue;
          fx.shine(ctx, sp.x, sp.y, sp.r * tw, 0.8, '#ffffff', 0.55 * tw, sp.phase);
        }

        // cold horizon glow
        var g = ctx.createLinearGradient(0, h * 0.75, 0, h);
        g.addColorStop(0, 'rgba(110,200,235,0)');
        g.addColorStop(1, 'rgba(110,200,235,0.12)');
        ctx.fillStyle = g;
        ctx.fillRect(0, h * 0.75, w, h * 0.25);
      }
    };
  });
})();
