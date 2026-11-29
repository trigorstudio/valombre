// Simulation de finissabilite : toutes les combinaisons race x sous-race x classe x sous-classe
// avec des jets forces (2 = poisse, 19 = chance presque critique, random = equilibre).
// Usage : npx tsx tools/sim.ts

import {
  POTION_HEAL_AMOUNT,
  createCombatState,
  createInitialFlags,
  computeDerivedStats,
  resolveTrapCheck,
  stepAutobattle,
} from '../src/game/engine';
import {
  CLASSES,
  DEFAULT_ALLOCATED_STATS,
  RACES,
  SUBCLASSES,
  SUBRACES,
} from '../src/game/data/characterData';
import { ENEMIES, FOREST_TRAPS } from '../src/game/data/worldData';
import type { CharacterBuild, CombatState, GameFlags } from '../src/game/types';

type Mode = 'd2' | 'flat2' | 'rand' | 'd19';
type Path = 'minimal' | 'full';

interface SimResult {
  win: boolean;
  diedAt: string;
  hpLeft: number;
  turns: number;
  fightsWon: number;
}

const RANDOM_TRIALS = 40;
const MAX_TURNS = 400;

// Scenario pessimiste (d2) : le joueur rate (2) ET l'ennemi est verni (19).
// Scenario optimiste (d19) : le joueur reussit presque tout (19) et l'ennemi rate (2).
// La meme regle vaut pour les jets de pieges (jets du joueur uniquement).
function rollsFor(mode: Mode, actor: 'player' | 'enemy'): number | undefined {
  if (mode === 'd2') return actor === 'player' ? 2 : 19;
  if (mode === 'd19') return actor === 'player' ? 19 : 2;
  if (mode === 'flat2') return 2; // malchance uniforme des deux cotes
  return undefined;
}
function rollFor(mode: Mode): number | undefined {
  return rollsFor(mode, 'player');
}

function makeBuild(raceId: string, subraceId: string, classId: string, subclassId: string): CharacterBuild {
  return {
    name: 'Sim',
    gender: 'homme',
    race: raceId as CharacterBuild['race'],
    subrace: subraceId as CharacterBuild['subrace'],
    charClass: classId as CharacterBuild['charClass'],
    subclass: subclassId as CharacterBuild['subclass'],
    allocatedStats: { ...DEFAULT_ALLOCATED_STATS },
    passives: [], // baseline neutre : ni passifs ni maledictions
    curses: [],
  };
}

function drinkIfUseful(state: CombatState, potions: number): [CombatState, number] {
  if (potions > 0 && state.playerHp <= state.playerMaxHp - POTION_HEAL_AMOUNT) {
    return [
      { ...state, playerHp: state.playerHp + POTION_HEAL_AMOUNT, playerPotions: state.playerPotions - 1 },
      potions - 1,
    ];
  }
  return [state, potions];
}

interface RunCtx {
  build: CharacterBuild;
  flags: GameFlags;
  hp: number;
  mode: Mode;
  fightsWon: number;
  turns: number;
  diedAt: string;
}

const POTION_PRICE = 12;

