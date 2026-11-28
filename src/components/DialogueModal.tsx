import React, { useCallback, useEffect, useState } from 'react';
import { STAT_LABELS } from '../game/data/characterData';
import type {
  CharacterBuild,
  D20RollResult,
  DerivedStats,
  DialogueChoice,
  NpcDef,
  TrapDef,
} from '../game/types';
import { computeChoiceRollModifier } from '../game/engine';
import { playTrapSound } from '../game/sound';
import { D20RollCard } from './D20RollCard';
import { BustPortrait } from './BustPortrait';

export interface ActiveDialogueResult {
  roll?: D20RollResult;
  narrative: string;
  deltaSummary?: string;
}

interface DialogueModalProps {
  npc: NpcDef;
  character: CharacterBuild;
  derived: DerivedStats;
  choices: DialogueChoice[];
  result: ActiveDialogueResult | null;
  onSelectChoice: (choice: DialogueChoice) => void;
  onClose: () => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({
  npc,
  character,
  derived,
  choices,
  result,
  onSelectChoice,
  onClose,
}) => {
  const greeting = npc.greetingByRace[character.race];
  const [rollSettled, setRollSettled] = useState(true);

  useEffect(() => {
    if (result?.roll) {
      setRollSettled(false);
    } else {
      setRollSettled(true);
    }
  }, [result]);

  const handleSettled = useCallback(() => {
    setRollSettled(true);
  }, []);

  // Keyboard: 1-9 pick a choice, Enter/Space close the result once the roll settles
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;

      if (!result) {
        const num = /^[1-9]$/.test(e.key) ? parseInt(e.key, 10) : 0;
        if (num >= 1 && num <= choices.length) {
          e.preventDefault();
          onSelectChoice(choices[num - 1]);
        }
        return;
      }

      if (rollSettled && (e.key === 'Enter' || e.key === ' ')) {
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
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#15171E] border border-[#D4A853]/40 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#101218] border-b border-[#F2EDE4]/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <BustPortrait
              label={npc.name}
              npcId={npc.id}
              enemyId={npc.enemyId}
              kind={npc.kind}
              size="sm"
              crowned={npc.enemyId === 'king_alderic'}
            />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#F2EDE4] truncate">
                {npc.name}
              </h2>
              <p className="text-xs text-[#D4A853] truncate">{npc.role}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={!rollSettled}
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-[#F2EDE4]/20 text-xs text-[#D1C9BA] hover:text-[#F2EDE4] disabled:opacity-40 cursor-pointer"
          >
            Fermer
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {!result ? (
            <>
              <p className="text-base text-[#EAE3D5] leading-relaxed italic">{greeting}</p>

              <div className="space-y-2.5 pt-2">
                <p className="text-xs text-[#A59D8E]">
                  Choix disponibles pour votre personnage :
                </p>
                {choices.map((choice, choiceIdx) => {
                  const mod = computeChoiceRollModifier(choice, character, derived);
                  const modSigned = mod >= 0 ? `+${mod}` : `${mod}`;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => onSelectChoice(choice)}
                      className="w-full text-left p-4 rounded-xl bg-[#1B1E28] border border-[#F2EDE4]/12 hover:border-[#D4A853] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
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
                        <span className="text-xs font-mono-num text-[#A59D8E] shrink-0">
                          D20 ({STAT_LABELS[choice.rollStat].short} {modSigned}) · DD {choice.dc}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {result.roll && <D20RollCard roll={result.roll} onSettled={handleSettled} />}
              {rollSettled ? (
                <div className="space-y-3">
                  <p className="text-base text-[#F2EDE4] leading-relaxed">{result.narrative}</p>
                  {result.deltaSummary && (
                    <p className="text-sm font-mono-num text-[#D4A853]">{result.deltaSummary}</p>
                  )}
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-sm hover:bg-[#E2BC6E] cursor-pointer"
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

  const handleSettled = useCallback(() => {
    setRollSettled(true);
    playTrapSound(roll.tier === 'success' || roll.tier === 'crit_success');
  }, [roll.tier]);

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
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#15171E] border border-[#C94A4A]/50 shadow-2xl overflow-hidden">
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
            <div className="space-y-3">
              <p className="text-base text-[#F2EDE4] leading-relaxed">{narrative}</p>
              {deltaSummary && (
                <p className="text-sm font-mono-num text-[#D4A853]">{deltaSummary}</p>
              )}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-sm hover:bg-[#E2BC6E] cursor-pointer"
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
