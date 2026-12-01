/* ASSET BOOK · fire / explosion
   Multi-layer explosion: flash, fireballs, shockwaves, embers, smoke. */
(function () {
  'use strict';

  window.EffectLab.register('explosion', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.55;
    var rnd = fx.rng(90210);

    var embers = [];
    for (var i = 0; i < 60; i++) {
      embers.push({
        ang: rnd() * Math.PI * 2,
        speed: 20 + rnd() * 96,
        rise: 6 + rnd() * 40,
        size: 0.8 + rnd() * 2.4,
        life: 0.4 + rnd() * 0.6,
        delay: 0.02 + rnd() * 0.18,
        hot: rnd() < 0.5
      });
    }

    var puffs = [];
    for (var p = 0; p < 12; p++) {
      puffs.push({
        ang: rnd() * Math.PI * 2,
        dist: 6 + rnd() * 18,
        drift: 10 + rnd() * 28,
        rise: 14 + rnd() * 30,
        size: 10 + rnd() * 16,
        life: 0.6 + rnd() * 0.4,
        delay: rnd() * 0.08
      });
    }

    var balls = [];
    for (var b = 0; b < 6; b++) {
      balls.push({
        ang: rnd() * Math.PI * 2,
        dist: 6 + rnd() * 18,
        size: 26 + rnd() * 24,
        delay: rnd() * 0.08,
        drift: 10 + rnd() * 22
      });
    }

    var debris = [];
    for (var d = 0; d < 12; d++) {
      debris.push({
        ang: rnd() * Math.PI * 2,
        speed: 40 + rnd() * 80,
        size: 1.6 + rnd() * 3.2,
        spin: (rnd() - 0.5) * 22,
        g: 200,
        life: 0.7 + rnd() * 0.3
      });
    }

    return {
      draw: function (ctx, t) {
        var flash = 1 - fx.ease.outCubic(fx.clamp01(t / 0.22));
        var grow = fx.ease.outQuint(fx.clamp01(t / 0.35));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.5) / 0.5));

        // smoke
        for (var k = 0; k < puffs.length; k++) {
          var pf = puffs[k];
          var sa = fx.clamp01((t - pf.delay) / pf.life);
          if (sa <= 0 || sa >= 1) continue;
          var sd = pf.dist + pf.drift * sa;
          fx.blob(ctx, cx + Math.cos(pf.ang) * sd, cy + Math.sin(pf.ang) * sd - pf.rise * sa,
            pf.size * (0.5 + sa * 1.4), '#7d3c22', 0.14 * (1 - sa) * (1 - sa));
        }

        // white flash
        if (flash > 0.01) {
          fx.glow(ctx, cx, cy, 40 + 70 * flash, '#ffd27a', 0.5 * flash);
          fx.glow(ctx, cx, cy, 16 + 26 * flash, '#fffdf5', 0.95 * flash);
          fx.blob(ctx, cx, cy, 8 + 16 * flash, '#ffffff', 0.95 * flash);
          fx.shine(ctx, cx, cy, 44 * flash + 8, 3.2 * flash + 0.5, '#fffdf5', flash, 0.3);
        }

        // main fire mass
        var massT = fx.clamp01(t / 0.6);
        var massR = 16 + 58 * fx.ease.outCubic(massT);
        fx.glow(ctx, cx, cy, massR * 1.15, '#ff5a14', 0.4 * (1 - massT * 0.55));
        fx.blob(ctx, cx, cy - 2, massR * 0.62, '#ff8f2e', 0.55 * (1 - massT * 0.65));
        fx.blob(ctx, cx, cy, massR * 0.3, '#ffe9b8', 0.85 * (1 - massT));

        // fireballs
        for (var i = 0; i < balls.length; i++) {
          var fb = balls[i];
          var fa = fx.clamp01((t - fb.delay) / 0.7);
          if (fa <= 0) continue;
          var dist = fb.dist + fb.drift * fx.ease.outQuint(fa);
          var bx = cx + Math.cos(fb.ang) * dist;
          var by = cy + Math.sin(fb.ang) * dist * 0.85 - 10 * fa;
          var rr = fb.size * fx.ease.outCubic(fa) * (1 - fa * 0.35);
          fx.blob(ctx, bx, by, rr, '#ff5c18', 0.55 * (1 - fa));
          fx.blob(ctx, bx, by, rr * 0.62, '#ffb04a', 0.7 * (1 - fa));
          fx.blob(ctx, bx, by, rr * 0.3, '#fff1c8', 0.85 * (1 - fa));
        }

        // shockwaves (flattened, ground-blast style)
        for (var s = 0; s < 3; s++) {
          var rt = fx.clamp01((t - s * 0.07) / (0.3 + s * 0.08));
          if (rt >= 1) continue;
          var e = fx.ease.outQuint(rt);
          var rr = 10 + (42 + s * 12) * e;
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, cy + 6, rr, rr * 0.55, 0, 0, Math.PI * 2);
          ctx.lineWidth = (6 - s * 1.4) * (1 - rt) + 0.4;
          ctx.strokeStyle = fx.rgba(s === 0 ? '#fff2cc' : '#ff9a42', (0.34 - s * 0.08) * (1 - rt));
          ctx.stroke();
          ctx.restore();
        }

        for (var em = 0; em < embers.length; em++) {
          var eb = embers[em];
          var age = fx.clamp01((t - eb.delay) / eb.life);
          if (age <= 0 || age >= 1) continue;
          var ed = eb.speed * age * (1 - age * 0.3);
          var ex = cx + Math.cos(eb.ang) * ed;
          var ey = cy + Math.sin(eb.ang) * ed - eb.rise * age + 30 * age * age;
          var alpha = (1 - age) * (1 - age);
          fx.blob(ctx, ex, ey, eb.size * (0.6 + 0.4 * Math.sin(age * 24 + em)), eb.hot ? '#ffd98a' : '#ff7a2a', alpha * 0.9);
        }

        for (var b2 = 0; b2 < debris.length; b2++) {
          var db = debris[b2];
          var da = fx.clamp01((t - 0.08) / db.life);
          if (da <= 0 || da >= 1) continue;
          var dx = Math.cos(db.ang) * db.speed * da;
          var dy = Math.sin(db.ang) * db.speed * da + 0.5 * db.g * da * da;
          ctx.save();
          ctx.translate(cx + dx, cy + dy);
          ctx.rotate(db.spin * da);
          ctx.fillStyle = fx.rgba('#ffb066', (1 - da) * 0.7);
          ctx.fillRect(-db.size / 2, -db.size / 2, db.size, db.size * 0.6);
          ctx.restore();
        }

        // lingering ember glow
        fx.glow(ctx, cx, cy, 60, '#ff5a18', 0.10 * fade);
      }
    };
  });
})();
