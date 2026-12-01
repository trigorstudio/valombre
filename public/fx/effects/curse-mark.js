/* ASSET BOOK · dark / curse-mark
   A rune circle draws itself on the ground, pulses, then spikes. */
(function () {
  'use strict';

  window.EffectLab.register('curse-mark', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.7;
    var rx = 68, ry = 25;
    var rnd = fx.rng(4040);

    var runes = [];
    for (var i = 0; i < 9; i++) {
      runes.push({ a: (i / 9) * Math.PI * 2, len: 5 + rnd() * 5, sk: rnd() < 0.5 ? 1 : -1, delay: 0.15 + i * 0.02 });
    }

    var motes = [];
    for (var m = 0; m < 24; m++) {
      motes.push({
        a: rnd() * Math.PI * 2,
        rad: 10 + rnd() * 60,
        rise: 20 + rnd() * 40,
        size: 0.8 + rnd() * 1.8,
        delay: rnd() * 0.4,
        life: 0.5 + rnd() * 0.4
      });
    }

    return {
      draw: function (ctx, t) {
        var drawP = fx.ease.outCubic(fx.clamp01(t / 0.5));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.8) / 0.2));
        if (fade <= 0) return;
        var pulse = 0.75 + 0.25 * Math.sin(t * 22);

        // ground glow
        ctx.save();
        var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx * 1.3);
        g.addColorStop(0, fx.rgba('#5a1fa0', 0.22 * fade));
        g.addColorStop(1, fx.rgba('#5a1fa0', 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 1.3, ry * 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        function ellipseRing(rad, radY, width, alpha) {
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, cy, rad, radY, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * drawP);
          ctx.lineWidth = width;
          ctx.strokeStyle = fx.rgba('#c08cff', alpha);
          ctx.stroke();
          ctx.restore();
        }

        ellipseRing(rx, ry, 2.4 * pulse, 0.85 * fade);
        ellipseRing(rx * 0.72, ry * 0.72, 1.4, 0.55 * fade);
        if (drawP > 0.6) ellipseRing(rx * 0.44, ry * 0.44, 1, 0.4 * fade);

        // rune ticks around the circle
        for (var i = 0; i < runes.length; i++) {
          var r = runes[i];
          var appear = fx.clamp01((t - r.delay) / 0.2);
          if (appear <= 0) continue;
          var x = cx + Math.cos(r.a) * rx;
          var y = cy + Math.sin(r.a) * ry;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(r.a + r.sk * 0.5);
          ctx.fillStyle = fx.rgba('#e0c0ff', appear * 0.9 * fade);
          ctx.fillRect(-1, -r.len / 2, 2, r.len);
          ctx.fillRect(-r.len / 2, -1, r.len, 2);
          ctx.restore();
        }

        var hp = fx.clamp01((t - 0.52) / 0.3);
        if (hp > 0 && hp < 1) {
          var burst = 1 - fx.ease.outQuad(hp);
          fx.glow(ctx, cx, cy, 30 * burst + 8, '#a04bff', 0.5 * burst);
          // dark spikes from the ring
          for (var s = 0; s < 8; s++) {
            var a = (s / 8) * Math.PI * 2;
            var sx = cx + Math.cos(a) * rx * 0.9;
            var sy = cy + Math.sin(a) * ry * 0.9;
            fx.poly(ctx, [
              [sx - 4, sy],
              [sx + 4, sy],
              [sx + Math.cos(a) * 10, sy - 22 * burst]
            ], '#7a2ec0', 0.6 * burst);
          }
        }

        for (var k = 0; k < motes.length; k++) {
          var mo = motes[k];
          var age = fx.clamp01((t - mo.delay) / mo.life);
          if (age <= 0 || age >= 1) continue;
          var x2 = cx + Math.cos(mo.a) * mo.rad;
          var y2 = cy + Math.sin(mo.a) * mo.rad * 0.4 - mo.rise * age;
          fx.blob(ctx, x2, y2, mo.size, '#c9a0ff', Math.sin(Math.PI * age) * 0.7 * fade);
        }
      }
    };
  });
})();
