import {
  CLASSES,
  CURSES,
  DEFAULT_ALLOCATED_STATS,
  GENDERS,
  PASSIVE_TRAITS,
  RACES,
  SUBCLASSES,
  SUBRACES,
  randomHeroName,
} from './data/characterData';
import { ENEMIES, FOREST_TRAPS, NPCS } from './data/worldData';
import type {
  CharacterBuild,
  ChoiceCondition,
  CombatState,
  CurseId,
  D20RollResult,
  DerivedStats,
  DialogueChoice,
  GameFlags,
  NpcDef,
  RollOutcomeTier,
  StatKey,
  StatsBlock,
  TrapDef,
  ZoneId,
} from './types';

export const POTION_HEAL_AMOUNT = 30;
export const TRAP_COLLISION_RADIUS = 2.4;
export const AGGRESSIVE_COLLISION_RADIUS = 3.2;
export const NPC_INTERACTION_DISTANCE = 5;

export function isNpcDefeated(npc: NpcDef, flags: GameFlags): boolean {
  if (!npc.enemyId) return false;
  return (
    flags.defeatedEnemies.includes(npc.enemyId) ||
    flags.completedQuests.includes(`defeated_${npc.enemyId}`)
  );
}

export function isAggressiveNpcActive(npc: NpcDef, flags: GameFlags): boolean {
  return Boolean(npc.isAggressive && npc.enemyId && !isNpcDefeated(npc, flags));
}

export type MovementObstacle =
  | { type: 'trap'; trap: TrapDef; stopX: number }
  | { type: 'enemy'; npc: NpcDef; stopX: number }
  | { type: 'npc'; npc: NpcDef; stopX: number };

export function findMovementObstacle(
  fromX: number,
  toX: number,
  zoneId: ZoneId,
  flags: GameFlags
): MovementObstacle | null {
  const direction = Math.sign(toX - fromX);
  if (direction === 0) return null;

  let best: MovementObstacle | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  const consider = (candidate: MovementObstacle, hazardX: number, radius: number) => {
    const entryX = hazardX - direction * radius;
    const alreadyInside = Math.abs(fromX - hazardX) <= radius;
    const movingTowardCenter = direction > 0 ? hazardX >= fromX : hazardX <= fromX;
    const crossesEntry =
      direction > 0 ? fromX < entryX && toX >= entryX : fromX > entryX && toX <= entryX;

    if (!crossesEntry && !(alreadyInside && movingTowardCenter)) return;

    const stopX = alreadyInside ? fromX : entryX;
    const distance = Math.abs(stopX - fromX);
    const trapWinsTie = candidate.type === 'trap' && (best?.type === 'enemy' || best?.type === 'npc');
    if (distance < bestDistance || (distance === bestDistance && trapWinsTie)) {
      candidate.stopX = stopX;
      best = candidate;
      bestDistance = distance;
    }
  };

  for (const trap of FOREST_TRAPS) {
    if (trap.zoneId !== zoneId || flags.triggeredTraps.includes(trap.id)) continue;
    consider({ type: 'trap', trap, stopX: fromX }, trap.xPercent, TRAP_COLLISION_RADIUS);
  }

  for (const npc of NPCS) {
    if (npc.zoneId !== zoneId) continue;
    if (isAggressiveNpcActive(npc, flags)) {
      consider({ type: 'enemy', npc, stopX: fromX }, npc.xPercent, AGGRESSIVE_COLLISION_RADIUS);
    } else if (npc.intercepts && !flags.talkedNpcs.includes(npc.id)) {
      consider({ type: 'npc', npc, stopX: fromX }, npc.xPercent, AGGRESSIVE_COLLISION_RADIUS);
    }
  }

  return best;
}

export function createInitialFlags(character: CharacterBuild): GameFlags {
  const startingGold = character.passives.includes('main_leste') ? 25 : 10;
  const startingPotions = character.passives.includes('main_leste') ? 2 : 1;
  return {
    talkedNpcs: [],
    completedQuests: [],
    pactsSigned: [],
    triggeredTraps: [],
    defeatedEnemies: [],
    treasureLooted: false,
    kingDefeated: false,
    betrayalResolved: false,
    bonusHp: 0,
    bonusAtk: 0,
    bonusDef: 0,
    gold: startingGold,
    potions: startingPotions,
    items: [],
  };
}