function fight(ctx: RunCtx, enemyId: string): boolean {
  // achat de potions : Barnabe/Elara (12 or) pour tous sauf orc/squelette,
  // exclus par racisme — ils n'ont que Vespera (foret, 12 or) et Kaelen (grotte, 14 or)
  const outcast = ctx.build.race === 'orc' || ctx.build.race === 'squelette';
  const forestReached = enemyId === 'forest_spider' || enemyId === 'forest_boar' ||
    enemyId === 'cave_guardian' || enemyId === 'king_alderic' || enemyId.startsWith('betrayer');
  const price = outcast ? 12 : POTION_PRICE;
  while ((!outcast || forestReached) && ctx.flags.gold >= price && ctx.flags.potions < 6) {
    ctx.flags = { ...ctx.flags, gold: ctx.flags.gold - price, potions: ctx.flags.potions + 1 };
  }
  const derived = computeDerivedStats(ctx.build, ctx.flags);
  let state = createCombatState(enemyId, ctx.hp, derived, ctx.flags.potions);
  let guard = 0;
  while (state.status === 'fighting' && guard++ < MAX_TURNS) {
    // boire une potion si rentable
    if (state.playerPotions > 0 && state.playerHp <= state.playerMaxHp - POTION_HEAL_AMOUNT) {
      state = {
        ...state,
        playerHp: state.playerHp + POTION_HEAL_AMOUNT,
        playerPotions: state.playerPotions - 1,
      };
    }
    const roll = state.nextActor === 'player' ? rollsFor(ctx.mode, 'player') : rollsFor(ctx.mode, 'enemy');
    state = stepAutobattle(state, ctx.build, derived, roll);
    ctx.turns++;
  }
  ctx.hp = state.playerHp;
  ctx.flags = { ...ctx.flags, potions: state.playerPotions };
  if (state.status === 'defeat') {
    ctx.diedAt = `combat ${enemyId} (tour ${state.turn})`;
    return false;
  }
  // recompenses de victoire
  const enemy = ENEMIES[enemyId];
  ctx.flags = {
    ...ctx.flags,
    gold: ctx.flags.gold + enemy.rewardGold,
    potions: ctx.flags.potions + (enemy.rewardPotions ?? 0),
    bonusAtk: ctx.flags.bonusAtk + (enemy.rewardAtk ?? 0),
    bonusDef: ctx.flags.bonusDef + (enemy.rewardDef ?? 0),
    bonusHp: ctx.flags.bonusHp + (enemy.rewardHp ?? 0),
    kingDefeated: ctx.flags.kingDefeated || Boolean(enemy.isKing),
  };
  ctx.fightsWon++;
  // soin entre combats : finir les potions
  const maxHp = computeDerivedStats(ctx.build, ctx.flags).maxHp;
  while (ctx.flags.potions > 0 && ctx.hp <= maxHp - POTION_HEAL_AMOUNT) {
    ctx.hp += POTION_HEAL_AMOUNT;
    ctx.flags = { ...ctx.flags, potions: ctx.flags.potions - 1 };
  }
  ctx.hp = Math.min(maxHp, ctx.hp);
  return true;
}

function runTraps(ctx: RunCtx): boolean {
  const traps = [...FOREST_TRAPS].sort((a, b) => a.xPercent - b.xPercent);
  for (const trap of traps) {
    const derived = computeDerivedStats(ctx.build, ctx.flags);
    const r = resolveTrapCheck(trap, ctx.build, derived, rollFor(ctx.mode));
    ctx.hp -= r.damage;
    ctx.flags = {
      ...ctx.flags,
      bonusAtk: ctx.flags.bonusAtk + r.bonusAtk,
      gold: ctx.flags.gold + r.goldDelta,
    };
    ctx.hp += r.healHp;
    if (ctx.hp <= 0) {
      ctx.diedAt = `piege ${trap.id}`;
      return false;
    }
  }
  return true;
}

// Buffs de quetes PNJ (resultat 'success' median, pas de crit) aux points de l'histoire.
// Exclusions raciales reelles : Borin refuse squelette, Elara/Barnabe refusent orc+squelette.
function applyQuests(ctx: RunCtx, stage: 'village' | 'forest' | 'cave' | 'castle') {
  const race = ctx.build.race;
  const f = { ...ctx.flags };
  if (stage === 'village') {
    if (race !== 'squelette') { f.bonusAtk += 4; f.bonusDef += 3; } // Borin forge
    if (race !== 'orc' && race !== 'squelette') { f.bonusHp += 10; f.potions += 1; ctx.hp += 20; } // Elara + Barnabe
  }
  if (stage === 'forest') {
    f.bonusAtk += 3; ctx.hp += 15; // Vespera chaudron
    if (race === 'squelette') { f.bonusHp += 18; f.bonusAtk += 3; ctx.hp = 9999; } // don squelette (soin complet)
  }
  if (stage === 'cave') {
    f.bonusAtk += 2; ctx.hp = 9999; // Kaelen : soin complet avant le boss
  }
  if (stage === 'castle') {
    f.bonusAtk += 4; f.bonusDef += 2; // Senechal persuade
  }
  ctx.flags = f;
  const maxHp = computeDerivedStats(ctx.build, f).maxHp;
  ctx.hp = Math.min(maxHp, ctx.hp);
}

