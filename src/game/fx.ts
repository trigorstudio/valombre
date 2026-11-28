/**
 * fx.ts — effets spéciaux 100% DOM + Web Animations API, adapté de bouldergroot v1.
 * Couche unique fixed en coordonnées viewport, créée paresseusement sur document.body.
 */

export type FxElem =
  | 'fire' | 'ice' | 'holy' | 'shadow' | 'poison' | 'nature'
  | 'sonic' | 'arcane' | 'lightning' | 'phys' | 'heal' | 'gold' | 'blood';

const PAL: Record<FxElem, [string, string, string]> = {
  fire:      ['#fff6c8', '#ff9428', '#e83800'],
  ice:       ['#ffffff', '#a8ecff', '#2878d8'],
  holy:      ['#fffbe0', '#ffd860', '#c89018'],
  shadow:    ['#e8c0ff', '#9840e0', '#2a0a40'],
  poison:    ['#e8ffb0', '#78d028', '#1e5810'],
  nature:    ['#f4ffd0', '#90c848', '#3a6820'],
  sonic:     ['#ffe8f8', '#ff78c0', '#a03898'],
  arcane:    ['#f0d8ff', '#a858ff', '#5818b0'],
  lightning: ['#ffffff', '#ffe890', '#4898ff'],
  phys:      ['#ffffff', '#ffd068', '#b07820'],
  heal:      ['#e8ffd0', '#68e888', '#1a7848'],
  gold:      ['#fffbe0', '#ffd860', '#c89018'],
  blood:     ['#ffc0c0', '#e03838', '#5a0a0a'],
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

let layerEl: HTMLElement | null = null;

function layer(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  if (!layerEl || !layerEl.isConnected) {
    layerEl = document.createElement('div');
    layerEl.className = 'fxlayer';
    document.body.append(layerEl);
  }
  return layerEl;
}

function centerOf(target: HTMLElement) {
  const r = target.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
}

function node(cls: string, elem: FxElem, x: number, y: number): HTMLElement | null {
  const l = layer();
  if (!l) return null;
  const [c1, c2, c3] = PAL[elem];
  const n = document.createElement('div');
  n.className = `${cls} ${elem}`;
  n.style.setProperty('--fx1', c1);
  n.style.setProperty('--fx2', c2);
  n.style.setProperty('--fx3', c3);
  n.style.left = `${x}px`;
  n.style.top = `${y}px`;
  l.append(n);
  return n;
}

function removeAfter(n: HTMLElement | null, ms: number) {
  if (!n) return;
  setTimeout(() => n.remove(), ms + 90);
}

function particle(x: number, y: number, elem: FxElem, shape: string, dx: number, dy: number, ms: number, size: number, spinDeg = 0) {
  const p = node(shape ? `fxp ${shape}` : 'fxp', elem, x, y);
  if (!p) return;
  if (shape === 'note') {
    p.textContent = ['♪', '♫', '♩'][Math.floor(Math.random() * 3)];
    p.style.fontSize = `${size * 2.4}px`;
  } else {
    p.style.width = p.style.height = `${size}px`;
  }
  p.animate([
    { transform: 'translate(-50%,-50%) scale(.6) rotate(0deg)', opacity: 0, offset: 0 },
    { transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-50% + ${dy * 0.45}px)) scale(1) rotate(${spinDeg * 0.4}deg)`, opacity: 1, offset: 0.2 },
    { transform: `translate(calc(-50% + ${dx * 0.8}px), calc(-50% + ${dy * 0.8}px)) scale(.85) rotate(${spinDeg * 0.75}deg)`, opacity: 0.9, offset: 0.68 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.4) rotate(${spinDeg}deg)`, opacity: 0, offset: 1 },
  ], { duration: ms, easing: 'cubic-bezier(.25,.5,.35,1)', fill: 'forwards' });
  removeAfter(p, ms);
}

interface SprayOpt {
  shape?: string;
  count: number;
  dist: [number, number];
  size: [number, number];
  life: [number, number];
  gravity?: number;
  rise?: number;
  inward?: boolean;
  spin?: boolean;
}

