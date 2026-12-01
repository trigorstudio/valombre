/* ASSET BOOK · holy / holy-light
   A shaft of divine light hits the ground and blooms. */
(function () {
  'use strict';

  window.EffectLab.register('holy-light', function (w, h, fx) {
    var cx = w * 0.5;
    var floor = h * 0.84;
    var rnd = fx.rng(1616);

    var motes = [];
    for (var i = 0; i < 40; i++) {
      motes.push({
        x: cx + (rnd() - 0.5) * 64,
        rise: 30 + rnd() * 70,
        sway: 3 + rnd() * 10,
        phase: rnd() * Math.PI * 2,
        size: 0.7 + rnd() * 1.8,
        delay: rnd() * 0.4,
        life: 0.5 + rnd() * 0.4
      });
    }

    return {
      draw: function (ctx, t) {
        var open = fx.ease.outCubic(fx.clamp01(t / 0.2));
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.6) / 0.4));
        if (fade <= 0) return;

        var width = (30 + 26 * open) * (1 + 0.04 * Math.sin(t * 38));

        // outer bloom
        var g = ctx.createLinearGradient(0, 0, 0, floor);
        g.addColorStop(0, 'rgba(255,240,190,0.05)');
        g.addColorStop(0.7, 'rgba(255,232,170,0.18)');
        g.addColorStop(1, 'rgba(255,245,210,0.34)');
        ctx.beginPath();
        ctx.moveTo(cx - width * 0.55, 0);
        ctx.lineTo(cx + width * 0.55, 0);
        ctx.lineTo(cx + width * 1.15, floor);
        ctx.lineTo(cx - width * 1.15, floor);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();

        // inner core
        var g2 = ctx.createLinearGradient(0, 0, 0, floor);
        g2.addColorStop(0, 'rgba(255,255,240,0.0)');
        g2.addColorStop(0.55, 'rgba(255,255,240,0.35)');
        g2.addColorStop(1, 'rgba(255,255,255,0.8)');
        ctx.beginPath();
        ctx.moveTo(cx - width * 0.22, 0);
        ctx.lineTo(cx + width * 0.22, 0);
        ctx.lineTo(cx + width * 0.55, floor);
        ctx.lineTo(cx - width * 0.55, floor);
        ctx.closePath();
        ctx.fillStyle = g2;
        ctx.fill();

        // side rays
        for (var r = 0; r < 7; r++) {
          var dir = r % 2 ? 1 : -1;
          var spread = 0.25 + r * 0.16;
          var rp = fx.ease.outExpo(fx.clamp01((t - 0.04 * r) / 0.4));
          ctx.save();
          ctx.globalAlpha = (0.16 - r * 0.015) * fade;
          ctx.fillStyle = '#ffe9b0';
          ctx.beginPath();
          ctx.moveTo(cx, 0);
          ctx.lineTo(cx + dir * width * spread * 2.2, h * 0.55 * rp);
          ctx.lineTo(cx + dir * width * spread * 2.8, h * 0.55 * rp);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // ground impact
        fx.glow(ctx, cx, floor, 44 + 20 * open, '#ffe6a8', 0.5 * fade);
        fx.glow(ctx, cx, floor, 18, '#ffffff', 0.4 * fade);
        var rt = fx.clamp01(t / 0.7);
        if (rt < 1) {
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, floor, 10 + 74 * fx.ease.outQuint(rt), (10 + 74 * fx.ease.outQuint(rt)) * 0.28, 0, 0, Math.PI * 2);
          ctx.lineWidth = 3 * (1 - rt) + 0.4;
          ctx.strokeStyle = fx.rgba('#ffeec2', 0.55 * (1 - rt));
          ctx.stroke();
          ctx.restore();
        }

        for (var i = 0; i < motes.length; i++) {
          var m = motes[i];
          var age = fx.clamp01((t - m.delay) / m.life);
          if (age <= 0 || age >= 1) continue;
          var y = floor - m.rise * fx.ease.outCubic(age);
          var x = m.x + Math.sin(age * 5 + m.phase) * m.sway;
          fx.blob(ctx, x, y, m.size, '#fff2c8', Math.sin(Math.PI * age) * fade * 0.85);
        }

        var flash = 1 - fx.clamp01(t / 0.22);
        if (flash > 0) fx.shine(ctx, cx, floor, 40 * flash, 2, '#ffffff', 0.7 * flash, 0.2);
      }
    };
  });
})();
