import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RACES, SUBCLASSES } from '../game/data/characterData';
import { ENEMIES, FOREST_TRAPS, NPCS, ZONES, ZONE_ORDER } from '../game/data/worldData';
import {
  AGGRESSIVE_COLLISION_RADIUS,
  NPC_INTERACTION_DISTANCE,
  computeChoiceRollModifier,
  computeDerivedStats,
  createCombatState,
  findMovementObstacle,
  getAvailableDialogueChoices,
  getPendingBetrayerEnemyId,
  isAggressiveNpcActive,
  isNpcDefeated,
  resolveTrapCheck,
  rollD20,
  useHealingPotion,
} from '../game/engine';
import {
  isSoundMuted,
  playDefeatSound,
  playDiceRollSound,
  playHealSound,
  setMusicMode,
  setSoundMuted,
} from '../game/sound';
import type { MusicMode } from '../game/sound';
import type {
  CharacterBuild,
  ChoiceOutcome,
  CombatState,
  D20RollResult,
  DialogueChoice,
  GameFlags,
  NpcDef,
  RollOutcomeTier,
  TrapDef,
  ZoneId,
} from '../game/types';
import { voiceKeyForOutcome } from '../game/voiceLines';
import { AutobattlerModal } from './AutobattlerModal';
import { BustPortrait } from './BustPortrait';
import { CharacterSheetModal } from './CharacterSheetModal';
import { ActiveDialogueResult, DialogueModal, TrapModal } from './DialogueModal';

// Portée de vue des PNJ en % de largeur de zone : ils "repèrent" le joueur
// quand il passe devant eux dans cette distance
const NPC_SIGHT_RANGE = 18;

// PNJ tournés à droite sur la carte (les autres restent tournés à gauche)
const NPCS_FACING_RIGHT = new Set([
  'npc_senechal',
  'boss_king_alderic',
  'npc_barnabe',
  'npc_garrick',
  'mob_meadow_slime',
  'npc_vespera',
]);

interface WorldViewportProps {
  character: CharacterBuild;
  flags: GameFlags;
  currentHp: number;
  isPaused: boolean;
  onUpdateFlags: (updater: (prev: GameFlags) => GameFlags) => void;
  onUpdateHp: (nextHp: number) => void;
  onTogglePause: () => void;
  onVictory: () => void;
  onDefeat: (reason: string) => void;
  onRestart: () => void;
}

