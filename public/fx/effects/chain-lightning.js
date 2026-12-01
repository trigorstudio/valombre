/* ASSET BOOK · lightning / chain-lightning
   A bolt that hops between four targets, flashing at each node. */
(function () {
  'use strict';

  window.EffectLab.register('chain-lightning', function (w, h, fx) {
    var nodes = [
      { x: w * 0.18, y: h * 0.32 },
      { x: w * 0.44, y: h * 0.68 },
      { x: w * 0.66, y: h * 0.28 },
      { x: w * 0.86, y: h * 0.6 }
    ];
    var rnd = fx.rng(8513);

    var sparks = [];
    for (var i = 0; i < 30; i++) {
      var node = Math.floor(rnd() * nodes.length);
      sparks.push({
        node: node,
        ang: rnd() * Math.PI * 2,
        speed: 20 + rnd() * 52,
        len: 2 + rnd() * 6,
        width: 0.6 + rnd() * 1.0,
        life: 0.3 + rnd() * 0.35,
        delay: 0.1 + node * 0.14 + rnd() * 0.05
      });
    }

    return {
      draw: function (ctx, t) {
        var fadeAll = 1 - fx.ease.inQuad(fx.clamp01((t - 0.75) / 0.25));
        var flick = 0.6 + 0.4 * Math.sin(t * 100);

        // arcs between consecutive nodes
        for (var i = 0; i < nodes.length - 1; i++) {
          var a = nodes[i], b = nodes[i + 1];
          var t0 = 0.08 + i * 0.16;
          var p = fx.clamp01((t - t0) / 0.12);
          if (p <= 0) continue;
          var al = (1 - fx.clamp01((t - t0 - 0.12) / 0.35)) * fadeAll;
          if (al <= 0) continue;
          var ex = a.x + (b.x - a.x) * fx.ease.outExpo(p);
          var ey = a.y + (b.y - a.y) * fx.ease.outExpo(p);
          var wob = (0.7 + 0.3 * flick) * (0.4 + 0.6 * p);
          fx.bolt(ctx, a.x, a.y, ex, ey, 600 + i * 13, 10, 16, '#8f76ff', 7, 0.22 * al, wob);
          fx.bolt(ctx, a.x, a.y, ex, ey, 600 + i * 13, 10, 16, '#cbbcff', 3, 0.6 * al, wob);
          fx.bolt(ctx, a.x, a.y, ex, ey, 600 + i * 13, 10, 16, '#ffffff', 1.2, 0.95 * al, wob);

          // fork near the middle
          var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          fx.bolt(ctx, mx, my, mx + (i % 2 ? -22 : 22), my - 20, 800 + i, 5, 8, '#b3a2ff', 2, 0.4 * al * p, wob);
        }

        // node impacts
        for (var n = 0; n < nodes.length; n++) {
          var nd = nodes[n];
          var hit = fx.clamp01((t - (0.12 + n * 0.14)) / 0.3);
          if (hit <= 0 || hit >= 1) continue;
          var burst = 1 - fx.ease.outQuad(hit);
          fx.glow(ctx, nd.x, nd.y, 28 * burst + 4, '#a58cff', 0.7 * burst);
          fx.blob(ctx, nd.x, nd.y, 3 + 4 * burst, '#ffffff', 0.9 * burst);
          fx.ring(ctx, nd.x, nd.y, 3 + 26 * fx.ease.outQuint(hit), 2 * (1 - hit), '#d3c8ff', 0.7 * (1 - hit));
          fx.shine(ctx, nd.x, nd.y, 16 * burst, 1.4, '#ffffff', 0.8 * burst, 0.3);
        }

        for (var s = 0; s < sparks.length; s++) {
          var sp = sparks[s];
          var age = fx.clamp01((t - sp.delay) / sp.life);
          if (age <= 0 || age >= 1) continue;
          var src = nodes[sp.node];
          var d = sp.speed * age;
          var x = src.x + Math.cos(sp.ang) * d;
          var y = src.y + Math.sin(sp.ang) * d + 20 * age * age;
          fx.spark(ctx, x, y, x + Math.cos(sp.ang) * sp.len, y + Math.sin(sp.ang) * sp.len,
            sp.width * (1 - age * 0.5), '#e6dcff', (1 - age) * (1 - age) * fadeAll);
        }
      }
    };
  });
})();
