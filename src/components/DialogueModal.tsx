import React, { useCallback, useEffect, useRef, useState } from 'react';
import { STAT_LABELS } from '../game/data/characterData';
import { burst, floatText, goldBurst, healFx, shake } from '../game/fx';

/** effets de récompense/punition sur le panneau de résultat, d'après le résumé des deltas */
function fireOutcomeFx(el: HTMLElement, deltaSummary: string | undefined, success: boolean) {
  if (!el.isConnected) return;
  if (success) burst(el, 'holy', 0.7);
  else {
    burst(el, 'blood', 0.8);
    shake(el, 6);
  }
  if (!deltaSummary) return;
  const segments = deltaSummary.split(/[,;·]/).map((s) => s.trim()).filter(Boolean);
  let hasGold = false;
  let hasHeal = false;
  segments.forEach((seg, i) => {
    const positive = seg.startsWith('+') || /^\+?\d+\s*(Or|Pièces|Potion)/i.test(seg);
    window.setTimeout(() => {
      if (!el.isConnected) return;
      floatText(el, seg, positive ? '#FFD860' : '#F08080', segments.length === 1);
      if (positive) {
        if (/or|pièce/i.test(seg)) hasGold = true;
        if (/pv|potion|soin/i.test(seg)) hasHeal = true;
        if (hasGold) goldBurst(el);
        else if (hasHeal) healFx(el);
      }
    }, 260 + i * 320);
  });
}
import type {
  CharacterBuild,
  D20RollResult,
  DerivedStats,
  DialogueChoice,
  NpcDef,
  TrapDef,
} from '../game/types';
import { computeChoiceRollModifier } from '../game/engine';
import { digitFromKey } from '../game/keys';
import { playTrapSound } from '../game/sound';
import { playVoiceLine, stopVoiceLine, voiceKeyForGreeting } from '../game/voiceLines';
import { D20RollCard } from './D20RollCard';
import { BustPortrait } from './BustPortrait';

export interface ActiveDialogueResult {
  roll?: D20RollResult;
  narrative: string;
  deltaSummary?: string;
  voiceKey?: string;
}

