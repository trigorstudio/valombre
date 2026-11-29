import React, { useEffect, useState } from 'react';
import { buildRacialEnding } from '../game/data/endingsData';
import type { CharacterBuild, EndingEffectType, GameFlags } from '../game/types';
import { BustPortrait } from './BustPortrait';

interface EndingModalProps {
  outcome: 'victory' | 'defeat';
  character: CharacterBuild;
  flags: GameFlags;
  defeatReason?: string;
  onRestart: () => void;
  onQuickStart: () => void;
  onReturnTitle: () => void;
}

export const CalamityOverlay: React.FC<{ effectType: EndingEffectType }> = ({ effectType }) => {
  switch (effectType) {
    case 'storm':
      return (
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <rect width="400" height="300" fill="rgba(18, 28, 54, 0.28)" />
          {/* Rain streaks */}
          <g stroke="rgba(180, 215, 255, 0.55)" strokeWidth="1.5" strokeLinecap="round">
            <line x1="35" y1="15" x2="22" y2="62" />
            <line x1="95" y1="30" x2="80" y2="85" />
            <line x1="160" y1="10" x2="146" y2="65" />
            <line x1="230" y1="22" x2="216" y2="78" />
            <line x1="295" y1="12" x2="280" y2="70" />
            <line x1="360" y1="25" x2="346" y2="80" />
            <line x1="65" y1="115" x2="50" y2="175" />
            <line x1="140" y1="130" x2="125" y2="188" />
            <line x1="265" y1="125" x2="250" y2="185" />
            <line x1="335" y1="140" x2="322" y2="195" />
            <line x1="45" y1="210" x2="32" y2="265" />
            <line x1="190" y1="200" x2="176" y2="258" />
            <line x1="310" y1="215" x2="296" y2="270" />
          </g>
          {/* Violet/gold lightning bolts */}
          <polyline
            points="82,0 68,54 90,56 62,126"
            fill="none"
            stroke="#E0C3FC"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polyline
            points="318,0 298,48 322,52 288,134"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'fire':
      return (
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <rect width="400" height="300" fill="rgba(120, 32, 12, 0.25)" />
          <g fill="#FDBA74" opacity="0.8">
            <circle cx="52" cy="240" r="3" />
            <circle cx="110" cy="195" r="2.5" />
            <circle cx="170" cy="260" r="3.5" />
            <circle cx="245" cy="210" r="2.8" />
            <circle cx="315" cy="245" r="3.2" />
            <circle cx="360" cy="175" r="2.5" />
            <circle cx="88" cy="110" r="2" />
            <circle cx="285" cy="95" r="2.4" />
          </g>
          <path
            d="M0 300 Q60 250 110 290 T220 285 T330 290 T400 265 L400 300 Z"
            fill="rgba(234, 88, 12, 0.35)"
          />
        </svg>
      );
    case 'frost':
      return (
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <rect width="400" height="300" fill="rgba(147, 197, 253, 0.2)" />
          <g fill="#E0F2FE" opacity="0.85">
            <circle cx="44" cy="40" r="3" />
            <circle cx="120" cy="80" r="2.2" />
            <circle cx="195" cy="30" r="3.4" />
            <circle cx="270" cy="70" r="2.5" />
            <circle cx="348" cy="45" r="3" />
            <circle cx="75" cy="170" r="2.8" />
            <circle cx="165" cy="215" r="2.3" />
            <circle cx="290" cy="185" r="3.2" />
            <circle cx="360" cy="235" r="2.5" />
          </g>
        </svg>
      );
    case 'dark':
      return (
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <rect width="400" height="300" fill="rgba(6, 7, 14, 0.45)" />
          <circle cx="65" cy="52" r="2.5" fill="#C4B5FD" opacity="0.85" />
          <circle cx="76" cy="52" r="2.5" fill="#C4B5FD" opacity="0.85" />
          <circle cx="332" cy="74" r="2.2" fill="#F472B6" opacity="0.75" />
          <circle cx="342" cy="74" r="2.2" fill="#F472B6" opacity="0.75" />
        </svg>
      );
    case 'blood':
      return (
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <rect width="400" height="300" fill="rgba(127, 29, 29, 0.25)" />
          <g fill="#FCA5A5" opacity="0.5">
            <rect x="42" y="0" width="4" height="36" rx="2" />
            <rect x="148" y="0" width="3" height="26" rx="1.5" />
            <rect x="292" y="0" width="5" height="44" rx="2.5" />
            <rect x="358" y="0" width="3" height="30" rx="1.5" />
          </g>
        </svg>
      );
    case 'nature':
      return (
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M0 0 Q55 38 18 92 M400 0 Q340 42 380 96 M0 300 Q60 255 24 205"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="3"
            opacity="0.6"
          />
        </svg>
      );
    case 'light':
      return (
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <polygon points="200,0 70,300 330,300" fill="rgba(254, 240, 138, 0.22)" />
          <circle cx="200" cy="24" r="18" fill="rgba(254, 249, 195, 0.7)" />
        </svg>
      );
    case 'astral':
      return (
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <rect width="400" height="300" fill="rgba(49, 46, 129, 0.22)" />
          <g stroke="#C084FC" strokeWidth="1.5" fill="none" opacity="0.75">
            <circle cx="62" cy="48" r="14" />
            <circle cx="336" cy="56" r="18" />
            <line x1="62" y1="48" x2="140" y2="28" strokeDasharray="3 3" />
            <line x1="336" y1="56" x2="260" y2="34" strokeDasharray="3 3" />
          </g>
        </svg>
      );
    case 'iron':
    default:
      return (
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <g stroke="rgba(203, 213, 225, 0.4)" strokeWidth="4">
            <line x1="20" y1="0" x2="20" y2="300" />
            <line x1="380" y1="0" x2="380" y2="300" />
          </g>
        </svg>
      );
  }
};

export const EndingModal: React.FC<EndingModalProps> = ({
  outcome,
  character,
  flags,
  defeatReason,
  onRestart,
  onQuickStart,
  onReturnTitle,
}) => {
  const [imgError, setImgError] = useState(false);
  const ending = outcome === 'victory' ? buildRacialEnding(character, flags) : null;

  // Keyboard: Enter new hero, Escape/T title screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onRestart();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        onQuickStart();
      } else if (e.key === 'Escape' || e.key === 't' || e.key === 'T') {
        e.preventDefault();
        onReturnTitle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onRestart, onQuickStart, onReturnTitle]);

  return (
    <main className="min-h-screen w-full bg-[#0D0E12] text-[#F2EDE4] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl rounded-2xl bg-[#15171E] border border-[#D4A853]/50 shadow-2xl p-6 sm:p-7 space-y-5">
        <div className="flex items-center gap-4">
          <BustPortrait
            label={character.name}
            race={character.race}
            charClass={character.charClass}
            subclass={character.subclass}
            gender={character.gender}
            kind="player"
            size="lg"
            crowned={outcome === 'victory'}
          />
          <div className="space-y-1 min-w-0">
            {outcome === 'victory' && ending ? (
              <>
                <p className="text-xs tracking-[0.14em] uppercase text-[#E5989B] font-semibold">
                  {ending.badgeLabel}
                </p>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-[#F2EDE4] leading-snug">
                  {ending.title}
                </h1>
                <p className="text-xs sm:text-sm text-[#A59D8E]">{ending.subtitle}</p>
              </>
            ) : (
              <>
                <p className="text-xs tracking-[0.14em] uppercase text-[#C94A4A] font-semibold">
                  Fin Tragique
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2EDE4]">
                  {character.name} est tombé·e à Valombre
                </h1>
                <p className="text-sm text-[#A59D8E]">
                  {defeatReason || 'Vos blessures ont eu raison de votre quête du trône.'}
                </p>
              </>
            )}
          </div>
        </div>

        {outcome === 'victory' && ending && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 border-t border-[#F2EDE4]/10 pt-5 items-start">
            {/* Ending Illustration + Calamity Overlay */}
            <div className="md:col-span-5 space-y-2">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#D4A853]/40 bg-[#101218]">
                {!imgError ? (
                  <img
                    src={ending.imageUrl}
                    alt={`Illustration de fin : ${ending.title}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center text-xs text-[#A59D8E]">
                    <span className="font-display text-sm text-[#D4A853] mb-1">
                      Chronique Illustrée
                    </span>
                    <span>{ending.calamityTitle}</span>
                  </div>
                )}
                <CalamityOverlay effectType={ending.effectType} />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D0E12]/90 via-[#0D0E12]/40 to-transparent px-3 py-2">
                  <span className="text-[11px] font-semibold tracking-wide text-[#F3D285]">
                    {ending.calamityTitle}
                  </span>
                </div>
              </div>
            </div>

            {/* Tragicomic Epilogue */}
            <div className="md:col-span-7 space-y-3 text-sm sm:text-[15px] text-[#E4DDD0] leading-relaxed">
              {ending.epilogue.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              {ending.betrayalNote && (
                <p className="text-xs sm:text-sm text-[#D4A853] pt-1 border-t border-[#F2EDE4]/10">
                  {ending.betrayalNote}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Run Summary Metrics */}
        <div className="grid grid-cols-3 gap-4 border-t border-b border-[#F2EDE4]/10 py-3.5 text-center font-mono-num">
          <div>
            <div className="text-xs text-[#A59D8E]">Trésor Grotte</div>
            <div className="text-base font-bold text-[#F2EDE4]">
              {flags.treasureLooted ? 'Récupéré' : 'Manqué'}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#A59D8E]">Or Accumulé</div>
            <div className="text-base font-bold text-[#D4A853]">{flags.gold}</div>
          </div>
          <div>
            <div className="text-xs text-[#A59D8E]">Quêtes & Pactes</div>
            <div className="text-base font-bold text-[#F2EDE4]">
              {flags.completedQuests.length} · {flags.pactsSigned.length}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <span className="text-xs text-[#A59D8E] mr-auto">
            Entrée Nouveau héros · R Partie rapide · Échap Écran titre
          </span>
          <button
            type="button"
            onClick={onReturnTitle}
            className="px-5 py-2.5 rounded-lg border border-[#F2EDE4]/20 text-sm text-[#D1C9BA] hover:text-[#F2EDE4] cursor-pointer"
          >
            Écran titre
          </button>
          <button
            type="button"
            onClick={onQuickStart}
            className="px-5 py-2.5 rounded-lg border border-[#D4A853]/50 text-sm text-[#D4A853] hover:bg-[#D4A853]/10 cursor-pointer"
          >
            Partie rapide (aléatoire)
          </button>
          <button
            type="button"
            data-start="true"
            onClick={onRestart}
            className="px-6 py-2.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-sm hover:bg-[#E2BC6E] cursor-pointer"
          >
            Créer un nouveau héros
          </button>
        </div>
      </div>
    </main>
  );
};
