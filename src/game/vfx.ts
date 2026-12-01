// Effets ASSET BOOK (github.com/trigorstudio/assetbook) — canvas overlay par-dessus le jeu.
// core.js + fichiers d'effets servis depuis public/fx/, chargés à la demande.
import { VFX } from './vfxManifest';

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    EffectLab?: any;
  }
}

const STAGE_W = 320;
const STAGE_H = 180;
// Dans la scène assetbook, l'attaquant est ~x 8%, la cible ~x 92%, l'impact ~y 46%.
const SRC_X0 = 0.08;
const SRC_X1 = 0.92;
const SRC_MIDY = 0.46;

const loadedScripts = new Map<string, Promise<void>>();
const activePlayers = new Set<{ player: any; canvas: HTMLCanvasElement }>();
let rafStarted = false;

function loadScript(src: string): Promise<void> {
  const prev = loadedScripts.get(src);
  if (prev) return prev;
  const p = new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`vfx: échec de chargement ${src}`));
    document.head.appendChild(s);
  });
  loadedScripts.set(src, p);
  return p;
}

async function ensureEffect(id: string): Promise<boolean> {
  if (!VFX[id]) return false;
  try {
    await loadScript('/fx/core.js');
    await loadScript(`/fx/effects/${id}.js`);
  } catch {
    return false;
  }
  return Boolean(window.EffectLab?.has?.(id));
}

function fxLayer(): HTMLElement {
  let layer = document.getElementById('vfxlayer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'vfxlayer';
    layer.style.cssText =
      'position:fixed;inset:0;z-index:90;pointer-events:none;overflow:hidden;';
    document.body.appendChild(layer);
  }
  return layer;
}

function startLoop() {
  if (rafStarted) return;
  rafStarted = true;
  let last = performance.now();
  const tick = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    for (const entry of Array.from(activePlayers)) {
      try {
        entry.player.update(dt);
        entry.player.render();
      } catch {
        /* effet raté : on l'éjecte */
        entry.canvas.remove();
        activePlayers.delete(entry);
        continue;
      }
      if (entry.player.ended && !entry.player.playing) {
        entry.canvas.remove();
        activePlayers.delete(entry);
      }
    }
    if (activePlayers.size > 0) requestAnimationFrame(tick);
    else rafStarted = false;
  };
  requestAnimationFrame(tick);
}

export interface VfxPlayOpts {
  /** élément cible (impact / effet centré) */
  target: HTMLElement;
  /** élément attaquant : l'effet devient un projectile traversant from→target */
  from?: HTMLElement;
  /** attaque venant de la droite : miroir horizontal de la scène */
  flip?: boolean;
  /** palette [primary, secondary] — défaut : celle de l'effet */
  colors?: [string, string];
  /** largeur px du canvas pour un effet centré sur la cible */
  size?: number;
  /** accélère la lecture pour que le premier impact tombe sous ce délai */
  maxImpactMs?: number;
}

/**
 * Joue un effet assetbook. Renvoie le délai (ms) jusqu'au PREMIER impact —
 * à utiliser pour caler l'application des dégâts. Renvoie -1 si l'effet est introuvable.
 */
