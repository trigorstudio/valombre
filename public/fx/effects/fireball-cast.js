/* ASSET BOOK · fire / fireball-cast
   Charge a flame orb, then launch it across the stage. */
(function () {
  'use strict';

  window.EffectLab.register('fireball-cast', function (w, h, fx) {
    var ox = w * 0.34, oy = h * 0.64;
    var rnd = fx.rng(4477);

    var motes = [];
    for (var i = 0; i < 26; i++) {
      motes.push({
        a: rnd() * Math.PI * 2,
        rad: 8 + rnd() * 16,
        spin: (rnd() - 0.5) * 2,
        rise: 4 + rnd() * 12,
        size: 0.8 + rnd() * 1.8,
        delay: rnd() * 0.5,
        life: 0.5 + rnd() * 0.5
      });
    }

    return {
      draw: function (ctx, t) {
        var charge = fx.ease.outCubic(fx.clamp01(t / 0.55));
        var launch = fx.clamp01((t - 0.58) / 0.28);
        var gone = fx.clamp01((t - 0.62) / 0.38);

        var x = ox + fx.ease.inQuad(gone) * w * 0.62;
        var y = oy - fx.ease.inCubic(gone) * h * 0.34;
        var r = 5 + 9 * charge;

        // trail behind the projectile
        if (gone > 0) {
          for (var k = 1; k <= 7; k++) {
            var back = k * 0.055;
            var gx = ox + fx.ease.inQuad(Math.max(0, gone - back)) * w * 0.62;
            var gy = oy - fx.ease.inCubic(Math.max(0, gone - back)) * h * 0.34;
            fx.blob(ctx, gx, gy, (r - k * 0.8) * (1 - gone * 0.3), k % 2 ? '#ff8a2a' : '#ffce70', 0.34 * (1 - gone));
          }
        }

        // charging aura + core
        var pulse = 1 + 0.08 * Math.sin(t * 40);
        fx.glow(ctx, x, y, (20 + 26 * charge) * pulse, '#ff5a18', 0.4);
        fx.glow(ctx, x, y, (8 + 16 * charge) * pulse, '#ffb347', 0.75);
        fx.blob(ctx, x, y, (3 + 7 * charge) * pulse, '#fff4d2', 0.95);

        // orbiting flame tongues while charging
        if (gone < 0.4) {
          for (var f = 0; f < 3; f++) {
            var ang = t * 9 + f * (Math.PI * 2 / 3);
            var rr = 12 + 10 * charge;
            ctx.save();
            ctx.translate(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr * 0.8);
            ctx.rotate(ang);
            fx.streak(ctx, -7, 0, 7, 0, 3, 5, '#ff9a3c', 0.55 * (1 - gone), 1);
            ctx.restore();
          }
        }

        // release flash + ring
        if (launch > 0 && launch < 1) {
          var burst = 1 - fx.ease.outQuad(launch);
          fx.glow(ctx, x, y, 34 * burst + 6, '#ffd27a', 0.6 * burst);
          fx.ring(ctx, x, y, 6 + 42 * fx.ease.outQuint(launch), 3 * (1 - launch), '#ffc26a', 0.55 * (1 - launch));
        }

        // embers sucked in, then spat out
        for (var i = 0; i < motes.length; i++) {
          var m = motes[i];
          var age = fx.clamp01((t - m.delay) / m.life);
          if (age <= 0 || age >= 1) continue;
          var inward = 1 - Math.min(1, t / 0.55);
          var rad = (m.rad + m.spin * age * 6) * (0.3 + 0.7 * inward);
          var mx = x + Math.cos(m.a + age * m.spin) * rad;
          var my = y + Math.sin(m.a + age * m.spin) * rad - m.rise * age * (1 - inward);
          if (gone > 0) {
            mx += fx.ease.inQuad(gone) * w * 0.3;
            my -= fx.ease.inCubic(gone) * h * 0.15;
          }
          fx.blob(ctx, mx, my, m.size * (1 - age * 0.5), m.size > 1.6 ? '#ffd88a' : '#ff7c2a', (1 - age) * 0.75);
        }
      }
    };
  });
})();
