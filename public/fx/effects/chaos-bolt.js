/* ASSET BOOK · chaos / chaos-bolt
   Unstable zigzag projectile trailing crackle, ending in an irregular star. */
(function () {
  'use strict';

  window.EffectLab.register('chaos-bolt', function (w, h, fx) {
    var sx = w * 0.08, sy = h * 0.68;
    var ex = w * 0.7, ey = h * 0.42;
    var rnd = fx.rng(1919);

    var sparks = [];
    for (var i = 0; i < 26; i++) {
      sparks.push({
        ang: rnd() * Math.PI * 2,
        v: 24 + rnd() * 70,
        len: 3 + rnd() * 8,
        width: 0.7 + rnd() * 1.2,
        life: 0.3 + rnd() * 0.35,
        teal: rnd() < 0.5
      });
    }

    function posAt(p) {
      var wob = Math.sin(p * 21) * 9 + Math.sin(p * 37 + 1.3) * 4.5;
      return {
        x: sx + (ex - sx) * p,
        y: sy + (ey - sy) * p + wob * Math.sin(p * 8 + 0.5)
      };
    }

    return {
      draw: function (ctx, t) {
        var prog = fx.ease.outCubic(fx.clamp01(t / 0.56));
        var pos = posAt(prog);

        // crackle trail
        for (var g = 8; g >= 1; g--) {
          var p1 = Math.max(0, prog - g * 0.05);
          var p2 = Math.max(0, prog - (g - 1) * 0.05);
          var a1 = posAt(p1), a2 = posAt(p2);
          fx.bolt(ctx, a1.x, a1.y, a2.x, a2.y, 700 + g, 4, 5, g % 2 ? '#ff4d8d' : '#7dffd4', 3.4, 0.35);
          fx.bolt(ctx, a1.x, a1.y, a2.x, a2.y, 700 + g, 4, 5, '#ffffff', 1.2, 0.5);
        }

        // core orb
        fx.glow(ctx, pos.x, pos.y, 22, '#ff4d8d', 0.5);
        fx.blob(ctx, pos.x, pos.y, 8, '#ff2f78', 0.8);
        fx.blob(ctx, pos.x, pos.y, 3.5, '#ffffff', 0.95);
        for (var k = 0; k < 3; k++) {
          var ang = t * 12 + k * 2.1;
          fx.bolt(ctx, pos.x, pos.y, pos.x + Math.cos(ang) * 13, pos.y + Math.sin(ang) * 13,
            800 + k, 4, 4, k % 2 ? '#7dffd4' : '#ff4d8d', 1.8, 0.4);
        }

        // impact
        var hit = fx.clamp01((t - 0.56) / 0.3);
        if (hit > 0 && hit < 1) {
          var burst = 1 - fx.ease.outQuad(hit);
          fx.glow(ctx, ex, ey, 40 * burst + 6, '#ff4d8d', 0.65 * burst);
          fx.glow(ctx, ex, ey, 18 * burst, '#7dffd4', 0.6 * burst);
          fx.star(ctx, ex, ey, 7, 30 * burst + 4, 3, hit * 3, '#ffd0e0', 0.7 * burst);
          fx.star(ctx, ex, ey, 4, 22 * burst, 2, -hit * 4, '#bafff0', 0.7 * burst);
          fx.ring(ctx, ex, ey, 4 + 42 * fx.ease.outQuint(hit), 2.6 * (1 - hit), '#ff8ab8', 0.6 * (1 - hit));
          for (var s = 0; s < sparks.length; s++) {
            var sp = sparks[s];
            var age = fx.clamp01((t - 0.58) / sp.life);
            if (age <= 0 || age >= 1) continue;
            var d = sp.v * age;
            fx.spark(ctx, ex + Math.cos(sp.ang) * d, ey + Math.sin(sp.ang) * d,
              ex + Math.cos(sp.ang) * (d + sp.len), ey + Math.sin(sp.ang) * (d + sp.len),
              sp.width * (1 - age), sp.teal ? '#bafff0' : '#ffb0cc', (1 - age) * (1 - age));
          }
        }
      }
    };
  });
})();