export async function playFx(id: string, o: VfxPlayOpts): Promise<number> {
  const meta = VFX[id];
  if (!meta || !(await ensureEffect(id))) return -1;

  const target = o.target.getBoundingClientRect();
  const canvas = document.createElement('canvas');
  canvas.style.position = 'absolute';
  canvas.style.pointerEvents = 'none';

  let canvasW: number;
  if (o.from) {
    const a = o.from.getBoundingClientRect();
    const ax = a.left + a.width / 2;
    const ay = a.top + a.height * 0.45;
    const bx = target.left + target.width / 2;
    const by = target.top + target.height * 0.45;
    const dist = Math.max(140, Math.abs(bx - ax));
    canvasW = dist / (SRC_X1 - SRC_X0);
    const canvasH = (canvasW * STAGE_H) / STAGE_W;
    const left = Math.min(ax, bx) - SRC_X0 * canvasW;
    canvas.style.left = `${left}px`;
    canvas.style.top = `${(ay + by) / 2 - SRC_MIDY * canvasH}px`;
    canvas.style.width = `${canvasW}px`;
    canvas.style.height = `${canvasH}px`;
    if (o.flip) canvas.style.transform = 'scaleX(-1)';
  } else {
    canvasW = o.size ?? 420;
    const canvasH = (canvasW * STAGE_H) / STAGE_W;
    canvas.style.left = `${target.left + target.width / 2 - canvasW / 2}px`;
    canvas.style.top = `${target.top + target.height * 0.42 - canvasH / 2}px`;
    canvas.style.width = `${canvasW}px`;
    canvas.style.height = `${canvasH}px`;
    if (o.flip) canvas.style.transform = 'scaleX(-1)';
  }

  canvas.width = Math.round(canvasW);
  canvas.height = Math.round((canvasW * STAGE_H) / STAGE_W);
  fxLayer().appendChild(canvas);

  const metaObj = {
    id,
    duration: meta.dur,
    blend: 'lighter',
    colors: { primary: meta.colors[0], secondary: meta.colors[1] },
    impact: {
      times: meta.impacts.map((i) => ({ t: i.t, x: i.x, y: i.y })),
      count: 1,
      spread: 0,
      x: 0.5,
      y: SRC_MIDY,
    },
  };

  let speed = 1;
  const firstImpactMs = (meta.impacts[0]?.t ?? 0.5) * meta.dur * 1000;
  if (o.maxImpactMs && firstImpactMs > o.maxImpactMs) {
    speed = firstImpactMs / o.maxImpactMs;
  }

  const player = window.EffectLab.player(canvas, metaObj, {
    loop: false,
    speed,
    bg: 'none',
    colors: o.colors ?? meta.colors,
    hits: 1,
    spread: 0,
    damage: false,
    sfx: false,
  });
  const entry = { player, canvas };
  activePlayers.add(entry);
  player.play();
  player.render();
  startLoop();
  return firstImpactMs / speed;
}

/** nettoie tous les effets en cours (fermeture de modal, changement d'écran) */
export function clearVfx() {
  for (const entry of activePlayers) entry.canvas.remove();
  activePlayers.clear();
}

/* --------------------------------------------------------------------------
 * Correspondance éléments du jeu → effets assetbook
 * launch = joué au tick de l'attaque (span = projectile from→target, sinon sur la cible)
 * impact = joué sur la cible quand les dégâts tombent
 * ------------------------------------------------------------------------ */

type FxElem =
  | 'fire' | 'ice' | 'holy' | 'shadow' | 'poison' | 'nature'
  | 'sonic' | 'arcane' | 'lightning' | 'phys' | 'heal' | 'gold' | 'blood';

// palettes [primary, secondary] alignées sur PAL de fx.ts (teinte, noyau clair)
const VFX_PAL: Record<FxElem, [string, string]> = {
  fire:      ['#ff9428', '#fff6c8'],
  ice:       ['#a8ecff', '#ffffff'],
  holy:      ['#ffd860', '#fffbe0'],
  shadow:    ['#9840e0', '#e8c0ff'],
  poison:    ['#78d028', '#e8ffb0'],
  nature:    ['#90c848', '#f4ffd0'],
  sonic:     ['#ff78c0', '#ffe8f8'],
  arcane:    ['#a858ff', '#f0d8ff'],
  lightning: ['#ffe890', '#ffffff'],
  phys:      ['#ffd068', '#ffffff'],
  heal:      ['#68e888', '#e8ffd0'],
  gold:      ['#ffd860', '#fffbe0'],
  blood:     ['#e03838', '#ffc0c0'],
};

// effets qui traversent la scène attaquant → cible (canvas étiré entre les deux)
const SPAN_FX = new Set([
  'fireball-cast', 'shadow-bolt', 'chaos-bolt', 'dagger-throw',
  'shuriken-throw', 'chain-lightning', 'drain-life',
]);

