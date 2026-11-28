import test from 'node:test';
import assert from 'node:assert/strict';
import {
  POTION_HEAL_AMOUNT,
  computeDerivedStats,
  createCombatState,
  createInitialFlags,
  createPresetHero,
  findMovementObstacle,
  getAvailableDialogueChoices,
  getPendingBetrayerEnemyId,
  resolveTrapCheck,
  rollD20,
  stepAutobattle,
  useHealingPotion,
} from './engine';
import { RACES, SUBCLASSES } from './data/characterData';
import {
  buildRacialEnding,
  createEndingArchiveId,
  describeEndingArchiveEntry,
} from './data/endingsData';
import { ENEMIES, FOREST_TRAPS, NPCS } from './data/worldData';
import type { CharacterBuild } from './types';

test('Miraculé trait completely negates starting curses', () => {
  const cursedHero: CharacterBuild = {
    ...createPresetHero(),
    passives: ['nyctalope', 'sang_froid'],
    curses: ['myope', 'os_de_verre'],
  };
  const miracleHero: CharacterBuild = {
    ...cursedHero,
    passives: ['nyctalope', 'miracule'],
  };

  const cursedStats = computeDerivedStats(cursedHero);
  const miracleStats = computeDerivedStats(miracleHero);

  assert.equal(cursedStats.cursesNegated, false);
  assert.equal(cursedStats.effectiveCurses.length, 2);
  assert.equal(miracleStats.cursesNegated, true);
  assert.equal(miracleStats.effectiveCurses.length, 0);
  assert.ok(miracleStats.maxHp > cursedStats.maxHp);
  assert.ok(miracleStats.trapBonus > cursedStats.trapBonus);
});

test('D20 roll properly flags natural 1 as crit_fail and natural 20 as crit_success', () => {
  const critFail = rollD20(15, 5, 0, 1);
  assert.equal(critFail.tier, 'crit_fail');

  const critSuccess = rollD20(-5, 30, 2, 20);
  assert.equal(critSuccess.tier, 'crit_success');

  const normalPass = rollD20(3, 12, 0, 10);
  assert.equal(normalPass.tier, 'success');

  const normalFail = rollD20(1, 15, 0, 10);
  assert.equal(normalFail.tier, 'fail');
});

test('NPC dialogue choices filter strongly by race (Humain vs Orc vs Elfe vs Squelette)', () => {
  const barnabe = NPCS.find((n) => n.id === 'npc_barnabe')!;

  const human = { ...createPresetHero(), race: 'humain' as const };
  const elf = { ...createPresetHero(), race: 'elfe' as const };
  const orc = { ...createPresetHero(), race: 'orc' as const };
  const skeleton = { ...createPresetHero(), race: 'squelette' as const };

  const humanChoices = getAvailableDialogueChoices(barnabe, human, createInitialFlags(human)).map((c) => c.id);
  const elfChoices = getAvailableDialogueChoices(barnabe, elf, createInitialFlags(elf)).map((c) => c.id);
  const orcChoices = getAvailableDialogueChoices(barnabe, orc, createInitialFlags(orc)).map((c) => c.id);
  const skelChoices = getAvailableDialogueChoices(barnabe, skeleton, createInitialFlags(skeleton)).map((c) => c.id);

  assert.ok(humanChoices.includes('barnabe_normal_rumor'));
  assert.ok(!humanChoices.includes('barnabe_elf_gift'));

  assert.ok(elfChoices.includes('barnabe_elf_gift'));
  assert.ok(orcChoices.includes('barnabe_orc_intimidate'));
  assert.ok(!orcChoices.includes('barnabe_normal_rumor'));

  assert.ok(skelChoices.includes('barnabe_skeleton_scare'));
  assert.ok(!skelChoices.includes('barnabe_normal_rumor'));
});

test('Forest traps respond to character passives/curses and produce special 1 / 20 events', () => {
  const trap = FOREST_TRAPS[0];
  const hero = {
    ...createPresetHero(),
    passives: ['nyctalope', 'discretion'] as CharacterBuild['passives'],
    curses: [],
  };
  const derived = computeDerivedStats(hero);

  const critFail = resolveTrapCheck(trap, hero, derived, 1);
  assert.equal(critFail.roll.tier, 'crit_fail');
  assert.equal(critFail.damage, trap.damageOnCritFail);
  assert.equal(critFail.goldDelta, -3);

  const critSuccess = resolveTrapCheck(trap, hero, derived, 20);
  assert.equal(critSuccess.roll.tier, 'crit_success');
  assert.equal(critSuccess.damage, 0);
  assert.equal(critSuccess.bonusAtk, 2);
});

