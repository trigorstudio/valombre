/* ASSET BOOK · combat / slash-cross
   Two curved blades cross on the target, then a hot flash. */
(function () {
  'use strict';

  window.EffectLab.register('slash-cross', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.47;
    var rnd = fx.rng(5511);

    var blades = [
      { x1: w * 0.14, y1: h * 0.78, x2: w * 0.86, y2: h * 0.24, bow: 26, delay: 0.02, dur: 0.26 },
      { x1: w * 0.2, y1: h * 0.2, x2: w * 0.8, y2: h * 0.8, bow: -26, delay: 0.15, dur: 0.26 }
    ];

    var sparks = [];
    for (var i = 0; i < 22; i++) {
      sparks.push({
        ang: rnd() * Math.PI * 2,
        v: 28 + rnd() * 64,
        len: 3 + rnd() * 6,
        width: 0.7 + rnd() * 1.0,
        life: 0.32 + rnd() * 0.4
      });
    }

    return {
      draw: function (ctx, t) {
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.52) / 0.48));
        if (fade <= 0) return;

        for (var b = 0; b < blades.length; b++) {
          var bl = blades[b];
          var prog = fx.ease.outExpo(fx.clamp01((t - bl.delay) / bl.dur));
          if (prog <= 0.001) continue;
          var head = fx.streakPoint(bl.x1, bl.y1, bl.x2, bl.y2, bl.bow, prog);
          var ang = Math.atan2(bl.y2 - bl.y1, bl.x2 - bl.x1);

          fx.streak(ctx, bl.x1, bl.y1, bl.x2, bl.y2, bl.bow, 30, '#ff4a1c', 0.13 * fade, prog);
          fx.streak(ctx, bl.x1, bl.y1, bl.x2, bl.y2, bl.bow, 15, '#ff9b52', 0.34 * fade, prog);
          fx.streak(ctx, bl.x1, bl.y1, bl.x2, bl.y2, bl.bow, 6, '#fff2dd', 0.95 * fade, prog);

          fx.glow(ctx, head.x, head.y, 17, '#fff3d6', 0.8 * fade);
          fx.shine(ctx, head.x, head.y, 9, 1.3, '#ffffff', 0.85 * fade, ang);
        }

        // impact where the blades meet
        var hit = fx.clamp01((t - 0.34) / 0.22);
        if (hit > 0 && hit < 1) {
          var burst = 1 - fx.ease.outQuad(hit);
          fx.glow(ctx, cx, cy, 34 * burst + 4, '#fff3cf', 0.85 * burst);
          fx.blob(ctx, cx, cy, 5 + 6 * burst, '#ffffff', 0.9 * burst);
          fx.shine(ctx, cx, cy, 36 * burst, 2.8 * burst, '#fffdf5', burst, 0.4);
          fx.ring(ctx, cx, cy, 4 + 50 * fx.ease.outQuint(hit), 2.6 * (1 - hit) + 0.4, '#ffcf95', 0.8 * (1 - hit));
        }

        for (var i = 0; i < sparks.length; i++) {
          var s = sparks[i];
          var age = fx.clamp01((t - 0.3) / s.life);
          if (age <= 0 || age >= 1) continue;
          var d = s.v * age;
          var x = cx + Math.cos(s.ang) * d;
          var y = cy + Math.sin(s.ang) * d;
          var a = (1 - age) * (1 - age) * fade;
          fx.spark(ctx, x, y,
            x + Math.cos(s.ang) * s.len, y + Math.sin(s.ang) * s.len,
            s.width * (1 - age * 0.5), '#ffd6a0', a);
        }
      }
    };
  });
})();
