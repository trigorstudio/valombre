import React from 'react';
import {
  CLASSES,
  CURSES,
  GENDERS,
  PASSIVE_TRAITS,
  RACES,
  STAT_LABELS,
  SUBCLASSES,
  SUBRACES,
} from '../game/data/characterData';
import type { CharacterBuild, DerivedStats, GameFlags, StatKey } from '../game/types';
import { BustPortrait } from './BustPortrait';

interface CharacterSheetModalProps {
  character: CharacterBuild;
  derived: DerivedStats;
  currentHp: number;
  flags: GameFlags;
  onUsePotion?: () => void;
  onClose: () => void;
}

export const CharacterSheetModal: React.FC<CharacterSheetModalProps> = ({
  character,
  derived,
  currentHp,
  flags,
  onUsePotion,
  onClose,
}) => {
  const race = RACES.find((r) => r.id === character.race)!;
  const subrace = SUBRACES.find((s) => s.id === character.subrace)!;
  const charClass = CLASSES.find((c) => c.id === character.charClass)!;
  const subclass = SUBCLASSES.find((s) => s.id === character.subclass)!;
  const gender = GENDERS.find((g) => g.id === character.gender)!;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Fiche du Personnage"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#15171E] border border-[#D4A853]/40 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#101218] border-b border-[#F2EDE4]/10 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <BustPortrait
              label={character.name}
              race={character.race}
              charClass={character.charClass}
              subclass={character.subclass}
              gender={character.gender}
              kind="player"
              size="sm"
            />
            <div>
              <h2 className="font-display text-lg font-bold text-[#F2EDE4]">{character.name}</h2>
              <p className="text-xs text-[#D4A853]">
                {gender.label} · {subrace.name} · {charClass.name} ({subclass.name})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg border border-[#F2EDE4]/20 text-xs text-[#D1C9BA] hover:text-[#F2EDE4] cursor-pointer"
          >
            Fermer
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-center font-mono-num">
            <div className="p-3 rounded-xl bg-[#101218] border border-[#F2EDE4]/10">
              <div className="text-[11px] text-[#A59D8E]">PV</div>
              <div className="text-base font-bold text-[#6CE0A3]">
                {currentHp}/{derived.maxHp}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#101218] border border-[#F2EDE4]/10">
              <div className="text-[11px] text-[#A59D8E]">ATQ</div>
              <div className="text-base font-bold text-[#F2EDE4]">{derived.attack}</div>
            </div>
            <div className="p-3 rounded-xl bg-[#101218] border border-[#F2EDE4]/10">
              <div className="text-[11px] text-[#A59D8E]">DÉF</div>
              <div className="text-base font-bold text-[#F2EDE4]">{derived.defense}</div>
            </div>
            <div className="p-3 rounded-xl bg-[#101218] border border-[#F2EDE4]/10">
              <div className="text-[11px] text-[#A59D8E]">ESQUIVE</div>
              <div className="text-base font-bold text-[#93C5FD]">{derived.dodgeChance}%</div>
            </div>
            <div className="p-3 rounded-xl bg-[#101218] border border-[#F2EDE4]/10">
              <div className="text-[11px] text-[#A59D8E]">PIÈGES</div>
              <div className="text-base font-bold text-[#D4A853]">
                {derived.trapBonus >= 0 ? `+${derived.trapBonus}` : derived.trapBonus}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#101218] border border-[#F2EDE4]/10">
              <div className="text-[11px] text-[#A59D8E]">OR</div>
              <div className="text-base font-bold text-[#F3D285]">{flags.gold}</div>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center font-mono-num">
            {(Object.keys(STAT_LABELS) as StatKey[]).map((key) => {
              const mod = derived.modifiers[key];
              return (
                <div key={key} className="p-2.5 rounded-xl bg-[#101218] border border-[#F2EDE4]/10">
                  <div className="text-[11px] text-[#A59D8E]">{STAT_LABELS[key].short}</div>
                  <div className="text-base font-bold text-[#F2EDE4]">{derived.finalStats[key]}</div>
                  <div className="text-xs text-[#D4A853]">{mod >= 0 ? `+${mod}` : mod}</div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-[#101218] border border-[#F2EDE4]/10 space-y-2">
              <div className="font-semibold text-[#D4A853]">Compétences Passives</div>
              {character.passives.map((id) => {
                const p = PASSIVE_TRAITS.find((t) => t.id === id);
                return (
                  <div key={id}>
                    <div className="font-medium text-[#F2EDE4]">{p?.name}</div>
                    <div className="text-xs text-[#A59D8E]">{p?.mechanicalEffect}</div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-xl bg-[#101218] border border-[#F2EDE4]/10 space-y-2">
              <div className="font-semibold text-[#E5989B]">Malédictions</div>
              {derived.cursesNegated ? (
                <p className="text-xs text-[#6CE0A3]">
                  Aucune malédiction active (dissipées par le trait Miraculé).
                </p>
              ) : (
                derived.effectiveCurses.map((id) => {
                  const c = CURSES.find((cu) => cu.id === id);
                  return (
                    <div key={id}>
                      <div className="font-medium text-[#F2EDE4]">{c?.name}</div>
                      <div className="text-xs text-[#A59D8E]">{c?.mechanicalPenalty}</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#101218] border border-[#F2EDE4]/10 space-y-2.5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold text-[#D4A853]">Inventaire, Potions & Pactes</div>
              {onUsePotion && (
                <button
                  type="button"
                  disabled={flags.potions <= 0 || currentHp >= derived.maxHp}
                  onClick={onUsePotion}
                  className="px-3 py-1 rounded-lg border border-[#3A9D6B]/60 bg-[#12241B] text-xs font-semibold text-[#7BE3B0] hover:border-[#6CE0A3] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Boire une potion (+30 PV) · {flags.potions} rest.
                </button>
              )}
            </div>
            <p className="text-xs text-[#D1C9BA]">
              <span className="text-[#A59D8E]">Potions de soin : </span>
              {flags.potions} (+30 PV par fiole)
            </p>
            <p className="text-xs text-[#D1C9BA]">
              <span className="text-[#A59D8E]">Objets : </span>
              {flags.items.length > 0 ? flags.items.join(' · ') : 'Aucun objet spécial acquis'}
            </p>
            <p className="text-xs text-[#D1C9BA]">
              <span className="text-[#A59D8E]">Pactes signés : </span>
              {flags.pactsSigned.length > 0
                ? flags.pactsSigned
                    .map((p) => (p === 'pact_malakor' ? 'Pacte de Malakor' : 'Pacte de Vespera'))
                    .join(' · ')
                : 'Aucun pacte occulte'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
