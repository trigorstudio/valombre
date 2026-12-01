/* ASSET BOOK · lightning / static-field
   Slow orbiting micro-arcs — a looping electric aura. */
(function () {
  'use strict';

  window.EffectLab.register('static-field', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.52;
    var rnd = fx.rng(3219);

    var arcs = [];
    for (var i = 0; i < 9; i++) {
      arcs.push({
        phase: rnd() * Math.PI * 2,
        speed: (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.9),
        radius: 22 + rnd() * 22,
        span: 0.3 + rnd() * 0.7,
        seed: 3300 + i * 17,
        jitter: 4 + rnd() * 5,
        thickness: 1.2 + rnd() * 1.2
      });
    }

    var sparks = [];
    for (var s = 0; s < 10; s++) {
      sparks.push({
        phase: rnd() * Math.PI * 2,
        radius: 18 + rnd() * 26,
        size: 1 + rnd() * 1.8,
        speed: 0.6 + rnd() * 1.2
      });
    }

    return {
      draw: function (ctx, t) {
        var pulse = 0.6 + 0.4 * Math.sin(t * Math.PI * 2 * 2);

        fx.glow(ctx, cx, cy, 30 + 6 * pulse, '#7d63ff', 0.18 * pulse);
        fx.glow(ctx, cx, cy, 12, '#c9bcff', 0.18 * pulse);

        for (var i = 0; i < arcs.length; i++) {
          var a = arcs[i];
          var ang0 = a.phase + t * Math.PI * 2 * a.speed;
          var ang1 = ang0 + a.span;
          var wob = 0.75 + 0.25 * Math.sin(t * 30 + i);
          var x1 = cx + Math.cos(ang0) * a.radius;
          var y1 = cy + Math.sin(ang0) * a.radius * 0.92;
          var x2 = cx + Math.cos(ang1) * a.radius;
          var y2 = cy + Math.sin(ang1) * a.radius * 0.92;
          var alpha = (0.35 + 0.45 * pulse) * Math.min(1, Math.sin(Math.PI * ((t + a.phase) % 1)));
          fx.bolt(ctx, x1, y1, x2, y2, a.seed, 6, a.jitter, '#9d86ff', a.thickness * 2, 0.25 * alpha, wob);
          fx.bolt(ctx, x1, y1, x2, y2, a.seed, 6, a.jitter, '#ffffff', a.thickness * 0.6, 0.75 * alpha, wob);
        }

        for (var s = 0; s < sparks.length; s++) {
          var sp = sparks[s];
          var ang = sp.phase + t * Math.PI * 2 * sp.speed;
          var pop = Math.max(0, Math.sin(t * Math.PI * 2 * 3 + sp.phase));
          if (pop < 0.1) continue;
          var x = cx + Math.cos(ang) * sp.radius;
          var y = cy + Math.sin(ang) * sp.radius * 0.92;
          fx.glow(ctx, x, y, sp.size * 4 * pop, '#cbbdff', 0.5 * pop);
          fx.blob(ctx, x, y, sp.size * pop, '#ffffff', 0.8 * pop);
        }

        // faint containment rings
        ctx.save();
        ctx.lineWidth = 1;
        ctx.strokeStyle = fx.rgba('#b7a4ff', 0.10 + 0.06 * pulse);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 44, 40, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    };
  });
})();
