/* ASSET BOOK · weapons / z-slash
   Three tapered cuts drawn in a Z, staggered. */
(function () {
  'use strict';

  window.EffectLab.register('z-slash', function (w, h, fx) {
    var strokes = [
      { x1: w * 0.24, y1: h * 0.25, x2: w * 0.77, y2: h * 0.25, bow: -9, delay: 0.0, dur: 0.2 },
      { x1: w * 0.75, y1: h * 0.27, x2: w * 0.28, y2: h * 0.73, bow: 12, delay: 0.14, dur: 0.2 },
      { x1: w * 0.25, y1: h * 0.75, x2: w * 0.79, y2: h * 0.75, bow: 9, delay: 0.28, dur: 0.2 }
    ];
    var rnd = fx.rng(4242);

    var sparks = [];
    for (var i = 0; i < 18; i++) {
      sparks.push({
        at: i % 3,
        ang: rnd() * Math.PI * 2,
        v: 18 + rnd() * 46,
        len: 3 + rnd() * 6,
        width: 0.6 + rnd() * 1.0,
        life: 0.3 + rnd() * 0.3
      });
    }

    function pointAt(s, k) {
      return fx.streakPoint(s.x1, s.y1, s.x2, s.y2, s.bow, k);
    }

    return {
      draw: function (ctx, t) {
        var fadeAll = 1 - fx.ease.inQuad(fx.clamp01((t - 0.62) / 0.38));
        if (fadeAll <= 0) return;

        for (var s = 0; s < strokes.length; s++) {
          var st = strokes[s];
          var prog = fx.ease.outExpo(fx.clamp01((t - st.delay) / st.dur));
          if (prog <= 0.001) continue;
          var local = fx.clamp01((t - st.delay) / (st.dur + 0.34));
          var fade = (1 - fx.ease.inQuad(local)) * fadeAll;

          fx.streak(ctx, st.x1, st.y1, st.x2, st.y2, st.bow, 34, '#4fc3ff', 0.12 * fade, prog);
          fx.streak(ctx, st.x1, st.y1, st.x2, st.y2, st.bow, 16, '#9fe6ff', 0.4 * fade, prog);
          fx.streak(ctx, st.x1, st.y1, st.x2, st.y2, st.bow, 6.5, '#ffffff', 0.95 * fade, prog);

          var head = pointAt(st, prog);
          var tail = pointAt(st, Math.max(0, prog - 0.18));
          fx.glow(ctx, head.x, head.y, 14, '#eafcff', 0.7 * fade);
          fx.shine(ctx, head.x, head.y, 9, 1.2, '#ffffff', 0.8 * fade, Math.atan2(st.y2 - st.y1, st.x2 - st.x1));
          fx.spark(ctx, tail.x, tail.y, head.x, head.y, 1, '#dff6ff', 0.3 * fade);
        }

        // sparks at the two corners of the Z
        for (var i = 0; i < sparks.length; i++) {
          var sp = sparks[i];
          var corner = sp.at === 0 ? { x: strokes[0].x2, y: strokes[0].y2 } :
            sp.at === 1 ? { x: strokes[1].x2, y: strokes[1].y2 } : { x: strokes[2].x1, y: strokes[2].y1 };
          var start = sp.at === 0 ? 0.18 : sp.at === 1 ? 0.33 : 0.46;
          var age = fx.clamp01((t - start) / sp.life);
          if (age <= 0 || age >= 1) continue;
          var d = sp.v * age;
          fx.spark(ctx, corner.x + Math.cos(sp.ang) * d, corner.y + Math.sin(sp.ang) * d,
            corner.x + Math.cos(sp.ang) * (d + sp.len), corner.y + Math.sin(sp.ang) * (d + sp.len),
            sp.width * (1 - age), '#eafcff', (1 - age) * (1 - age) * fadeAll);
        }

        // final punctuation
        var fin = fx.clamp01((t - 0.46) / 0.2);
        if (fin > 0 && fin < 1) {
          var burst = 1 - fx.ease.outQuad(fin);
          fx.glow(ctx, strokes[2].x2, strokes[2].y2, 26 * burst, '#dff6ff', 0.6 * burst);
          fx.shine(ctx, strokes[2].x2, strokes[2].y2, 20 * burst, 1.4, '#ffffff', 0.7 * burst, 0);
        }
      }
    };
  });
})();
