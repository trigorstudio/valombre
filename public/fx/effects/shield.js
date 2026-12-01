/* ASSET BOOK · status / shield
   Three states: the barrier locks in, shimmers, then shatters. */
(function () {
  'use strict';

  window.EffectLab.register('shield', function (w, h, fx) {
    var cx = w * 0.5;
    var cy = h * 0.5;
    var TAU = Math.PI * 2;

    function hexPath(ctx, r, rot) {
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = rot + i * (TAU / 6);
        var x = cx + Math.cos(a) * r;
        var y = cy + Math.sin(a) * r * 0.92;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }

    function barrier(ctx, r, rot, a, inner) {
      hexPath(ctx, r, rot);
      ctx.fillStyle = fx.rgba('#8fb8ff', 0.08 * a);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = fx.rgba('#eaf2ff', 0.6 * a);
      ctx.stroke();
      if (inner) {
        hexPath(ctx, r * 0.82, -rot * 0.6);
        ctx.lineWidth = 1;
        ctx.strokeStyle = fx.rgba('#bcd4ff', 0.35 * a);
        ctx.stroke();
      }
    }

    return {
      start: function (ctx, t) {
        var e = fx.ease.outCubic(t);
        fx.glow(ctx, cx, cy, 62 * e, '#6f9aff', 0.24 * e);
        barrier(ctx, 14 + 34 * e, t * 0.6, e, e > 0.5);
        fx.ring(ctx, cx, cy, 8 + 44 * e, 2.4 * (1 - t) + 0.3, '#eaf2ff', 0.45 * e);
        fx.shine(ctx, cx, cy, 26 * e, 2 * e, '#ffffff', 0.35 * e, -0.6);
      },
      loop: function (ctx, t) {
        var pulse = 0.97 + 0.03 * Math.sin(t * TAU * 2);
        fx.glow(ctx, cx, cy, 60, '#6f9aff', 0.18);
        barrier(ctx, 48 * pulse, 0.32 + t * (Math.PI * 2 / 3), 1, true);
        // travelling shimmer
        var a0 = t * Math.PI * 4;
        ctx.beginPath();
        var r = 48 * pulse;
        for (var k = 0; k <= 10; k++) {
          var a = a0 + k * 0.055;
          var x = cx + Math.cos(a) * r;
          var y = cy + Math.sin(a) * r * 0.92;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = fx.rgba('#ffffff', 0.5);
        ctx.stroke();
        fx.blob(ctx, cx, cy, 2.2, '#eaf2ff', 0.4 + 0.3 * Math.sin(t * TAU * 2));
      },
      end: function (ctx, t) {
        var a = 1 - fx.ease.inQuad(t);
        fx.glow(ctx, cx, cy, 54 * a + 4, '#6f9aff', 0.16 * a);
        barrier(ctx, 48 * (1 - 0.12 * t), 0.32 + t * 0.1, a, false);
        for (var i = 0; i < 6; i++) {
          var ang = i * (TAU / 6) + 0.3;
          var r0 = 44;
          fx.spark(ctx, cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * 0.92,
            cx + Math.cos(ang + 0.4) * (r0 + 16 * t), cy + Math.sin(ang + 0.4) * (r0 + 16 * t) * 0.92,
            1.6, '#eaf2ff', 0.6 * a);
        }
      }
    };
  });
})();