const QUEST_BEFORE: Record<string, 'village' | 'forest' | 'cave' | 'castle'> = {
  meadow_slime: 'village',
  meadow_wolf: 'village',
  forest_spider: 'forest',
  cave_guardian: 'cave',
  king_alderic: 'castle',
};

// Parcours minimal : seulement ce qui bloque le chemin.
// Parcours full : + combats optionnels rentables (recompenses).
const MINIMAL_STEPS: Array<'traps' | string> = [
  'meadow_wolf',
  'traps',
  'forest_spider',
  'forest_boar',
  'cave_guardian',
  'king_alderic',
];
const FULL_STEPS: Array<'traps' | string> = [
  'meadow_slime',
  'meadow_wolf',
  'garrick_duel',
  'traps',
  'forest_goblin',
  'forest_spider',
  'forest_boar',
  'cave_guardian',
  'king_alderic',
];

function simulate(build: CharacterBuild, mode: Mode, path: Path): SimResult {
  const ctx: RunCtx = {
    build,
    flags: createInitialFlags(build),
    hp: computeDerivedStats(build).maxHp,
    mode,
    fightsWon: 0,
    turns: 0,
    diedAt: '',
  };
  const steps = path === 'minimal' ? MINIMAL_STEPS : FULL_STEPS;
  const questStages = new Set<string>();
  for (const step of steps) {
    const stage = step !== 'traps' ? QUEST_BEFORE[step] : undefined;
    if (stage && !questStages.has(stage)) {
      questStages.add(stage);
      applyQuests(ctx, stage);
    }
    const ok = step === 'traps' ? runTraps(ctx) : fight(ctx, step);
    if (!ok) return { win: false, diedAt: ctx.diedAt, hpLeft: ctx.hp, turns: ctx.turns, fightsWon: ctx.fightsWon };
  }
  return { win: true, diedAt: '', hpLeft: ctx.hp, turns: ctx.turns, fightsWon: ctx.fightsWon };
}

interface Row {
  key: string;
  race: string;
  subrace: string;
  cls: string;
  sub: string;
  maxHp: number;
  atk: number;
  def: number;
  d2min: SimResult;
  d2full: SimResult;
  f2min: SimResult;
  f2full: SimResult;
  rMinWin: number;
  rFullWin: number;
  d19min: SimResult;
  d19full: SimResult;
}

const builds: Array<{ race: string; subrace: string; cls: string; sub: string; build: CharacterBuild }> = [];
for (const race of RACES) {
  for (const subrace of SUBRACES.filter((s) => s.raceId === race.id)) {
    for (const cls of CLASSES) {
      for (const sub of SUBCLASSES.filter((s) => s.classId === cls.id)) {
        builds.push({
          race: race.id,
          subrace: subrace.id,
          cls: cls.id,
          sub: sub.id,
          build: makeBuild(race.id, subrace.id, cls.id, sub.id),
        });
      }
    }
  }
}

const rows: Row[] = [];
for (const b of builds) {
  const d = computeDerivedStats(b.build);
  const rMinWins = Array.from({ length: RANDOM_TRIALS }, () => simulate(b.build, 'rand', 'minimal').win).filter(Boolean).length;
  const rFullWins = Array.from({ length: RANDOM_TRIALS }, () => simulate(b.build, 'rand', 'full').win).filter(Boolean).length;
  rows.push({
    key: `${b.race}/${b.subrace}/${b.cls}/${b.sub}`,
    race: b.race,
    subrace: b.subrace,
    cls: b.cls,
    sub: b.sub,
    maxHp: d.maxHp,
    atk: d.attack,
    def: d.defense,
    d2min: simulate(b.build, 'd2', 'minimal'),
    d2full: simulate(b.build, 'd2', 'full'),
    f2min: simulate(b.build, 'flat2', 'minimal'),
    f2full: simulate(b.build, 'flat2', 'full'),
    rMinWin: Math.round((rMinWins / RANDOM_TRIALS) * 100),
    rFullWin: Math.round((rFullWins / RANDOM_TRIALS) * 100),
    d19min: simulate(b.build, 'd19', 'minimal'),
    d19full: simulate(b.build, 'd19', 'full'),
  });
}