export const WorldViewport: React.FC<WorldViewportProps> = ({
  character,
  flags,
  currentHp,
  isPaused,
  onUpdateFlags,
  onUpdateHp,
  onTogglePause,
  onVictory,
  onDefeat,
  onRestart,
}) => {
  const [zoneId, setZoneId] = useState<ZoneId>('village');
  const [nearbyNpcId, setNearbyNpcId] = useState<string | null>(null);
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [muted, setMuted] = useState<boolean>(isSoundMuted());

  const [activeNpc, setActiveNpc] = useState<NpcDef | null>(null);
  const [dialogueResult, setDialogueResult] = useState<ActiveDialogueResult | null>(null);
  const [activeTrapEvent, setActiveTrapEvent] = useState<{
    trap: TrapDef;
    roll: D20RollResult;
    narrative: string;
    deltaSummary: string;
  } | null>(null);
  const [activeCombat, setActiveCombat] = useState<CombatState | null>(null);
  const [pendingBetrayerId, setPendingBetrayerId] = useState<string | null>(null);
  const [showSheet, setShowSheet] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const keysHeldRef = useRef<Set<string>>(new Set());
  const buttonDirectionRef = useRef<-1 | 0 | 1>(0);
  const zoneIdRef = useRef<ZoneId>(zoneId);
  const playerXRef = useRef<number>(44);
  const playerBobRef = useRef<HTMLDivElement | null>(null);
  const walkPhaseRef = useRef(0);
  const npcSeenRef = useRef<Set<string>>(new Set());
  const npcFacingRef = useRef<Map<string, 'left' | 'right'>>(new Map());
  const [, setNpcAwareTick] = useState(0);
  const flagsRef = useRef<GameFlags>(flags);
  const nearbyNpcIdRef = useRef<string | null>(null);
  const playerTokenRef = useRef<HTMLDivElement | null>(null);
  const autoMoveTargetRef = useRef<{ npcId: string } | null>(null);
  const moveHoldRef = useRef(0);
  const triggeringTrapIdsRef = useRef<Set<string>>(new Set());
  const initiatingEnemyIdsRef = useRef<Set<string>>(new Set());

  zoneIdRef.current = zoneId;
  flagsRef.current = flags;

  const derived = useMemo(() => computeDerivedStats(character, flags), [character, flags]);
  const race = RACES.find((r) => r.id === character.race)!;
  const subclass = SUBCLASSES.find((s) => s.id === character.subclass)!;
  const currentZone = ZONES[zoneId];

  const zoneNpcs = useMemo(
    () => NPCS.filter((n) => n.zoneId === zoneId),
    [zoneId]
  );

  const zoneTraps = useMemo(
    () => FOREST_TRAPS.filter((t) => t.zoneId === zoneId),
    [zoneId]
  );

  const updateNearbyNpc = useCallback(() => {
    let closest: NpcDef | null = null;
    let bestDist = 11;
    for (const n of NPCS) {
      if (n.zoneId !== zoneIdRef.current) continue;
      const dist = Math.abs(n.xPercent - playerXRef.current);
      if (dist <= bestDist) {
        bestDist = dist;
        closest = n;
      }
    }
    const nextId = closest?.id ?? null;
    if (nextId !== nearbyNpcIdRef.current) {
      nearbyNpcIdRef.current = nextId;
      setNearbyNpcId(nextId);
    }
  }, []);

  const setPlayerPosition = useCallback(
    (nextX: number) => {
      playerXRef.current = nextX;
      if (playerTokenRef.current) {
        playerTokenRef.current.style.left = `${nextX}%`;
      }
      updateNearbyNpc();
    },
    [updateNearbyNpc]
  );

  useEffect(() => {
    updateNearbyNpc();
  }, [zoneId, updateNearbyNpc]);

  const nearbyNpc = useMemo(
    () => zoneNpcs.find((n) => n.id === nearbyNpcId) ?? null,
    [zoneNpcs, nearbyNpcId]
  );

  const modalOpen =
    Boolean(activeNpc) ||
    Boolean(activeTrapEvent) ||
    Boolean(activeCombat) ||
    Boolean(pendingBetrayerId) ||
    showSheet ||
    isPaused;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const handleUsePotion = useCallback(() => {
    const res = useHealingPotion(flags, currentHp, derived.maxHp);
    if (!res.used) return;
    playHealSound();
    onUpdateFlags(() => res.nextFlags);
    onUpdateHp(res.nextHp);
    showToast(`+${res.healedAmount} PV restaurés (Potion de Soin utilisée)`);
  }, [flags, currentHp, derived.maxHp, onUpdateFlags, onUpdateHp, showToast]);

  // musique selon l'ennemi : roi + traitres = piste royale, boss = piste boss, mobs = bataille
  const musicForEnemyId = (enemyId?: string): MusicMode => {
    if (!enemyId) return 'battle';
    const enemy = ENEMIES[enemyId];
    if (!enemy) return 'battle';
    if (enemy.isKing || enemy.isBetrayer) return 'king';
    if (enemy.isBoss) return 'boss';
    return 'battle';
  };

  // roi et boss : pas de fuite une fois le dialogue ouvert (sauf si plus aucun choix)
  const activeNpcChoices = activeNpc
    ? getAvailableDialogueChoices(activeNpc, character, flags)
    : [];
  const dialogueLocked = Boolean(
    activeNpc?.enemyId &&
      (ENEMIES[activeNpc.enemyId]?.isKing || ENEMIES[activeNpc.enemyId]?.isBoss) &&
      activeNpcChoices.length > 0
  );

  useEffect(() => {
    if (isPaused) {
      setMusicMode('none');
    } else if (activeCombat) {
      setMusicMode(musicForEnemyId(activeCombat.enemy.id));
    } else if (pendingBetrayerId) {
      setMusicMode('king');
    } else if (activeNpc?.enemyId) {
      // musique de combat dès l'ouverture du dialogue d'un ennemi (mobs, boss, roi)
      setMusicMode(musicForEnemyId(activeNpc.enemyId));
    } else {
      setMusicMode('exploration');
    }
  }, [isPaused, activeCombat, pendingBetrayerId, activeNpc]);

  useEffect(() => {
    return () => setMusicMode('none');
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const transitionToZone = useCallback(
    (target: ZoneId, spawnX: number) => {
      autoMoveTargetRef.current = null;
      zoneIdRef.current = target;
      setZoneId(target);
      setPlayerPosition(spawnX);
      setActiveNpc(null);
      setDialogueResult(null);
    },
    [setPlayerPosition]
  );

  const triggerTrap = useCallback(
    (trap: TrapDef) => {
      if (flags.triggeredTraps.includes(trap.id) || triggeringTrapIdsRef.current.has(trap.id)) return;
      triggeringTrapIdsRef.current.add(trap.id);

      const resolution = resolveTrapCheck(trap, character, derived);
      playDiceRollSound();

      const parts: string[] = [];
      if (resolution.damage > 0) parts.push(`-${resolution.damage} PV`);
      if (resolution.healHp > 0) parts.push(`+${resolution.healHp} PV`);
      if (resolution.bonusAtk > 0) parts.push(`+${resolution.bonusAtk} ATQ`);
      if (resolution.goldDelta < 0) parts.push(`${resolution.goldDelta} Or`);

      onUpdateFlags((prev) => ({
        ...prev,
        triggeredTraps: prev.triggeredTraps.includes(trap.id)
          ? prev.triggeredTraps
          : [...prev.triggeredTraps, trap.id],
        bonusAtk: prev.bonusAtk + resolution.bonusAtk,
        gold: Math.max(0, prev.gold + resolution.goldDelta),
      }));

      const nextHp = Math.min(
        derived.maxHp,
        Math.max(0, currentHp - resolution.damage + resolution.healHp)
      );
      onUpdateHp(nextHp);

      setActiveTrapEvent({
        trap,
        roll: resolution.roll,
        narrative: resolution.narrative,
        deltaSummary: parts.join(' · '),
      });
    },
    [flags.triggeredTraps, character, derived, currentHp, onUpdateFlags, onUpdateHp]
  );

  const startAggressiveCombat = useCallback(
    (npc: NpcDef) => {
      if (!npc.enemyId || initiatingEnemyIdsRef.current.has(npc.enemyId)) return;
      if (!isAggressiveNpcActive(npc, flagsRef.current)) return;
      initiatingEnemyIdsRef.current.add(npc.enemyId);
      setActiveNpc(null);
      setDialogueResult(null);
      setActiveCombat(createCombatState(npc.enemyId, currentHp, derived, flagsRef.current.potions));
    },
    [currentHp, derived]
  );

  const openNpc = useCallback((npc: NpcDef) => {
    autoMoveTargetRef.current = null;
    setActiveNpc(npc);
    setDialogueResult(null);
    // le PNJ t'a vu : il te suivra du regard ensuite
    if (!npcSeenRef.current.has(npc.id)) {
      npcSeenRef.current.add(npc.id);
      npcFacingRef.current.set(npc.id, playerXRef.current >= npc.xPercent ? 'right' : 'left');
      setNpcAwareTick((t) => t + 1);
    }
    if (!flagsRef.current.talkedNpcs.includes(npc.id)) {
      onUpdateFlags((prev) => ({
        ...prev,
        talkedNpcs: prev.talkedNpcs.includes(npc.id) ? prev.talkedNpcs : [...prev.talkedNpcs, npc.id],
      }));
    }
  }, [onUpdateFlags]);

  const interactWithNpc = useCallback(
    (npc: NpcDef) => {
      if (isAggressiveNpcActive(npc, flagsRef.current)) {
        startAggressiveCombat(npc);
      } else {
        openNpc(npc);
      }
    },
    [openNpc, startAggressiveCombat]
  );

  const movePlayerBy = useCallback(
    (dir: -1 | 1, distance: number) => {
      const activeZoneId = zoneIdRef.current;
      const z = ZONES[activeZoneId];
      const startX = playerXRef.current;
      const rawNext = startX + dir * distance;
      const obstacle = findMovementObstacle(startX, rawNext, activeZoneId, flagsRef.current);

      if (obstacle) {
        setPlayerPosition(obstacle.stopX);
        if (obstacle.type === 'trap') {
          triggerTrap(obstacle.trap);
        } else if (obstacle.type === 'npc') {
          openNpc(obstacle.npc);
        } else {
          startAggressiveCombat(obstacle.npc);
        }
        return;
      }

      if (rawNext <= 6 && z.leftZone) {
        transitionToZone(z.leftZone, 88);
      } else if (rawNext >= 94 && z.rightZone) {
        transitionToZone(z.rightZone, 12);
      } else {
        setPlayerPosition(Math.max(6, Math.min(94, rawNext)));
      }
    },
    [setPlayerPosition, openNpc, startAggressiveCombat, transitionToZone, triggerTrap]
  );

  // Smooth horizontal movement loop on held ArrowLeft/ArrowRight/A/D/Q
  useEffect(() => {
    if (modalOpen) {
      keysHeldRef.current.clear();
      buttonDirectionRef.current = 0;
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const keys = keysHeldRef.current;
      let inputDir = 0;
      if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A') || keys.has('q') || keys.has('Q')) {
        inputDir -= 1;
      }
      if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) {
        inputDir += 1;
      }
      inputDir += buttonDirectionRef.current;

      if (inputDir !== 0) {
        autoMoveTargetRef.current = null;
      } else {
        const target = autoMoveTargetRef.current;
        if (target) {
          const npc = NPCS.find((n) => n.id === target.npcId) ?? null;
          const flagsNow = flagsRef.current;
          if (!npc || npc.zoneId !== zoneIdRef.current || isNpcDefeated(npc, flagsNow)) {
            autoMoveTargetRef.current = null;
          } else {
            const distanceToNpc = npc.xPercent - playerXRef.current;
            const hostile = isAggressiveNpcActive(npc, flagsNow);
            if (hostile && Math.abs(distanceToNpc) <= AGGRESSIVE_COLLISION_RADIUS) {
              startAggressiveCombat(npc);
            } else if (!hostile && Math.abs(distanceToNpc) <= NPC_INTERACTION_DISTANCE) {
              openNpc(npc);
            } else {
              inputDir = Math.sign(distanceToNpc);
            }
          }
        }
      }

      if (inputDir !== 0) {
        const stepDir = inputDir < 0 ? -1 : 1;
        setFacing(stepDir < 0 ? 'left' : 'right');
        // Marche puis course progressive : 24%/s au départ, 52%/s après ~1,5 s maintenu
        moveHoldRef.current += dt;
        const t = Math.min(moveHoldRef.current / 1.5, 1);
        const speed = 24 + (52 - 24) * t;
        movePlayerBy(stepDir, speed * dt);
        // Balancement de marche : rebond qui accélère avec la vitesse
        walkPhaseRef.current += dt * (7 + 5 * t);
        if (playerBobRef.current) {
          const p = walkPhaseRef.current;
          const bob = Math.abs(Math.sin(p)) * -6;
          const sway = Math.sin(p) * 5;
          const tilt = Math.sin(p) * 2.5;
          playerBobRef.current.style.transform = `translate(${sway}px, ${bob}px) rotate(${tilt}deg)`;
        }
      } else {
        moveHoldRef.current = 0;
        walkPhaseRef.current = 0;
        if (playerBobRef.current) {
          playerBobRef.current.style.transform = '';
        }
      }

      // PNJ : repèrent le joueur quand il passe devant eux, puis le suivent du regard
      const px = playerXRef.current;
      const zone = zoneIdRef.current;
      for (const npc of NPCS) {
        if (npc.zoneId !== zone || npc.kind === 'chest') continue;
        const dx = px - npc.xPercent;
        if (!npcSeenRef.current.has(npc.id)) {
          const defaultRight = NPCS_FACING_RIGHT.has(npc.id);
          const inFront = defaultRight ? dx > 0 : dx < 0;
          if (inFront && Math.abs(dx) < NPC_SIGHT_RANGE) {
            npcSeenRef.current.add(npc.id);
            npcFacingRef.current.set(npc.id, defaultRight ? 'right' : 'left');
            setNpcAwareTick((t) => t + 1);
          }
        }
        if (npcSeenRef.current.has(npc.id)) {
          let face = npcFacingRef.current.get(npc.id) ?? 'left';
          if (dx < -1.5) face = 'left';
          else if (dx > 1.5) face = 'right';
          if (face !== npcFacingRef.current.get(npc.id)) {
            npcFacingRef.current.set(npc.id, face);
            setNpcAwareTick((t) => t + 1);
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [modalOpen, movePlayerBy, openNpc, startAggressiveCombat]);

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (activeNpc) {
          if (dialogueLocked) return; // roi et boss : pas de fuite
          setActiveNpc(null);
          setDialogueResult(null);
        } else if (showSheet) {
          setShowSheet(false);
        } else if (!activeCombat && !pendingBetrayerId && !activeTrapEvent) {
          onTogglePause();
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        const next = !muted;
        setSoundMuted(next);
        setMuted(next);
        return;
      }

      if (e.key === 'p' || e.key === 'P') {
        if (isPaused || !modalOpen) {
          e.preventDefault();
          onTogglePause();
        }
        return;
      }

      if (isPaused) {
        if (e.key === 'Enter') {
          e.preventDefault();
          onTogglePause();
        } else if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          onRestart();
        }
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        if (!modalOpen || showSheet) {
          e.preventDefault();
          setShowSheet((s) => !s);
        }
        return;
      }

      if (modalOpen) return;

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
      }
      keysHeldRef.current.add(e.key);

      if ((e.key === ' ' || e.key === 'Enter') && nearbyNpc) {
        e.preventDefault();
        interactWithNpc(nearbyNpc);
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        handleUsePotion();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeldRef.current.delete(e.key);
    };

    const clearKeys = () => keysHeldRef.current.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, [modalOpen, nearbyNpc, activeNpc, showSheet, activeCombat, pendingBetrayerId, activeTrapEvent, onTogglePause, handleUsePotion, interactWithNpc, muted, isPaused, onRestart]);

  const moveStepByButton = (dir: -1 | 1) => {
    if (modalOpen) return;
    autoMoveTargetRef.current = null;
    setFacing(dir < 0 ? 'left' : 'right');
    movePlayerBy(dir, 10);
  };

  const startButtonMove = (dir: -1 | 1) => {
    if (modalOpen) return;
    autoMoveTargetRef.current = null;
    setFacing(dir < 0 ? 'left' : 'right');
    buttonDirectionRef.current = dir;
  };

  const stopButtonMove = (dir: -1 | 1) => {
    if (buttonDirectionRef.current === dir) {
      buttonDirectionRef.current = 0;
    }
  };

  const handleNpcClick = (npc: NpcDef) => {
    if (modalOpen) return;
    const distanceToNpc = npc.xPercent - playerXRef.current;
    const hostile = isAggressiveNpcActive(npc, flagsRef.current);

    if (hostile && Math.abs(distanceToNpc) <= AGGRESSIVE_COLLISION_RADIUS) {
      startAggressiveCombat(npc);
      return;
    }
    if (!hostile && Math.abs(distanceToNpc) <= NPC_INTERACTION_DISTANCE) {
      openNpc(npc);
      return;
    }
    autoMoveTargetRef.current = { npcId: npc.id };
  };

  const applyOutcome = (outcome: ChoiceOutcome, roll?: D20RollResult, voiceKey?: string) => {
    if (outcome.startCombatEnemyId) {
      setActiveNpc(null);
      setDialogueResult(null);
      setActiveCombat(createCombatState(outcome.startCombatEnemyId, currentHp, derived, flags.potions));
      return;
    }

    const parts: string[] = [];
    if (outcome.grantGold) parts.push(`${outcome.grantGold > 0 ? '+' : ''}${outcome.grantGold} Or`);
    if (outcome.grantPotions) {
      parts.push(
        `${outcome.grantPotions > 0 ? '+' : ''}${outcome.grantPotions} Potion${
          Math.abs(outcome.grantPotions) > 1 ? 's' : ''
        }`
      );
    }
    if (outcome.grantHp) parts.push(`+${outcome.grantHp} PV Max`);
    if (outcome.healHp && outcome.healHp > 0) parts.push(outcome.healHp >= 999 ? 'Soin complet' : `+${outcome.healHp} PV`);
    if (outcome.damageHp) parts.push(`-${outcome.damageHp} PV`);
    if (outcome.grantAtk) parts.push(`+${outcome.grantAtk} ATQ`);
    if (outcome.grantDef) parts.push(`+${outcome.grantDef} DÉF`);
    if (outcome.grantItem) parts.push(`Objet : ${outcome.grantItem}`);

    const nextMaxHp = derived.maxHp + (outcome.grantHp ?? 0);
    const nextHp = Math.min(
      nextMaxHp,
      Math.max(0, currentHp + (outcome.grantHp ?? 0) + (outcome.healHp ?? 0) - (outcome.damageHp ?? 0))
    );

    onUpdateFlags((prev) => {
      const nextQuests =
        outcome.markQuest && !prev.completedQuests.includes(outcome.markQuest)
          ? [...prev.completedQuests, outcome.markQuest]
          : prev.completedQuests;
      const nextPacts =
        outcome.signPact && !prev.pactsSigned.includes(outcome.signPact)
          ? [...prev.pactsSigned, outcome.signPact]
          : prev.pactsSigned;
      const nextItems =
        outcome.grantItem && !prev.items.includes(outcome.grantItem)
          ? [...prev.items, outcome.grantItem]
          : prev.items;

      return {
        ...prev,
        gold: Math.max(0, prev.gold + (outcome.grantGold ?? 0)),
        potions: Math.max(0, prev.potions + (outcome.grantPotions ?? 0)),
        bonusHp: prev.bonusHp + (outcome.grantHp ?? 0),
        bonusAtk: prev.bonusAtk + (outcome.grantAtk ?? 0),
        bonusDef: prev.bonusDef + (outcome.grantDef ?? 0),
        completedQuests: nextQuests,
        pactsSigned: nextPacts,
        items: nextItems,
        treasureLooted: prev.treasureLooted || outcome.markQuest === 'treasure_looted',
      };
    });

    onUpdateHp(nextHp);

    setDialogueResult({
      roll,
      narrative: outcome.narrative,
      deltaSummary: parts.join(' · '),
      voiceKey,
    });
  };

  const handleSelectDialogueChoice = (choice: DialogueChoice) => {
    const npcId = activeNpc?.id ?? '';
    if (choice.rollStat && choice.dc !== undefined) {
      playDiceRollSound();
      const mod = computeChoiceRollModifier(choice, character, derived);
      const roll = rollD20(mod, choice.dc, derived.d20Penalty);
      const usedTier: RollOutcomeTier = choice.outcomes[roll.tier]
        ? roll.tier
        : roll.tier === 'crit_success'
        ? 'success'
        : roll.tier === 'crit_fail'
        ? choice.outcomes.fail
          ? 'fail'
          : 'success'
        : 'success';
      applyOutcome(
        choice.outcomes[usedTier]!,
        roll,
        voiceKeyForOutcome(npcId, choice.id, usedTier)
      );
    } else {
      applyOutcome(
        choice.outcomes.success,
        undefined,
        voiceKeyForOutcome(npcId, choice.id, 'success')
      );
    }
  };

  const handleCombatFinish = (finalCombat: CombatState) => {
    setActiveCombat(null);

    if (finalCombat.status === 'defeat') {
      onDefeat(`Vaincu·e par ${finalCombat.enemy.name} (${finalCombat.enemy.title}).`);
      return;
    }

    const enemy = finalCombat.enemy;
    const nextFlags: GameFlags = {
      ...flags,
      defeatedEnemies: flags.defeatedEnemies.includes(enemy.id)
        ? flags.defeatedEnemies
        : [...flags.defeatedEnemies, enemy.id],
      gold: flags.gold + enemy.rewardGold,
      potions: finalCombat.playerPotions + (enemy.rewardPotions ?? 0),
      bonusAtk: flags.bonusAtk + (enemy.rewardAtk ?? 0),
      bonusDef: flags.bonusDef + (enemy.rewardDef ?? 0),
      bonusHp: flags.bonusHp + (enemy.rewardHp ?? 0),
      items:
        enemy.rewardItem && !flags.items.includes(enemy.rewardItem)
          ? [...flags.items, enemy.rewardItem]
          : flags.items,
      kingDefeated: flags.kingDefeated || Boolean(enemy.isKing),
      betrayalResolved: flags.betrayalResolved || Boolean(enemy.isBetrayer),
    };

    onUpdateFlags(() => nextFlags);
    onUpdateHp(Math.max(1, finalCombat.playerHp));

    if (enemy.isKing) {
      const betrayerId = getPendingBetrayerEnemyId(nextFlags);
      if (betrayerId) {
        setPendingBetrayerId(betrayerId);
        return;
      }
      onVictory();
      return;
    }

    if (enemy.isBetrayer) {
      onVictory();
      return;
    }

    if (enemy.id === 'cave_guardian') {
      showToast('Gardien vaincu ! Vous pouvez maintenant ouvrir le Coffre du Trésor Royal.');
    } else {
      const bonusNote = enemy.rewardPotions ? ` · +${enemy.rewardPotions} Potion` : '';
      showToast(`${enemy.name} vaincu ! +${enemy.rewardGold} Or${bonusNote}`);
    }
  };

  const hpPct = Math.max(0, Math.min(100, Math.round((currentHp / derived.maxHp) * 100)));

  const questHint = flags.kingDefeated
    ? 'Trône conquis !'
    : flags.treasureLooted
    ? 'Objectif : Retournez à l’ouest au Château pour défier le Roi Aldéric IV.'
    : flags.defeatedEnemies.includes('cave_guardian')
    ? 'Objectif : Ouvrez le Coffre du Trésor Royal dans la Grotte.'
    : 'Objectif : Explorez vers l’est (Prairie → Forêt → Grotte) pour conquérir le Trésor avant d’affronter le Roi.';

  return (
    <div className="game-shell relative h-dvh w-full overflow-hidden bg-[#0D0E12] text-[#F2EDE4] flex flex-col select-none">
      {/* Top Game HUD (masqué pendant le combat) */}
      <header className={`game-header relative z-20 px-3 lg:px-6 py-2 lg:py-3 bg-[#101218]/95 border-b border-[#D4A853]/25 flex flex-wrap items-center justify-between gap-2 lg:gap-4 ${activeCombat ? 'invisible' : ''}`}>
        {/* Hero Vital & Stats Cluster */}
        <div className="flex items-center gap-3.5 min-w-0">
          <BustPortrait
            label={character.name}
            race={character.race}
            charClass={character.charClass}
            subclass={character.subclass}
            gender={character.gender}
            kind="player"
            size="sm"
            className="hero-bust"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm sm:text-base text-[#F2EDE4] truncate">
                {character.name}
              </span>
              <span className="text-xs text-[#D4A853] hidden lg:inline">
                {race.name} · {subclass.name}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1">
              <div className="hp-bar w-24 lg:w-36 h-2.5 rounded-full bg-[#090A0D] border border-[#F2EDE4]/15 overflow-hidden">
                <div
                  className="h-full bg-[#3A9D6B] transition-all duration-200"
                  style={{ width: `${hpPct}%` }}
                />
              </div>
              <span className="text-xs font-mono-num text-[#6CE0A3]">
                PV {currentHp}/{derived.maxHp}
              </span>
              <span className="text-xs font-mono-num text-[#D1C9BA] hidden lg:inline">
                ATQ {derived.attack} · DÉF {derived.defense} · {flags.gold} Or
              </span>
            </div>
          </div>
        </div>

        {/* Zone Breadcrumb Map */}
        <nav aria-label="Carte des zones" className="hidden lg:flex items-center gap-1.5 text-xs">
          {ZONE_ORDER.map((id, idx) => {
            const active = id === zoneId;
            const zLabel =
              id === 'castle'
                ? 'Château'
                : id === 'village'
                ? 'Village'
                : id === 'meadow'
                ? 'Prairie'
                : id === 'forest'
                ? 'Forêt'
                : 'Grotte';
            return (
              <React.Fragment key={id}>
                <span
                  className={`px-2.5 py-1 rounded ${
                    active ? 'bg-[#D4A853] text-[#0D0E12] font-semibold' : 'text-[#A59D8E]'
                  }`}
                >
                  {zLabel}
                </span>
                {idx < ZONE_ORDER.length - 1 && (
                  <span className="text-[#A59D8E]/50" aria-hidden="true">
                    ·
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Utility Buttons */}
        <div className="utility-buttons flex items-center gap-2">
          <button
            type="button"
            tabIndex={-1}
            disabled={flags.potions <= 0 || currentHp >= derived.maxHp}
            onClick={(e) => {
              e.currentTarget.blur();
              handleUsePotion();
            }}
            title={
              flags.potions <= 0
                ? 'Aucune potion disponible'
                : currentHp >= derived.maxHp
                ? 'PV déjà au maximum'
                : 'Boire une potion de soin (+30 PV, touche H)'
            }
            className="hud-button px-3 py-1.5 rounded-lg border border-[#3A9D6B]/55 bg-[#12241B] text-xs font-semibold text-[#7BE3B0] hover:border-[#6CE0A3] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            Potion ({flags.potions})
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setShowSheet(true);
            }}
            className="hud-button px-3 py-1.5 rounded-lg border border-[#F2EDE4]/20 bg-[#171920] text-xs font-medium text-[#F2EDE4] hover:border-[#D4A853] cursor-pointer whitespace-nowrap"
          >
            Fiche
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            onClick={(e) => {
              e.currentTarget.blur();
              const next = !muted;
              setSoundMuted(next);
              setMuted(next);
            }}
            className="hud-button px-3 py-1.5 rounded-lg border border-[#F2EDE4]/20 bg-[#171920] text-xs font-medium text-[#D1C9BA] hover:text-[#F2EDE4] cursor-pointer whitespace-nowrap"
          >
            {muted ? 'Son : Off' : 'Son : On'}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onTogglePause();
            }}
            className="hud-button px-3 py-1.5 rounded-lg border border-[#F2EDE4]/20 bg-[#171920] text-xs font-medium text-[#D1C9BA] hover:text-[#F2EDE4] cursor-pointer whitespace-nowrap"
          >
            Pause
          </button>
        </div>
      </header>

      {/* Main 2D Side-View Stage */}
      <main className="relative flex-1 overflow-hidden">
        <img
          src={currentZone.bgImage}
          alt={currentZone.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#0D0E12]/70 via-transparent to-[#0D0E12]/90"
          aria-hidden="true"
        />

        {/* Zone Title & Active Objective */}
        <div className={`zone-overlay relative z-10 px-3 lg:px-6 pt-2 lg:pt-5 flex flex-col sm:flex-row sm:items-start justify-between gap-2 lg:gap-3 pointer-events-none ${activeCombat ? 'invisible' : ''}`}>
          <div className="zone-panel max-w-xl bg-[#0D0E12]/80 border border-[#F2EDE4]/12 rounded-xl px-3 lg:px-4 py-2 lg:py-3">
            <h1 className="zone-title font-display text-base lg:text-xl font-bold text-[#F2EDE4]">
              {currentZone.name}
            </h1>
            <p className="zone-subtitle text-xs text-[#D4A853] mt-0.5">{currentZone.subtitle}</p>
            <p className="zone-desc text-xs lg:text-sm text-[#D1C9BA] mt-1.5 leading-snug">
              {currentZone.description}
            </p>
          </div>

          <div className="quest-panel bg-[#0D0E12]/85 border border-[#D4A853]/35 rounded-xl px-3 lg:px-4 py-2 lg:py-2.5 max-w-sm">
            <div className="quest-label text-[11px] uppercase tracking-wider text-[#D4A853] font-semibold">
              Quête Principale
            </div>
            <p className="quest-text text-xs text-[#F2EDE4] mt-0.5 leading-snug">{questHint}</p>
          </div>
        </div>

        {/* Toast Feedback */}
        {toastMsg && (
          <div className="relative z-20 mx-auto mt-3 w-fit px-4 py-2 rounded-lg bg-[#151E1A]/95 border border-[#3A9D6B]/70 text-xs sm:text-sm text-[#7BE3B0] font-medium shadow-lg">
            {toastMsg}
          </div>
        )}

        {/* 2D Ground Lane with Traps, NPCs, Bosses, and Player Token */}
        <div
          data-testid="world-stage"
          className={`world-ground absolute inset-x-0 bottom-14 h-36 lg:bottom-16 lg:h-48 z-10 ${activeCombat ? 'invisible' : ''}`}
        >


          {/* Forest Traps */}
          {zoneTraps.map((trap) => {
            const disarmed = flags.triggeredTraps.includes(trap.id);
            return (
              <div
                key={trap.id}
                style={{ left: `${trap.xPercent}%` }}
                className="absolute bottom-6 -translate-x-1/2 flex flex-col items-center pointer-events-none"
              >
                <div
                  className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold ${
                    disarmed
                      ? 'bg-[#171920]/70 border-[#A59D8E]/30 text-[#A59D8E]'
                      : 'bg-[#2D1416]/90 border-[#C94A4A] text-[#F59898]'
                  }`}
                  title={trap.name}
                >
                  !
                </div>
                <span className="mt-1 text-[10px] px-1.5 py-0.5 rounded bg-[#0D0E12]/85 text-[#E5989B] whitespace-nowrap">
                  {disarmed ? `${trap.name} (Passé)` : 'Piège'}
                </span>
              </div>
            );
          })}

          {/* NPCs, Mobs, Bosses, and Chests (Cutout 3/4 Busts) */}
          {zoneNpcs.map((npc) => {
            const defeated = npc.enemyId && isNpcDefeated(npc, flags);
            const chestDone = npc.kind === 'chest' && flags.treasureLooted;
            const isNear = nearbyNpc?.id === npc.id;
            return (
              <button
                key={npc.id}
                type="button"
                onClick={() => handleNpcClick(npc)}
                style={{ left: `${npc.xPercent}%` }}
                className={`absolute bottom-0 -translate-x-1/2 flex flex-col items-center group cursor-pointer focus:outline-none ${
                  defeated ? 'opacity-45 grayscale' : ''
                }`}
                aria-label={`Se déplacer vers ${npc.name} puis interagir`}
              >
                <div
                  className={`npc-label mb-1 px-2.5 py-0.5 rounded-md text-xs font-medium whitespace-nowrap transition-transform ${
                    isNear
                      ? 'bg-[#D4A853] text-[#0D0E12] font-bold -translate-y-1 shadow-lg'
                      : npc.kind === 'mob'
                      ? 'bg-[#221215]/90 text-[#F5B8B8] border border-[#C94A4A]/40 group-hover:border-[#C94A4A]'
                      : 'bg-[#0D0E12]/85 text-[#F2EDE4] border border-[#F2EDE4]/15 group-hover:border-[#D4A853]'
                  }`}
                >
                  {npc.name}
                  {npc.isAggressive && !defeated ? ' · Agressif' : ''}
                  {defeated ? ' (Vaincu)' : chestDone ? ' (Ouvert)' : ''}
                </div>
                <BustPortrait
                  label={npc.name}
                  npcId={npc.id}
                  enemyId={npc.enemyId}
                  kind={npc.kind}
                  size="map"
                  className="map-bust"
                  facing={
                    npcSeenRef.current.has(npc.id)
                      ? npcFacingRef.current.get(npc.id) ?? 'left'
                      : NPCS_FACING_RIGHT.has(npc.id)
                      ? 'right'
                      : 'left'
                  }
                  highlight={isNear}
                  crowned={npc.enemyId === 'king_alderic'}
                />
              </button>
            );
          })}

          {/* Player Cutout 3/4 Bust */}
          <div
            ref={playerTokenRef}
            data-testid="player-token"
            style={{
              left: `${playerXRef.current}%`,
              transform: 'translateX(-50%) translateY(24px)',
            }}
            className="absolute bottom-0 z-20 pointer-events-none"
          >
            <div ref={playerBobRef} className="flex flex-col items-center">
              <BustPortrait
                label={`Buste de ${character.name}`}
                race={character.race}
                charClass={character.charClass}
                subclass={character.subclass}
                gender={character.gender}
                kind="player"
                size="map"
                className="map-bust"
                facing={facing}
              />
              <div className="-mt-1 px-2 py-0.5 rounded bg-[#101218]/95 border border-[#D4A853]/70 text-[11px] font-semibold text-[#F6D37A] whitespace-nowrap">
                {character.name}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navigation Strip (Arrows + Screen Transitions + Interact) */}
        <div className={`bottom-nav absolute inset-x-0 bottom-0 z-20 px-2 lg:px-6 py-1.5 lg:py-3 bg-[#101218]/95 border-t border-[#F2EDE4]/10 flex items-center justify-between gap-2 lg:gap-3 ${activeCombat ? 'invisible' : ''}`}>
          <div className="flex items-center gap-2">
            {currentZone.leftZone ? (
              <button
                type="button"
                onClick={() => transitionToZone(currentZone.leftZone!, 88)}
                className="nav-zone-button px-3.5 py-2 rounded-lg border border-[#F2EDE4]/20 bg-[#171920] text-xs lg:text-sm font-medium text-[#F2EDE4] hover:border-[#D4A853] cursor-pointer whitespace-nowrap"
              >
                {currentZone.leftLabel}
              </button>
            ) : (
              <span className="text-xs text-[#A59D8E] px-2">Extrémité Ouest</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Déplacer à gauche"
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.blur();
                startButtonMove(-1);
              }}
              onPointerUp={() => stopButtonMove(-1)}
              onPointerCancel={() => stopButtonMove(-1)}
              onPointerLeave={() => stopButtonMove(-1)}
              onClick={(e) => {
                if (e.detail === 0) moveStepByButton(-1);
              }}
              className="move-button px-3.5 py-2 rounded-lg border border-[#F2EDE4]/20 bg-[#171920] text-sm font-bold text-[#F2EDE4] hover:border-[#D4A853] cursor-pointer touch-none"
            >
              ←
            </button>
            {nearbyNpc ? (
              <button
                type="button"
                onClick={() => interactWithNpc(nearbyNpc)}
                className="interact-button px-4 py-2 rounded-lg bg-[#D4A853] text-[#0D0E12] text-xs lg:text-sm font-semibold hover:bg-[#E2BC6E] cursor-pointer whitespace-nowrap"
              >
                Interagir · {nearbyNpc.name}
              </button>
            ) : (
              <span className="keyboard-hint text-xs text-[#A59D8E] hidden lg:inline px-2">
                ← → Explorer · Espace Interagir · H Potion · F Fiche · M Son · P Pause
              </span>
            )}
            <button
              type="button"
              aria-label="Déplacer à droite"
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.blur();
                startButtonMove(1);
              }}
              onPointerUp={() => stopButtonMove(1)}
              onPointerCancel={() => stopButtonMove(1)}
              onPointerLeave={() => stopButtonMove(1)}
              onClick={(e) => {
                if (e.detail === 0) moveStepByButton(1);
              }}
              className="move-button px-3.5 py-2 rounded-lg border border-[#F2EDE4]/20 bg-[#171920] text-sm font-bold text-[#F2EDE4] hover:border-[#D4A853] cursor-pointer touch-none"
            >
              →
            </button>
          </div>

          <div className="flex items-center gap-2">
            {currentZone.rightZone ? (
              <button
                type="button"
                onClick={() => transitionToZone(currentZone.rightZone!, 12)}
                className="nav-zone-button px-3.5 py-2 rounded-lg border border-[#F2EDE4]/20 bg-[#171920] text-xs lg:text-sm font-medium text-[#F2EDE4] hover:border-[#D4A853] cursor-pointer whitespace-nowrap"
              >
                {currentZone.rightLabel}
              </button>
            ) : (
              <span className="text-xs text-[#A59D8E] px-2">Fond de la Grotte</span>
            )}
          </div>
        </div>
      </main>

      {/* Dialogue Modal */}
      {activeNpc && (
        <DialogueModal
          npc={activeNpc}
          character={character}
          derived={derived}
          choices={activeNpcChoices}
          result={dialogueResult}
          onSelectChoice={handleSelectDialogueChoice}
          lockClose={dialogueLocked}
          onClose={() => {
            if (dialogueLocked) return; // roi et boss : pas de fuite
            setActiveNpc(null);
            setDialogueResult(null);
            if (currentHp <= 0) {
              playDefeatSound();
              onDefeat('Vous avez succombé lors d’une interaction périlleuse.');
            }
          }}
        />
      )}

      {/* Trap Trigger Modal */}
      {activeTrapEvent && (
        <TrapModal
          trap={activeTrapEvent.trap}
          roll={activeTrapEvent.roll}
          narrative={activeTrapEvent.narrative}
          deltaSummary={activeTrapEvent.deltaSummary}
          onClose={() => {
            const trapName = activeTrapEvent.trap.name;
            setActiveTrapEvent(null);
            if (currentHp <= 0) {
              playDefeatSound();
              onDefeat(`Tué·e par le piège « ${trapName} » dans la Forêt des Murmures.`);
            }
          }}
        />
      )}

      {/* Autobattler Combat Modal */}
      {activeCombat && (
        <AutobattlerModal
          initialState={activeCombat}
          character={character}
          derived={derived}
          onFinish={handleCombatFinish}
        />
      )}

      {/* Delayed Pact Betrayal Surprise Modal */}
      {pendingBetrayerId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trahison dans la Salle du Trône"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div className="w-full max-w-xl rounded-2xl bg-[#15171E] border border-[#C94A4A] shadow-2xl p-6 space-y-5">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#F08080]">
                Conséquence du Pacte
              </p>
              <h2 className="font-display text-2xl font-bold text-[#F2EDE4]">
                Trahison sur les Marches du Trône !
              </h2>
            </div>
            <p className="text-base text-[#E4DDD0] leading-relaxed">
              Alors que vous vous apprêtez à saisir la couronne d’Aldéric IV,{' '}
              <strong className="text-[#D4A853]">
                {ENEMIES[pendingBetrayerId].name}
              </strong>{' '}
              surgit de l’ombre ! « Merci d’avoir fait le sale travail à ma place. Ce trône
              m’appartient désormais en vertu de notre pacte ! »
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              {flags.potions > 0 && currentHp < derived.maxHp ? (
                <button
                  type="button"
                  onClick={handleUsePotion}
                  className="px-4 py-2.5 rounded-lg border border-[#3A9D6B]/60 bg-[#12241B] text-[#7BE3B0] font-semibold text-sm hover:border-[#6CE0A3] cursor-pointer"
                >
                  Boire une potion (+30 PV · {flags.potions})
                </button>
              ) : (
                <span className="text-xs text-[#A59D8E]">
                  PV actuels : {currentHp}/{derived.maxHp}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  const enemyId = pendingBetrayerId;
                  setPendingBetrayerId(null);
                  setActiveCombat(createCombatState(enemyId, currentHp, derived, flags.potions));
                }}
                className="px-6 py-2.5 rounded-lg bg-[#C94A4A] text-white font-semibold text-sm hover:bg-[#DC5B5B] cursor-pointer"
              >
                Affronter l’usurpateur (Autobattler)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Character Sheet Modal */}
      {showSheet && (
        <CharacterSheetModal
          character={character}
          derived={derived}
          currentHp={currentHp}
          flags={flags}
          onUsePotion={handleUsePotion}
          onClose={() => setShowSheet(false)}
        />
      )}

      {/* Pause Modal */}
      {isPaused && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Jeu en pause"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#15171E] border border-[#D4A853]/40 shadow-2xl p-6 space-y-5 text-center">
            <h2 className="font-display text-2xl font-bold text-[#F2EDE4]">Pause</h2>
            <p className="text-sm text-[#A59D8E]">
              {character.name} · {currentZone.name}
            </p>
            <p className="text-xs text-[#A59D8E]">
              Entrée ou Échap Reprendre · R Recommencer
            </p>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={onTogglePause}
                className="w-full py-2.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-sm hover:bg-[#E2BC6E] cursor-pointer"
              >
                Reprendre la partie
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="w-full py-2.5 rounded-lg border border-[#F2EDE4]/20 text-sm text-[#D1C9BA] hover:text-[#F2EDE4] cursor-pointer"
              >
                Recommencer un personnage
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pad tactile smartphone (visible seulement sur écrans tactiles, hors modals) */}
      {!modalOpen && (
        <div className="touchpad fixed bottom-4 left-0 right-0 z-30 justify-between items-end px-5 pointer-events-none">
          <div className="flex gap-3 pointer-events-auto">
            {(['left', 'right'] as const).map((side) => {
              const key = side === 'left' ? 'ArrowLeft' : 'ArrowRight';
              return (
                <button
                  key={side}
                  type="button"
                  aria-label={side === 'left' ? 'Aller à gauche' : 'Aller à droite'}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    dispatchVirtualKey(key, 'keydown');
                  }}
                  onPointerUp={() => dispatchVirtualKey(key, 'keyup')}
                  onPointerLeave={() => dispatchVirtualKey(key, 'keyup')}
                  onPointerCancel={() => dispatchVirtualKey(key, 'keyup')}
                  onContextMenu={(e) => e.preventDefault()}
                  className="touchpad-btn w-16 h-16 rounded-full bg-[#171920]/80 border border-[#D4A853]/40 text-2xl text-[#F2EDE4] active:bg-[#242836]"
                >
                  {side === 'left' ? '◀' : '▶'}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            aria-label="Interagir"
            onPointerDown={(e) => {
              e.preventDefault();
              dispatchVirtualKey(' ', 'keydown');
            }}
            onPointerUp={() => dispatchVirtualKey(' ', 'keyup')}
            onPointerLeave={() => dispatchVirtualKey(' ', 'keyup')}
            onPointerCancel={() => dispatchVirtualKey(' ', 'keyup')}
            onContextMenu={(e) => e.preventDefault()}
            className="touchpad-btn w-16 h-16 rounded-full bg-[#D4A853]/90 border-2 border-[#E2BC6E] text-2xl text-[#0D0E12] font-bold pointer-events-auto active:bg-[#E2BC6E]"
          >
            ✋
          </button>
        </div>
      )}
    </div>
  );
};

function dispatchVirtualKey(key: string, type: 'keydown' | 'keyup') {
  window.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }));
}
