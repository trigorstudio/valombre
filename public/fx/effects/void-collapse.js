/* ASSET BOOK · dark / void-collapse
   Slow implosion: matter spirals in, then a violet shockwave. */
(function () {
  'use strict';

  window.EffectLab.register('void-collapse', function (w, h, fx) {
    var cx = w * 0.5, cy = h * 0.52;
    var rnd = fx.rng(2202);

    var motes = [];
    for (var i = 0; i < 56; i++) {
      motes.push({
        a: rnd() * Math.PI * 2,
        dist: 40 + rnd() * 110,
        size: 0.8 + rnd() * 2.4,
        spin: 1.2 + rnd() * 2,
        delay: rnd() * 0.25,
        hot: rnd() < 0.3
      });
    }

    var debris = [];
    for (var d = 0; d < 18; d++) {
      debris.push({
        ang: rnd() * Math.PI * 2,
        v: 50 + rnd() * 120,
        len: 4 + rnd() * 12,
        width: 0.8 + rnd() * 1.6,
        life: 0.28 + rnd() * 0.25
      });
    }

    return {
      draw: function (ctx, t) {
        var pull = fx.ease.inCubic(fx.clamp01(t / 0.74));
        var blast = fx.clamp01((t - 0.74) / 0.26);

        // spiral ring
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 52 - 26 * pull, 0, Math.PI * 2);
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = fx.rgba('#7a3cff', 0.28 * (1 - pull));
        ctx.stroke();
        ctx.restore();

        // converging motes
        for (var i = 0; i < motes.length; i++) {
          var m = motes[i];
          var r = m.dist * (1 - pull);
          var ang = m.a + pull * m.spin;
          var x = cx + Math.cos(ang) * r;
          var y = cy + Math.sin(ang) * r * 0.8;
          var alpha = 0.35 + 0.65 * pull;
          if (blast > 0) {
            var bd = m.dist * 0.25 * blast;
            x = cx + Math.cos(m.a) * bd;
            y = cy + Math.sin(m.a) * bd * 0.8;
            alpha = 1 - blast;
          }
          fx.blob(ctx, x, y, m.size * 2.4, '#7a3cff', alpha * 0.18);
          fx.blob(ctx, x, y, m.size, m.hot ? '#f0e6ff' : '#c9a8ff', alpha * 0.85);
        }

        // core
        var coreR = 6 + 22 * pull;
        fx.glow(ctx, cx, cy, coreR * 1.7, '#4a1a80', 0.4 * (1 - blast));
        fx.blob(ctx, cx, cy, coreR, '#12061f', 0.9 * (1 - blast));
        fx.ring(ctx, cx, cy, coreR + 3, 1.2, '#b98cff', 0.6 * (1 - blast));

        // implosion
        if (blast > 0) {
          var decay = 1 - fx.ease.outQuad(blast);
          fx.glow(ctx, cx, cy, 70 * decay + 8, '#c9a8ff', 0.55 * decay);
          fx.blob(ctx, cx, cy, 12 + 10 * decay, '#ffffff', 0.9 * decay);
          fx.shine(ctx, cx, cy, 40 * decay, 2.4 * decay + 0.4, '#f4ecff', decay, 0.3);
          var e = fx.ease.outQuint(blast);
          fx.ring(ctx, cx, cy, 8 + 76 * e, 4.5 * (1 - blast) + 0.4, '#b98cff', 0.6 * (1 - blast));
          fx.ring(ctx, cx, cy, 4 + 52 * e, 2 * (1 - blast), '#ffffff', 0.5 * (1 - blast));
          for (var k = 0; k < debris.length; k++) {
            var db = debris[k];
            var age = blast;
            var dist = db.v * age * 0.5;
            fx.spark(ctx, cx + Math.cos(db.ang) * dist, cy + Math.sin(db.ang) * dist,
              cx + Math.cos(db.ang) * (dist + db.len), cy + Math.sin(db.ang) * (dist + db.len),
              db.width * (1 - blast), '#d8c4ff', (1 - blast) * 0.9);
          }
        }
      }
    };
  });
})();