export function useHealingPotion(
  flags: GameFlags,
  currentHp: number,
  maxHp: number
): { used: boolean; nextFlags: GameFlags; nextHp: number; healedAmount: number } {
  if (flags.potions <= 0 || currentHp >= maxHp) {
    return { used: false, nextFlags: flags, nextHp: currentHp, healedAmount: 0 };
  }
  const nextHp = Math.min(maxHp, currentHp + POTION_HEAL_AMOUNT);
  return {
    used: true,
    nextFlags: { ...flags, potions: flags.potions - 1 },
    nextHp,
    healedAmount: nextHp - currentHp,
  };
}

export function createPresetHero(): CharacterBuild {
  return {
    name: 'Alden de Valombre',
    gender: 'homme',
    race: 'humain',
    subrace: 'humain_imperial',
    charClass: 'magicien',
    subclass: 'magicien_feu',
    allocatedStats: { ...DEFAULT_ALLOCATED_STATS },
    passives: ['nyctalope', 'eloquence_doree'],
    curses: ['myope', 'langue_fourchue'],
  };
}

export function createRandomHero(): CharacterBuild {
  const pick = <T,>(list: readonly T[]): T =>
    list[Math.floor(Math.random() * list.length)];
  const pickTwo = <T extends { id: string }>(list: readonly T[]): T[] => {
    const first = pick(list);
    let second = pick(list);
    while (second.id === first.id) second = pick(list);
    return [first, second];
  };
  const gender = pick(GENDERS).id;
  const race = pick(RACES);
  const subrace = pick(SUBRACES.filter((sr) => sr.raceId === race.id));
  const charClass = pick(CLASSES);
  const subclass = pick(SUBCLASSES.filter((sc) => sc.classId === charClass.id));
  return {
    name: randomHeroName(gender),
    gender,
    race: race.id,
    subrace: subrace.id,
    charClass: charClass.id,
    subclass: subclass.id,
    allocatedStats: { ...DEFAULT_ALLOCATED_STATS },
    passives: pickTwo(PASSIVE_TRAITS).map((p) => p.id),
    curses: pickTwo(CURSES).map((c) => c.id),
  };
}

