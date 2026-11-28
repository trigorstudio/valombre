import React, { useEffect, useState } from 'react';
import {
  TOTAL_ENDING_COUNT,
  describeEndingArchiveEntry,
  readEndingArchive,
} from '../game/data/endingsData';

interface TitleScreenProps {
  onStartCreation: () => void;
  onQuickStart: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStartCreation, onQuickStart }) => {
  const [showEndings, setShowEndings] = useState(false);
  const [endingEntries] = useState(() => readEndingArchive());

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (showEndings) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          setShowEndings(false);
        }
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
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
  }, [onStartCreation, onQuickStart, showEndings, endingEntries.length]);

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#0D0E12] text-[#F2EDE4] flex flex-col justify-between">
      {/* Painted Key-Art Backdrop */}
      <img
        src="/src/assets/images/title_bg_1795897664463.jpg"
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

      {/* Main Left-Third Lockup */}
      <section className="relative z-10 flex-1 flex items-center px-8 md:px-16 lg:px-24 max-w-4xl">
        <div className="space-y-7 max-w-xl">
          {/* Bespoke Inline SVG Title Emblem */}
          <div className="flex items-center gap-4">
            <svg
              viewBox="0 0 64 64"
              className="w-14 h-14 text-[#D4A853] shrink-0"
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
            <p className="text-sm tracking-[0.18em] text-[#D4A853] uppercase font-medium">
              Jeu de Rôle · Règles D20
            </p>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F2EDE4] leading-[1.08] text-balance">
            Chroniques de Valombre
          </h1>

          <p className="text-base sm:text-lg text-[#D1C9BA] leading-relaxed max-w-lg">
            Forgez un héros unique, traversez les terres du village jusqu’à la grotte du trésor,
            survivez aux pièges et renversez le Roi Aldéric IV pour conquérir le trône.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              data-start="true"
              onClick={onStartCreation}
              className="px-7 py-3.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-base tracking-wide hover:bg-[#E2BC6E] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853] whitespace-nowrap cursor-pointer"
            >
              Créer mon Héros
            </button>
            <button
              type="button"
              onClick={onQuickStart}
              className="px-5 py-3.5 rounded-lg border border-[#F2EDE4]/25 bg-[#171920]/80 text-[#F2EDE4] font-medium text-sm hover:border-[#D4A853]/70 hover:text-[#D4A853] transition-colors whitespace-nowrap cursor-pointer"
            >
              Partie rapide
            </button>
            {endingEntries.length > 0 && (
              <button
                type="button"
                onClick={() => setShowEndings(true)}
                className="px-5 py-3.5 rounded-lg border border-[#D4A853]/45 bg-[#241E13]/85 text-[#F3D285] font-medium text-sm hover:border-[#D4A853] hover:bg-[#302617] transition-colors whitespace-nowrap cursor-pointer"
              >
                Fins obtenues · {endingEntries.length}/{TOTAL_ENDING_COUNT}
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
                onClick={() => setShowEndings(false)}
                className="px-3 py-1.5 rounded-lg border border-[#F2EDE4]/20 text-sm text-[#D1C9BA] hover:text-[#F2EDE4] cursor-pointer"
              >
                Fermer
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-4">
              <ul className="divide-y divide-[#F2EDE4]/10">
                {endingEntries.map((entry) => {
                  const details = describeEndingArchiveEntry(entry);
                  return (
                    <li key={entry.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-base font-semibold text-[#F2EDE4]">
                          {details.raceLabel} · {details.subclassName}
                        </h3>
                        <p className="text-sm text-[#D4A853] mt-0.5">{details.calamityTitle}</p>
                      </div>
                      <span className="text-xs text-[#A59D8E] whitespace-nowrap pt-1">
                        {new Date(entry.unlockedAt).toLocaleDateString('fr-FR')}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Flat Control Hint Footer */}
      <footer className="relative z-10 px-8 md:px-16 lg:px-24 pb-6 pt-2">
        <p className="text-xs sm:text-sm text-[#A59D8E] tracking-wide">
          Entrée Créer un héros · R Partie rapide · F Fins obtenues · En jeu : ← → Déplacer · Espace Interagir · Échap Pause
        </p>
      </footer>
    </main>
  );
};
