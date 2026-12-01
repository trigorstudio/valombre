import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { playDiceSettleSound, playDiceTickSound } from '../game/sound';
import { burst, floatText, goldBurst, shake } from '../game/fx';
import type { D20RollResult } from '../game/types';

interface D20RollCardProps {
  roll: D20RollResult;
  onSettled?: () => void;
}

export const D20RollCard: React.FC<D20RollCardProps> = ({ roll, onSettled }) => {
  const prefersReducedMotion = useReducedMotion();
  const [settled, setSettled] = useState<boolean>(false);
  const [displayFace, setDisplayFace] = useState<number>(((roll.raw + 7) % 20) + 1);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSettled(false);
    let step = 0;
    const totalSteps = 11;
    const interval = window.setInterval(() => {
      step += 1;
      if (step >= totalSteps) {
        window.clearInterval(interval);
        setDisplayFace(roll.raw);
        setSettled(true);
        playDiceSettleSound(roll.tier);
        const el = cardRef.current;
        if (el && !prefersReducedMotion) {
          if (roll.tier === 'crit_success') {
            burst(el, 'gold', 1.5);
            goldBurst(el);
            floatText(el, 'CRITIQUE !', '#FFD860', true);
          } else if (roll.tier === 'crit_fail') {
            burst(el, 'blood', 1.4);
            burst(el, 'shadow', 1.1);
            shake(el, 10);
            floatText(el, 'ÉCHEC CRITIQUE !', '#F08080', true);
          } else if (roll.tier === 'success') {
            burst(el, 'heal', 0.8);
          } else {
            burst(el, 'blood', 0.7);
            shake(el, 5);
          }
        }
        onSettled?.();
      } else {
        playDiceTickSound(step);
        setDisplayFace(((roll.raw + step * 7) % 20) + 1);
      }
    }, 70);

    return () => window.clearInterval(interval);
  }, [roll, onSettled]);

  const tierLabel = !settled
    ? 'LANCER DU D20 EN COURS…'
    : roll.tier === 'crit_success'
    ? 'RÉUSSITE CRITIQUE (20)'
    : roll.tier === 'crit_fail'
    ? 'ÉCHEC CRITIQUE (1)'
    : roll.tier === 'success'
    ? 'RÉUSSITE'
    : 'ÉCHEC';

  const tierColors = !settled
    ? 'border-[#D4A853]/50 bg-[#171922] text-[#D4A853]'
    : roll.tier === 'crit_success'
    ? 'border-[#D4A853] bg-[#292212] text-[#F6D37A]'
    : roll.tier === 'crit_fail'
    ? 'border-[#C94A4A] bg-[#2D1416] text-[#F59898]'
    : roll.tier === 'success'
    ? 'border-[#3A9D6B] bg-[#14261E] text-[#7BE3B0]'
    : 'border-[#C94A4A]/60 bg-[#231518] text-[#E5A0A0]';

  const modSigned = roll.modifier >= 0 ? `+${roll.modifier}` : `${roll.modifier}`;
  const penaltyText = roll.penalty > 0 ? ` - ${roll.penalty} poisse` : '';

  return (
    <div
      ref={cardRef}
      data-testid="d20-roll-card"
      data-settled={settled ? 'true' : 'false'}
      className={`d20-card p-4 rounded-xl border flex items-center gap-4 transition-colors duration-200 ${tierColors}`}
    >
      <motion.div
        key={`${roll.raw}-${settled ? 'landed' : 'rolling'}`}
        initial={
          prefersReducedMotion
            ? { opacity: 0.85 }
            : settled
            ? { scale: 1.28, rotate: 0 }
            : { scale: 0.9, rotate: 0 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1 }
            : settled
            ? { scale: 1, rotate: 0 }
            : {
                rotate: [0, 140, 260, 360],
                scale: [0.95, 1.12, 0.96, 1.08],
              }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.15 }
            : settled
            ? { duration: 0.28, ease: [0.16, 1, 0.3, 1] }
            : { duration: 0.77, repeat: Infinity, ease: 'linear' }
        }
        className="d20-die relative w-16 h-16 shrink-0 flex items-center justify-center"
      >
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow" aria-hidden="true">
          <polygon
            points="32,3 58,18 58,46 32,61 6,46 6,18"
            fill="rgba(13,14,18,0.72)"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <polygon
            points="32,10 51,43 13,43"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity="0.45"
          />
          <line x1="32" y1="3" x2="32" y2="10" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
          <line x1="58" y1="18" x2="51" y2="43" stroke="currentColor" strokeWidth="1.2" opacity="0.3" />
          <line x1="6" y1="18" x2="13" y2="43" stroke="currentColor" strokeWidth="1.2" opacity="0.3" />
        </svg>
        <span className="d20-face absolute font-mono-num text-xl font-bold tracking-tight">
          {displayFace}
        </span>
      </motion.div>

      <div className="space-y-0.5 min-w-0">
        <div className="text-sm font-bold tracking-wide">{tierLabel}</div>
        {settled ? (
          <div className="text-xs font-mono-num opacity-95">
            Dé {roll.raw} ({modSigned} mod.{penaltyText}) = Total {roll.total} contre DD {roll.dc}
          </div>
        ) : (
          <div className="text-xs font-mono-num opacity-80">
            Objectif : DD {roll.dc} ({modSigned} mod.{penaltyText})
          </div>
        )}
      </div>
    </div>
  );
};