export function statModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function computeDerivedStats(
  character: CharacterBuild,
  flags?: Pick<GameFlags, 'bonusHp' | 'bonusAtk' | 'bonusDef'>
): DerivedStats {
  const race = RACES.find((r) => r.id === character.race) ?? RACES[0];
  const subrace = SUBRACES.find((sr) => sr.id === character.subrace) ?? SUBRACES[0];
  const charClass = CLASSES.find((c) => c.id === character.charClass) ?? CLASSES[0];
  const subclass = SUBCLASSES.find((sc) => sc.id === character.subclass) ?? SUBCLASSES[0];

  const cursesNegated = character.passives.includes('miracule');
  const effectiveCurses: CurseId[] = cursesNegated ? [] : [...character.curses];

  const finalStats: StatsBlock = { ...character.allocatedStats };
  const addBonus = (bonuses?: Partial<StatsBlock>) => {
    if (!bonuses) return;
    (Object.keys(bonuses) as StatKey[]).forEach((key) => {
      finalStats[key] += bonuses[key] ?? 0;
    });
  };

  addBonus(race.statBonuses);
  addBonus(subrace.statBonuses);
  addBonus(charClass.statBonuses);
  addBonus(subclass.statBonuses);

  // Passive stat bonuses
  if (character.passives.includes('eloquence_doree')) finalStats.cha += 2;
  if (character.passives.includes('sixieme_sens')) finalStats.wis += 2;
  if (character.passives.includes('main_leste')) finalStats.dex += 2;

  // Curse stat penalties (only if NOT miracule)
  if (effectiveCurses.includes('myope')) finalStats.dex -= 2;
  if (effectiveCurses.includes('unijambiste')) finalStats.dex -= 3;
  if (effectiveCurses.includes('langue_fourchue')) finalStats.cha -= 3;
  if (effectiveCurses.includes('os_de_verre')) finalStats.con -= 2;
  if (effectiveCurses.includes('phobie_du_sang')) finalStats.str -= 2;

  const modifiers: StatsBlock = {
    str: statModifier(finalStats.str),
    dex: statModifier(finalStats.dex),
    con: statModifier(finalStats.con),
    int: statModifier(finalStats.int),
    wis: statModifier(finalStats.wis),
    cha: statModifier(finalStats.cha),
  };

  let maxHp = charClass.baseHp + modifiers.con * 5;
  let attack = charClass.baseAtk + Math.max(0, modifiers[charClass.primaryStat]) * 2;
  let defense = charClass.baseDef + Math.max(0, Math.floor(modifiers.dex / 2));
  let speed = 10 + modifiers.dex;
  let trapBonus = 0;
  let d20Penalty = 0;

  let dodgeChance = 10 + modifiers.dex * 3 + Math.max(0, modifiers.wis);
  let accuracyBonus = modifiers[charClass.primaryStat] + Math.floor(modifiers.dex / 2);

  if (character.passives.includes('peau_de_pierre')) {
    defense += 3;
    maxHp += 10;
  }
  if (character.passives.includes('sang_froid')) {
    attack += 3;
    accuracyBonus += 2;
  }
  if (character.passives.includes('nyctalope')) {
    trapBonus += 3;
    dodgeChance += 3;
    accuracyBonus += 1;
  }
  if (character.passives.includes('discretion')) {
    trapBonus += 3;
    dodgeChance += 6;
  }
  if (character.passives.includes('sixieme_sens')) {
    trapBonus += 2;
    dodgeChance += 6;
  }
  if (character.passives.includes('main_leste')) {
    dodgeChance += 3;
  }
  if (character.subclass === 'rodeur_traqueur') trapBonus += 2;
  if (character.subclass === 'rodeur_ombre') dodgeChance += 5;
  if (character.subclass === 'guerrier_duelliste') dodgeChance += 4;
  if (character.subclass === 'magicien_foudre') dodgeChance += 4;

  if (effectiveCurses.includes('os_de_verre')) maxHp -= 14;
  if (effectiveCurses.includes('phobie_du_sang')) {
    attack -= 2;
    accuracyBonus -= 1;
  }
  if (effectiveCurses.includes('unijambiste')) {
    speed -= 2;
    trapBonus -= 2;
    dodgeChance -= 6;
  }
  if (effectiveCurses.includes('myope')) {
    trapBonus -= 3;
    dodgeChance -= 4;
    accuracyBonus -= 3;
  }
  if (effectiveCurses.includes('poisse_chronique')) {
    d20Penalty += 1;
    accuracyBonus -= 2;
  }

  if (flags) {
    maxHp += flags.bonusHp;
    attack += flags.bonusAtk;
    defense += flags.bonusDef;
  }

  return {
    finalStats,
    modifiers,
    maxHp: Math.max(25, maxHp),
    attack: Math.max(4, attack),
    defense: Math.max(0, defense),
    speed: Math.max(4, speed),
    trapBonus,
    d20Penalty,
    dodgeChance: Math.max(5, Math.min(38, dodgeChance)),
    accuracyBonus,
    cursesNegated,
    effectiveCurses,
  };
}

export function rollD20(
  modifier: number,
  dc: number,
  penalty = 0,
  fixedRaw?: number
): D20RollResult {
  const raw = fixedRaw !== undefined ? fixedRaw : Math.floor(Math.random() * 20) + 1;
  const total = raw + modifier - penalty;
  let tier: RollOutcomeTier;
  if (raw === 1) {
    tier = 'crit_fail';
  } else if (raw === 20) {
    tier = 'crit_success';
  } else if (total >= dc) {
    tier = 'success';
  } else {
    tier = 'fail';
  }
  return { raw, modifier, penalty, total, dc, tier };
}

