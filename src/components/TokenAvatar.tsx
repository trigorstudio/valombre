import React from 'react';
import type { ClassId, RaceId } from '../game/types';

interface TokenAvatarProps {
  label: string;
  color: string;
  accent?: string;
  race?: RaceId;
  charClass?: ClassId;
  kind?: 'player' | 'npc' | 'mob' | 'boss' | 'chest';
  size?: 'sm' | 'md' | 'lg';
  hitFlash?: boolean;
  crowned?: boolean;
}

function renderSilhouette(
  race?: RaceId,
  charClass?: ClassId,
  kind?: 'player' | 'npc' | 'mob' | 'boss' | 'chest'
) {
  if (kind === 'chest') {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="6" y="10" width="16" height="11" rx="2" fill="rgba(212,168,83,0.22)" />
        <path d="M6 14h16" />
        <path d="M9 10V8a5 5 0 0 1 10 0v2" />
        <circle cx="14" cy="15.5" r="1.4" fill="currentColor" />
      </g>
    );
  }

  if (kind === 'mob') {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 9l3.5 2.5h7L21 9l-1 8.5c-.4 2.5-2.8 4-6 4s-5.6-1.5-6-4z" fill="rgba(201,74,74,0.2)" />
        <circle cx="11.2" cy="14.5" r="1.1" fill="currentColor" />
        <circle cx="16.8" cy="14.5" r="1.1" fill="currentColor" />
        <path d="M11.5 18l2.5-1 2.5 1" />
      </g>
    );
  }

  if (kind === 'boss') {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 11l2.5-5 4.5 3.5L18.5 6 21 11v9H7z" fill="rgba(212,168,83,0.18)" />
        <circle cx="11.5" cy="14" r="1" fill="currentColor" />
        <circle cx="16.5" cy="14" r="1" fill="currentColor" />
        <path d="M10 18h8" />
      </g>
    );
  }

  if (race === 'squelette') {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 14a5 5 0 1 1 10 0c0 2-1 3.3-2 4v2.5h-6V18c-1-.7-2-2-2-4z" fill="rgba(242,237,228,0.12)" />
        <circle cx="11.8" cy="13.5" r="1.2" fill="currentColor" />
        <circle cx="16.2" cy="13.5" r="1.2" fill="currentColor" />
        <path d="M12.5 18.5v2M15.5 18.5v2" />
      </g>
    );
  }

  if (race === 'elfe') {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 12l3.5-1.5M22 12l-3.5-1.5" />
        <circle cx="14" cy="11.5" r="4" fill="rgba(242,237,228,0.12)" />
        <path d="M8.5 21.5c.8-3.2 2.8-4.5 5.5-4.5s4.7 1.3 5.5 4.5" />
      </g>
    );
  }

  if (race === 'orc') {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="14" cy="11.5" r="4.3" fill="rgba(242,237,228,0.12)" />
        <path d="M11 14.5l-.8-2M17 14.5l.8-2" />
        <path d="M7.5 21.5c1-3.4 3.4-4.8 6.5-4.8s5.5 1.4 6.5 4.8" />
      </g>
    );
  }

  if (race === 'nain') {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="14" cy="10.5" r="3.8" fill="rgba(242,237,228,0.12)" />
        <path d="M9.5 13c0 4.5 2 7 4.5 7s4.5-2.5 4.5-7" />
        <path d="M8 21.5c1-2.5 3.2-3.5 6-3.5s5 1 6 3.5" />
      </g>
    );
  }

  // Default / Humain + subtle class cue
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="14" cy="11" r="4" fill="rgba(242,237,228,0.12)" />
      <path d="M8 21.5c.9-3.3 3-4.6 6-4.6s5.1 1.3 6 4.6" />
      {charClass === 'magicien' && <path d="M10 7.5L14 3l4 4.5" />}
      {charClass === 'guerrier' && <path d="M21 7v11" />}
    </g>
  );
}

export const TokenAvatar: React.FC<TokenAvatarProps> = ({
  label,
  color,
  accent = '#D4A853',
  race,
  charClass,
  kind = 'npc',
  size = 'md',
  hitFlash = false,
  crowned = false,
}) => {
  const sizeClasses =
    size === 'lg'
      ? 'w-20 h-20 text-base'
      : size === 'sm'
      ? 'w-11 h-11 text-xs'
      : 'w-14 h-14 text-sm';

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full select-none transition-transform duration-150 ${sizeClasses} ${
        hitFlash ? 'scale-110 brightness-150' : ''
      }`}
      style={{
        background: `radial-gradient(circle at 35% 30%, ${color}, #111319 88%)`,
        boxShadow: `0 0 0 2px ${accent}, 0 8px 20px rgba(0,0,0,0.65)`,
      }}
      aria-label={label}
    >
      <svg viewBox="0 0 28 28" className="w-3/4 h-3/4 text-[#F2EDE4]" aria-hidden="true">
        {renderSilhouette(race, charClass, kind)}
      </svg>
      {crowned && (
        <span
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-[#D4A853]"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 16" className="w-5 h-3.5 fill-[#D4A853] drop-shadow">
            <path d="M2 14L0 3l7 5 5-7 5 7 7-5-2 11z" />
          </svg>
        </span>
      )}
    </div>
  );
};
