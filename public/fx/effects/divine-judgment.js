/* ASSET BOOK · holy / divine-judgment
   A pillar of light on a rune circle, two damage pulses. */
(function () {
  'use strict';

  window.EffectLab.register('divine-judgment', function (w, h, fx) {
    var cx = w * 0.5;
    var ground = h * 0.8;
    var rnd = fx.rng(8380);

    var motes = [];
    for (var i = 0; i < 36; i++) {
      motes.push({
        x: cx + (rnd() - 0.5) * 90,
        rise: 30 + rnd() * 70,
        sway: 3 + rnd() * 10,
        phase: rnd() * 6,
        size: 0.7 + rnd() * 1.8,
        delay: rnd() * 0.35,
        life: 0.5 + rnd() * 0.4
      });
    }

    return {
      draw: function (ctx, t) {
        var fade = 1 - fx.ease.inQuad(fx.clamp01((t - 0.82) / 0.18));
        if (fade <= 0) return;
        var open = fx.ease.outCubic(fx.clamp01(t / 0.18));

        // ground seal
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, ground, 62 * open, 22 * open, 0, 0, Math.PI * 2);
        ctx.lineWidth = 2;
        ctx.strokeStyle = fx.rgba('#ffe0a0', 0.7 * fade);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx, ground, 44 * open, 15 * open, 0, 0, Math.PI * 2);
        ctx.lineWidth = 1;
        ctx.strokeStyle = fx.rgba('#fff3cf', 0.5 * fade);
        ctx.stroke();
        for (var s = 0; s < 8; s++) {
          var a = (s / 8) * Math.PI * 2;
          var x1 = cx + Math.cos(a) * 54 * open;
          var y1 = ground + Math.sin(a) * 19 * open;
          var x2 = cx + Math.cos(a) * 62 * open;
          var y2 = ground + Math.sin(a) * 22 * open;
          fx.spark(ctx, x1, y1, x2, y2, 2, '#ffe6a8', 0.7 * fade);
        }
        ctx.restore();

        // beam
        var width = (28 + 20 * open) * (1 + 0.05 * Math.sin(t * 40));
        var g = ctx.createLinearGradient(0, 0, 0, ground);
        g.addColorStop(0, 'rgba(255,240,190,0.05)');
        g.addColorStop(0.6, 'rgba(255,230,170,0.25)');
        g.addColorStop(1, 'rgba(255,253,240,0.55)');
        ctx.beginPath();
        ctx.moveTo(cx - width * 0.4, 0);
        ctx.lineTo(cx + width * 0.4, 0);
        ctx.lineTo(cx + width, ground);
        ctx.lineTo(cx - width, ground);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx - width * 0.15, 0);
        ctx.lineTo(cx + width * 0.15, 0);
        ctx.lineTo(cx + width * 0.45, ground);
        ctx.lineTo(cx - width * 0.45, ground);
        ctx.closePath();
        ctx.fillStyle = fx.rgba('#ffffff', 0.55 * fade);
        ctx.fill();

        fx.glow(ctx, cx, ground, 50 * open + 10, '#ffe0a0', 0.45 * fade);
        fx.glow(ctx, cx, ground, 20, '#ffffff', 0.4 * fade);

        // two pulses
        for (var p = 0; p < 2; p++) {
          var start = 0.32 + p * 0.3;
          var hp = fx.clamp01((t - start) / 0.3);
          if (hp <= 0 || hp >= 1) continue;
          var burst = 1 - fx.ease.outQuad(hp);
          fx.glow(ctx, cx, ground, 40 * burst + 8, '#ffe6a8', 0.7 * burst);
          fx.shine(ctx, cx, ground, 34 * burst, 2.4 * burst, '#ffffff', 0.8 * burst, 0.2);
          fx.ring(ctx, cx, ground, 6 + 70 * fx.ease.outQuint(hp), 4 * (1 - hp) + 0.4, '#ffe6a8', 0.6 * (1 - hp));
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, ground, 20 + 70 * fx.ease.outQuint(hp), (20 + 70 * fx.ease.outQuint(hp)) * 0.3, 0, 0, Math.PI * 2);
          ctx.lineWidth = 2;
          ctx.strokeStyle = fx.rgba('#fff3cf', 0.4 * (1 - hp));
          ctx.stroke();
          ctx.restore();
        }

        for (var k = 0; k < motes.length; k++) {
          var mo = motes[k];
          var age = fx.clamp01((t - mo.delay) / mo.life);
          if (age <= 0 || age >= 1) continue;
          var y = ground - mo.rise * fx.ease.outCubic(age);
          var x = mo.x + Math.sin(age * 5 + mo.phase) * mo.sway;
          fx.blob(ctx, x, y, mo.size, '#fff2c8', Math.sin(Math.PI * age) * 0.8 * fade);
        }
      }
    };
  });
})();
