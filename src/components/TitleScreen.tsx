import React, { useEffect, useMemo, useState } from 'react';
import {
  TOTAL_ENDING_COUNT,
  buildRacialEnding,
  describeEndingArchiveEntry,
  readEndingArchive,
  type EndingArchiveEntry,
} from '../game/data/endingsData';
import { CLASSES, GENDERS, SUBRACES } from '../game/data/characterData';
import { digitFromKey } from '../game/keys';
import { ADMIN_ENABLED } from '../game/dialogueOverrides';
import { isSoundMuted, setSoundMuted } from '../game/sound';
import type { CharacterBuild, GameFlags } from '../game/types';
import { AdminPanel } from './AdminPanel';
import { CalamityOverlay } from './EndingModal';

interface TitleScreenProps {
  onStartCreation: () => void;
  onQuickStart: () => void;
}

/** reconstruit les données d'affichage d'une fin archivée (nom/genre génériques) */
function rebuildArchiveEnding(entry: EndingArchiveEntry) {
  const character: CharacterBuild = {
    name: 'votre héros',
    gender: 'autre',
    race: entry.raceId,
    subrace: SUBRACES[0].id,
    charClass: CLASSES[0].id,
    subclass: entry.subclassId,
    allocatedStats: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
    passives: [],
    curses: [],
  };
  const flags: GameFlags = {
    talkedNpcs: [], completedQuests: [], pactsSigned: [], triggeredTraps: [],
    defeatedEnemies: [], treasureLooted: false, kingDefeated: true,
    betrayalResolved: false, bonusHp: 0, bonusAtk: 0, bonusDef: 0,
    gold: 0, potions: 0, items: [],
  };
  return buildRacialEnding(character, flags);
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStartCreation, onQuickStart }) => {
  const [showEndings, setShowEndings] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [selectedEnding, setSelectedEnding] = useState<EndingArchiveEntry | null>(null);
  const [endingEntries] = useState(() => readEndingArchive());
  const [imgError, setImgError] = useState(false);
  const [muted, setMuted] = useState<boolean>(isSoundMuted());

  const selectedDetail = useMemo(
    () => (selectedEnding ? rebuildArchiveEnding(selectedEnding) : null),
    [selectedEnding],
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (showAdmin) {
        if (e.key === 'Escape') setShowAdmin(false);
        return;
      }
      if (showEndings) {
        if (selectedEnding) {
          if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.key === 'Backspace') {
            e.preventDefault();
            setSelectedEnding(null);
          }
          return;
        }
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          setSelectedEnding(null);
          setShowEndings(false);
        }
        const num = digitFromKey(e.key);
        if (num >= 1 && num <= Math.min(endingEntries.length, 9)) {
          e.preventDefault();
          setSelectedEnding(endingEntries[num - 1]);
        }
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        const next = !muted;
        setSoundMuted(next);
        setMuted(next);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStartCreation();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        onQuickStart();
      } else if ((e.key === 'f' || e.key === 'F') && endingEntries.length > 0) {
        e.preventDefault();
        setShowEndings(true);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStartCreation, onQuickStart, showEndings, selectedEnding, endingEntries, showAdmin, muted]);

  return (
    <main className="title-shell relative min-h-screen w-full overflow-hidden bg-[#0D0E12] text-[#F2EDE4] flex flex-col justify-between">
      {/* Painted Key-Art Backdrop */}
      <img
        src="/src/assets/images/title_bg_ink.jpg"
        alt="Château et village de Valombre au crépuscule"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-85"
      />
      {/* Left-third negative-space contrast scrim */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0D0E12] via-[#0D0E12]/80 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#0D0E12] via-transparent to-[#0D0E12]/40"
        aria-hidden="true"
      />

      {/* Bouton son flottant */}
      <button
        type="button"
        onClick={() => {
          const next = !muted;
          setSoundMuted(next);
          setMuted(next);
        }}
        aria-label={muted ? 'Activer le son' : 'Couper le son'}
        className="title-sound absolute top-5 right-6 z-20 px-3.5 py-1.5 rounded-lg border border-[#F2EDE4]/25 bg-[#0D0E12]/70 text-sm text-[#D1C9BA] hover:text-[#F2EDE4] hover:border-[#D4A853]/60 transition-colors cursor-pointer"
      >
        {muted ? 'Son : Off' : 'Son : On'}{' '}
        <kbd className="ml-1 px-1 py-0.5 rounded bg-[#0D0E12] border border-[#F2EDE4]/25 text-[10px] font-mono-num">
          M
        </kbd>
      </button>

      {/* Main Left-Third Lockup */}
      <section className="title-section relative z-10 flex-1 flex items-center px-8 md:px-16 lg:px-24 max-w-4xl">
        <div className="title-lockup space-y-7 max-w-xl">
          {/* Bespoke Inline SVG Title Emblem */}
          <div className="flex items-center gap-4">
            <svg
              viewBox="0 0 64 64"
              className="title-emblem w-14 h-14 text-[#D4A853] shrink-0"
              aria-hidden="true"
            >
              <polygon
                points="32,4 58,19 58,45 32,60 6,45 6,19"
                fill="rgba(212,168,83,0.10)"
                stroke="currentColor"
                strokeWidth="2"
              />
              <polygon
                points="32,10 50,24 44,46 20,46 14,24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                opacity="0.7"
              />
              <path
                d="M21 37l4-10 7 5 7-5 4 10z"
                fill="currentColor"
              />
            </svg>
            <p className="title-kicker text-sm tracking-[0.18em] text-[#D4A853] uppercase font-medium">
              Jeu de Rôle · Règles D20
            </p>
          </div>

          <h1 className="title-heading font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F2EDE4] leading-[1.08] text-balance">
            Chroniques de Valombre
            <span className="title-version ml-3 align-middle text-sm sm:text-base font-medium tracking-widest text-[#D4A853] border border-[#D4A853]/50 rounded-md px-2 py-1">
              v1.0
            </span>
          </h1>

          <p className="title-intro text-base sm:text-lg text-[#D1C9BA] leading-relaxed max-w-lg">
            Forgez un héros unique, traversez les terres du village jusqu’à la grotte du trésor,
            survivez aux pièges et renversez le Roi Aldéric IV pour conquérir le trône.
          </p>

          <div className="flex flex-col items-start gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                data-start="true"
                onClick={onStartCreation}
                className="title-button px-7 py-3.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-base tracking-wide hover:bg-[#E2BC6E] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853] whitespace-nowrap cursor-pointer"
              >
                Créer mon Héros
              </button>
              <button
                type="button"
                onClick={onQuickStart}
                className="title-button px-5 py-3.5 rounded-lg border border-[#F2EDE4]/25 bg-[#171920]/80 text-[#F2EDE4] font-medium text-sm hover:border-[#D4A853]/70 hover:text-[#D4A853] transition-colors whitespace-nowrap cursor-pointer"
              >
                Partie rapide (aléatoire)
              </button>
            </div>
            {endingEntries.length > 0 && (
              <button
                type="button"
                onClick={() => setShowEndings(true)}
                className="px-5 py-3.5 rounded-lg border border-[#D4A853]/45 bg-[#241E13]/85 text-[#F3D285] font-medium text-sm hover:border-[#D4A853] hover:bg-[#302617] transition-colors whitespace-nowrap cursor-pointer"
              >
                Fins obtenues · {endingEntries.length}/{TOTAL_ENDING_COUNT}
              </button>
            )}
            {ADMIN_ENABLED && (
              <button
                type="button"
                onClick={() => setShowAdmin(true)}
                className="px-4 py-2 rounded-lg border border-[#7BC97B]/40 bg-[#162016]/85 text-[#7BC97B] font-medium text-xs hover:border-[#7BC97B] transition-colors whitespace-nowrap cursor-pointer"
              >
                🛠 Mode Admin · Dialogues
              </button>
            )}
          </div>
        </div>
      </section>

      {showEndings && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fins obtenues"
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-2xl max-h-[82vh] overflow-hidden rounded-2xl bg-[#15171E] border border-[#D4A853]/45 shadow-2xl flex flex-col">
            <div className="px-6 py-5 border-b border-[#F2EDE4]/10 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#D4A853] font-semibold">
                  Chroniques de Valombre
                </p>
                <h2 className="font-display text-2xl font-bold text-[#F2EDE4] mt-1">
                  Fins obtenues · {endingEntries.length}/{TOTAL_ENDING_COUNT}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedEnding(null);
                  setShowEndings(false);
                }}
                className="px-3 py-1.5 rounded-lg border border-[#F2EDE4]/20 text-sm text-[#D1C9BA] hover:text-[#F2EDE4] cursor-pointer"
              >
                Fermer
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-4">
              {selectedEnding && selectedDetail ? (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setSelectedEnding(null)}
                    className="px-3 py-1.5 rounded-lg border border-[#F2EDE4]/20 text-xs text-[#D1C9BA] hover:text-[#F2EDE4] cursor-pointer"
                  >
                    ← Retour à la liste
                  </button>
                  <p className="text-xs tracking-[0.14em] uppercase text-[#E5989B] font-semibold">
                    {selectedDetail.badgeLabel}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#F2EDE4] leading-snug">
                    {selectedDetail.title}
                  </h3>
                  <p className="text-xs text-[#A59D8E] -mt-2">
                    {selectedDetail.subtitle} · Obtenue le{' '}
                    {new Date(selectedEnding.unlockedAt).toLocaleDateString('fr-FR')}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                    <div className="sm:col-span-5">
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#D4A853]/40 bg-[#101218]">
                        {!imgError ? (
                          <img
                            src={selectedDetail.imageUrl}
                            alt={`Illustration de fin : ${selectedDetail.title}`}
                            referrerPolicy="no-referrer"
                            onError={() => setImgError(true)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center text-xs text-[#A59D8E]">
                            <span className="font-display text-sm text-[#D4A853] mb-1">
                              Chronique Illustrée
                            </span>
                            <span>{selectedDetail.calamityTitle}</span>
                          </div>
                        )}
                        <CalamityOverlay effectType={selectedDetail.effectType} />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D0E12]/90 via-[#0D0E12]/40 to-transparent px-3 py-2">
                          <span className="text-[11px] font-semibold tracking-wide text-[#F3D285]">
                            {selectedDetail.calamityTitle}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="sm:col-span-7 space-y-3 text-sm text-[#E4DDD0] leading-relaxed">
                      {selectedDetail.epilogue.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                      {selectedDetail.betrayalNote && (
                        <p className="text-xs text-[#D4A853] pt-1 border-t border-[#F2EDE4]/10">
                          {selectedDetail.betrayalNote}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-[#F2EDE4]/10">
                  {endingEntries.map((entry, idx) => {
                    const details = describeEndingArchiveEntry(entry);
                    return (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setImgError(false);
                            setSelectedEnding(entry);
                          }}
                          className="w-full py-3.5 flex items-start justify-between gap-4 text-left hover:bg-[#F2EDE4]/5 rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
                        >
                          <div>
                            <h3 className="font-display text-base font-semibold text-[#F2EDE4]">
                              {idx < 9 && (
                                <kbd className="inline-block mr-2 px-1.5 py-0.5 rounded bg-[#0D0E12] border border-[#F2EDE4]/20 text-[10px] font-mono-num text-[#D4A853]">
                                  {idx + 1}
                                </kbd>
                              )}
                              {details.raceLabel} · {details.subclassName}
                            </h3>
                            <p className="text-sm text-[#D4A853] mt-0.5">{details.calamityTitle}</p>
                          </div>
                          <span className="text-xs text-[#A59D8E] whitespace-nowrap pt-1">
                            {new Date(entry.unlockedAt).toLocaleDateString('fr-FR')}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {showAdmin && ADMIN_ENABLED && <AdminPanel onClose={() => setShowAdmin(false)} />}

      {/* Flat Control Hint Footer */}
      <footer className="title-footer relative z-10 px-8 md:px-16 lg:px-24 pb-6 pt-2 flex items-center justify-between gap-6">
        <p className="title-help text-xs sm:text-sm text-[#A59D8E] tracking-wide">
          Entrée Créer un héros · R Partie rapide (aléatoire) · F Fins obtenues · M Son · En jeu : ← → Déplacer · Espace Interagir · Échap Pause
        </p>
        <div className="flex items-center gap-4 shrink-0">
          <a
            href="https://github.com/trigorstudio/valombre"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub · Chroniques de Valombre"
            className="text-[#A59D8E] hover:text-[#E8C15A] transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .1-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.63-5.49 5.92.43.38.82 1.11.82 2.24v3.32c0 .32.21.7.82.58A12 12 0 0 0 12 .3z" />
            </svg>
          </a>
          <a
            href="https://x.com/Trigor_Studio"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X / Twitter · Trigor Studio"
            className="text-[#A59D8E] hover:text-[#E8C15A] transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93zm-1.29 19.5h2.04L6.48 3.24H4.3l13.31 17.41z" />
            </svg>
          </a>
          <a
            href="https://www.youtube.com/@Trigor_Studio"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube · Trigor Studio"
            className="text-[#A59D8E] hover:text-[#E8C15A] transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
              <path d="M23.5 6.2a3 3 0 0 0-2.12-2.12C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.53A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.12 2.12c1.88.53 9.38.53 9.38.53s7.5 0 9.38-.53a3 3 0 0 0 2.12-2.12A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4l6.27 3.6-6.27 3.6z" />
            </svg>
          </a>
        </div>
      </footer>
    </main>
  );
};
