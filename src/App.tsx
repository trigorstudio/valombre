import { useCallback, useEffect, useState } from 'react';
import { CharacterCreator } from './components/CharacterCreator';
import { EndingModal } from './components/EndingModal';
import { TitleScreen } from './components/TitleScreen';
import { WorldViewport } from './components/WorldViewport';
import { recordEndingArchive } from './game/data/endingsData';
import {
  computeDerivedStats,
  createInitialFlags,
  createPresetHero,
  createRandomHero,
} from './game/engine';
import { initAudioUnlock, setMusicMode } from './game/sound';
import { applyDialogueOverrides, getLocalOverrides, initDialogueOverrides } from './game/dialogueOverrides';
import type { CharacterBuild, GameFlags, GameScreenState } from './game/types';

// textes d'auteur édités en mode admin : appliqués avant le premier rendu
applyDialogueOverrides(getLocalOverrides());

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const autostart = shouldAutostart();
  const initialBuild = createPresetHero();
  const initialDerived = computeDerivedStats(initialBuild);

  const [screenState, setScreenState] = useState<GameScreenState>(
    autostart ? 'playing' : 'title'
  );
  const [character, setCharacter] = useState<CharacterBuild>(initialBuild);
  const [flags, setFlags] = useState<GameFlags>(() => createInitialFlags(initialBuild));
  const [currentHp, setCurrentHp] = useState<number>(initialDerived.maxHp);
  const [endingOutcome, setEndingOutcome] = useState<'victory' | 'defeat'>('victory');
  const [defeatReason, setDefeatReason] = useState<string>('');

  const [, setOverrideTick] = useState(0);
  useEffect(() => {
    initAudioUnlock();
    // public/dialogue-overrides.json (textes d'auteur exportés du mode admin) : applique + re-render
    initDialogueOverrides(() => setOverrideTick((t) => t + 1));
  }, []);

  useEffect(() => {
    document.body.dataset.state = screenState;
    if (screenState === 'title' || screenState === 'creation' || screenState === 'gameover') {
      setMusicMode('title');
    } else if (screenState !== 'playing' && screenState !== 'paused') {
      setMusicMode('none');
    }
  }, [screenState]);

  const startAdventureWithBuild = useCallback((build: CharacterBuild) => {
    const nextFlags = createInitialFlags(build);
    const derived = computeDerivedStats(build, nextFlags);
    setCharacter(build);
    setFlags(nextFlags);
    setCurrentHp(derived.maxHp);
    setDefeatReason('');
    setScreenState('playing');
  }, []);

  const handleStartCreation = useCallback(() => {
    setScreenState('creation');
  }, []);

  const handleQuickStart = useCallback(() => {
    startAdventureWithBuild(createRandomHero());
  }, [startAdventureWithBuild]);

  const handleVictory = useCallback(() => {
    recordEndingArchive(character);
    setEndingOutcome('victory');
    setScreenState('gameover');
  }, [character]);

  const handleDefeat = useCallback((reason: string) => {
    setDefeatReason(reason);
    setEndingOutcome('defeat');
    setScreenState('gameover');
  }, []);

  if (screenState === 'title') {
    return (
      <TitleScreen
        onStartCreation={handleStartCreation}
        onQuickStart={handleQuickStart}
      />
    );
  }

  if (screenState === 'creation') {
    return (
      <CharacterCreator
        onConfirm={startAdventureWithBuild}
        onCancel={() => setScreenState('title')}
      />
    );
  }

  if (screenState === 'gameover') {
    return (
      <EndingModal
        outcome={endingOutcome}
        character={character}
        flags={flags}
        defeatReason={defeatReason}
        onRestart={() => setScreenState('creation')}
        onQuickStart={handleQuickStart}
        onReturnTitle={() => setScreenState('title')}
      />
    );
  }

  return (
    <WorldViewport
      character={character}
      flags={flags}
      currentHp={currentHp}
      isPaused={screenState === 'paused'}
      onUpdateFlags={setFlags}
      onUpdateHp={setCurrentHp}
      onTogglePause={() =>
        setScreenState((prev) => (prev === 'paused' ? 'playing' : 'paused'))
      }
      onVictory={handleVictory}
      onDefeat={handleDefeat}
      onRestart={() => setScreenState('creation')}
    />
  );
}