function spray(x: number, y: number, elem: FxElem, o: SprayOpt) {
  for (let i = 0; i < o.count; i++) {
    const ang = rnd(0, Math.PI * 2);
    const d = rnd(o.dist[0], o.dist[1]);
    let dx = Math.cos(ang) * d;
    let dy = Math.sin(ang) * d;
    if (o.gravity) dy += o.gravity;
    if (o.rise) dy -= o.rise;
    const ms = rnd(o.life[0], o.life[1]);
    const size = rnd(o.size[0], o.size[1]);
    const spin = o.spin ? rnd(-420, 420) : 0;
    if (o.inward) {
      particle(x + dx, y + dy, elem, o.shape ?? '', -dx, -dy, ms, size, spin);
    } else {
      particle(x, y, elem, o.shape ?? '', dx, dy, ms, size, spin);
    }
  }
}

function ring(x: number, y: number, elem: FxElem, radius: number, ms = 500, delay = 0) {
  const r = node('fx-ring', elem, x, y);
  if (!r) return;
  r.style.width = r.style.height = `${radius * 2}px`;
  r.style.animationDelay = `${delay}ms`;
  removeAfter(r, ms + delay);
}

function core(x: number, y: number, elem: FxElem, radius: number) {
  const c = node('fx-core', elem, x, y);
  if (!c) return;
  c.style.width = c.style.height = `${radius * 2}px`;
  removeAfter(c, 420);
}

function beam(x: number, y: number, elem: FxElem, h: number) {
  const b = node('fx-beam', elem, x, y - h / 2);
  if (!b) return;
  b.style.height = `${h}px`;
  removeAfter(b, 600);
}

function rays(x: number, y: number, elem: FxElem, count: number, len: number) {
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * 360 + rnd(-14, 14);
    const ray = node('fx-ray', elem, x, y);
    if (!ray) continue;
    ray.style.height = `${len * rnd(0.6, 1.15)}px`;
    ray.animate([
      { transform: `translate(-50%,-100%) rotate(${ang}deg) scaleY(0)`, opacity: 1, offset: 0 },
      { transform: `translate(-50%,-100%) rotate(${ang}deg) scaleY(1)`, opacity: 1, offset: 0.3 },
      { transform: `translate(-50%,-100%) rotate(${ang}deg) scaleY(1.1)`, opacity: 0, offset: 1 },
    ], { duration: 430, easing: 'ease-out', fill: 'forwards' });
    removeAfter(ray, 430);
  }
}

function glint(x: number, y: number, elem: FxElem, size: number, ms = 600) {
  const g = node('fxp star', elem, x, y);
  if (!g) return;
  g.style.width = g.style.height = `${size}px`;
  g.animate([
    { transform: 'translate(-50%,-50%) scale(0) rotate(0deg)', opacity: 0, offset: 0 },
    { transform: 'translate(-50%,-50%) scale(1) rotate(90deg)', opacity: 1, offset: 0.35 },
    { transform: 'translate(-50%,-50%) scale(.2) rotate(160deg)', opacity: 0, offset: 1 },
  ], { duration: ms, easing: 'ease-out', fill: 'forwards' });
  removeAfter(g, ms);
}

function bolt(x: number, y: number, elem: FxElem, R: number) {
  const h = R * 3.6;
  const b = node('fx-bolt', elem, x, y - h / 2 + R * 0.3);
  if (!b) return;
  b.style.height = `${h}px`;
  b.style.width = `${Math.max(30, R * 0.55)}px`;
  removeAfter(b, 420);
}