test('Autobattler lets a strengthened hero with Cave Treasure defeat King Aldéric IV and triggers Pact Betrayal', () => {
  const hero: CharacterBuild = {
    ...createPresetHero(),
    charClass: 'guerrier',
    subclass: 'guerrier_berserker',
    passives: ['peau_de_pierre', 'miracule'],
    curses: [],
  };

  // Without treasure (fresh hero vs King) -> very tough
  const freshDerived = computeDerivedStats(hero);
  let freshCombat = createCombatState('king_alderic', freshDerived.maxHp, freshDerived);
  for (let i = 0; i < 40 && freshCombat.status === 'fighting'; i++) {
    freshCombat = stepAutobattle(freshCombat, hero, freshDerived, 10);
  }
  assert.equal(freshCombat.status, 'defeat');

  // With Cave Treasure + quest buffs -> hero defeats the King
  const flags = createInitialFlags(hero);
  flags.bonusHp = 60;
  flags.bonusAtk = 20;
  flags.bonusDef = 8;
  flags.pactsSigned.push('pact_malakor');

  const poweredDerived = computeDerivedStats(hero, flags);
  let poweredCombat = createCombatState('king_alderic', poweredDerived.maxHp, poweredDerived);
  for (let i = 0; i < 40 && poweredCombat.status === 'fighting'; i++) {
    poweredCombat = stepAutobattle(poweredCombat, hero, poweredDerived, 14);
  }
  assert.equal(poweredCombat.status, 'victory');

  flags.kingDefeated = true;
  assert.equal(getPendingBetrayerEnemyId(flags), 'betrayer_malakor');
});

test('Healing potions heal up to maxHp, decrement count, and refuse when empty or full HP', () => {
  const hero = createPresetHero();
  const flags = createInitialFlags(hero);
  assert.equal(flags.potions, 1);

  // Full HP -> refused
  const fullAttempt = useHealingPotion(flags, 70, 70);
  assert.equal(fullAttempt.used, false);
  assert.equal(fullAttempt.nextFlags.potions, 1);

  // Damaged -> heals up to POTION_HEAL_AMOUNT and caps at maxHp
  const damagedAttempt = useHealingPotion(flags, 50, 70);
  assert.equal(damagedAttempt.used, true);
  assert.equal(damagedAttempt.nextHp, 70);
  assert.equal(damagedAttempt.healedAmount, 20);
  assert.equal(damagedAttempt.nextFlags.potions, 0);

  // Big damage -> heals exact POTION_HEAL_AMOUNT
  const bigDamage = useHealingPotion({ ...flags, potions: 2 }, 10, 80);
  assert.equal(bigDamage.used, true);
  assert.equal(bigDamage.nextHp, 10 + POTION_HEAL_AMOUNT);
  assert.equal(bigDamage.healedAmount, POTION_HEAL_AMOUNT);
  assert.equal(bigDamage.nextFlags.potions, 1);

  // No potions left -> refused
  const emptyAttempt = useHealingPotion(damagedAttempt.nextFlags, 20, 70);
  assert.equal(emptyAttempt.used, false);
});

test('Every Race x Subclass combination produces a unique ironic bad ending with artwork', () => {
  const seenTitles = new Set<string>();

  for (const race of RACES) {
    for (const subclass of SUBCLASSES) {
      const hero: CharacterBuild = {
        ...createPresetHero(),
        race: race.id,
        charClass: subclass.classId,
        subclass: subclass.id,
      };
      const ending = buildRacialEnding(hero, createInitialFlags(hero));
      assert.ok(ending.imageUrl.startsWith('/src/assets/images/ending_'));
      assert.ok(ending.epilogue.length === 2);
      assert.ok(ending.badgeLabel.startsWith('Fin ·'));
      assert.ok(!ending.badgeLabel.includes('Mauvaise'));
      assert.ok(!seenTitles.has(ending.title));
      seenTitles.add(ending.title);
    }
  }

  assert.equal(seenTitles.size, RACES.length * SUBCLASSES.length);

  // Spot check user's Elfe + Magicien de Foudre example
  const elfStormHero: CharacterBuild = {
    ...createPresetHero(),
    gender: 'femme',
    race: 'elfe',
    charClass: 'magicien',
    subclass: 'magicien_foudre',
  };
  const elfStormEnding = buildRacialEnding(elfStormHero, createInitialFlags(elfStormHero));
  assert.match(elfStormEnding.epilogue[0], /cave/);
  assert.match(elfStormEnding.epilogue[1], /Âge de Foudre/);
  assert.equal(elfStormEnding.effectType, 'storm');
  assert.match(elfStormEnding.imageUrl, /ending_elfe_/);
});

