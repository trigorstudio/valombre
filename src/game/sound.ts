import type { RollOutcomeTier } from './types';

export type MusicMode = 'none' | 'title' | 'exploration' | 'battle';

const TITLE_TRACK_URL = '/assets/aistudio/titlescreen.mp3';
const EXPLORATION_TRACK_URL = '/assets/aistudio/exploration_6657e11e.mp3';
const BATTLE_TRACK_URL = '/assets/aistudio/battle_b0a551a1.mp3';

let audioCtx: AudioContext | null = null;
let muted = false;
let currentMusicMode: MusicMode = 'none';
let titleAudio: HTMLAudioElement | null = null;
let explorationAudio: HTMLAudioElement | null = null;
let battleAudio: HTMLAudioElement | null = null;
let unlockListenerAttached = false;

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function ensureMusicElements() {
  if (typeof window === 'undefined') return;
  if (!titleAudio) {
    titleAudio = new Audio(TITLE_TRACK_URL);
    titleAudio.loop = true;
    titleAudio.preload = 'auto';
    titleAudio.volume = 0.3;
  }
  if (!explorationAudio) {
    explorationAudio = new Audio(EXPLORATION_TRACK_URL);
    explorationAudio.loop = true;
    explorationAudio.preload = 'auto';
    explorationAudio.volume = 0.32;
  }
  if (!battleAudio) {
    battleAudio = new Audio(BATTLE_TRACK_URL);
    battleAudio.loop = true;
    battleAudio.preload = 'auto';
    battleAudio.volume = 0.36;
  }
}

function syncMusicPlayback() {
  if (typeof window === 'undefined') return;
  ensureMusicElements();
  if (!titleAudio || !explorationAudio || !battleAudio) return;

  if (muted || currentMusicMode === 'none') {
    titleAudio.pause();
    explorationAudio.pause();
    battleAudio.pause();
    return;
  }

  if (currentMusicMode === 'title') {
    // même piste titre <-> game over : elle continue sans redémarrer
    explorationAudio.pause();
    battleAudio.pause();
    if (titleAudio.paused) {
      titleAudio.play().catch(() => {
        // Will retry automatically on first user gesture via unlockAudio
      });
    }
  } else if (currentMusicMode === 'exploration') {
    titleAudio.pause();
    if (!battleAudio.paused) {
      battleAudio.pause();
    }
    explorationAudio.muted = false;
    if (explorationAudio.paused) {
      explorationAudio.play().catch(() => {
        // Will retry automatically on first user gesture via unlockAudio
      });
    }
  } else if (currentMusicMode === 'battle') {
    titleAudio.pause();
    explorationAudio.pause();
    battleAudio.muted = false;
    // reprendre là où la piste s'était arrêtée : pas de redémarrage après pause/mute
    if (battleAudio.paused) {
      battleAudio.play().catch(() => {
        // Will retry automatically on first user gesture via unlockAudio
      });
    }
  }
}

export function initAudioUnlock() {
  if (typeof window === 'undefined' || unlockListenerAttached) return;
  unlockListenerAttached = true;

  const unlock = () => {
    getCtx();
    syncMusicPlayback();
  };

  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

export function setMusicMode(mode: MusicMode) {
  if (currentMusicMode === mode) return;
  currentMusicMode = mode;
  syncMusicPlayback();
}

export function getMusicMode(): MusicMode {
  return currentMusicMode;
}

export function setSoundMuted(nextMuted: boolean) {
  muted = nextMuted;
  syncMusicPlayback();
}

export function isSoundMuted(): boolean {
  return muted;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.08,
  delay = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors in headless environments
  }
}

function playNoiseBurst(
  duration: number,
  filterFreq: number,
  filterType: BiquadFilterType = 'bandpass',
  gainPeak = 0.08,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + delay);
    filter.Q.setValueAtTime(1.4, ctx.currentTime + delay);

    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors in headless environments
  }
}

export function playDiceRollSound() {
  playNoiseBurst(0.06, 1100, 'bandpass', 0.06, 0);
  playTone(210, 0.05, 'triangle', 0.05, 0, 140);
  playNoiseBurst(0.05, 1400, 'bandpass', 0.05, 0.07);
  playTone(280, 0.05, 'triangle', 0.05, 0.07, 190);
}

export function playDiceTickSound(step: number) {
  const basePitch = 240 + (step % 4) * 45;
  playNoiseBurst(0.028, 1600, 'highpass', 0.035, 0);
  playTone(basePitch, 0.035, 'triangle', 0.04, 0, basePitch * 0.72);
}