const LAUNCH_FX: Record<FxElem, string[]> = {
  fire:      ['fireball-cast'],
  ice:       ['dagger-throw'],               // re-colorée en glace
  holy:      ['holy-light'],
  shadow:    ['shadow-bolt', 'drain-life'],
  poison:    ['poison-bubble'],
  nature:    ['leaf-swirl', 'thorn-whip'],
  sonic:     ['wild-surge'],
  arcane:    ['chaos-bolt', 'wild-surge'],
  lightning: ['chain-lightning'],
  phys:      ['slash-arc', 'slash-cross', 'slash-triple', 'z-slash',
              'katana-draw', 'axe-cleave', 'hammer-slam', 'spear-thrust',
              'dagger-throw', 'shuriken-throw'],
  heal:      ['heal', 'holy-light'],
  gold:      ['fairy'],
  blood:     ['slash-triple', 'curse-mark', 'shadow-bolt'],
};

const IMPACT_FX: Record<FxElem, string[]> = {
  fire:      ['explosion', 'fire-impact', 'ember-storm'],
  ice:       ['ice-shard-impact', 'frost-nova', 'ice-spikes'],
  holy:      ['smite', 'holy-nova', 'divine-judgment'],
  shadow:    ['void-collapse', 'curse-mark'],
  poison:    ['poison-bubble'],
  nature:    ['vine-burst', 'thorn-whip', 'leaf-swirl'],
  sonic:     ['hex-burst', 'spark-nova'],
  arcane:    ['hex-burst', 'wild-surge'],
  lightning: ['spark-nova', 'static-field', 'lightning-strike'],
  phys:      ['hit-impact', 'slash-cross'],
  heal:      ['heal', 'regrowth', 'phoenix-mend'],
  gold:      ['spark-nova'],
  blood:     ['bleed', 'slash-arc'],
};

// critique : armes légendaires, le jackpot visuel
const LEGENDARY_FX = [
  'dragon-spear', 'flame-sword', 'frost-glaive',
  'katana-draw', 'storm-hammer', 'void-scythe', 'crit-impact',
];

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/** ms jusqu'au premier impact d'un effet (synchrone, pour caler les dégâts) */
export function vfxImpactMs(id: string, maxImpactMs = 560): number {
  const meta = VFX[id];
  if (!meta) return -1;
  const ms = (meta.impacts[0]?.t ?? 0.5) * meta.dur * 1000;
  return Math.min(ms, maxImpactMs);
}

/**
 * Lance l'effet d'attaque d'un élément. Renvoie le délai prévu jusqu'à l'impact
 * (pour le setTimeout des dégâts) et si l'effet traverse vers la cible (span) —
 * auquel cas un effet d'impact séparé est pertinent à l'arrivée.
 * Le chargement est fait en arrière-plan.
 */
export function attackLaunchVfx(
  from: HTMLElement,
  target: HTMLElement,
  elem: FxElem,
  o: { crit?: boolean; enemy?: boolean; maxImpactMs?: number } = {}
): { ms: number; span: boolean } {
  const pool = o.crit && elem !== 'blood' && elem !== 'heal'
    ? LEGENDARY_FX
    : LAUNCH_FX[elem];
  const id = pick(pool);
  const ms = vfxImpactMs(id, o.maxImpactMs ?? 560);
  const span = SPAN_FX.has(id);
  void playFx(id, {
    target,
    from: span ? from : undefined,
    flip: o.enemy,
    colors: o.crit && elem !== 'blood' ? ['#ffd860', '#fffbe0'] : VFX_PAL[elem],
    size: o.crit ? 560 : 440,
    maxImpactMs: o.maxImpactMs ?? 560,
  });
  return { ms: ms > 0 ? ms : 160, span };
}

/** Effet d'impact sur la cible au moment où les dégâts tombent. */
export function attackImpactVfx(target: HTMLElement, elem: FxElem, crit = false) {
  const id = crit ? pick(LEGENDARY_FX) : pick(IMPACT_FX[elem]);
  void playFx(id, {
    target,
    colors: crit ? ['#ffd860', '#fffbe0'] : VFX_PAL[elem],
    size: crit ? 520 : 380,
    maxImpactMs: 400,
  });
}
