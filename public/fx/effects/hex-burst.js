/* ASSET BOOK · chaos / hex-burst
   A rune seal snaps, then bursts into spikes and shards. */
(function () {
  'use strict';

  window.EffectLab.register('hex-burst', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.5;
    var rnd = fx.rng(6060);

    var shards = [];
    for (var i = 0; i < 20; i++) {
      var ang = rnd() * Math.PI * 2;
      shards.push({
        ang: ang,
        v: 36 + rnd() * 90,
        len: 4 + rnd() * 10,
        wide: 1.5 + rnd() * 3,
        spin: (rnd() - 0.5) * 16,
        life: 0.35 + rnd() * 0.35,
        hot: rnd() < 0.4
      });
    }

    return {
      draw: function (ctx, t) {
        var blast = fx.clamp01((t - 0.12) / 0.28);
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.55) / 0.45));

        // seal
        if (t < 0.24) {
          var draw = fx.ease.outCubic(fx.clamp01(t / 0.14));
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 2);
          ctx.beginPath();
          ctx.arc(0, 0, 34, 0, Math.PI * 2 * draw);
          ctx.lineWidth = 2;
          ctx.strokeStyle = fx.rgba('#ff4d8d', 0.9);
          ctx.stroke();
          ctx.beginPath();
          for (var s = 0; s < 6; s++) {
            var a = (s / 6) * Math.PI * 2;
            var x = Math.cos(a) * 34, y = Math.sin(a) * 34;
            if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = fx.rgba('#ffd27a', 0.7 * draw);
          ctx.stroke();
          ctx.restore();
        }

        // flash
        var flash = 1 - fx.ease.outCubic(fx.clamp01((t - 0.1) / 0.3));
        if (flash > 0.01) {
          fx.glow(ctx, cx, cy, 50 * flash + 8, '#ff4d8d', 0.6 * flash);
          fx.glow(ctx, cx, cy, 24 * flash + 4, '#ffe9c0', 0.9 * flash);
          fx.blob(ctx, cx, cy, 5 + 12 * flash, '#ffffff', 0.9 * flash);
        }

        // spikes
        if (blast > 0 && blast < 1) {
          for (var k = 0; k < 12; k++) {
            var a2 = (k / 12) * Math.PI * 2 + 0.2;
            var len = (24 + (k % 3) * 12) * fx.ease.outExpo(blast);
            var w2 = 7 * (1 - blast);
            fx.poly(ctx, [
              [cx + Math.cos(a2) * 8 - Math.cos(a2 + 1.57) * w2, cy + Math.sin(a2) * 8 - Math.sin(a2 + 1.57) * w2],
              [cx + Math.cos(a2) * 8 + Math.cos(a2 + 1.57) * w2, cy + Math.sin(a2) * 8 + Math.sin(a2 + 1.57) * w2],
              [cx + Math.cos(a2) * (10 + len), cy + Math.sin(a2) * (10 + len)]
            ], k % 2 ? '#ffd27a' : '#ff4d8d', 0.7 * (1 - blast));
          }
          fx.ring(ctx, cx, cy, 6 + 56 * fx.ease.outQuint(blast), 3 * (1 - blast), '#ffd27a', 0.6 * (1 - blast));
        }

        // shards
        for (var i = 0; i < shards.length; i++) {
          var sh = shards[i];
          var age = fx.clamp01((t - 0.14) / sh.life);
          if (age <= 0 || age >= 1) continue;
          var d = sh.v * age;
          var x = cx + Math.cos(sh.ang) * d;
          var y = cy + Math.sin(sh.ang) * d + 26 * age * age;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(sh.spin * age);
          fx.poly(ctx, [[-sh.len / 2, 0], [0, -sh.wide], [sh.len / 2, 0], [0, sh.wide * 0.7]],
            sh.hot ? '#ffe9b0' : '#ff8ab8', (1 - age) * 0.85 * fade);
          ctx.restore();
        }
      }
    };
  });
})();