/** explosion d'impact complète sur un élément DOM — signature par élément */
export function burst(target: HTMLElement, elem: FxElem, power = 1) {
  const { x, y, w, h } = centerOf(target);
  const R = Math.max(34, Math.min(130, Math.min(w, h) * 0.28)) * power;
  core(x, y, elem, R * 0.85);
  ring(x, y, elem, R * 1.3, 480);
  switch (elem) {
    case 'fire':
      spray(x, y, elem, { count: 18, dist: [R * 0.7, R * 1.9], size: [7, 15], life: [550, 850] });
      spray(x, y, elem, { shape: 'ember', count: 8, dist: [4, R * 0.5], size: [4, 7], life: [650, 1000], rise: R * 1.6 });
      spray(x, y, elem, { shape: 'smoke', count: 4, dist: [4, R * 0.4], size: [14, 24], life: [600, 900], rise: R });
      break;
    case 'ice':
      spray(x, y, elem, { shape: 'shard', count: 14, dist: [R * 0.8, R * 2], size: [12, 22], life: [550, 800], spin: true });
      spray(x, y, elem, { shape: 'star', count: 5, dist: [R * 0.4, R * 1.1], size: [7, 12], life: [600, 850], spin: true });
      break;
    case 'holy':
    case 'gold':
      beam(x, y, elem, R * 3.4);
      rays(x, y, elem, 8, R * 1.7);
      spray(x, y, elem, { shape: 'mote', count: 10, dist: [4, R * 0.6], size: [4, 7], life: [600, 900], rise: R * 1.8 });
      glint(x + rnd(-R / 2, R / 2), y - rnd(0, R / 2), elem, 22);
      break;
    case 'shadow':
      spray(x, y, elem, { shape: 'smoke', count: 10, dist: [R * 0.9, R * 1.7], size: [10, 18], life: [280, 420], inward: true });
      spray(x, y, elem, { count: 10, dist: [R * 0.5, R * 1.3], size: [6, 11], life: [520, 760] });
      ring(x, y, elem, R * 1.1, 380, 120);
      break;
    case 'poison':
      spray(x, y, elem, { shape: 'drop', count: 15, dist: [R * 0.5, R * 1.6], size: [6, 12], life: [550, 800], gravity: 60 });
      spray(x, y, elem, { shape: 'mote', count: 6, dist: [4, R * 0.5], size: [4, 7], life: [550, 850], rise: R * 1.2 });
      break;
    case 'nature':
      spray(x, y, elem, { shape: 'leaf', count: 12, dist: [R * 0.5, R * 1.6], size: [7, 13], life: [650, 950], spin: true, gravity: 40 });
      spray(x, y, elem, { count: 6, dist: [R * 0.4, R], size: [4, 7], life: [500, 720] });
      break;
    case 'sonic':
      ring(x, y, elem, R * 1.6, 420);
      ring(x, y, elem, R * 1.9, 480, 90);
      ring(x, y, elem, R * 2.2, 540, 180);
      spray(x, y, elem, { shape: 'note', count: 8, dist: [R * 0.8, R * 1.9], size: [6, 10], life: [750, 1100], rise: R * 0.8 });
      break;
    case 'lightning':
      bolt(x, y, elem, R);
      spray(x, y, elem, { count: 16, dist: [R * 0.7, R * 1.8], size: [5, 10], life: [400, 620] });
      rays(x, y, elem, 6, R * 1.3);
      break;
    case 'arcane':
      spray(x, y, elem, { count: 15, dist: [R * 0.6, R * 1.7], size: [6, 11], life: [520, 780] });
      spray(x, y, elem, { shape: 'star', count: 6, dist: [R * 0.5, R * 1.3], size: [8, 14], life: [600, 880], spin: true });
      break;
    case 'blood':
      spray(x, y, elem, { shape: 'drop', count: 16, dist: [R * 0.5, R * 1.7], size: [6, 13], life: [500, 780], gravity: 90 });
      spray(x, y, elem, { shape: 'smoke', count: 5, dist: [4, R * 0.4], size: [12, 20], life: [550, 800], rise: R * 0.7 });
      break;
    case 'heal':
      spray(x, y, elem, { shape: 'mote', count: 9, dist: [4, R * 0.6], size: [4, 7], life: [600, 900], rise: R * 1.6 });
      break;
    case 'phys':
    default:
      spray(x, y, elem, { count: 13, dist: [R * 0.6, R * 1.6], size: [5, 11], life: [420, 660] });
      glint(x, y, elem, R, 350);
      break;
  }
}

