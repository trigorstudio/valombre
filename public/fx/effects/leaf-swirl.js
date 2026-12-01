/* ASSET BOOK · nature / leaf-swirl
   A spiral of leaves unfurling from the centre. */
(function () {
  'use strict';

  window.EffectLab.register('leaf-swirl', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.54;
    var rnd = fx.rng(5310);

    var leaves = [];
    for (var i = 0; i < 22; i++) {
      leaves.push({
        a: rnd() * Math.PI * 2,
        dist: 30 + rnd() * 90,
        spin: 1.6 + rnd() * 3.4,
        size: 5 + rnd() * 8,
        delay: rnd() * 0.3,
        wob: rnd() * 6,
        light: rnd() < 0.45
      });
    }

    var motes = [];
    for (var m = 0; m < 18; m++) {
      motes.push({
        a: rnd() * Math.PI * 2,
        dist: 6 + rnd() * 20,
        v: 30 + rnd() * 60,
        size: 0.8 + rnd() * 1.6,
        life: 0.4 + rnd() * 0.35,
        delay: rnd() * 0.2
      });
    }

    function leaf(ctx, size, tone) {
      ctx.beginPath();
      ctx.moveTo(-size * 0.55, 0);
      ctx.quadraticCurveTo(0, -size * 0.42, size * 0.6, 0);
      ctx.quadraticCurveTo(0, size * 0.42, -size * 0.55, 0);
      ctx.closePath();
      ctx.fillStyle = tone;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-size * 0.5, 0);
      ctx.lineTo(size * 0.5, 0);
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = fx.rgba('#3f7a34', 0.6);
      ctx.stroke();
    }

    return {
      draw: function (ctx, t) {
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.78) / 0.22));
        if (fade <= 0) return;
        var open = fx.ease.outCubic(fx.clamp01(t / 0.5));

        fx.glow(ctx, cx, cy, 26 + 20 * open, '#6fc45f', 0.18 * fade);
        for (var sArc = 0; sArc < 3; sArc++) {
          var a0 = t * 2 + sArc * 2.1;
          fx.bladeArc(ctx, cx, cy, 24 + sArc * 15, a0, a0 + 1.5, 2, 0.5, '#b8f0a0', 0.22 * fade);
        }

        for (var i = 0; i < leaves.length; i++) {
          var lf = leaves[i];
          var p = fx.clamp01((t - lf.delay) / 0.78);
          if (p <= 0) continue;
          var ang = lf.a + p * lf.spin;
          var rr = 8 + lf.dist * fx.ease.outCubic(p);
          var x = cx + Math.cos(ang) * rr;
          var y = cy + Math.sin(ang) * rr * 0.78 + Math.sin(p * 5 + lf.wob) * 6;
          var alpha = Math.sin(Math.PI * p) * fade;
          if (alpha <= 0) continue;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang + p * 9 + lf.wob);
          leaf(ctx, lf.size, fx.rgba(lf.light ? '#eaffc0' : '#8ad47e', alpha * 0.9));
          ctx.restore();
        }

        for (var k = 0; k < motes.length; k++) {
          var mo = motes[k];
          var age = fx.clamp01((t - mo.delay) / mo.life);
          if (age <= 0 || age >= 1) continue;
          var d = mo.dist + mo.v * age;
          fx.blob(ctx, cx + Math.cos(mo.a) * d, cy + Math.sin(mo.a) * d * 0.8,
            mo.size, '#e0ffb0', (1 - age) * 0.8 * fade);
        }

        // final puff of leaves upward
        if (t > 0.42 && t < 0.65) {
          var puff = 1 - fx.clamp01((t - 0.42) / 0.23);
          fx.glow(ctx, cx, cy, 24 * puff, '#eaffc0', 0.25 * puff);
        }
      }
    };
  });
})();