export function playDiceSettleSound(tier: RollOutcomeTier) {
  if (tier === 'crit_success') {
    playNoiseBurst(0.06, 1800, 'highpass', 0.05, 0);
    playTone(523.25, 0.14, 'triangle', 0.09, 0);
    playTone(659.25, 0.14, 'triangle', 0.09, 0.07);
    playTone(783.99, 0.18, 'triangle', 0.1, 0.14);
    playTone(1046.5, 0.34, 'sine', 0.11, 0.21);
    return;
  }
  if (tier === 'crit_fail') {
    playNoiseBurst(0.12, 500, 'lowpass', 0.08, 0);
    playTone(220, 0.18, 'sawtooth', 0.09, 0, 175);
    playTone(165, 0.28, 'sawtooth', 0.09, 0.15, 95);
    return;
  }
  if (tier === 'success') {
    playTone(440, 0.12, 'triangle', 0.08, 0);
    playTone(659.25, 0.2, 'sine', 0.08, 0.08);
    return;
  }
  playTone(240, 0.12, 'triangle', 0.07, 0, 180);
  playTone(170, 0.18, 'sawtooth', 0.06, 0.08, 130);
}

export function playCombatStartSound() {
  // Sword unsheathe shimmer + low war drum hit
  playNoiseBurst(0.18, 2800, 'highpass', 0.07, 0);
  playTone(110, 0.26, 'sine', 0.12, 0, 55);
  playTone(440, 0.16, 'triangle', 0.07, 0.04, 660);
}

export function playCombatHitSound(opts: {
  actor: 'player' | 'enemy';
  isCrit?: boolean;
  isSpecial?: boolean;
  hasHeal?: boolean;
}) {
  const { actor, isCrit, isSpecial, hasHeal } = opts;

  if (isSpecial) {
    // Arcane / martial special surge
    playNoiseBurst(0.16, actor === 'player' ? 1700 : 950, 'bandpass', 0.09, 0);
    playTone(actor === 'player' ? 320 : 210, 0.16, 'sawtooth', 0.08, 0, actor === 'player' ? 540 : 120);
  } else {
    // Crisp weapon slash + body thud
    playNoiseBurst(0.09, actor === 'player' ? 2100 : 1300, 'bandpass', 0.08, 0);
    playTone(actor === 'player' ? 190 : 145, 0.12, 'triangle', 0.09, 0.01, 70);
  }

  if (isCrit) {
    playNoiseBurst(0.14, 3200, 'highpass', 0.09, 0.02);
    playTone(580, 0.18, 'triangle', 0.1, 0.04, 780);
    playTone(105, 0.22, 'sawtooth', 0.1, 0, 55);
  }

  if (hasHeal) {
    playTone(587.33, 0.14, 'sine', 0.06, 0.09);
    playTone(880, 0.2, 'sine', 0.07, 0.17);
  }
}

export function playCombatDodgeSound() {
  playNoiseBurst(0.11, 2400, 'bandpass', 0.06, 0);
  playTone(340, 0.09, 'sine', 0.04, 0, 520);
}

export function playHitSound(isCrit = false) {
  playCombatHitSound({ actor: 'player', isCrit });
}

export function playTrapSound(success: boolean) {
  if (success) {
    playTone(520, 0.1, 'sine', 0.06, 0);
    playTone(680, 0.14, 'sine', 0.06, 0.08);
  } else {
    playNoiseBurst(0.15, 700, 'lowpass', 0.09, 0);
    playTone(140, 0.22, 'sawtooth', 0.09, 0);
    playTone(110, 0.24, 'square', 0.07, 0.08);
  }
}

export function playVictorySound() {
  playTone(392, 0.15, 'triangle', 0.09, 0);
  playTone(493.88, 0.15, 'triangle', 0.09, 0.11);
  playTone(587.33, 0.22, 'triangle', 0.1, 0.22);
  playTone(783.99, 0.4, 'triangle', 0.11, 0.34);
}

export function playHealSound() {
  playTone(523.25, 0.12, 'sine', 0.08, 0);
  playTone(659.25, 0.14, 'sine', 0.08, 0.07);
  playTone(783.99, 0.22, 'triangle', 0.09, 0.14);
}

export function playDefeatSound() {
  playNoiseBurst(0.16, 420, 'lowpass', 0.08, 0);
  playTone(260, 0.2, 'sawtooth', 0.08, 0);
  playTone(220, 0.22, 'sawtooth', 0.08, 0.18);
  playTone(174, 0.4, 'sawtooth', 0.09, 0.36, 110);
}