const ok = (r: SimResult) => (r.win ? `OK(${r.hpLeft}pv)` : `X:${r.diedAt.replace('combat ', '').replace(' (tour ', ' t') + ')'}`);
const pad = (s: string, n: number) => (s.length > n ? s.slice(0, n) : s + ' '.repeat(n - s.length));

console.log(`\n=== ${builds.length} combinaisons testees (passifs/maledictions neutres, stats par defaut) ===\n`);
console.log(
  pad('Build', 46) + pad('PV', 4) + pad('ATQ', 4) + pad('DEF', 4) +
  pad('D2 min', 26) + pad('D2 full', 26) + pad('2v2 min', 26) + pad('2v2 full', 26) +
  pad('R%min', 6) + pad('R%full', 7) +
  pad('D19 min', 26) + 'D19 full'
);
for (const r of rows) {
  console.log(
    pad(r.key, 46) +
    pad(String(r.maxHp), 4) + pad(String(r.atk), 4) + pad(String(r.def), 4) +
    pad(ok(r.d2min), 26) + pad(ok(r.d2full), 26) +
    pad(ok(r.f2min), 26) + pad(ok(r.f2full), 26) +
    pad(`${r.rMinWin}%`, 6) + pad(`${r.rFullWin}%`, 7) +
    pad(ok(r.d19min), 26) + ok(r.d19full)
  );
}

// Agregats lisibles
const agg = (filter: (r: Row) => boolean, label: string) => {
  const sub = rows.filter(filter);
  const d2w = sub.filter((r) => r.d2full.win).length;
  const f2w = sub.filter((r) => r.f2min.win).length;
  const d19w = sub.filter((r) => r.d19full.win).length;
  const d19mw = sub.filter((r) => r.d19min.win).length;
  const avgR = Math.round(sub.reduce((s, r) => s + r.rMinWin, 0) / sub.length);
  const avgRf = Math.round(sub.reduce((s, r) => s + r.rFullWin, 0) / sub.length);
  console.log(pad(label, 30) + `d2full ${d2w}/${sub.length} · 2v2min ${f2w}/${sub.length} · rand min ${avgR}% · rand full ${avgRf}% · d19min ${d19mw}/${sub.length} · d19full ${d19w}/${sub.length}`);
};

console.log('\n=== Par classe ===');
for (const cls of CLASSES) agg((r) => r.cls === cls.id, cls.id);
console.log('\n=== Par sous-classe ===');
for (const sc of SUBCLASSES) agg((r) => r.sub === sc.id, sc.id);
console.log('\n=== Par race ===');
for (const ra of RACES) agg((r) => r.race === ra.id, ra.id);

console.log('\n=== Builds qui ECHOUENT meme en full d19 (trop faibles — a buffer) ===');
const failD19 = rows.filter((r) => !r.d19full.win);
if (!failD19.length) console.log('aucun');
for (const r of failD19) console.log(`  ${r.key}  hp=${r.maxHp} atk=${r.atk} def=${r.def}  -> ${r.d19full.diedAt}`);

console.log('\n=== Builds qui GAGNENT meme en minimal d2 (trop forts — a nerfer) ===');
const winD2 = rows.filter((r) => r.d2min.win);
if (!winD2.length) console.log('aucun');
for (const r of winD2) console.log(`  ${r.key}  hp=${r.maxHp} atk=${r.atk} def=${r.def}  hpLeft=${r.d2min.hpLeft}`);

console.log('\n=== Builds qui GAGNENT en minimal 2v2 (malchance uniforme) ===');
const winF2 = rows.filter((r) => r.f2min.win);
if (!winF2.length) console.log('aucun');
for (const r of winF2) console.log(`  ${r.key}  hp=${r.maxHp} atk=${r.atk} def=${r.def}  hpLeft=${r.f2min.hpLeft}`);

console.log('\n=== Builds qui GAGNENT en full 2v2 ===');
const winF2f = rows.filter((r) => r.f2full.win);
console.log(`${winF2f.length}/${rows.length}`);
for (const r of winF2f) console.log(`  ${r.key}  hpLeft=${r.f2full.hpLeft}`);
