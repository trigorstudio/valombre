import { useCallback, useEffect, useRef, useState } from 'react';
import { CharacterCreator } from './components/CharacterCreator';
import { EndingModal } from './components/EndingModal';
import { LoadingScreen } from './components/LoadingScreen';
import { TitleScreen } from './components/TitleScreen';
import { WorldViewport } from './components/WorldViewport';
import { PRELOAD_IMAGES, PRELOAD_FETCHES } from './game/assetsManifest';
import { recordEndingArchive } from './game/data/endingsData';
import {
  computeDerivedStats,
  createInitialFlags,
  createPresetHero,
  createRandomHero,
} from './game/engine';
import { initAudioUnlock, playScreenTransitionSound, setMusicMode } from './game/sound';
import { applyDialogueOverrides, getLocalOverrides, initDialogueOverrides } from './game/dialogueOverrides';
import { initVoiceLines } from './game/voiceLines';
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
  const [blackout, setBlackout] = useState(false);
  const transitionBusy = useRef(false);

  // Transition d'écran : fondu au noir + bruitage, swap derrière le noir, fondu retour
  const transitionTo = useCallback((apply: () => void) => {
    if (transitionBusy.current) return;
    transitionBusy.current = true;
    playScreenTransitionSound();
    setBlackout(true);
    window.setTimeout(() => {
      apply();
      window.setTimeout(() => {
        setBlackout(false);
        transitionBusy.current = false;
      }, 140);
    }, 420);
  }, []);

  const [, setOverrideTick] = useState(0);
  const [loadState, setLoadState] = useState({ done: 0, total: 1, ready: false });
  useEffect(() => {
    initAudioUnlock();
    // public/dialogue-overrides.json (textes d'auteur exportés du mode admin) : applique + re-render
    initDialogueOverrides(() => setOverrideTick((t) => t + 1));

    // Préchargement : images via Image(), musiques + voix via fetch, puis écran titre
    let cancelled = false;
    const total = PRELOAD_IMAGES.length + PRELOAD_FETCHES.length + 1;
    let done = 0;
    const tick = () => {
      if (cancelled) return;
      done += 1;
      setLoadState({ done, total, ready: false });
    };
    const jobs: Promise<unknown>[] = PRELOAD_IMAGES.map(
      (url) =>
        new Promise<void>((res) => {
          const img = new Image();
          img.onload = img.onerror = () => {
            tick();
            res();
          };
          img.src = url;
        })
    );
    for (const url of PRELOAD_FETCHES) {
      jobs.push(fetch(url).then(tick).catch(tick));
    }
    // public/dialogue-voices.json (voix enregistrées exportées du mode admin)
    jobs.push(initVoiceLines().then(tick).catch(tick));
    Promise.all(jobs).then(() => {
      if (!cancelled) setLoadState((s) => ({ ...s, ready: true }));
    });
    return () => {
      cancelled = true;
    };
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
    transitionTo(() => setScreenState('creation'));
  }, [transitionTo]);

  const handleQuickStart = useCallback(() => {
    transitionTo(() => startAdventureWithBuild(createRandomHero()));
  }, [startAdventureWithBuild, transitionTo]);

  const handleVictory = useCallback(() => {
    transitionTo(() => {
      recordEndingArchive(character);
      setEndingOutcome('victory');
      setScreenState('gameover');
    });
  }, [character, transitionTo]);

  const handleDefeat = useCallback(
    (reason: string) => {
      transitionTo(() => {
        setDefeatReason(reason);
        setEndingOutcome('defeat');
        setScreenState('gameover');
      });
    },
    [transitionTo]
  );

  let content;
  if (!loadState.ready && !autostart) {
    content = (
      <LoadingScreen
        progress={loadState.done / loadState.total}
        loadedCount={loadState.done}
        totalCount={loadState.total}
      />
    );
  } else if (screenState === 'title') {
    content = (
      <TitleScreen
        onStartCreation={handleStartCreation}
        onQuickStart={handleQuickStart}
      />
    );
  } else if (screenState === 'creation') {
    content = (
      <CharacterCreator
        onConfirm={(build) => transitionTo(() => startAdventureWithBuild(build))}
        onCancel={() => transitionTo(() => setScreenState('title'))}
      />
    );
  } else if (screenState === 'gameover') {
    content = (
      <EndingModal
        outcome={endingOutcome}
        character={character}
        flags={flags}
        defeatReason={defeatReason}
        onRestart={() => transitionTo(() => setScreenState('creation'))}
        onQuickStart={handleQuickStart}
        onReturnTitle={() => transitionTo(() => setScreenState('title'))}
      />
    );
  } else {
    content = (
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
        onRestart={() => transitionTo(() => setScreenState('creation'))}
      />
    );
  }

  return (
    <>
      {content}
      {/* Rideau noir de transition entre les écrans */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-[100] bg-black transition-opacity duration-500 pointer-events-none ${
          blackout ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </>
  );
}
