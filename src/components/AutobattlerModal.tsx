import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RACES, SUBCLASSES } from '../game/data/characterData';
import { getEnemyDodgeChance, POTION_HEAL_AMOUNT, stepAutobattle } from '../game/engine';
import {
  playCombatDodgeSound,
  playCombatHitSound,
  playCombatStartSound,
  playDefeatSound,
  playVictorySound,
} from '../game/sound';
import type { CharacterBuild, CombatState, DerivedStats } from '../game/types';
import { BustPortrait } from './BustPortrait';
import {
  burst, dodgeFx, floatText, goldBurst, healFx, lunge, shake, slash,
  type FxElem,
} from '../game/fx';
import { attackImpactVfx, attackLaunchVfx, clearVfx } from '../game/vfx';

/** devine l'élément visuel de l'attaque spéciale à partir du texte du log */
function elemOfText(text: string): FxElem {
  const s = text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (/givre|glace|froid/.test(s)) return 'ice';
  if (/foudre|eclair|tonnerre/.test(s)) return 'lightning';
  if (/feu|flamme|brul|incendie|braise|meteor/.test(s)) return 'fire';
  if (/ombre|spectral|terreur|maudit|demon/.test(s)) return 'shadow';
  if (/poison|venin|toxique|peste/.test(s)) return 'poison';
  if (/lumiere|sacre|divin|solaire|bene|priere/.test(s)) return 'holy';
  if (/epine|racine|nature|fougere/.test(s)) return 'nature';
  if (/chant|cri|son|cacophonie|serenade/.test(s)) return 'sonic';
  return 'arcane';
}

interface AutobattlerModalProps {
  initialState: CombatState;
  character: CharacterBuild;
  derived: DerivedStats;
  onFinish: (finalState: CombatState) => void;
}

