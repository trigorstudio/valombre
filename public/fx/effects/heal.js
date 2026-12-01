/* ASSET BOOK · holy / heal
   Rising motes, plus signs and soft rings of restoration. */
(function () {
  'use strict';

  window.EffectLab.register('heal', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.82;
    var rnd = fx.rng(2020);

    var motes = [];
    for (var i = 0; i < 44; i++) {
      motes.push({
        x: cx + (rnd() - 0.5) * 54,
        rise: 26 + rnd() * 60,
        sway: 3 + rnd() * 12,
        phase: rnd() * Math.PI * 2,
        size: 0.8 + rnd() * 2.2,
        delay: rnd() * 0.45,
        life: 0.5 + rnd() * 0.45,
        gold: rnd() < 0.4
      });
    }

    var pluses = [];
    for (var p = 0; p < 7; p++) {
      pluses.push({
        x: cx + (rnd() - 0.5) * 46,
        rise: 34 + rnd() * 40,
        size: 5 + rnd() * 7,
        delay: 0.12 + rnd() * 0.45,
        life: 0.5 + rnd() * 0.35,
        sway: (rnd() - 0.5) * 14
      });
    }

    function plus(ctx, x, y, size, alpha, color) {
      ctx.fillStyle = fx.rgba(color, alpha);
      ctx.fillRect(x - size * 0.5, y - size * 0.14, size, size * 0.28);
      ctx.fillRect(x - size * 0.14, y - size * 0.5, size * 0.28, size);
    }

    return {
      draw: function (ctx, t) {
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.7) / 0.3));
        var rise = fx.ease.outCubic(fx.clamp01(t / 0.45));

        fx.glow(ctx, cx, cy, 60 + 14 * rise, '#4fc47c', 0.26 * fade);
        fx.glow(ctx, cx, cy - 10, 26, '#d8ffe4', 0.35 * fade);

        // rising rings
        for (var r = 0; r < 3; r++) {
          var rp = fx.clamp01((t - r * 0.16) / 0.6);
          if (rp <= 0 || rp >= 1) continue;
          var rr = 14 + 44 * fx.ease.outQuint(rp);
          var y = cy - 46 * rp;
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, y, rr, rr * 0.35, 0, 0, Math.PI * 2);
          ctx.lineWidth = 2.4 * (1 - rp) + 0.4;
          ctx.strokeStyle = fx.rgba('#b9ffcf', 0.55 * (1 - rp) * fade);
          ctx.stroke();
          ctx.restore();
        }

        // central column
        var g = ctx.createLinearGradient(0, cy, 0, cy - 90);
        g.addColorStop(0, 'rgba(120,255,170,0.16)');
        g.addColorStop(1, 'rgba(120,255,170,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - 26, cy - 90, 52, 90);

        for (var i = 0; i < motes.length; i++) {
          var m = motes[i];
          var age = fx.clamp01((t - m.delay) / m.life);
          if (age <= 0 || age >= 1) continue;
          var y = cy - m.rise * fx.ease.outCubic(age);
          var x = m.x + Math.sin(age * 6 + m.phase) * m.sway;
          var alpha = Math.sin(Math.PI * age) * fade;
          fx.blob(ctx, x, y, m.size * 2.4, m.gold ? '#ffe9a8' : '#9dffbe', alpha * 0.22);
          fx.blob(ctx, x, y, m.size, m.gold ? '#fff3cf' : '#d8ffe8', alpha);
        }

        for (var k = 0; k < pluses.length; k++) {
          var pl = pluses[k];
          var pa = fx.clamp01((t - pl.delay) / pl.life);
          if (pa <= 0 || pa >= 1) continue;
          var py = cy - 10 - pl.rise * fx.ease.outCubic(pa);
          var px = pl.x + pl.sway * pa;
          var palpha = Math.sin(Math.PI * pa) * 0.9 * fade;
          plus(ctx, px, py, pl.size, palpha * 0.35, '#7dffb0');
          plus(ctx, px, py, pl.size * 0.55, palpha, '#eafff1');
        }

        if (t < 0.4) {
          var f = 1 - t / 0.4;
          fx.shine(ctx, cx, cy - 24, 30 * f, 2, '#ffffff', 0.5 * f, 0.2);
        }
      }
    };
  });
})();
