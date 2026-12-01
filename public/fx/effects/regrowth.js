/* ASSET BOOK · nature / regrowth
   Healing bloom: leaves and motes around the target. */
(function () {
  'use strict';

  window.EffectLab.register('regrowth', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.76;
    var rnd = fx.rng(3350);

    var leaves = [];
    for (var i = 0; i < 16; i++) {
      leaves.push({
        ang: rnd() * Math.PI * 2,
        rad: 8 + rnd() * 34,
        rise: 26 + rnd() * 56,
        spin: (rnd() - 0.5) * 6,
        size: 4 + rnd() * 5,
        delay: rnd() * 0.5,
        life: 0.55 + rnd() * 0.4
      });
    }

    var motes = [];
    for (var m = 0; m < 34; m++) {
      motes.push({
        x: cx + (rnd() - 0.5) * 70,
        rise: 24 + rnd() * 66,
        sway: 3 + rnd() * 10,
        phase: rnd() * 6,
        size: 0.8 + rnd() * 1.8,
        delay: rnd() * 0.45,
        life: 0.5 + rnd() * 0.45,
        gold: rnd() < 0.35
      });
    }

    function leaf(ctx, size, alpha) {
      ctx.beginPath();
      ctx.moveTo(-size * 0.55, 0);
      ctx.quadraticCurveTo(0, -size * 0.42, size * 0.6, 0);
      ctx.quadraticCurveTo(0, size * 0.42, -size * 0.55, 0);
      ctx.closePath();
      ctx.fillStyle = fx.rgba('#8af0a0', 0.85 * alpha);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-size * 0.5, 0);
      ctx.lineTo(size * 0.5, 0);
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = fx.rgba('#eaffc0', 0.6 * alpha);
      ctx.stroke();
    }

    return {
      draw: function (ctx, t) {
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.86) / 0.14));
        if (fade <= 0) return;
        var rise = fx.ease.outCubic(fx.clamp01(t / 0.45));

        fx.glow(ctx, cx, cy, 54 + 12 * rise, '#4fc47c', 0.26 * fade);
        fx.glow(ctx, cx, cy - 8, 22, '#eaffc0', 0.3 * fade);

        // rising rings
        for (var r = 0; r < 3; r++) {
          var rp = fx.clamp01((t - r * 0.14) / 0.62);
          if (rp <= 0 || rp >= 1) continue;
          var rr = 12 + 40 * fx.ease.outQuint(rp);
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, cy - 48 * rp, rr, rr * 0.32, 0, 0, Math.PI * 2);
          ctx.lineWidth = 2.2 * (1 - rp) + 0.3;
          ctx.strokeStyle = fx.rgba('#c8ffb0', 0.5 * (1 - rp) * fade);
          ctx.stroke();
          ctx.restore();
        }

        // bloom flash
        var hp = fx.clamp01((t - 0.42) / 0.3);
        if (hp > 0 && hp < 1) {
          fx.glow(ctx, cx, cy - 18, 28 * (1 - hp) + 6, '#c8ffb0', 0.45 * (1 - hp));
          fx.shine(ctx, cx, cy - 18, 22 * (1 - hp), 1.6, '#ffffff', 0.5 * (1 - hp), 0.3);
        }

        for (var i = 0; i < leaves.length; i++) {
          var lf = leaves[i];
          var age = fx.clamp01((t - lf.delay) / lf.life);
          if (age <= 0 || age >= 1) continue;
          var ang = lf.ang + age * lf.spin;
          var x = cx + Math.cos(ang) * lf.rad;
          var y = cy - 6 + Math.sin(ang) * lf.rad * 0.35 - lf.rise * fx.ease.outCubic(age);
          var alpha = Math.sin(Math.PI * age) * fade;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang + age * 4);
          leaf(ctx, lf.size, alpha);
          ctx.restore();
        }

        for (var k = 0; k < motes.length; k++) {
          var mo = motes[k];
          var ma = fx.clamp01((t - mo.delay) / mo.life);
          if (ma <= 0 || ma >= 1) continue;
          var mx = mo.x + Math.sin(ma * 6 + mo.phase) * mo.sway;
          var my = cy - mo.rise * fx.ease.outCubic(ma);
          fx.blob(ctx, mx, my, mo.size * (mo.gold ? 2 : 1.6),
            mo.gold ? '#ffe9a8' : '#b8ffc8', Math.sin(Math.PI * ma) * 0.6 * fade);
          fx.blob(ctx, mx, my, mo.size * 0.7, mo.gold ? '#fff3cf' : '#eaffc0', Math.sin(Math.PI * ma) * fade);
        }
      }
    };
  });
})();