export const AutobattlerModal: React.FC<AutobattlerModalProps> = ({
  initialState,
  character,
  derived,
  onFinish,
}) => {
  const [combat, setCombat] = useState<CombatState>(initialState);
  const [fastMode, setFastModeState] = useState(
    () => localStorage.getItem('combat_fast_mode') === '1'
  );
  const setFastMode = useCallback((up: boolean | ((f: boolean) => boolean)) => {
    setFastModeState((prev) => {
      const next = typeof up === 'function' ? up(prev) : up;
      localStorage.setItem('combat_fast_mode', next ? '1' : '0');
      return next;
    });
  }, []);
  const logEndRef = useRef<HTMLDivElement | null>(null);
  const logBoxRef = useRef<HTMLDivElement | null>(null);
  const playerFxRef = useRef<HTMLDivElement | null>(null);
  const enemyFxRef = useRef<HTMLDivElement | null>(null);
  const arenaFxRef = useRef<HTMLDivElement | null>(null);

  const race = RACES.find((r) => r.id === character.race)!;
  const subclass = SUBCLASSES.find((s) => s.id === character.subclass)!;

  useEffect(() => {
    playCombatStartSound();
  }, []);

  useEffect(() => {
    // scroll direct du conteneur uniquement (scrollIntoView remonterait aussi le modal fixed)
    const box = logBoxRef.current;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  }, [combat.logs.length]);

  const drinkPotion = useCallback(() => {
    setCombat((prev) => {
      if (prev.status !== 'fighting' || prev.playerPotions <= 0 || prev.playerHp >= prev.playerMaxHp) {
        return prev;
      }
      const healed = Math.min(prev.playerMaxHp, prev.playerHp + POTION_HEAL_AMOUNT) - prev.playerHp;
      const pEl = playerFxRef.current;
      if (pEl) {
        healFx(pEl);
        floatText(pEl, `+${healed} PV`, '#7BE3B0');
        floatText(pEl, 'Potion bue !', '#FFD860');
      }
      return {
        ...prev,
        playerHp: prev.playerHp + healed,
        playerPotions: prev.playerPotions - 1,
        logs: [
          ...prev.logs,
          {
            turn: prev.turn,
            actor: 'system' as const,
            text: `Vous buvez une Potion de Soin : +${healed} PV.`,
          },
        ],
      };
    });
  }, []);

  // Nettoie les canvas d'effets assetbook à la fermeture du combat
  useEffect(() => () => clearVfx(), []);

  // Keyboard: V toggles speed / P drinks a potion while fighting, Enter/Space continues once finished
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (combat.status === 'fighting') {
        if (e.key === 'v' || e.key === 'V') {
          e.preventDefault();
          setFastMode((f) => !f);
        } else if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          drinkPotion();
        }
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onFinish(combat);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [combat, onFinish, drinkPotion]);

  useEffect(() => {
    if (combat.status !== 'fighting') return;

    const timer = window.setTimeout(() => {
      // calcule le tour (pur) puis lance l'attaque ; les dégâts/PV s'appliquent à l'impact
      const prev = combat;
      const next = stepAutobattle(prev, character, derived);
      const latestLog = next.logs[next.logs.length - 1];
      const pEl = playerFxRef.current;
      const eEl = enemyFxRef.current;
      const isAttackLog =
        latestLog && (latestLog.actor === 'player' || latestLog.actor === 'enemy');
      const isPlayerAtk = latestLog?.actor === 'player';
      const atkEl = isPlayerAtk ? pEl : eEl;
      const defEl = isPlayerAtk ? eEl : pEl;
      const elem: FxElem = latestLog?.isSpecial
        ? elemOfText(latestLog.text)
        : isPlayerAtk
          ? 'phys'
          : 'blood';

      // lancement de l'attaque tout de suite ; impact retardé par le vol du projectile
      let impactDelay = 160; // contact du lunge corps-à-corps
      let launchSpan = false; // l'effet traverse → effet d'impact séparé à l'arrivée
      if (latestLog && atkEl && defEl && isAttackLog) {
        lunge(atkEl, defEl);
        if (!latestLog.isDodge) {
          const launch = attackLaunchVfx(atkEl, defEl, elem, {
            crit: latestLog.isCrit,
            enemy: !isPlayerAtk,
            maxImpactMs: fastMode ? 380 : 560,
          });
          impactDelay = launch.ms;
          launchSpan = launch.span;
        }
      } else {
        impactDelay = 0;
      }

      window.setTimeout(() => {
        setCombat((cur) => {
          if (cur.status !== 'fighting') return cur;
          // potion bue pendant le vol : préserver le soin et le compte
          const healDelta = Math.max(0, cur.playerHp - prev.playerHp);
          const potionsDelta = prev.playerPotions - cur.playerPotions;
          const potionLogs = cur.logs.slice(prev.logs.length);
          return {
            ...next,
            playerHp: Math.min(next.playerMaxHp, next.playerHp + healDelta),
            playerPotions: next.playerPotions - potionsDelta,
            logs: [...next.logs, ...potionLogs],
          };
        });

        if (next.status === 'victory') {
          playCombatHitSound({
            actor: 'player',
            isCrit: Boolean(latestLog?.isCrit),
            isSpecial: Boolean(latestLog?.isSpecial),
            hasHeal: Boolean(latestLog?.heal),
          });
          playVictorySound();
        } else if (next.status === 'defeat') {
          playCombatHitSound({
            actor: 'enemy',
            isCrit: Boolean(latestLog?.isCrit),
            isSpecial: Boolean(latestLog?.isSpecial),
          });
          playDefeatSound();
        } else if (isAttackLog) {
          if (latestLog.isDodge) {
            playCombatDodgeSound();
          } else {
            playCombatHitSound({
              actor: isPlayerAtk ? 'player' : 'enemy',
              isCrit: Boolean(latestLog.isCrit),
              isSpecial: Boolean(latestLog.isSpecial),
              hasHeal: Boolean(latestLog.heal),
            });
          }
        }

        // Effets visuels d'impact
        if (latestLog && pEl && eEl && atkEl && defEl && isAttackLog) {
          if (latestLog.isDodge) {
            dodgeFx(defEl);
            floatText(defEl, 'Esquivé !', '#93C5FD');
          } else {
            // l'effet a traversé vers la cible → impact séparé ; sinon petit burst DOM en renfort
            if (launchSpan) {
              attackImpactVfx(defEl, elem, Boolean(latestLog.isCrit));
            } else {
              burst(defEl, elem, latestLog.isCrit ? 1.1 : 0.7);
            }
            if (!latestLog.isSpecial || isPlayerAtk) slash(defEl, Boolean(latestLog.isCrit), elem);
            if (latestLog.isCrit) {
              shake(defEl, 10);
              if (arenaFxRef.current) shake(arenaFxRef.current, 4);
            }
            const dmgMatch = latestLog.text.match(/(\d+)\s*(?:points de dégâts|dégâts|PV)/i) || latestLog.text.match(/-\s*(\d+)/);
            if (dmgMatch) {
              floatText(defEl, `-${dmgMatch[1]}`, isPlayerAtk ? '#F3D285' : '#F08080', Boolean(latestLog.isCrit));
            }
            if (latestLog.isCrit) floatText(defEl, 'CRITIQUE !', '#FFD860', true);
          }
          if (latestLog.heal && latestLog.heal > 0) {
            healFx(pEl);
            floatText(pEl, `+${latestLog.heal} PV`, '#7BE3B0');
          }
        }
        if (next.status === 'victory' && eEl) {
          burst(eEl, 'gold', 1.6);
          goldBurst(eEl);
          if (next.enemy.rewardItem) floatText(eEl, `Butin : ${next.enemy.rewardItem}`, '#FFD860', true);
        } else if (next.status === 'defeat' && pEl) {
          burst(pEl, 'shadow', 1.6);
          burst(pEl, 'blood', 1.2);
          shake(pEl, 12);
        }
      }, impactDelay);
    }, fastMode ? 350 : 740);

    return () => window.clearTimeout(timer);
  }, [combat, fastMode, character, derived]);

  const playerPct = Math.max(0, Math.round((combat.playerHp / combat.playerMaxHp) * 100));
  const enemyPct = Math.max(0, Math.round((combat.enemyHp / combat.enemyMaxHp) * 100));
  const enemyDodgePct = getEnemyDodgeChance(combat.enemy);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Combat automatique contre ${combat.enemy.name}`}
      className="fixed inset-0 z-50 overflow-hidden"
    >
      {/* Assombrissement léger : le décor reste bien visible (le HUD est masqué en dessous) */}
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[1px]" />

      {/* Combattants géants collés au bas de l'écran (pattes rognées au bord) */}
      <div ref={arenaFxRef} className="absolute inset-0">
        <div ref={playerFxRef} className="absolute bottom-0 left-[3%] translate-y-[3vh]">
          <BustPortrait
            label={character.name}
            race={character.race}
            charClass={character.charClass}
            subclass={character.subclass}
            gender={character.gender}
            kind="player"
            size="giant"
            facing="right"
            hitFlash={combat.lastHitActor === 'player' && !combat.lastHitWasDodge}
          />
        </div>
        <div ref={enemyFxRef} className="absolute bottom-0 right-[3%] translate-y-[3vh]">
          <BustPortrait
            label={combat.enemy.name}
            enemyId={combat.enemy.id}
            npcId={combat.enemy.artId}
            kind={combat.enemy.isBoss ? 'boss' : 'mob'}
            size="giant"
            facing="left"
            crowned={combat.enemy.isKing}
            hitFlash={combat.lastHitActor === 'enemy' && !combat.lastHitWasDodge}
          />
        </div>
      </div>

      {/* Barre haute : actions uniquement, pas de texte */}
      <div className="absolute top-0 inset-x-0 px-6 py-4 flex items-center justify-end gap-4 bg-gradient-to-b from-[#0D0E12]/70 to-transparent">
        <div className="flex items-center gap-2.5 shrink-0">
          {combat.status === 'fighting' && (
            <button
              type="button"
              onClick={drinkPotion}
              disabled={combat.playerPotions <= 0 || combat.playerHp >= combat.playerMaxHp}
              title={
                combat.playerPotions <= 0
                  ? 'Aucune potion disponible'
                  : combat.playerHp >= combat.playerMaxHp
                  ? 'PV déjà au maximum'
                  : `Boire une potion de soin (+${POTION_HEAL_AMOUNT} PV, touche P)`
              }
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer border-[#3A9D6B]/60 text-[#7BE3B0] bg-[#0D0E12]/70 hover:bg-[#3A9D6B]/15 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Potion ({combat.playerPotions}){' '}
              <kbd className="ml-1 px-1.5 py-0.5 rounded bg-[#0D0E12] border border-[#F2EDE4]/25 text-[10px] font-mono-num">
                P
              </kbd>
            </button>
          )}
          {combat.status === 'fighting' && (
            <button
              type="button"
              onClick={() => setFastMode((f) => !f)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                fastMode
                  ? 'bg-[#D4A853] text-[#0D0E12] border-[#D4A853]'
                  : 'bg-[#0D0E12]/70 border-[#F2EDE4]/20 text-[#D1C9BA] hover:text-[#F2EDE4]'
              }`}
            >
              Vitesse {fastMode ? 'x2' : 'x1'}
            </button>
          )}
        </div>
      </div>

      {/* Badge joueur incrusté sur le buste */}
      <div className="absolute bottom-[58vh] left-[5%] w-[38vh] space-y-1.5 rounded-xl bg-[#0D0E12]/70 backdrop-blur-sm border border-[#F2EDE4]/10 px-4 py-3">
        <div className="font-display font-bold text-base text-[#F2EDE4] truncate">
          {character.name}
        </div>
        <div className="text-xs text-[#D4A853] truncate">
          {subclass.name} · Esquive {derived.dodgeChance}%
        </div>
        <div className="h-3 w-full rounded-full bg-[#0D0E12] overflow-hidden border border-[#F2EDE4]/10">
          <div
            className="h-full bg-[#3A9D6B] transition-all duration-200"
            style={{ width: `${playerPct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs font-mono-num text-[#D1C9BA]">
          <span>
            PV {combat.playerHp}/{combat.playerMaxHp}
          </span>
          {combat.lastHitActor === 'player' && combat.lastHitText && (
            <span
              className={`font-bold ${
                combat.lastHitWasDodge ? 'text-[#7BE3B0]' : 'text-[#F08080]'
              }`}
            >
              {combat.lastHitText}
            </span>
          )}
        </div>
      </div>

      {/* Badge ennemi incrusté sur le buste */}
      <div className="absolute bottom-[58vh] right-[5%] w-[38vh] space-y-1.5 rounded-xl bg-[#0D0E12]/70 backdrop-blur-sm border border-[#F2EDE4]/10 px-4 py-3">
        <div className="font-display font-bold text-base text-[#F2EDE4] truncate text-right">
          {combat.enemy.name}
        </div>
        <div className="text-xs text-[#E5989B] truncate text-right">
          {combat.enemy.title} · Esquive {enemyDodgePct}%
        </div>
        <div className="h-3 w-full rounded-full bg-[#0D0E12] overflow-hidden border border-[#F2EDE4]/10">
          <div
            className="h-full bg-[#C94A4A] transition-all duration-200"
            style={{ width: `${enemyPct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs font-mono-num text-[#D1C9BA] sm:flex-row-reverse">
          <span>
            PV {combat.enemyHp}/{combat.enemyMaxHp}
          </span>
          {combat.lastHitActor === 'enemy' && combat.lastHitText && (
            <span
              className={`font-bold ${
                combat.lastHitWasDodge ? 'text-[#93C5FD]' : 'text-[#F3D285]'
              }`}
            >
              {combat.lastHitText}
            </span>
          )}
        </div>
      </div>

      {/* Bandeau bas : statut + journal */}
      <div className="absolute bottom-0 inset-x-0 px-6 pb-3">
        <div className="mx-auto max-w-3xl space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium drop-shadow">
              {combat.status === 'fighting' && (
                <span className="text-[#A59D8E]">Combat automatique en cours…</span>
              )}
              {combat.status === 'victory' && (
                <span className="text-[#6CE0A3]">
                  Victoire ! {combat.enemy.rewardItem ? `Butin : ${combat.enemy.rewardItem}` : ''}
                </span>
              )}
              {combat.status === 'defeat' && (
                <span className="text-[#F08080]">Défaite face à {combat.enemy.name}.</span>
              )}
            </div>
            {combat.status !== 'fighting' && (
              <button
                type="button"
                data-combat-continue="true"
                onClick={() => onFinish(combat)}
                className="px-5 py-2.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-sm hover:bg-[#E2BC6E] cursor-pointer"
              >
                Continuer
              </button>
            )}
          </div>
          <div ref={logBoxRef} className="max-h-[13vh] overflow-y-auto space-y-1.5 rounded-xl bg-[#0D0E12]/80 backdrop-blur-sm border border-[#F2EDE4]/10 px-5 py-2.5 text-sm">
            {combat.logs.map((entry, idx) => (
              <div
                key={idx}
                className={`leading-snug ${
                  entry.actor === 'system'
                    ? 'text-[#D4A853] font-semibold'
                    : entry.isDodge
                    ? 'text-[#93C5FD]'
                    : entry.actor === 'player'
                    ? 'text-[#A7E6C4]'
                    : 'text-[#F0A1A1]'
                }`}
              >
                {entry.turn > 0 && (
                  <span className="font-mono-num text-xs opacity-60 mr-2">[T{entry.turn}]</span>
                )}
                {entry.text}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
};