test('Autobattler supports misses/dodges based on stats and lasts more turns for suspense', () => {
  const agileHero: CharacterBuild = {
    ...createPresetHero(),
    race: 'elfe',
    subrace: 'elfe_sylvain',
    charClass: 'rodeur',
    subclass: 'rodeur_ombre',
    allocatedStats: { str: 8, dex: 16, con: 10, int: 10, wis: 14, cha: 10 },
    passives: ['discretion', 'sixieme_sens'],
    curses: [],
  };
  const clumsyHero: CharacterBuild = {
    ...createPresetHero(),
    race: 'orc',
    subrace: 'orc_cendres',
    allocatedStats: { str: 14, dex: 6, con: 12, int: 8, wis: 8, cha: 8 },
    passives: ['peau_de_pierre', 'sang_froid'],
    curses: ['myope', 'unijambiste'],
  };

  const agileDerived = computeDerivedStats(agileHero);
  const clumsyDerived = computeDerivedStats(clumsyHero);
  assert.ok(agileDerived.dodgeChance > clumsyDerived.dodgeChance);

  // Player miss on low roll (1)
  let combat = createCombatState('garrick_duel', agileDerived.maxHp, agileDerived);
  combat = stepAutobattle(combat, agileHero, agileDerived, 1);
  assert.equal(combat.lastHitWasDodge, true);
  assert.equal(combat.enemyHp, combat.enemyMaxHp);
  assert.equal(combat.logs[combat.logs.length - 1].isDodge, true);

  // Enemy miss against agile hero on roll 3
  combat = stepAutobattle(combat, agileHero, agileDerived, 3);
  assert.equal(combat.lastHitWasDodge, true);
  assert.equal(combat.playerHp, combat.playerMaxHp);

  // Multi-blow duration: even with average rolls (12), Garrick duel takes >= 10 turns
  let garrickFight = createCombatState('garrick_duel', agileDerived.maxHp, agileDerived);
  for (let i = 0; i < 40 && garrickFight.status === 'fighting'; i++) {
    garrickFight = stepAutobattle(garrickFight, agileHero, agileDerived, 12);
  }
  assert.equal(garrickFight.status, 'victory');
  assert.ok(garrickFight.turn >= 10, `Expected >= 10 turns for suspense, got ${garrickFight.turn}`);
});

test('Meadow and Forest contain additional mobs with valid enemy definitions', () => {
  const meadowMobs = NPCS.filter((n) => n.zoneId === 'meadow' && n.kind === 'mob');
  const forestMobs = NPCS.filter((n) => n.zoneId === 'forest' && n.kind === 'mob');

  assert.ok(meadowMobs.length >= 2);
  assert.ok(forestMobs.length >= 3);

  for (const mob of [...meadowMobs, ...forestMobs]) {
    assert.ok(mob.enemyId && ENEMIES[mob.enemyId], `Missing enemy definition for ${mob.id}`);
  }
});

test('Movement collision stops on the first untriggered forest trap before any mob behind it', () => {
  const hero = createPresetHero();
  const flags = createInitialFlags(hero);
  const obstacle = findMovementObstacle(20, 70, 'forest', flags);

  assert.equal(obstacle?.type, 'trap');
  if (obstacle?.type !== 'trap') return;
  assert.equal(obstacle.trap.id, 'trap_snare');
  assert.ok(Math.abs(obstacle.stopX - 25.6) < 0.001);
});

test('Movement collision stops on intercepting NPCs and aggressive mobs', () => {
  const hero = createPresetHero();
  const flags = createInitialFlags(hero);

  const interceptPath = findMovementObstacle(6, 24, 'forest', flags);
  assert.equal(interceptPath?.type, 'npc');
  if (interceptPath?.type === 'npc') {
    assert.equal(interceptPath.npc.id, 'mob_forest_goblin');
    assert.ok(Math.abs(interceptPath.stopX - 12.8) < 0.001);
  }

  flags.talkedNpcs.push('mob_forest_goblin');
  const passivePath = findMovementObstacle(20, 24, 'forest', flags);
  assert.equal(passivePath, null);

  const aggressivePath = findMovementObstacle(56, 70, 'forest', flags);
  assert.equal(aggressivePath?.type, 'enemy');
  if (aggressivePath?.type !== 'enemy') return;
  assert.equal(aggressivePath.npc.id, 'mob_forest_spider');
  assert.ok(Math.abs(aggressivePath.stopX - 61.8) < 0.001);
});

test('Triggered traps and defeated aggressive mobs no longer block movement', () => {
  const hero = createPresetHero();
  const flags = createInitialFlags(hero);
  flags.triggeredTraps.push('trap_snare');
  flags.defeatedEnemies.push('forest_spider');

  const obstacle = findMovementObstacle(20, 70, 'forest', flags);
  assert.equal(obstacle?.type, 'trap');
  if (obstacle?.type !== 'trap') return;
  assert.equal(obstacle.trap.id, 'trap_thorns');
});

test('Skeleton ending uses neutral Fin Squelette wording and archive entries stay descriptive', () => {
  const skeletonHero: CharacterBuild = {
    ...createPresetHero(),
    race: 'squelette',
    subclass: 'magicien_foudre',
  };
  const ending = buildRacialEnding(skeletonHero, createInitialFlags(skeletonHero));

  assert.match(ending.subtitle, /Fin Squelette/);
  assert.doesNotMatch(ending.subtitle, /Mauvaise/);
  assert.doesNotMatch(ending.badgeLabel, /Mauvaise/);

  const entry = {
    id: createEndingArchiveId('squelette', 'magicien_foudre'),
    raceId: 'squelette' as const,
    subclassId: 'magicien_foudre' as const,
    unlockedAt: new Date().toISOString(),
  };
  const details = describeEndingArchiveEntry(entry);
  assert.equal(details.raceLabel, 'Fin Squelette');
  assert.equal(details.subclassName, 'Magicien de Foudre');
  assert.equal(details.calamityTitle, 'L’Âge de Foudre');
});
