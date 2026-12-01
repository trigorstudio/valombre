/* ASSET BOOK · holy / holy-nova
   Sacred ring expanding with radiant spokes. */
(function () {
  'use strict';

  window.EffectLab.register('holy-nova', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.55;
    var rnd = fx.rng(7441);

    var spokes = [];
    for (var i = 0; i < 14; i++) {
      spokes.push({
        ang: (i / 14) * Math.PI * 2 + rnd() * 0.12,
        len: 26 + rnd() * 42,
        w: 2 + rnd() * 4,
        delay: rnd() * 0.06
      });
    }

    var motes = [];
    for (var m = 0; m < 34; m++) {
      motes.push({
        ang: rnd() * Math.PI * 2,
        dist: 6 + rnd() * 26,
        speed: 20 + rnd() * 46,
        rise: 10 + rnd() * 30,
        size: 0.7 + rnd() * 1.8,
        delay: rnd() * 0.2,
        life: 0.5 + rnd() * 0.35
      });
    }

    return {
      draw: function (ctx, t) {
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.68) / 0.32));
        if (fade <= 0) return;
        var open = fx.ease.outQuint(fx.clamp01(t / 0.36));

        fx.glow(ctx, cx, cy, 20 + 54 * open, '#ffd27a', 0.35 * fade);
        fx.glow(ctx, cx, cy, 8 + 16 * open, '#fffdf0', 0.5 * fade);

        if (t < 0.24) {
          var f = 1 - t / 0.24;
          fx.shine(ctx, cx, cy, 40 * f, 2.6 * f, '#ffffff', 0.9 * f, 0.2);
          fx.blob(ctx, cx, cy, 4 + 10 * f, '#fffdf0', 0.9 * f);
        }

        // spokes
        for (var i = 0; i < spokes.length; i++) {
          var s = spokes[i];
          var p = fx.clamp01((t - s.delay) / 0.5);
          if (p <= 0) continue;
          var len = s.len * fx.ease.outExpo(p);
          var x1 = cx + Math.cos(s.ang) * 12;
          var y1 = cy + Math.sin(s.ang) * 12;
          var x2 = cx + Math.cos(s.ang) * (12 + len);
          var y2 = cy + Math.sin(s.ang) * (12 + len);
          var a = (1 - p) * 0.55 * fade;
          fx.spark(ctx, x1, y1, x2, y2, s.w * (1 - p * 0.6), '#ffe9b0', a);
          fx.spark(ctx, x1, y1, x2, y2, s.w * 0.4, '#ffffff', a * 0.9);
        }

        // rings
        for (var r = 0; r < 2; r++) {
          var rp = fx.clamp01((t - r * 0.1) / 0.6);
          if (rp <= 0 || rp >= 1) continue;
          var rr = 10 + (r ? 52 : 70) * fx.ease.outQuint(rp);
          fx.ring(ctx, cx, cy, rr, (r ? 2 : 5) * (1 - rp) + 0.4,
            r ? '#fffdf0' : '#ffd27a', 0.55 * (1 - rp) * fade);
        }

        for (var k = 0; k < motes.length; k++) {
          var mo = motes[k];
          var age = fx.clamp01((t - mo.delay) / mo.life);
          if (age <= 0 || age >= 1) continue;
          var d = mo.dist + mo.speed * age;
          var x = cx + Math.cos(mo.ang) * d;
          var y = cy + Math.sin(mo.ang) * d - mo.rise * age;
          fx.blob(ctx, x, y, mo.size, '#fff4d2', (1 - age) * 0.85 * fade);
        }
      }
    };
  });
})();
