/* ASSET BOOK · status / frozen
   Three states: crystals grow, frost shimmers, the shell cracks. */
(function () {
  'use strict';

  window.EffectLab.register('frozen', function (w, h, fx) {
    var cx = w * 0.5;
    var cy = h * 0.5;
    var rnd = fx.rng(5129);

    var shards = [];
    for (var i = 0; i < 9; i++) {
      var ang = (i / 9) * Math.PI * 2 + 0.3;
      shards.push({
        ang: ang,
        len: 26 + rnd() * 26,
        wid: 5 + rnd() * 4,
        delay: rnd() * 0.35
      });
    }

    var flakes = [];
    for (var f = 0; f < 26; f++) {
      flakes.push({
        x: (rnd() - 0.5) * 90,
        y: (rnd() - 0.5) * 62,
        r: 0.7 + rnd() * 1.8,
        speed: rnd() < 0.5 ? 1 : 2,
        phase: rnd()
      });
    }

    function crystal(ctx, s, grow, a) {
      var ca = Math.cos(s.ang), sa = Math.sin(s.ang);
      var x2 = cx + ca * s.len * grow;
      var y2 = cy + sa * s.len * grow;
      var px = -sa * s.wid * grow;
      var py = ca * s.wid * grow;
      ctx.beginPath();
      ctx.moveTo(cx + ca * 8, cy + sa * 8);
      ctx.lineTo(x2 + px, y2 + py);
      ctx.lineTo(x2 + ca * 10 * grow, y2 + sa * 10 * grow);
      ctx.lineTo(x2 - px, y2 - py);
      ctx.closePath();
      ctx.fillStyle = fx.rgba('#8fdcff', 0.22 * a);
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = fx.rgba('#e8fbff', 0.65 * a);
      ctx.stroke();
    }

    function frostField(ctx, t, a) {
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        var drift = (t * f.speed + f.phase) % 1;
        var x = cx + f.x + Math.sin(drift * 6 + f.phase * 4) * 6;
        var y = cy + f.y - drift * 16;
        fx.blob(ctx, x, y, f.r * 2, '#bdeeff', 0.28 * (1 - drift) * a);
      }
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        fx.glow(ctx, cx, cy, 66 * e, '#6fc8ee', 0.24 * e);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 34 * e, 44 * e, 0, 0, Math.PI * 2);
        ctx.fillStyle = fx.rgba('#9fe4ff', 0.1 * e);
        ctx.fill();
        for (var i = 0; i < shards.length; i++) {
          var s = shards[i];
          var g = fx.clamp01((t - s.delay) / 0.65);
          if (g > 0) crystal(ctx, s, fx.ease.outCubic(g), e);
        }
        frostField(ctx, t * 0.5, e);
      },
      loop: function (ctx, t) {
        var a = 0.85 + 0.15 * Math.sin(t * Math.PI * 4);
        fx.glow(ctx, cx, cy, 62, '#6fc8ee', 0.2);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 34, 44, 0, 0, Math.PI * 2);
        ctx.fillStyle = fx.rgba('#9fe4ff', 0.1);
        ctx.fill();
        for (var i = 0; i < shards.length; i++) crystal(ctx, shards[i], 1, a);
        frostField(ctx, t, 1);
        fx.shine(ctx, cx - 12, cy - 18, 20, 1.4, '#ffffff', 0.28 * a, -0.5);
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        fx.glow(ctx, cx, cy, 60 * (1 - t) + 6, '#6fc8ee', 0.2 * a);
        for (var i = 0; i < shards.length; i++) {
          var s = shards[i];
          crystal(ctx, s, 1 + 0.5 * t, a * 0.9);
        }
        frostField(ctx, t * 0.5, a);
        for (var k = 0; k < 5; k++) {
          var ang = k * 1.7 + 0.4;
          fx.spark(ctx, cx + Math.cos(ang) * 18, cy + Math.sin(ang) * 24,
            cx + Math.cos(ang) * (40 + 30 * t), cy + Math.sin(ang) * (46 + 26 * t),
            1.2, '#e8fbff', 0.55 * a);
        }
      }
    };
  });
})();
