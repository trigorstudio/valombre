/* ASSET BOOK · nature / vine-burst
   Vines erupting from the ground with thorns and leaves. */
(function () {
  'use strict';

  window.EffectLab.register('vine-burst', function (w, h, fx) {
    var ground = h * 0.86;
    var rnd = fx.rng(3390);
    var xs = [0.16, 0.27, 0.39, 0.52, 0.64, 0.76, 0.87];

    var vines = [];
    for (var i = 0; i < xs.length; i++) {
      vines.push({
        x: xs[i] * w + (rnd() - 0.5) * 8,
        h: h * (0.3 + rnd() * 0.28) * (i === 3 ? 1.2 : 1),
        bend: (rnd() - 0.5) * 46,
        delay: i * 0.04 + rnd() * 0.03,
        width: 3.2 + rnd() * 2
      });
    }

    var dirt = [];
    for (var d = 0; d < 26; d++) {
      dirt.push({
        x: xs[Math.floor(rnd() * xs.length)] * w,
        vx: (rnd() - 0.5) * 54,
        vy: -20 - rnd() * 44,
        size: 0.7 + rnd() * 1.8,
        life: 0.35 + rnd() * 0.3,
        delay: rnd() * 0.3
      });
    }

    function vinePoint(v, k) {
      var cx = v.x + v.bend * 0.6;
      var cy = ground - v.h * 0.55;
      var bx = v.x + v.bend;
      var by = ground - v.h;
      var ik = 1 - k;
      return {
        x: ik * ik * v.x + 2 * ik * k * cx + k * k * bx,
        y: ik * ik * ground + 2 * ik * k * cy + k * k * by
      };
    }

    return {
      draw: function (ctx, t) {
        // ground glow
        var gg = ctx.createLinearGradient(0, ground, 0, ground - 38);
        gg.addColorStop(0, 'rgba(110,210,90,0.14)');
        gg.addColorStop(1, 'rgba(110,210,90,0)');
        ctx.fillStyle = gg;
        ctx.fillRect(0, ground - 38, w, 38);

        for (var i = 0; i < vines.length; i++) {
          var v = vines[i];
          var g = fx.ease.outCubic(fx.clamp01((t - v.delay) / 0.36));
          if (g <= 0) continue;
          var grow = Math.min(1, g);
          var top = vinePoint(v, grow);
          var mid = vinePoint(v, grow * 0.55);
          var alpha = fx.clamp01(1 - (t - 0.82) / 0.18);

          // tapered stem, drawn in segments
          var segs = 14;
          ctx.lineCap = 'round';
          for (var sg = 0; sg < segs; sg++) {
            var k0 = (sg / segs) * grow;
            var k1 = ((sg + 1) / segs) * grow;
            var p0 = vinePoint(v, k0);
            var p1 = vinePoint(v, k1);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.lineWidth = Math.max(1, v.width * (1.5 - k0));
            ctx.strokeStyle = fx.rgba(sg % 3 === 0 ? '#8ad47e' : '#4f9e46', 0.95 * alpha);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(v.x - 1, ground);
          ctx.quadraticCurveTo(mid.x - 1, mid.y, top.x - 1, top.y);
          ctx.lineWidth = 1;
          ctx.strokeStyle = fx.rgba('#d8ffb0', 0.45 * alpha);
          ctx.stroke();

          // a few irregular thorns
          for (var sStep = 0; sStep < 3; sStep++) {
            var kk = 0.32 + sStep * 0.22;
            if (kk > grow) continue;
            var pp = vinePoint(v, kk);
            var side = sStep === 1 ? -1 : 1;
            fx.poly(ctx, [
              [pp.x - 1.4 * side, pp.y],
              [pp.x + 1.4 * side, pp.y],
              [pp.x + (7 + sStep * 2) * side, pp.y - 3]
            ], '#a8e07a', 0.6 * alpha);
          }

          // two leaves
          for (var lv = 0; lv < 2; lv++) {
            var kl = 0.55 + lv * 0.28;
            if (kl > grow) continue;
            var lp = vinePoint(v, kl);
            ctx.save();
            ctx.translate(lp.x, lp.y);
            ctx.rotate((lv ? -0.9 : 0.7) + v.bend * 0.01);
            ctx.beginPath();
            ctx.ellipse(9, 0, 8, 3.2, 0, 0, Math.PI * 2);
            ctx.fillStyle = fx.rgba('#8ad47e', 0.75 * alpha);
            ctx.fill();
            ctx.restore();
          }

          // tip bud
          fx.glow(ctx, top.x, top.y, 9, '#c8ff90', 0.4 * alpha);
        }

        for (var k2 = 0; k2 < dirt.length; k2++) {
          var db = dirt[k2];
          var age = fx.clamp01((t - db.delay) / db.life);
          if (age <= 0 || age >= 1) continue;
          fx.blob(ctx, db.x + db.vx * age, ground + db.vy * age + 90 * age * age,
            db.size, '#8a7a5a', (1 - age) * 0.5);
        }

        // impact flash
        var hit = fx.clamp01((t - 0.26) / 0.24);
        if (hit > 0 && hit < 1) {
          fx.glow(ctx, w * 0.5, ground - 20, 34 * (1 - hit), '#a8e07a', 0.5 * (1 - hit));
          fx.ring(ctx, w * 0.5, ground - 8, 6 + 40 * fx.ease.outQuint(hit), 1.8 * (1 - hit), '#c8ff90', 0.4 * (1 - hit));
        }
      }
    };
  });
})();
