/* ============================================================================
   ASSET BOOK · core runtime
   Zero dependencies. Canvas 2D only. Works from file:// or any static server.

   Every effect is built on a fixed 320 x 180 logical stage and draws itself
   for a normalized time t in [0, 1]. Draw calls are pure functions of t, so
   previews can loop, scrub and freeze without any hidden state.
   ========================================================================== */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var W = 320;
  var H = 180;
  var registry = new Map();

  /* ---------------------------------------------------------------- math -- */
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function span(t, a, b) { return clamp01((t - a) / (b - a)); }
  function smoothstep(a, b, t) {
    var x = clamp01((t - a) / (b - a));
    return x * x * (3 - 2 * x);
  }
  function mix(a, b, t) { return a * (1 - t) + b * t; }

  var ease = {
    linear: function (t) { return t; },
    inQuad: function (t) { return t * t; },
    outQuad: function (t) { return 1 - (1 - t) * (1 - t); },
    inCubic: function (t) { return t * t * t; },
    outCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
    inOutCubic: function (t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    },
    outQuint: function (t) { return 1 - Math.pow(1 - t, 5); },
    inQuint: function (t) { return t * t * t * t * t; },
    outExpo: function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); },
    inExpo: function (t) { return t <= 0 ? 0 : Math.pow(2, 10 * t - 10); },
    inOutSine: function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; },
    outBack: function (t) {
      var c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    outElastic: function (t) {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      var c4 = TAU / 3;
      return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
    }
  };

  /* seedable xorshift32 — deterministic previews, same run every loop */
  function rng(seed) {
    var s = (seed >>> 0) || 0x9e3779b9;
    function next() {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    }
    next.range = function (a, b) { return a + (b - a) * next(); };
    next.int = function (a, b) { return Math.floor(a + (b - a + 1) * next()); };
    next.sign = function () { return next() < 0.5 ? -1 : 1; };
    next.pick = function (arr) { return arr[Math.min(arr.length - 1, Math.floor(next() * arr.length))]; };
    return next;
  }

  /* --------------------------------------------------------------- color -- */
  function rgba(color, alpha) {
    if (alpha === undefined) alpha = 1;
    if (typeof color !== 'string') return color;
    if (color[0] !== '#') return color;
    var hex = color.slice(1);
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    if (hex.length === 8) hex = hex.slice(0, 6);
    var n = parseInt(hex, 16);
    if (isNaN(n)) return color;
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + (alpha < 0 ? 0 : alpha).toFixed(3) + ')';
  }

  /* ------------------------------------------------------------ palette --- */
  function hexToRgb(color) {
    if (typeof color !== 'string' || color[0] !== '#') return null;
    var h = color.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6) return null;
    var n = parseInt(h, 16);
    if (isNaN(n)) return null;
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbToHsl(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return { h: h, s: s, l: l };
  }

  function hslToHex(h, s, l) {
    function f(n) {
      var k = (n + h * 12) % 12;
      var a = s * Math.min(l, 1 - l);
      var c = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
      return Math.round(Math.max(0, Math.min(1, c)) * 255).toString(16).padStart(2, '0');
    }
    return '#' + f(0) + f(8) + f(4);
  }

  /* Re-paint any source colour inside a 1–2 colour palette while keeping the
     original light/dark contrast of the effect. */
  function recolor(color, primary, secondary) {
    if (!primary) return color;
    var src = hexToRgb(color);
    var a = hexToRgb(primary);
    if (!src || !a) return color;
    var b = hexToRgb(secondary || primary) || a;
    var sc = rgbToHsl(src);
    var A = rgbToHsl(a);
    var B = rgbToHsl(b);
    var k = smoothstep(0.5, 1, sc.l);
    var hue = A.h + (B.h - A.h) * k * 0.9;
    var sat = (A.s + (B.s - A.s) * k) * (0.5 + 0.5 * sc.s);
    var light = sc.l;
    // keep near-white cores readable
    if (sc.l > 0.9 && sc.s < 0.3) { sat *= 0.2; light = Math.min(1, sc.l); }
    return hslToHex(hue, Math.min(1, sat), light);
  }

  /* --------------------------------------------------------------- draw --- */
  function glow(ctx, x, y, r, color, a) {
    if (!(r > 0) || !(a > 0) || !isFinite(x) || !isFinite(y)) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(color, a));
    g.addColorStop(0.35, rgba(color, a * 0.42));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function blob(ctx, x, y, r, color, a) {
    if (!(r > 0) || !(a > 0)) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(color, a));
    g.addColorStop(0.68, rgba(color, a * 0.88));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function ring(ctx, x, y, r, width, color, a) {
    if (!(r > 0) || !(width > 0) || !(a > 0)) return;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.lineWidth = width;
    ctx.strokeStyle = rgba(color, a);
    ctx.stroke();
  }

  function spark(ctx, x1, y1, x2, y2, width, color, a) {
    if (!(a > 0) || !(width > 0)) return;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = width;
    ctx.strokeStyle = rgba(color, a);
    ctx.stroke();
  }

  function star(ctx, x, y, points, rOut, rIn, rot, color, a) {
    if (!(rOut > 0) || !(a > 0)) return;
    ctx.beginPath();
    for (var i = 0; i < points * 2; i++) {
      var r = i % 2 ? rIn : rOut;
      var ang = rot + i * Math.PI / points;
      var px = x + Math.cos(ang) * r;
      var py = y + Math.sin(ang) * r;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = rgba(color, a);
    ctx.fill();
  }

  /* four-point flare */
  function shine(ctx, x, y, len, width, color, a, rot) {
    if (!(len > 0) || !(a > 0)) return;
    rot = rot || 0;
    for (var k = 0; k < 2; k++) {
      var ang = rot + k * Math.PI / 2;
      var dx = Math.cos(ang), dy = Math.sin(ang);
      var g = ctx.createLinearGradient(x - dx * len, y - dy * len, x + dx * len, y + dy * len);
      g.addColorStop(0, rgba(color, 0));
      g.addColorStop(0.5, rgba(color, a));
      g.addColorStop(1, rgba(color, 0));
      ctx.strokeStyle = g;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - dx * len, y - dy * len);
      ctx.lineTo(x + dx * len, y + dy * len);
      ctx.stroke();
    }
    glow(ctx, x, y, Math.max(3, len * 0.3), color, a * 0.7);
  }

  /* arc band, used for blade sweeps */
  function crescent(ctx, cx, cy, r, thick, a0, a1, color, a) {
    if (a1 <= a0 || !(a > 0)) return;
    var outer = r + thick / 2;
    var inner = Math.max(0.01, r - thick / 2);
    ctx.beginPath();
    ctx.arc(cx, cy, outer, a0, a1);
    ctx.arc(cx, cy, inner, a1, a0, true);
    ctx.closePath();
    ctx.fillStyle = rgba(color, a);
    ctx.fill();
  }

  /* tapered arc band: width w0 at a0, w1 at a1 — the shape of a blade sweep */
  function bladeArc(ctx, cx, cy, r, a0, a1, w0, w1, color, a) {
    if (a1 <= a0 || !(a > 0)) return;
    var steps = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 0.07));
    var i, k, ang, w, rad, x, y;
    ctx.beginPath();
    for (i = 0; i <= steps; i++) {
      k = i / steps;
      ang = a0 + (a1 - a0) * k;
      w = w0 + (w1 - w0) * k;
      rad = r + w / 2;
      x = cx + Math.cos(ang) * rad;
      y = cy + Math.sin(ang) * rad;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    for (i = steps; i >= 0; i--) {
      k = i / steps;
      ang = a0 + (a1 - a0) * k;
      w = w0 + (w1 - w0) * k;
      rad = Math.max(0.4, r - w / 2);
      ctx.lineTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = rgba(color, a);
    ctx.fill();
  }

  /* curved, tapered streak between two points; bow bends it sideways.
     prog (0..1) trims the drawing for a swipe-in reveal. */
  function streak(ctx, x1, y1, x2, y2, bow, width, color, a, prog) {
    if (!(a > 0) || !(width > 0)) return;
    if (prog === undefined) prog = 1;
    if (prog <= 0.001) return;
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var qx = mx + nx * (bow || 0), qy = my + ny * (bow || 0);
    var steps = 22;
    var i, k, q, px, py, tx, ty, tl, ux, uy, w;

    ctx.beginPath();
    for (i = 0; i <= steps; i++) {
      q = (i / steps) * prog;
      k = q;
      px = (1 - k) * (1 - k) * x1 + 2 * (1 - k) * k * qx + k * k * x2;
      py = (1 - k) * (1 - k) * y1 + 2 * (1 - k) * k * qy + k * k * y2;
      tx = 2 * (1 - k) * (qx - x1) + 2 * k * (x2 - qx);
      ty = 2 * (1 - k) * (qy - y1) + 2 * k * (y2 - qy);
      tl = Math.hypot(tx, ty) || 1;
      ux = -ty / tl;
      uy = tx / tl;
      w = width * Math.pow(Math.sin(Math.PI * k), 0.62) * 0.5;
      if (i) ctx.lineTo(px + ux * w, py + uy * w);
      else ctx.moveTo(px + ux * w, py + uy * w);
    }
    for (i = steps; i >= 0; i--) {
      q = (i / steps) * prog;
      k = q;
      px = (1 - k) * (1 - k) * x1 + 2 * (1 - k) * k * qx + k * k * x2;
      py = (1 - k) * (1 - k) * y1 + 2 * (1 - k) * k * qy + k * k * y2;
      tx = 2 * (1 - k) * (qx - x1) + 2 * k * (x2 - qx);
      ty = 2 * (1 - k) * (qy - y1) + 2 * k * (y2 - qy);
      tl = Math.hypot(tx, ty) || 1;
      ux = -ty / tl;
      uy = tx / tl;
      w = width * Math.pow(Math.sin(Math.PI * k), 0.62) * 0.5;
      ctx.lineTo(px - ux * w, py - uy * w);
    }
    ctx.closePath();
    ctx.fillStyle = rgba(color, a);
    ctx.fill();
  }

  /* deterministic jagged bolt between two points; same seed = same shape */
  function bolt(ctx, x1, y1, x2, y2, seed, segs, jitter, color, width, a, wobble) {
    if (!(a > 0)) return;
    segs = Math.max(3, segs || 8);
    var rnd = rng(seed);
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var w = wobble === undefined ? 1 : wobble;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (var i = 1; i < segs; i++) {
      var k = i / segs;
      var off = (rnd() * 2 - 1) * jitter * Math.sin(Math.PI * k) * w;
      ctx.lineTo(x1 + dx * k + nx * off, y1 + dy * k + ny * off);
    }
    ctx.lineTo(x2, y2);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = rgba(color, a);
    ctx.lineWidth = width;
    ctx.stroke();
  }

  /* point on the quadratic used by streak(), handy for head glows */
  function streakPoint(x1, y1, x2, y2, bow, k) {
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var qx = mx + nx * (bow || 0), qy = my + ny * (bow || 0);
    var ik = 1 - k;
    return {
      x: ik * ik * x1 + 2 * ik * k * qx + k * k * x2,
      y: ik * ik * y1 + 2 * ik * k * qy + k * k * y2
    };
  }

  /* pie slice: cones, beams, ground telegraphs */
  function wedge(ctx, cx, cy, r, a0, a1, color, a) {
    if (!(r > 0) || a1 <= a0 || !(a > 0)) return;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a0, a1);
    ctx.closePath();
    ctx.fillStyle = rgba(color, a);
    ctx.fill();
  }

  function poly(ctx, pts, color, a) {
    if (!(a > 0) || !pts || pts.length < 3) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = rgba(color, a);
    ctx.fill();
  }

  /* linear motion with optional gravity — positions from an age, not state */
  function motion(p, age) {
    return {
      x: p.x + (p.vx || 0) * age,
      y: p.y + (p.vy || 0) * age + 0.5 * (p.g || 0) * age * age
    };
  }

  /* ------------------------------------------------------------- backdrop -- */
  var backdrops = {
    none: function () {},
    night: function (ctx, w, h) {
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0b0c12');
      g.addColorStop(0.6, '#101019');
      g.addColorStop(1, '#15121c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      var warm = ctx.createRadialGradient(w * 0.5, h * 0.55, 0, w * 0.5, h * 0.55, h * 0.9);
      warm.addColorStop(0, 'rgba(120,96,160,0.16)');
      warm.addColorStop(1, 'rgba(120,96,160,0)');
      ctx.fillStyle = warm;
      ctx.fillRect(0, 0, w, h);
      grid(ctx, w, h, 'rgba(255,255,255,0.045)');
      vignette(ctx, w, h, 'rgba(0,0,0,0.55)');
    },
    dusk: function (ctx, w, h) {
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#171420');
      g.addColorStop(1, '#0d0b12');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      var glowGrad = ctx.createRadialGradient(w * 0.5, h * 1.05, 0, w * 0.5, h * 1.05, h);
      glowGrad.addColorStop(0, 'rgba(255,140,80,0.18)');
      glowGrad.addColorStop(1, 'rgba(255,140,80,0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, w, h);
      grid(ctx, w, h, 'rgba(255,255,255,0.04)');
      vignette(ctx, w, h, 'rgba(0,0,0,0.5)');
    },
    light: function (ctx, w, h) {
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#efece4');
      g.addColorStop(1, '#ded9cc');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      grid(ctx, w, h, 'rgba(30,26,20,0.06)');
      vignette(ctx, w, h, 'rgba(60,50,35,0.18)');
    }
  };

  function grid(ctx, w, h, color) {
    var step = 20;
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    for (var x = step; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (var y = step; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
  }

  function vignette(ctx, w, h, color) {
    var g = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, color);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function backdrop(ctx, w, h, mode) {
    (backdrops[mode] || backdrops.night)(ctx, w, h);
  }

  /* --------------------------------------------------------------- player -- */
  function Player(canvas, meta, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.meta = meta;
    this.opts = Object.assign({
      loop: true, speed: 1, bg: 'night', gap: 0.45,
      colors: meta.colors ? [meta.colors.primary, meta.colors.secondary] : null,
      hits: meta.impact ? (meta.impact.count || 1) : 1,
      spread: meta.impact ? (meta.impact.spread || 0) : 0,
      damage: false, sfx: false
    }, opts || {});
    this.build = registry.get(meta.id);
    this.instance = null;
    this.time = 0;
    this.t = 0;
    this.playing = false;
    this.ended = false;
    this.scale = canvas.width / W;
    this.palette = (this.opts.colors && this.opts.colors[0])
      ? [this.opts.colors[0], this.opts.colors[1] || this.opts.colors[0]]
      : ['#ffb35c', '#ffe9c4'];
    this.plan = null;
    this._onImpact = null;
    this._onEnd = null;
    this.cycle = 0;
    this.status = meta.status || null;
    this.phase = 'start';
    this.phaseT = 0;
    this.loopIndex = 0;
    this.pendingEnd = false;
    this.started = false;
    this.buildPlan();
    this.ensure();
  }

  Player.prototype.paint = function (color) {
    return recolor(color, this.palette[0], this.palette[1]);
  };

  /* One schedule of impacts drives repeats, damage numbers and engine events. */
  Player.prototype.buildPlan = function () {
    var n = Math.max(1, Math.min(16, Math.round(this.opts.hits || 1)));
    var level = Math.max(1, Math.round(this.opts.level || 1));
    var spread = Math.max(0, this.opts.spread || 0);
    var times = (this.meta.impact && this.meta.impact.times) || [];
    var id = this.meta.id || '';
    var seed = 0;
    for (var c = 0; c < id.length; c++) seed = (seed * 31 + id.charCodeAt(c)) >>> 0;
    var rnd = rng(seed + n * 131 + Math.round(spread * 17));
    var valRnd = rng(seed + 7771);
    var baseY = (this.meta.impact && this.meta.impact.y != null) ? this.meta.impact.y : 0.46;
    var baseX = (this.meta.impact && this.meta.impact.x != null) ? this.meta.impact.x : 0.5;
    var repeats = [];
    var hits = [];
    for (var r = 0; r < n; r++) {
      var ang = rnd() * TAU;
      var dist = Math.sqrt(rnd()) * spread;
      var ox = Math.cos(ang) * dist;
      var oy = Math.sin(ang) * dist * 0.66;
      // dispersion also tilts each repeat: up to ~37° at 70 px, ~64° at 120 px
      var rot = spread > 0 ? (rnd() * 2 - 1) * (spread / 70) * 0.65 : 0;
      repeats.push({ x: ox, y: oy, rot: rot });
      for (var k = 0; k < times.length; k++) {
        var def = times[k];
        var tk = (def && typeof def === 'object') ? def.t : def;
        var hx = (def && typeof def === 'object' && def.x != null) ? def.x : baseX;
        var hy = (def && typeof def === 'object' && def.y != null) ? def.y : baseY;
        if (typeof tk !== 'number') continue;
        hits.push({
          index: hits.length,
          repeat: r,
          t: (r + tk) / n,
          x: W * hx + ox,
          y: H * hy + oy,
          ox: ox,
          oy: oy,
          rot: rot,
          value: 30 + Math.floor(valRnd() * 21) + (level - 1) * 20
        });
      }
    }
    this.plan = { n: n, spread: spread, repeats: repeats, hits: hits };
  };

  /* Status effects: begin() wakes the effect, finish() ends it after the current loop. */
  Player.prototype.begin = function () {
    if (!this.status) { this.play(); return this; }
    this.started = true;
    this.ended = false;
    this.playing = true;
    this.phase = 'start';
    this.phaseT = 0;
    this.loopIndex = 0;
    this.pendingEnd = false;
    this.time = 0;
    this.t = 0;
    this.render();
    return this;
  };

  Player.prototype.finish = function () {
    if (this.status) this.pendingEnd = true;
    return this;
  };

  Player.prototype.onEnd = function (cb) {
    this._onEnd = cb;
    return this;
  };

  Player.prototype.updateStatus = function (dt) {
    if (!this.playing) return;
    var st = this.status;
    var step = dt * (this.opts.speed || 1);
    this.time += step;
    if (this.phase === 'start') {
      this.phaseT += step / Math.max(0.01, st.start);
      if (this.phaseT >= 1) {
        if (this.pendingEnd) {
          this.phase = 'end';
          this.phaseT = 0;
        } else {
          this.phase = 'loop';
          this.phaseT = 0;
          this.loopIndex = 0;
        }
      }
    } else if (this.phase === 'loop') {
      this.phaseT += step / Math.max(0.01, st.loop);
      while (this.phaseT >= 1) {
        this.phaseT -= 1;
        this.loopIndex++;
        if (this.pendingEnd) {
          this.phase = 'end';
          this.phaseT = 0;
          break;
        }
      }
    } else if (this.phase === 'end') {
      this.phaseT += step / Math.max(0.01, st.end);
      if (this.phaseT >= 1) {
        this.phaseT = 1;
        this.playing = false;
        this.ended = true;
        if (this._onEnd) this._onEnd();
      }
    }
    this.t = clamp01(this.time / Math.max(0.01, this.meta.duration));
  };

  Player.prototype.renderStatus = function () {
    var ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    backdrop(ctx, W, H, this.opts.bg);
    if (!this.instance || this.instance.error) return;

    var st = this.status;
    var phase = this.phase;
    var pt = this.phaseT;
    if (!this.started) {
      // preview mode: start -> 3 loops -> end, driven by t
      var mode = this.opts.phaseMode || 'full';
      var p = this.t * this.meta.duration;
      if (mode === 'start' || mode === 'loop' || mode === 'end') {
        phase = mode;
        pt = this.t;
      } else if (p < st.start) {
        phase = 'start';
        pt = st.start ? p / st.start : 1;
      } else if (p < st.start + st.loop * 3) {
        phase = 'loop';
        pt = ((p - st.start) % st.loop) / st.loop;
      } else {
        phase = 'end';
        pt = clamp01((p - st.start - st.loop * 3) / st.end);
      }
    }

    var fn = this.instance[phase];
    ctx.save();
    ctx.globalCompositeOperation = this.meta.blend === 'source-over' ? 'source-over' : 'lighter';
    if (fn) fn.call(this.instance, ctx, clamp01(pt));
    ctx.restore();
  };

  Player.prototype.ensure = function () {
    if (this.instance || !this.build) return;
    var self = this;
    function tint(fn, idx) {
      return function () {
        var args = Array.prototype.slice.call(arguments);
        var c = args[idx];
        if (typeof c === 'string' && c[0] === '#') args[idx] = self.paint(c);
        return fn.apply(null, args);
      };
    }
    var api = {
      W: W, H: H,
      duration: this.meta.duration,
      rng: rng,
      clamp01: clamp01, lerp: lerp, span: span, smoothstep: smoothstep, mix: mix,
      ease: ease,
      colors: { primary: this.palette[0], secondary: this.palette[1] },
      paints: function (c) { return self.paint(c); },
      rgba: function (color, a) { return rgba(self.paint(color), a); },
      glow: tint(glow, 4), blob: tint(blob, 4), ring: tint(ring, 5),
      spark: tint(spark, 5), star: tint(star, 7), shine: tint(shine, 4),
      crescent: tint(crescent, 6), wedge: tint(wedge, 6), poly: tint(poly, 2),
      bladeArc: tint(bladeArc, 8), streak: tint(streak, 7), bolt: tint(bolt, 8),
      motion: motion, streakPoint: streakPoint,
      backdrop: backdrop,
      // convenience: draw into the current context
      ctx: function () { return self.ctx; }
    };
    try {
      this.instance = this.build(W, H, api) || {};
    } catch (err) {
      this.instance = { error: err };
      if (global.console) console.error('[assetbook] build failed for ' + this.meta.id, err);
    }
  };

  Player.prototype.play = function () {
    this.time = 0;
    this.t = 0;
    this.playing = true;
    this.ended = false;
    return this;
  };

  Player.prototype.pause = function () { this.playing = false; return this; };

  Player.prototype.seek = function (t) {
    this.playing = false;
    this.ended = false;
    this.t = clamp01(t);
    this.render();
    return this;
  };

  Player.prototype.set = function (patch) {
    var rebuild = patch.hits !== undefined || patch.spread !== undefined;
    Object.assign(this.opts, patch);
    if (patch.colors) this.palette = [patch.colors[0], patch.colors[1] || patch.colors[0]];
    if (rebuild) this.buildPlan();
    if (patch.bg || patch.hue !== undefined || patch.colors || rebuild) this.render();
    return this;
  };

  Player.prototype.update = function (dt) {
    if (!this.instance || this.instance.error) return;
    if (this._hitstop > 0) { this._hitstop -= dt; return; }
    if (this.status && this.started) { this.updateStatus(dt); return; }
    if (!this.playing) return;
    var dur = Math.max(0.08, this.meta.duration);
    var cycle = dur + (this.status ? 0 : (this.opts.gap || 0));
    var prev = this.t;
    var before = this.time;
    this.time += dt * (this.opts.speed || 1);
    if (this.opts.loop && Math.floor(before / cycle) !== Math.floor(this.time / cycle)) this.cycle++;
    if (!this.opts.loop) {
      this.t = clamp01(this.time / dur);
      if (this.time >= dur) { this.t = 1; this.playing = false; this.ended = true; }
    } else {
      var phase = this.time % cycle;
      this.t = phase < dur ? phase / dur : 1;
    }
    if (this._onImpact && this.plan) {
      var hits = this.plan.hits;
      for (var i = 0; i < hits.length; i++) {
        var ht = hits[i].t;
        var crossed = (this.t >= prev) ? (ht > prev && ht <= this.t) : (ht > prev || ht <= this.t);
        if (crossed) this._onImpact(hits[i]);
      }
    }
  };

  Player.prototype.onImpact = function (cb) {
    this._onImpact = cb;
    return this;
  };

  /* Public, engine-friendly schedule: seconds + stage coordinates. */
  Player.prototype.impacts = function () {
    if (!this.plan) return [];
    var dur = this.meta.duration;
    return this.plan.hits.map(function (h) {
      return {
        index: h.index,
        time: Math.round(h.t * dur * 1000) / 1000,
        x: Math.round(h.x),
        y: Math.round(h.y),
        angle: Math.round((h.rot || 0) * 1000) / 1000,
        value: h.value
      };
    });
  };

  Player.prototype.setColors = function (a, b) {
    if (!a) return this;
    this.palette = [a, b || a];
    this.opts.colors = this.palette;
    this.render();
    return this;
  };

  Player.prototype.setHits = function (n) {
    this.opts.hits = Math.max(1, Math.min(16, Math.round(n || 1)));
    this.buildPlan();
    this.render();
    return this;
  };

  Player.prototype.setSpread = function (px) {
    this.opts.spread = Math.max(0, px || 0);
    this.buildPlan();
    this.render();
    return this;
  };

  Player.prototype.drawDamage = function (ctx) {
    if (!this.plan || !this.plan.hits.length) return;
    // damage text lives twice as long as the effect's own hit window
    var life = 0.84;
    for (var i = 0; i < this.plan.hits.length; i++) {
      var h = this.plan.hits[i];
      var age = this.t - h.t;
      if (age < 0 || age > life) continue;
      var k = age / life;
      var pop = 1 + 0.55 * (1 - ease.outCubic(Math.min(1, k * 7)));
      var alpha = k < 0.58 ? 1 : 1 - (k - 0.58) / 0.42;
      var y = h.y - 14 - 34 * ease.outCubic(k);
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.translate(h.x, y);
      ctx.scale(pop, pop);
      ctx.font = '700 17px "Space Grotesk", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = rgba('#0a0b10', 0.85 * alpha);
      ctx.strokeText(String(h.value), 0, 0);
      ctx.fillStyle = rgba(this.palette[1] || '#ffffff', alpha);
      ctx.fillText(String(h.value), 0, 0);
      ctx.restore();
    }
  };

  Player.prototype.render = function () {
    if (this.status) return this.renderStatus();
    var ctx = this.ctx;
    var w = W, h = H;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    backdrop(ctx, w, h, this.opts.bg);
    if (!this.instance || this.instance.error || !this.instance.draw) return;
    ctx.save();
    ctx.globalCompositeOperation = this.meta.blend === 'source-over' ? 'source-over' : 'lighter';
    if (this.opts.hue) ctx.filter = 'hue-rotate(' + this.opts.hue + 'deg)';
    // every effect dissolves over the last 18% of its timeline
    var tail = this.t > 0.82 ? Math.max(0, 1 - (this.t - 0.82) / 0.18) : 1;
    ctx.globalAlpha = tail;
    var n = this.plan ? this.plan.n : 1;
    for (var r = 0; r < n; r++) {
      var ti = this.t * n - r;
      if (ti < 0 || ti > 1) continue;
      var off = (this.plan && this.plan.repeats[r]) || { x: 0, y: 0 };
      ctx.save();
      ctx.translate(off.x || 0, off.y || 0);
      if (off.rot) {
        ctx.translate(W / 2, H / 2);
        ctx.rotate(off.rot);
        ctx.translate(-W / 2, -H / 2);
      }
      try {
        this.instance.draw(ctx, ti, this.time, this.cycle, r);
      } catch (err) {
        if (global.console) console.error('[assetbook] draw failed for ' + this.meta.id, err);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (this.opts.damage) this.drawDamage(ctx);
    ctx.restore();
  };

  /* ---------------------------------------------------------------- lab --- */
  var EffectLab = {
    version: '1.0.0',
    W: W, H: H,
    registry: registry,
    register: function (id, build) {
      if (typeof build !== 'function') throw new Error('EffectLab.register: build must be a function (' + id + ')');
      registry.set(id, build);
    },
    get: function (id) { return registry.get(id); },
    player: function (canvas, meta, opts) { return new Player(canvas, meta, opts); },
    status: function (canvas, meta, opts) { return new Player(canvas, meta, opts); },
    Player: Player,
    has: function (id) { return registry.has(id); },
    rng: rng, clamp01: clamp01, lerp: lerp, span: span, smoothstep: smoothstep, mix: mix,
    ease: ease, rgba: rgba, glow: glow, blob: blob, ring: ring, spark: spark,
    star: star, shine: shine, crescent: crescent, wedge: wedge, poly: poly,
    bladeArc: bladeArc, streak: streak, streakPoint: streakPoint, bolt: bolt,
    motion: motion, backdrop: backdrop, TAU: TAU
  };

  global.EffectLab = EffectLab;
})(typeof window !== 'undefined' ? window : this);
