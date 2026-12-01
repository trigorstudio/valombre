/* ASSET BOOK · fire / ember-storm
   Seamless ambient embers drifting upward. */
(function () {
  'use strict';

  window.EffectLab.register('ember-storm', function (w, h, fx) {
    var rnd = fx.rng(31337);
    var embers = [];
    for (var i = 0; i < 70; i++) {
      embers.push({
        x: rnd() * w,
        phase: rnd(),
        speed: 0.5 + rnd() * 0.9,
        sway: 0.4 + rnd() * 1.2,
        amp: 4 + rnd() * 16,
        size: 0.6 + rnd() * 2.2,
        hot: rnd() < 0.4,
        flick: rnd() * 6
      });
    }

    return {
      draw: function (ctx, t) {
        // warm haze at the bottom
        var g = ctx.createLinearGradient(0, h, 0, h * 0.35);
        g.addColorStop(0, 'rgba(255,90,20,0.16)');
        g.addColorStop(1, 'rgba(255,90,20,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, h * 0.35, w, h * 0.65);

        for (var i = 0; i < embers.length; i++) {
          var e = embers[i];
          var p = (t * e.speed + e.phase) % 1;
          var y = h + 16 - p * (h + 40);
          var x = e.x + Math.sin(t * Math.PI * 2 * e.sway + e.flick) * e.amp;
          var alpha = Math.sin(Math.PI * p) * (0.55 + 0.45 * Math.sin(t * 20 + i * 1.7));
          if (alpha <= 0) continue;
          var size = e.size * (0.7 + 0.3 * Math.sin(t * 14 + i));
          fx.blob(ctx, x, y, size * 3.2, e.hot ? '#ffb45a' : '#ff6a22', alpha * 0.22);
          fx.blob(ctx, x, y, size, e.hot ? '#ffe3a8' : '#ffb05a', alpha);
        }

        // a couple of bright sparks that pop
        for (var s = 0; s < 4; s++) {
          var pp = (t * 0.7 + s * 0.27) % 1;
          var sx = (s * 0.29 + 0.12) * w + Math.sin(t * 4 + s) * 18;
          var sy = h + 10 - pp * (h + 30);
          fx.glow(ctx, sx, sy, 7, '#ffd27a', 0.4 * Math.sin(Math.PI * pp));
        }
      }
    };
  });
})();
