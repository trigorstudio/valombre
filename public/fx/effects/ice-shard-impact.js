/* ASSET BOOK · ice / ice-shard-impact
   Shattering ice projectile: spinning shards, frost mist, cracks. */
(function () {
  'use strict';

  window.EffectLab.register('ice-shard-impact', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.48;
    var rnd = fx.rng(11091);

    var shards = [];
    for (var i = 0; i < 16; i++) {
      shards.push({
        ang: rnd() * Math.PI * 2,
        speed: 30 + rnd() * 76,
        len: 5 + rnd() * 12,
        wide: 1.6 + rnd() * 3.4,
        spin: (rnd() - 0.5) * 8,
        rot: rnd() * Math.PI,
        delay: 0.02 + rnd() * 0.06,
        life: 0.45 + rnd() * 0.4
      });
    }

    var motes = [];
    for (var m = 0; m < 30; m++) {
      motes.push({
        ang: rnd() * Math.PI * 2,
        speed: 6 + rnd() * 34,
        rise: -8 + rnd() * 20,
        size: 0.6 + rnd() * 2.0,
        life: 0.4 + rnd() * 0.5,
        delay: rnd() * 0.1
      });
    }

    return {
      draw: function (ctx, t) {
        var flash = 1 - fx.ease.outCubic(fx.clamp01(t / 0.3));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.45) / 0.55));

        fx.glow(ctx, cx, cy, 30 + 34 * flash, '#5cc8f0', 0.4 * flash);
        fx.glow(ctx, cx, cy, 12 + 12 * flash, '#dff8ff', 0.85 * flash);
        fx.blob(ctx, cx, cy, 3 + 5 * flash, '#ffffff', 0.9 * flash);
        if (flash > 0.05) {
          fx.star(ctx, cx, cy, 6, 22 * flash + 4, 3, 0.5, '#e8fbff', 0.5 * flash);
          fx.shine(ctx, cx, cy, 24 * flash, 1.8, '#ffffff', 0.8 * flash, 0.7);
        }

        var rt = fx.clamp01(t / 0.36);
        if (rt < 1) {
          fx.ring(ctx, cx, cy, 4 + 44 * fx.ease.outQuint(rt), 3.2 * (1 - rt) + 0.4, '#9fe6ff', 0.55 * (1 - rt));
        }

        // cracks in the air
        for (var c = 0; c < 7; c++) {
          var a = c * (Math.PI * 2 / 7) + 0.2;
          var cp = fx.clamp01(t / 0.2);
          var r0 = 4 + 10 * cp;
          var r1 = r0 + 14 * (1 - cp);
          fx.spark(ctx, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0,
            cx + Math.cos(a) * r1 + (c % 2 ? 4 : -3), cy + Math.sin(a) * r1,
            1.4 * (1 - cp), '#d8f6ff', 0.7 * (1 - cp));
        }

        for (var i = 0; i < shards.length; i++) {
          var s = shards[i];
          var age = fx.clamp01((t - s.delay) / s.life);
          if (age <= 0 || age >= 1) continue;
          var d = s.speed * age * (1 - age * 0.35);
          var x = cx + Math.cos(s.ang) * d;
          var y = cy + Math.sin(s.ang) * d + 18 * age * age;
          var rot = s.rot + s.spin * age;
          var l = s.len * (1 - age * 0.25);
          var wd = s.wide * (1 - age * 0.4);
          var alpha = (1 - age) * fade;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rot);
          fx.poly(ctx, [[-l * 0.5, 0], [0, -wd], [l * 0.55, 0], [0, wd * 0.7]], '#bff0ff', 0.5 * alpha);
          fx.poly(ctx, [[-l * 0.5, 0], [0, -wd * 0.5], [l * 0.4, 0]], '#ffffff', 0.75 * alpha);
          ctx.restore();
        }

        for (var k = 0; k < motes.length; k++) {
          var mo = motes[k];
          var ma = fx.clamp01((t - mo.delay) / mo.life);
          if (ma <= 0 || ma >= 1) continue;
          var md = mo.speed * ma;
          var mx = cx + Math.cos(mo.ang) * md;
          var my = cy + Math.sin(mo.ang) * md - mo.rise * ma;
          fx.blob(ctx, mx, my, mo.size * (1 - ma * 0.4), '#e6fbff', (1 - ma) * 0.7);
        }
      }
    };
  });
})();