export function hasGameFlag(flags: GameFlags, flagKey: string): boolean {
  if (flagKey === 'treasure_looted') return flags.treasureLooted;
  if (flagKey === 'king_defeated') return flags.kingDefeated;
  if (flags.completedQuests.includes(flagKey)) return true;
  if (flags.pactsSigned.includes(flagKey)) return true;
  if (flags.defeatedEnemies.includes(flagKey)) return true;
  if (flagKey.startsWith('defeated_') && flags.defeatedEnemies.includes(flagKey.slice('defeated_'.length))) {
    return true;
  }
  return false;
}

export function matchesChoiceCondition(
  condition: ChoiceCondition | undefined,
  character: CharacterBuild,
  flags: GameFlags
): boolean {
  if (!condition) return true;
  if (condition.races && !condition.races.includes(character.race)) return false;
  if (condition.excludeRaces && condition.excludeRaces.includes(character.race)) return false;
  if (condition.subraces && !condition.subraces.includes(character.subrace)) return false;
  if (condition.classes && !condition.classes.includes(character.charClass)) return false;
  if (condition.subclasses && !condition.subclasses.includes(character.subclass)) return false;
  if (condition.genders && !condition.genders.includes(character.gender)) return false;
  if (condition.passives && !condition.passives.some((p) => character.passives.includes(p))) {
    return false;
  }
  if (condition.curses && !condition.curses.some((c) => character.curses.includes(c))) {
    return false;
  }
  if (condition.requireFlag && !hasGameFlag(flags, condition.requireFlag)) return false;
  if (condition.forbidFlag && hasGameFlag(flags, condition.forbidFlag)) return false;
  if (condition.minGold !== undefined && flags.gold < condition.minGold) return false;
  return true;
}

export function getAvailableDialogueChoices(
  npc: NpcDef,
  character: CharacterBuild,
  flags: GameFlags
): DialogueChoice[] {
  return npc.choices.filter((choice) => matchesChoiceCondition(choice.condition, character, flags));
}

export function computeChoiceRollModifier(
  choice: DialogueChoice,
  character: CharacterBuild,
  derived: DerivedStats
): number {
  if (!choice.rollStat) return 0;
  let mod = derived.modifiers[choice.rollStat];
  if (choice.bonusIfPassives) {
    for (const p of choice.bonusIfPassives) {
      if (character.passives.includes(p)) mod += 3;
    }
  }
  if (choice.penaltyIfCurses && !derived.cursesNegated) {
    for (const c of choice.penaltyIfCurses) {
      if (derived.effectiveCurses.includes(c)) mod -= 3;
    }
  }
  return mod;
}

export function resolveTrapCheck(
  trap: TrapDef,
  character: CharacterBuild,
  derived: DerivedStats,
  fixedRaw?: number
): {
  roll: D20RollResult;
  damage: number;
  narrative: string;
  bonusAtk: number;
  healHp: number;
  goldDelta: number;
} {
  const statMod = derived.modifiers[trap.stat];
  const modifier = statMod + derived.trapBonus;
  const roll = rollD20(modifier, trap.dc, derived.d20Penalty, fixedRaw);

  if (roll.tier === 'crit_fail') {
    return {
      roll,
      damage: trap.damageOnCritFail,
      narrative: trap.critFailEvent,
      bonusAtk: 0,
      healHp: 0,
      goldDelta: trap.id === 'trap_snare' ? -3 : 0,
    };
  }
  if (roll.tier === 'fail') {
    return {
      roll,
      damage: trap.damageOnFail,
      narrative: trap.failEvent,
      bonusAtk: 0,
      healHp: 0,
      goldDelta: 0,
    };
  }
  if (roll.tier === 'crit_success') {
    return {
      roll,
      damage: 0,
      narrative: trap.critSuccessEvent,
      bonusAtk: trap.id === 'trap_snare' ? 2 : trap.id === 'trap_rune' ? 3 : 0,
      healHp: trap.id === 'trap_thorns' ? 10 : 0,
      goldDelta: 0,
    };
  }
  return {
    roll,
    damage: 0,
    narrative: trap.successEvent,
    bonusAtk: 0,
    healHp: 0,
    goldDelta: 0,
  };
}