/** orbe de sort du lanceur vers la cible — renvoie la durée de vol (ms) */
export function projectile(from: HTMLElement, to: HTMLElement, elem: FxElem, opts: { size?: number } = {}): number {
  const a = centerOf(from);
  const b = centerOf(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y - b.h * 0.1;
  const dist = Math.hypot(dx, dy) || 1;
  const ms = Math.max(230, Math.min(470, dist * 0.75));
  const size = opts.size ?? 17;
  const orb = node('fx-proj', elem, a.x, a.y);
  if (!orb) return 0;
  orb.style.width = orb.style.height = `${size}px`;
  const px = (-dy / dist) * dist * 0.09;
  const py = (dx / dist) * dist * 0.09;
  const mx = dx / 2 + px;
  const my = dy / 2 + py - dist * 0.06;
  orb.animate([
    { transform: 'translate(-50%,-50%) scale(.55)', opacity: 0.9, offset: 0 },
    { transform: `translate(calc(-50% + ${mx}px), calc(-50% + ${my}px)) scale(1.2)`, opacity: 1, offset: 0.5 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)`, opacity: 1, offset: 1 },
  ], { duration: ms, easing: 'cubic-bezier(.35,.05,.65,.45)', fill: 'forwards' });
  removeAfter(orb, ms);
  for (let i = 1; i <= 5; i++) {
    const t = i / 5;
    setTimeout(() => {
      const tr = node('fxp trail', elem, a.x + dx * t + px * Math.sin(Math.PI * t), a.y + dy * t + py * Math.sin(Math.PI * t));
      if (!tr) return;
      const sz = size * rnd(0.25, 0.45);
      tr.style.width = tr.style.height = `${sz}px`;
      tr.animate([
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 0.85 },
        { transform: `translate(calc(-50% + ${rnd(-9, 9)}px), calc(-50% + ${rnd(-14, 2)}px)) scale(.15)`, opacity: 0 },
      ], { duration: 300, easing: 'ease-out', fill: 'forwards' });
      removeAfter(tr, 300);
    }, ms * t * 0.9);
  }
  return ms;
}

/** météore tombant du ciel sur la cible — renvoie le délai d'impact (ms) */
export function skyfall(target: HTMLElement, elem: FxElem): number {
  const { x, y } = centerOf(target);
  const flightMs = 340;
  const sx = x - rnd(70, 130);
  const sy = -30;
  const dx = x - sx;
  const dy = y - 14 - sy;
  const m = node('fx-proj meteor', elem, sx, sy);
  if (!m) return 0;
  m.style.width = m.style.height = `${rnd(16, 22)}px`;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;
  m.animate([
    { transform: `translate(-50%,-50%) rotate(${ang}deg) scale(.7)`, opacity: 1, offset: 0 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${ang}deg) scale(1.1)`, opacity: 1, offset: 1 },
  ], { duration: flightMs, easing: 'cubic-bezier(.5,.1,.9,.5)', fill: 'forwards' });
  removeAfter(m, flightMs);
  return flightMs;
}

