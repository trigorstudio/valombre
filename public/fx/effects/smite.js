/* ASSET BOOK · holy / smite
   Golden bolt from the sky, cross flare at the impact. */
(function () {
  'use strict';

  window.EffectLab.register('smite', function (w, h, fx) {
    var cx = w * 0.54, cy = h * 0.56;
    var rnd = fx.rng(1207);

    var sparks = [];
    for (var i = 0; i < 26; i++) {
      var ang = rnd() * Math.PI * 2;
      sparks.push({
        ang: ang,
        v: 24 + rnd() * 62,
        len: 3 + rnd() * 7,
        width: 0.7 + rnd() * 1.2,
        life: 0.35 + rnd() * 0.35
      });
    }

    var motes = [];
    for (var m = 0; m < 24; m++) {
      motes.push({
        ang: rnd() * Math.PI * 2,
        dist: 4 + rnd() * 20,
        rise: 20 + rnd() * 44,
        size: 0.8 + rnd() * 1.8,
        delay: rnd() * 0.25,
        life: 0.5 + rnd() * 0.4
      });
    }

    return {
      draw: function (ctx, t) {
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.62) / 0.38));
        if (fade <= 0) return;

        var hit = fx.clamp01(t / 0.3);
        var topX = cx + 16;

        // beam
        var beamA = fx.clamp01(1 - (t - 0.1) / 0.5);
        if (beamA > 0) {
          fx.bolt(ctx, topX, -10, cx, cy, 3301, 8, 14, '#ffcf72', 12, 0.18 * beamA, 1);
          fx.bolt(ctx, topX, -10, cx, cy, 3301, 8, 14, '#ffe6a8', 5, 0.6 * beamA, 1);
          fx.bolt(ctx, topX, -10, cx, cy, 3301, 8, 14, '#ffffff', 1.8, 0.95 * beamA, 1);
        }

        // impact
        var burst = 1 - fx.ease.outQuad(fx.clamp01((t - 0.28) / 0.3));
        if (burst > 0) {
          fx.glow(ctx, cx, cy, 46 * burst + 6, '#ffe6a8', 0.7 * burst);
          fx.blob(ctx, cx, cy, 6 + 9 * burst, '#fffdf0', 0.9 * burst);
          fx.shine(ctx, cx, cy, 34 * burst, 2.2 * burst + 0.5, '#ffffff', 0.9 * burst, 0.2);
          fx.star(ctx, cx, cy, 4, 22 * burst, 4, Math.PI / 4, '#ffe9b0', 0.6 * burst);
        }
        var rt = fx.clamp01((t - 0.28) / 0.5);
        if (rt > 0 && rt < 1) {
          fx.ring(ctx, cx, cy, 6 + 48 * fx.ease.outQuint(rt), 3.4 * (1 - rt) + 0.4, '#ffe6a8', 0.6 * (1 - rt));
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, cy + 8, 12 + 54 * fx.ease.outQuint(rt), (12 + 54 * fx.ease.outQuint(rt)) * 0.32, 0, 0, Math.PI * 2);
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = fx.rgba('#fff3cf', 0.4 * (1 - rt));
          ctx.stroke();
          ctx.restore();
        }

        for (var i = 0; i < sparks.length; i++) {
          var s = sparks[i];
          var age = fx.clamp01((t - 0.3) / s.life);
          if (age <= 0 || age >= 1) continue;
          var d = s.v * age;
          fx.spark(ctx, cx + Math.cos(s.ang) * d, cy + Math.sin(s.ang) * d + 26 * age * age,
            cx + Math.cos(s.ang) * (d + s.len), cy + Math.sin(s.ang) * (d + s.len) + 26 * age * age,
            s.width * (1 - age), '#fff4d2', (1 - age) * (1 - age) * fade);
        }

        for (var k = 0; k < motes.length; k++) {
          var mo = motes[k];
          var ma = fx.clamp01((t - mo.delay) / mo.life);
          if (ma <= 0 || ma >= 1) continue;
          var mx = cx + Math.cos(mo.ang) * mo.dist;
          var my = cy + Math.sin(mo.ang) * mo.dist - mo.rise * ma;
          fx.blob(ctx, mx, my, mo.size, '#fff2c8', Math.sin(Math.PI * ma) * 0.8 * fade);
        }
      }
    };
  });
})();