export function createCombatState(
  enemyId: string,
  playerCurrentHp: number,
  derived: DerivedStats,
  playerPotions = 0
): CombatState {
  const enemy = ENEMIES[enemyId];
  const playerStarts = derived.speed >= enemy.speed;
  return {
    enemy,
    playerHp: Math.max(1, playerCurrentHp),
    playerMaxHp: derived.maxHp,
    enemyHp: enemy.maxHp,
    enemyMaxHp: enemy.maxHp,
    turn: 1,
    nextActor: playerStarts ? 'player' : 'enemy',
    status: 'fighting',
    playerPotions,
    logs: [
      {
        turn: 0,
        actor: 'system',
        text: `Combat engagé contre ${enemy.name} (${enemy.title}). ${
          playerStarts ? 'Vous frappez en premier !' : `${enemy.name} prend l’initiative !`
        }`,
      },
    ],
    lastHitActor: null,
    lastHitText: null,
  };
}

export function getEnemyDodgeChance(enemy: CombatState['enemy']): number {
  return Math.max(6, Math.min(28, 8 + (enemy.speed - 10) * 3));
}

export function stepAutobattle(
  state: CombatState,
  character: CharacterBuild,
  derived: DerivedStats,
  fixedRoll?: number
): CombatState {
  if (state.status !== 'fighting') return state;

  const subclass = SUBCLASSES.find((s) => s.id === character.subclass) ?? SUBCLASSES[0];
  const roll = fixedRoll ?? Math.floor(Math.random() * 20) + 1;
  const isSpecialTurn = state.turn % 2 === 0;

  if (state.nextActor === 'player') {
    const label = isSpecialTurn ? subclass.signatureSkillName : 'Attaque directe';
    const enemyDodgePct = getEnemyDodgeChance(state.enemy);
    const effectiveEnemyDodgePct = Math.max(
      5,
      Math.min(35, enemyDodgePct - derived.accuracyBonus * 1.5)
    );
    const missMaxRoll = Math.max(1, Math.min(7, Math.round(effectiveEnemyDodgePct / 5)));

    if (roll <= missMaxRoll) {
      return {
        ...state,
        nextActor: 'enemy',
        turn: state.turn + 1,
        lastHitActor: 'enemy',
        lastHitText: 'ESQUIVÉ !',
        lastHitWasDodge: true,
        logs: [
          ...state.logs,
          {
            turn: state.turn,
            actor: 'player',
            text:
              roll === 1
                ? `${label} ratée ! Votre coup fend l’air et ${state.enemy.name} ricane !`
                : `${label} esquivée ! ${state.enemy.name} évite l’impact (${enemyDodgePct} % d’esquive).`,
            isSpecial: isSpecialTurn,
            isDodge: true,
          },
        ],
      };
    }

    const isCrit = roll >= 19;
    const isGlance = roll === missMaxRoll + 1;
    let rawAtk = derived.attack;
    let healAmount = 0;

    if (isSpecialTurn) {
      rawAtk = Math.round(rawAtk * subclass.skillPowerMultiplier);
    }
    if (isCrit) {
      rawAtk = Math.round(rawAtk * 1.4);
    } else if (isGlance) {
      rawAtk = Math.max(3, Math.floor(rawAtk * 0.7));
    }

    // Scaled for suspenseful multi-blow fights (~14 to 24 turns)
    const scaledAtk = Math.round(rawAtk * 0.54);
    const damage = Math.max(2, scaledAtk - Math.floor(state.enemy.defense * 0.45));
    const nextEnemyHp = Math.max(0, state.enemyHp - damage);

    if (isSpecialTurn && subclass.skillHealRatio) {
      healAmount = Math.max(2, Math.round(derived.maxHp * subclass.skillHealRatio * 0.28));
    }
    if (isSpecialTurn && subclass.skillDrainRatio) {
      healAmount = Math.max(2, Math.round(damage * subclass.skillDrainRatio * 0.7));
    }

    const nextPlayerHp = Math.min(state.playerMaxHp, state.playerHp + healAmount);
    const critText = isCrit ? ' (Coup critique !)' : isGlance ? ' (Éraflure)' : '';
    const healText = healAmount > 0 ? ` · +${healAmount} PV` : '';

    const logEntry = {
      turn: state.turn,
      actor: 'player' as const,
      text: `${label} : ${damage} dégâts sur ${state.enemy.name}${critText}${healText}`,
      damage,
      heal: healAmount > 0 ? healAmount : undefined,
      isCrit,
      isSpecial: isSpecialTurn,
    };

    const victory = nextEnemyHp <= 0;
    return {
      ...state,
      playerHp: nextPlayerHp,
      enemyHp: nextEnemyHp,
      nextActor: 'enemy',
      turn: state.turn + 1,
      status: victory ? 'victory' : 'fighting',
      lastHitActor: 'enemy',
      lastHitText: `-${damage} PV`,
      lastHitWasDodge: false,
      logs: [
        ...state.logs,
        logEntry,
        ...(victory
          ? [
              {
                turn: state.turn,
                actor: 'system' as const,
                text: `${state.enemy.name} s’effondre ! Victoire !`,
              },
            ]
          : []),
      ],
    };
  } else {
    const label = isSpecialTurn
      ? state.enemy.specialAbilityName
      : `Frappe de ${state.enemy.name}`;
    const effectivePlayerDodgePct = Math.max(
      5,
      Math.min(42, derived.dodgeChance - (state.enemy.speed - 10) * 1.5)
    );
    const dodgeMaxRoll = Math.max(1, Math.min(8, Math.round(effectivePlayerDodgePct / 5)));

    if (roll <= dodgeMaxRoll) {
      return {
        ...state,
        nextActor: 'player',
        turn: state.turn + 1,
        lastHitActor: 'player',
        lastHitText: 'ESQUIVÉ !',
        lastHitWasDodge: true,
        logs: [
          ...state.logs,
          {
            turn: state.turn,
            actor: 'enemy',
            text:
              roll === 1
                ? `${state.enemy.name} rate lamentablement son ${label} !`
                : `Esquive ! Vous évitez ${label} grâce à vos réflexes (${derived.dodgeChance} % d’esquive) !`,
            isSpecial: isSpecialTurn,
            isDodge: true,
          },
        ],
      };
    }

    const isCrit = roll >= 19;
    const isGlance = roll === dodgeMaxRoll + 1;
    let rawAtk = state.enemy.attack;
    if (isSpecialTurn) {
      rawAtk = Math.round(rawAtk * state.enemy.specialMultiplier);
    }
    if (isCrit) rawAtk = Math.round(rawAtk * 1.35);
    if (isGlance) rawAtk = Math.max(3, Math.floor(rawAtk * 0.7));

    const scaledAtk = Math.round(rawAtk * 0.56);
    const damage = Math.max(2, scaledAtk - Math.floor(derived.defense * 0.45));
    const nextPlayerHp = Math.max(0, state.playerHp - damage);
    const defeat = nextPlayerHp <= 0;

    return {
      ...state,
      playerHp: nextPlayerHp,
      nextActor: 'player',
      turn: state.turn + 1,
      status: defeat ? 'defeat' : 'fighting',
      lastHitActor: 'player',
      lastHitText: `-${damage} PV`,
      lastHitWasDodge: false,
      logs: [
        ...state.logs,
        {
          turn: state.turn,
          actor: 'enemy',
          text: `${label} : vous subissez ${damage} dégâts${
            isCrit ? ' (Coup critique !)' : isGlance ? ' (Éraflure)' : ''
          }`,
          damage,
          isCrit,
          isSpecial: isSpecialTurn,
        },
        ...(defeat
          ? [
              {
                turn: state.turn,
                actor: 'system' as const,
                text: 'Vos forces vous abandonnent devant votre adversaire…',
              },
            ]
          : []),
      ],
    };
  }
}

export function getPendingBetrayerEnemyId(flags: GameFlags): string | null {
  if (!flags.kingDefeated || flags.betrayalResolved) return null;
  if (flags.pactsSigned.includes('pact_malakor')) return 'betrayer_malakor';
  if (flags.pactsSigned.includes('pact_vespera')) return 'betrayer_vespera';
  return null;
}

export function getPassiveLabelList(character: CharacterBuild): string[] {
  return character.passives.map(
    (id) => PASSIVE_TRAITS.find((p) => p.id === id)?.name ?? id
  );
}
