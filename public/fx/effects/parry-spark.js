/* ASSET BOOK · combat / parry-spark
   Metallic clash: sharp sparks, cross glints, hot contact point. */
(function () {
  'use strict';

  window.EffectLab.register('parry-spark', function (w, h, fx) {
    var cx = w * 0.52, cy = h * 0.42;
    var rnd = fx.rng(20433);

    var sparks = [];
    for (var i = 0; i < 36; i++) {
      var up = rnd() < 0.72;
      sparks.push({
        ang: up ? (-Math.PI * 0.95 + rnd() * Math.PI * 0.85) : rnd() * Math.PI * 2,
        speed: 34 + rnd() * 96,
        len: 5 + rnd() * 12,
        width: 0.8 + rnd() * 1.4,
        g: 70 + rnd() * 80,
        life: 0.26 + rnd() * 0.4,
        delay: rnd() * 0.05,
        hot: rnd() < 0.45
      });
    }

    var motes = [];
    for (var m = 0; m < 10; m++) {
      motes.push({
        ang: rnd() * Math.PI * 2,
        dist: 3 + rnd() * 10,
        speed: 6 + rnd() * 16,
        size: 0.8 + rnd() * 1.5,
        life: 0.45 + rnd() * 0.4
      });
    }

    return {
      draw: function (ctx, t) {
        var flash = 1 - fx.ease.outQuad(fx.clamp01(t / 0.2));
        if (flash > 0.01) {
          fx.glow(ctx, cx, cy, 44 + 28 * flash, '#fff4d8', 0.95 * flash);
          fx.glow(ctx, cx, cy, 16 + 10 * flash, '#ffffff', 0.95 * flash);
          fx.blob(ctx, cx, cy, 5 + 5 * flash, '#ffffff', 0.98 * flash);
          fx.shine(ctx, cx, cy, 30 + 20 * flash, 2.6, '#ffffff', flash, 0.7);
          fx.star(ctx, cx, cy, 5, 26 * flash + 6, 3, 0.6, '#fff6d8', 0.7 * flash);
        }

        // two crossing metal glints
        var glint = 1 - fx.ease.outCubic(fx.clamp01(t / 0.3));
        if (glint > 0.01) {
          fx.bladeArc(ctx, cx, cy, 26, -2.85, -1.25, 4.5, 0.5, '#dff2ff', 0.85 * glint);
          fx.bladeArc(ctx, cx, cy, 32, 0.35, 1.95, 3.6, 0.5, '#ffffff', 0.8 * glint);
          var rt = fx.clamp01(t / 0.28);
          fx.ring(ctx, cx, cy, 4 + 30 * fx.ease.outQuint(rt), 2.2 * (1 - rt), '#e8f4ff', 0.5 * glint);
        }

        for (var i = 0; i < sparks.length; i++) {
          var s = sparks[i];
          var age = fx.clamp01((t - s.delay) / s.life);
          if (age <= 0 || age >= 1) continue;
          var dist = s.speed * age * (1 - age * 0.3);
          var x = cx + Math.cos(s.ang) * dist;
          var y = cy + Math.sin(s.ang) * dist + 0.5 * s.g * age * age;
          var al = (1 - age) * (1 - age);
          if (s.hot && age < 0.5) fx.glow(ctx, x, y, 5, '#ffe6b0', al * 0.5);
          fx.spark(ctx, x, y,
            x + Math.cos(s.ang) * s.len * (1 - age * 0.8),
            y + Math.sin(s.ang) * s.len * (1 - age * 0.8) + s.g * 0.01,
            s.width * (1 - age * 0.5),
            s.hot ? '#ffffff' : '#ffd98f', al);
        }

        for (var k = 0; k < motes.length; k++) {
          var mo = motes[k];
          var mAge = fx.clamp01(t / mo.life);
          if (mAge <= 0 || mAge >= 1) continue;
          var md = mo.dist + mo.speed * mAge;
          fx.blob(ctx, cx + Math.cos(mo.ang) * md, cy + Math.sin(mo.ang) * md + 4 * mAge,
            mo.size * (1 - mAge * 0.4), '#ffe9b8', (1 - mAge) * 0.7);
        }
      }
    };
  });
})();