interface DialogueModalProps {
  npc: NpcDef;
  character: CharacterBuild;
  derived: DerivedStats;
  choices: DialogueChoice[];
  result: ActiveDialogueResult | null;
  onSelectChoice: (choice: DialogueChoice) => void;
  onClose: () => void;
  lockClose?: boolean;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({
  npc,
  character,
  derived,
  choices,
  result,
  onSelectChoice,
  onClose,
  lockClose = false,
}) => {
  const greeting = npc.greetingByRace[character.race];
  const [rollSettled, setRollSettled] = useState(true);
  const [prevResult, setPrevResult] = useState(result);
  const resultFxRef = useRef<HTMLDivElement | null>(null);
  const fxFiredFor = useRef<unknown>(null);

  // À l'arrivée d'un résultat avec jet, le dé n'est pas encore posé : reset synchrone
  // pendant le rendu pour que la voix/FX n'attendent bien le settle (sinon double déclenchement)
  if (result !== prevResult) {
    setPrevResult(result);
    setRollSettled(!result?.roll);
  }

  // Voix enregistrée par l'auteur : salutation à l'ouverture, réplique au résultat
  useEffect(() => {
    playVoiceLine(voiceKeyForGreeting(npc.id, character.race));
    return () => stopVoiceLine();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [npc.id]);

  useEffect(() => {
    if (result?.voiceKey && rollSettled) {
      playVoiceLine(result.voiceKey);
    }
  }, [result, rollSettled]);


  // Effets récompense/punition quand le résultat s'affiche
  useEffect(() => {
    if (!result || !rollSettled || fxFiredFor.current === result) return;
    fxFiredFor.current = result;
    const el = resultFxRef.current;
    if (!el) return;
    const success = !result.roll
      || result.roll.tier === 'success'
      || result.roll.tier === 'crit_success';
    fireOutcomeFx(el, result.deltaSummary, success);
  }, [result, rollSettled]);

  const handleSettled = useCallback(() => {
    setRollSettled(true);
  }, []);

  // Keyboard: 1-9 pick a choice, Enter/Space close the result once the roll settles
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;

      if (!result) {
        const num = digitFromKey(e.key);
        if (num >= 1 && num <= choices.length) {
          e.preventDefault();
          onSelectChoice(choices[num - 1]);
        }
        return;
      }

      if (rollSettled && !lockClose && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Interaction avec ${npc.name}`}
      className="dialogue-shell fixed inset-0 z-40 flex flex-col bg-black/90"
    >
      {/* Bouton fermer flottant, sans cadre — masqué pour roi/boss (pas de fuite) */}
      {!lockClose && (
        <div className="dialogue-close absolute top-5 right-6 sm:right-10 z-20">
          <button
            type="button"
            disabled={!rollSettled}
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-[#F2EDE4]/20 text-xs text-[#D1C9BA] hover:text-[#F2EDE4] disabled:opacity-40 cursor-pointer"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Héros géant : dessin démarrant au bord bas gauche */}
      <div className="dialogue-bust absolute bottom-0 left-2 sm:left-8 translate-y-[6vh] pointer-events-none">
        <BustPortrait
          label={character.name}
          race={character.race}
          charClass={character.charClass}
          subclass={character.subclass}
          gender={character.gender}
          kind="player"
          size="giant"
          facing="right"
        />
      </div>

      {/* PNJ géant : dessin démarrant au bord bas droit */}
      <div className="dialogue-bust absolute bottom-0 right-2 sm:right-8 translate-y-[6vh] pointer-events-none">
        <BustPortrait
          label={npc.name}
          npcId={npc.id}
          enemyId={npc.enemyId}
          kind={npc.kind}
          size="giant"
          facing="left"
          crowned={npc.enemyId === 'king_alderic'}
        />
      </div>

      {/* Colonne basse : bulle du PNJ au-dessus des choix, même largeur */}
      <div className="dialogue-content relative z-10 w-full max-w-4xl sm:max-w-[60vw] xl:max-w-4xl mx-auto px-4 sm:px-10 pb-6 mt-auto space-y-4">
        {/* Bulle de dialogue, pointant vers le PNJ */}
        <div className="relative w-full">
          <div className="mb-1.5 text-left">
            <span className="dialogue-name font-display text-base font-bold text-[#F2EDE4] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              {npc.name}
            </span>
            <span className="dialogue-role ml-2 text-xs text-[#D4A853]">{npc.role}</span>
          </div>
          <div className="dialogue-speech relative z-10 rounded-2xl bg-[#F2EDE4] text-[#1B1E28] px-8 py-6 shadow-2xl">
            <p className="text-lg sm:text-xl leading-relaxed italic">
              {greeting}
            </p>
          </div>
          {/* pointe vers le PNJ */}
          <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-5 h-5 rotate-45 bg-[#F2EDE4] rounded-[3px]" aria-hidden="true" />
        </div>

        <div className="space-y-2.5">
          {!result ? (
            <div className="space-y-2.5">
              <p className="dialogue-choice-hint text-xs text-[#A59D8E]">
                Choix disponibles pour votre personnage :
              </p>
              {choices.map((choice, choiceIdx) => {
                  const mod = computeChoiceRollModifier(choice, character, derived);
                  const modSigned = mod >= 0 ? `+${mod}` : `${mod}`;
                  // score minimum à obtenir sur le D20 pour réussir
                  const needed = choice.rollStat && choice.dc !== undefined ? choice.dc - mod : null;
                  const tone =
                    needed === null ? ''
                    : needed <= 2 ? 'border-[#6FAE6F]/70 hover:border-[#6FAE6F]'
                    : needed <= 10 ? 'border-[#D4C24A]/70 hover:border-[#D4C24A]'
                    : needed <= 15 ? 'border-[#D8843A]/70 hover:border-[#D8843A]'
                    : needed <= 20 ? 'border-[#C94A4A]/70 hover:border-[#C94A4A]'
                    : 'border-[#6B6F7A]/50 opacity-60';
                  const rollColor =
                    needed === null ? 'text-[#A59D8E]'
                    : needed <= 2 ? 'text-[#8FD08F]'
                    : needed <= 10 ? 'text-[#E8D96B]'
                    : needed <= 15 ? 'text-[#F0A35C]'
                    : needed <= 20 ? 'text-[#F08080]'
                    : 'text-[#8A8F9A]';
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => onSelectChoice(choice)}
                      className={`dialogue-choice w-full text-left p-4 rounded-xl bg-[#1B1E28] border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer ${
                        tone || 'border-[#F2EDE4]/12 hover:border-[#D4A853]'
                      }`}
                    >
                      <div className="space-y-1">
                        <span className="block text-sm font-medium text-[#F2EDE4]">
                          {choiceIdx < 9 && (
                            <kbd className="inline-block mr-2 px-1.5 py-0.5 rounded bg-[#0D0E12] border border-[#F2EDE4]/20 text-[10px] font-mono-num text-[#D4A853]">
                              {choiceIdx + 1}
                            </kbd>
                          )}
                          {choice.label}
                        </span>
                        {choice.tag && (
                          <span className="block text-xs text-[#D4A853]">{choice.tag}</span>
                        )}
                      </div>
                      {choice.rollStat && choice.dc !== undefined && (
                        <span className={`text-xs font-mono-num shrink-0 ${rollColor}`}>
                          D20 ({STAT_LABELS[choice.rollStat].short} {modSigned}) · DD {choice.dc}
                        </span>
                      )}
                    </button>
                  );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {result.roll && <D20RollCard roll={result.roll} onSettled={handleSettled} />}
              {rollSettled ? (
                <div className="space-y-3" ref={resultFxRef}>
                  <div className="dialogue-result p-4 rounded-xl border border-[#F2EDE4]/15 bg-[#1B1E28]/95 shadow-xl space-y-2">
                    <p className="dialogue-narrative text-base text-[#F2EDE4] leading-relaxed">{result.narrative}</p>
                    {result.deltaSummary && (
                      <p className="dialogue-delta text-sm font-mono-num text-[#D4A853]">{result.deltaSummary}</p>
                    )}
                  </div>
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={onClose}
                      className="dialogue-continue px-5 py-2.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-sm hover:bg-[#E2BC6E] cursor-pointer"
                    >
                      Continuer
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#A59D8E] italic py-2">
                  Le dé roule sur le plateau…
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface TrapModalProps {
  trap: TrapDef;
  roll: D20RollResult;
  narrative: string;
  deltaSummary: string;
  onClose: () => void;
}

export const TrapModal: React.FC<TrapModalProps> = ({
  trap,
  roll,
  narrative,
  deltaSummary,
  onClose,
}) => {
  const [rollSettled, setRollSettled] = useState(false);
  const resultFxRef = useRef<HTMLDivElement | null>(null);
  const fxFiredRef = useRef(false);

  const handleSettled = useCallback(() => {
    setRollSettled(true);
    playTrapSound(roll.tier === 'success' || roll.tier === 'crit_success');
  }, [roll.tier]);

  // Effets de réussite/échec du piège quand le résultat s'affiche
  useEffect(() => {
    if (!rollSettled || fxFiredRef.current) return;
    fxFiredRef.current = true;
    const el = resultFxRef.current;
    if (!el) return;
    const success = roll.tier === 'success' || roll.tier === 'crit_success';
    fireOutcomeFx(el, deltaSummary, success);
  }, [rollSettled, roll.tier, deltaSummary]);

  // Keyboard: Enter/Space closes once the roll settles
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!rollSettled) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rollSettled, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Piège : ${trap.name}`}
      className="trap-shell fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="trap-modal w-full max-w-xl rounded-2xl bg-[#15171E] border border-[#C94A4A]/50 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#1B1214] border-b border-[#C94A4A]/30 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F59898]">
              Piège Déclenché · {trap.name}
            </h2>
            <p className="text-xs text-[#D1C9BA] mt-0.5">{trap.description}</p>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <D20RollCard roll={roll} onSettled={handleSettled} />
          {rollSettled ? (
            <div className="space-y-3" ref={resultFxRef}>
              <p className="dialogue-narrative text-base text-[#F2EDE4] leading-relaxed">{narrative}</p>
              {deltaSummary && (
                <p className="dialogue-delta text-sm font-mono-num text-[#D4A853]">{deltaSummary}</p>
              )}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="dialogue-continue px-5 py-2.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-sm hover:bg-[#E2BC6E] cursor-pointer"
                >
                  Reprendre la route
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#A59D8E] italic py-2">
              Jet de sauvegarde en cours…
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