/** balafre lumineuse sur la cible — doublée en croix pour un critique */
export function slash(target: HTMLElement, crit = false, elem: FxElem = 'phys') {
  const { x, y, w } = centerOf(target);
  const base = rnd(-38, 12);
  const len = Math.max(110, Math.min(260, w * 0.9)) * (crit ? 1.35 : 1);
  const mk = (ang: number, delay: number) => {
    const s = node('fx-slash', elem, x, y);
    if (!s) return;
    s.style.width = `${len}px`;
    if (crit) s.classList.add('crit');
    s.animate([
      { transform: `translate(-50%,-50%) rotate(${ang - 34}deg) scaleX(.25)`, opacity: 0, offset: 0 },
      { transform: `translate(-50%,-50%) rotate(${ang}deg) scaleX(1.06)`, opacity: 1, offset: 0.35 },
      { transform: `translate(-50%,-50%) rotate(${ang + 26}deg) scaleX(.9)`, opacity: 0, offset: 1 },
    ], { duration: 300, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    removeAfter(s, 300 + delay);
  };
  mk(base, 0);
  if (crit) mk(base + 84, 90);
}

/** l'attaquant bondit vers sa cible puis revient */
export function lunge(actor: HTMLElement, target: HTMLElement) {
  const ar = actor.getBoundingClientRect();
  const tr = target.getBoundingClientRect();
  const dx = Math.sign(tr.left - ar.left) * Math.min(36, Math.abs(tr.left - ar.left) / 4);
  const dy = (tr.top - ar.top) / 7;
  actor.animate([
    { transform: 'translate(0,0)' },
    { transform: `translate(${dx}px, ${dy}px)`, offset: 0.38 },
    { transform: 'translate(0,0)' },
  ], { duration: 330, easing: 'cubic-bezier(.3,.7,.4,1)' });
}

/** soin : motes de vie montantes + croix scintillantes */
export function healFx(target: HTMLElement) {
  const { x, y, w, h } = centerOf(target);
  const R = Math.max(30, Math.min(90, Math.min(w, h) * 0.3));
  ring(x, y + h * 0.2, 'heal', R * 1.4, 650);
  spray(x, y + h * 0.25, 'heal', { shape: 'mote', count: 12, dist: [4, R * 0.8], size: [4, 7], life: [650, 1050], rise: h * 1.1 });
  for (let i = 0; i < 3; i++)
    glint(x + rnd(-R * 0.6, R * 0.6), y + rnd(-h * 0.4, h * 0.1), 'heal', rnd(12, 20), rnd(500, 750));
}

/** esquive : gerbe blanche rapide qui se dissipe vers le haut */
export function dodgeFx(target: HTMLElement) {
  const { x, y, w, h } = centerOf(target);
  const R = Math.max(26, Math.min(80, Math.min(w, h) * 0.25));
  spray(x, y, 'ice', { shape: 'mote', count: 7, dist: [R * 0.4, R * 1.2], size: [3, 6], life: [380, 560], rise: R * 1.4 });
  target.animate([
    { transform: 'translateX(0)' },
    { transform: 'translateX(14px)', offset: 0.3 },
    { transform: 'translateX(-6px)', offset: 0.6 },
    { transform: 'translateX(0)' },
  ], { duration: 320, easing: 'ease-out' });
}

/** secoue violemment un élément (crit fail, gros coup) */
export function shake(target: HTMLElement, strength = 8) {
  target.animate([
    { transform: 'translate(0,0)' },
    { transform: `translate(${-strength}px, ${strength * 0.4}px)`, offset: 0.2 },
    { transform: `translate(${strength}px, ${-strength * 0.5}px)`, offset: 0.45 },
    { transform: `translate(${-strength * 0.6}px, ${-strength * 0.3}px)`, offset: 0.7 },
    { transform: 'translate(0,0)' },
  ], { duration: 380, easing: 'ease-out' });
}

/** texte flottant qui monte et disparaît (+35 Or, -12 PV, Esquivé !) */
export function floatText(target: HTMLElement, text: string, color = '#F6D37A', big = false) {
  const { x, y, h } = centerOf(target);
  const n = node('fx-float', 'phys', x + rnd(-14, 14), y - h * 0.3);
  if (!n) return;
  n.textContent = text;
  n.style.color = color;
  n.style.fontSize = big ? '26px' : '17px';
  n.animate([
    { transform: 'translate(-50%,-50%) scale(.7)', opacity: 0, offset: 0 },
    { transform: 'translate(-50%,-90%) scale(1.1)', opacity: 1, offset: 0.18 },
    { transform: 'translate(-50%,-160%) scale(1)', opacity: 0, offset: 1 },
  ], { duration: 1250, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' });
  removeAfter(n, 1250);
}

/** pluie de pièces d'or sur une cible (récompenses) */
export function goldBurst(target: HTMLElement) {
  const { x, y, w, h } = centerOf(target);
  const R = Math.max(30, Math.min(100, Math.min(w, h) * 0.3));
  spray(x, y, 'gold', { shape: 'star', count: 10, dist: [R * 0.5, R * 1.6], size: [8, 14], life: [650, 950], spin: true, gravity: 70 });
  spray(x, y, 'gold', { shape: 'mote', count: 8, dist: [4, R * 0.7], size: [4, 7], life: [600, 900], rise: R * 1.4 });
  ring(x, y, 'gold', R * 1.2, 500);
}
