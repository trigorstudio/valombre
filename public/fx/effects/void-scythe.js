/* ASSET BOOK · legendary / void-scythe
   A wide void crescent, a rift, and souls drawn in. */
(function () {
  'use strict';

  window.EffectLab.register('void-scythe', function (w, h, fx) {
    var cx = w * 0.5;
    var cy = h * 0.5;
    var TAU = Math.PI * 2;
    var rnd = fx.rng(2294);

    var wisps = [];
    for (var i = 0; i < 16; i++) {
      wisps.push({
        ang: rnd() * TAU,
        rad: 40 + rnd() * 30,
        speed: 0.5 + rnd() * 0.7,
        phase: rnd(),
        size: 1 + rnd() * 1.8
      });
    }

    return {
      draw: function (ctx, t) {
        var open = fx.ease.outCubic(fx.clamp01(t / 0.34));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.76) / 0.24));
        var rot = -0.8 + t * 2.2;

        // rift behind everything
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, 10 + 32 * open, 26 + 44 * open, rot * 0.15, 0, TAU);
        ctx.fillStyle = fx.rgba('#2a1450', 0.5 * fade);
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = fx.rgba('#b06bff', 0.45 * fade);
        ctx.stroke();
        ctx.restore();

        fx.glow(ctx, cx, cy, 66 * open, '#7a3cff', 0.3 * fade);

        // scythe crescents
        var R = 40 + 34 * open;
        fx.crescent(ctx, cx, cy, R, 12 * open, rot - 1.9, rot - 0.35, '#7a3cff', 0.4 * fade);
        fx.crescent(ctx, cx, cy, R * 0.94, 5 * open, rot - 1.86, rot - 0.38, '#d9b3ff', 0.8 * fade);
        fx.crescent(ctx, cx, cy, R * 0.9, 1.6 * open, rot - 1.8, rot - 0.42, '#fff2ff', 0.9 * fade);

        // void core
        ctx.beginPath();
        ctx.arc(cx, cy, 9 + 9 * open, 0, TAU);
        ctx.fillStyle = fx.rgba('#0b0418', 0.9 * fade);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, 15 + 12 * open, 0, TAU);
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = fx.rgba('#c9a0ff', 0.55 * fade);
        ctx.stroke();
        fx.shine(ctx, cx, cy, 20 + 14 * open, 1.8, '#ffd6f0', 0.6 * fade, rot);

        // souls spiralling inward
        for (var i = 0; i < wisps.length; i++) {
          var wp = wisps[i];
          var age = (t * wp.speed + wp.phase) % 1;
          var rr = wp.rad * (1 - age * 0.65);
          var ang = wp.ang + age * 3.4;
          var x = cx + Math.cos(ang) * rr;
          var y = cy + Math.sin(ang) * rr * 0.7;
          fx.blob(ctx, x, y, wp.size * 1.8, '#b06bff', 0.3 * (1 - age) * fade);
          fx.blob(ctx, x, y, wp.size * 0.7, '#ffd6f0', 0.8 * (1 - age) * fade);
        }

        // tip spark where the scythe crosses
        var hit = fx.clamp01((t - 0.3) / 0.3);
        if (hit > 0 && hit < 1) {
          var k = 1 - fx.ease.outQuad(hit);
          var hx = cx + Math.cos(rot - 0.35) * R;
          var hy = cy + Math.sin(rot - 0.35) * R;
          fx.glow(ctx, hx, hy, 26 * k + 6, '#b06bff', 0.5 * k);
          fx.star(ctx, hx, hy, 5, 12 * k, 2.4, hit * 4, '#ffd6f0', 0.75 * k);
          fx.ring(ctx, hx, hy, 6 + 30 * fx.ease.outQuint(hit), 1.6 * (1 - hit), '#d9b3ff', 0.4 * k);
        }
      }
    };
  });
})();
