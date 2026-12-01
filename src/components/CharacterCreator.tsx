import React, { useEffect, useMemo, useState } from 'react';
import {
  BASE_STAT_VALUE,
  CLASSES,
  CURSES,
  DEFAULT_ALLOCATED_STATS,
  GENDERS,
  MAX_ALLOCATED_STAT,
  MIN_ALLOCATED_STAT,
  PASSIVE_TRAITS,
  POINT_BUY_BUDGET,
  randomHeroName,
  RACES,
  STAT_LABELS,
  SUBCLASSES,
  SUBRACES,
} from '../game/data/characterData';
import { computeDerivedStats } from '../game/engine';
import { digitFromKey } from '../game/keys';
import type {
  CharacterBuild,
  ClassId,
  CurseId,
  PassiveId,
  RaceId,
  StatKey,
} from '../game/types';
import { BustPortrait } from './BustPortrait';

interface CharacterCreatorProps {
  onConfirm: (build: CharacterBuild) => void;
  onCancel: () => void;
}

const STEPS = [
  'Identité',
  'Race',
  'Sous-race',
  'Classe',
  'Sous-classe',
  'Statistiques',
  'Compétences',
  'Malédictions',
] as const;

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({ onConfirm, onCancel }) => {
  const [step, setStep] = useState(0);
  const [build, setBuild] = useState<CharacterBuild>({
    name: 'Lyra de Valombre',
    gender: 'femme',
    customGenderLabel: '',
    race: 'humain',
    subrace: 'humain_imperial',
    charClass: 'magicien',
    subclass: 'magicien_feu',
    allocatedStats: { ...DEFAULT_ALLOCATED_STATS },
    passives: [],
    curses: [],
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  // -1 = aucune case sélectionnée tant que les flèches n'ont pas été pressées
  const [cursor, setCursor] = useState(-1);

  useEffect(() => {
    setCursor(-1);
  }, [step]);

  const availableSubraces = useMemo(
    () => SUBRACES.filter((sr) => sr.raceId === build.race),
    [build.race]
  );

  const availableSubclasses = useMemo(
    () => SUBCLASSES.filter((sc) => sc.classId === build.charClass),
    [build.charClass]
  );

  const derived = useMemo(() => computeDerivedStats(build), [build]);

  const pointsSpent = useMemo(() => {
    return (Object.keys(build.allocatedStats) as StatKey[]).reduce(
      (sum, key) => sum + (build.allocatedStats[key] - BASE_STAT_VALUE),
      0
    );
  }, [build.allocatedStats]);

  const pointsRemaining = POINT_BUY_BUDGET - pointsSpent;
  const hasMiracle = build.passives.includes('miracule');

  const selectedRace = RACES.find((r) => r.id === build.race)!;
  const selectedSubrace = SUBRACES.find((s) => s.id === build.subrace)!;
  const selectedClass = CLASSES.find((c) => c.id === build.charClass)!;
  const selectedSubclass = SUBCLASSES.find((s) => s.id === build.subclass)!;
  const selectedGender = GENDERS.find((g) => g.id === build.gender)!;

  const handleSelectRace = (raceId: RaceId) => {
    const firstSub = SUBRACES.find((s) => s.raceId === raceId)!;
    setBuild((prev) => ({ ...prev, race: raceId, subrace: firstSub.id }));
    setValidationError(null);
  };

  const handleSelectClass = (classId: ClassId) => {
    const firstSub = SUBCLASSES.find((s) => s.classId === classId)!;
    setBuild((prev) => ({ ...prev, charClass: classId, subclass: firstSub.id }));
    setValidationError(null);
  };

  const adjustStat = (key: StatKey, delta: number) => {
    setBuild((prev) => {
      const current = prev.allocatedStats[key];
      const next = current + delta;
      if (next < MIN_ALLOCATED_STAT || next > MAX_ALLOCATED_STAT) return prev;
      if (delta > 0 && pointsRemaining < delta) return prev;
      return {
        ...prev,
        allocatedStats: {
          ...prev.allocatedStats,
          [key]: next,
        },
      };
    });
    setValidationError(null);
  };

  const togglePassive = (id: PassiveId) => {
    setBuild((prev) => {
      if (prev.passives.includes(id)) {
        return { ...prev, passives: prev.passives.filter((p) => p !== id) };
      }
      if (prev.passives.length >= 2) {
        return { ...prev, passives: [prev.passives[1], id] };
      }
      return { ...prev, passives: [...prev.passives, id] };
    });
    setValidationError(null);
  };

  const toggleCurse = (id: CurseId) => {
    if (hasMiracle) return;
    setBuild((prev) => {
      if (prev.curses.includes(id)) {
        return { ...prev, curses: prev.curses.filter((c) => c !== id) };
      }
      if (prev.curses.length >= 2) {
        return { ...prev, curses: [prev.curses[1], id] };
      }
      return { ...prev, curses: [...prev.curses, id] };
    });
    setValidationError(null);
  };

  const handleNext = () => {
    setValidationError(null);
    if (step === 0 && !build.name.trim()) {
      setValidationError('Veuillez saisir un nom pour votre personnage.');
      return;
    }
    if (step === 6 && build.passives.length !== 2) {
      setValidationError('Sélectionnez exactement 2 compétences passives de départ.');
      return;
    }
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      handleLaunch();
    }
  };

  const handleLaunch = () => {
    if (!build.name.trim()) {
      setValidationError('Veuillez nommer votre héros à l’étape 1.');
      return;
    }
    if (build.passives.length !== 2) {
      setValidationError('Veuillez choisir exactement 2 compétences passives.');
      return;
    }
    if (!hasMiracle && build.curses.length !== 2) {
      setValidationError(
        'Choisissez exactement 2 malédictions de départ (ou sélectionnez le trait Miraculé).'
      );
      return;
    }
    onConfirm(build);
  };

  // Full keyboard control: arrows cycle/navigate, 1-9 direct select, Enter next, Backspace prev, Esc title
  useEffect(() => {
    const cycle = <T,>(list: readonly T[], current: T, delta: number): T => {
      const idx = list.indexOf(current);
      return list[(idx + delta + list.length) % list.length];
    };

    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
      const num = digitFromKey(e.key);

      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        handleNext();
        return;
      }

      // Step 0: gender cycling with Up/Down works even while typing the name
      if (step === 0 && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        const ids = GENDERS.map((g) => g.id);
        const next = cycle(ids, build.gender, e.key === 'ArrowDown' ? 1 : -1);
        setBuild((prev) => ({ ...prev, gender: next }));
        return;
      }

      if (inInput) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        setValidationError(null);
        setStep((s) => Math.max(0, s - 1));
        return;
      }

      const delta =
        e.key === 'ArrowRight' || e.key === 'ArrowDown'
          ? 1
          : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;

      if (step === 0) {
        if (delta !== 0) {
          e.preventDefault();
          const ids = GENDERS.map((g) => g.id);
          setBuild((prev) => ({ ...prev, gender: cycle(ids, prev.gender, delta) }));
        }
        return;
      }

      if (step === 1) {
        if (delta !== 0) {
          e.preventDefault();
          handleSelectRace(cycle(RACES.map((r) => r.id), build.race, delta));
        } else if (num >= 1 && num <= RACES.length) {
          e.preventDefault();
          handleSelectRace(RACES[num - 1].id);
        }
        return;
      }

      if (step === 2) {
        if (delta !== 0) {
          e.preventDefault();
          const ids = availableSubraces.map((s) => s.id);
          setBuild((prev) => ({ ...prev, subrace: cycle(ids, prev.subrace, delta) }));
        } else if (num >= 1 && num <= availableSubraces.length) {
          e.preventDefault();
          setBuild((prev) => ({ ...prev, subrace: availableSubraces[num - 1].id }));
        }
        return;
      }

      if (step === 3) {
        if (delta !== 0) {
          e.preventDefault();
          handleSelectClass(cycle(CLASSES.map((c) => c.id), build.charClass, delta));
        } else if (num >= 1 && num <= CLASSES.length) {
          e.preventDefault();
          handleSelectClass(CLASSES[num - 1].id);
        }
        return;
      }

      if (step === 4) {
        if (delta !== 0) {
          e.preventDefault();
          const ids = availableSubclasses.map((s) => s.id);
          setBuild((prev) => ({ ...prev, subclass: cycle(ids, prev.subclass, delta) }));
        } else if (num >= 1 && num <= availableSubclasses.length) {
          e.preventDefault();
          setBuild((prev) => ({ ...prev, subclass: availableSubclasses[num - 1].id }));
        }
        return;
      }

      if (step === 5) {
        const statKeys = Object.keys(STAT_LABELS) as StatKey[];
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          const d = e.key === 'ArrowDown' ? 1 : -1;
          setCursor((c) =>
            c < 0 ? (d > 0 ? 0 : statKeys.length - 1) : (c + d + statKeys.length) % statKeys.length
          );
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          if (cursor >= 0) {
            adjustStat(statKeys[cursor % statKeys.length], e.key === 'ArrowRight' ? 1 : -1);
          }
        } else if (num >= 1 && num <= statKeys.length) {
          e.preventDefault();
          setCursor(num - 1);
        }
        return;
      }

      if (step === 6) {
        if (delta !== 0) {
          e.preventDefault();
          setCursor((c) =>
            c < 0
              ? delta > 0
                ? 0
                : PASSIVE_TRAITS.length - 1
              : (c + delta + PASSIVE_TRAITS.length) % PASSIVE_TRAITS.length
          );
        } else if (e.key === ' ') {
          e.preventDefault();
          if (cursor >= 0) {
            togglePassive(PASSIVE_TRAITS[cursor % PASSIVE_TRAITS.length].id);
          }
        } else if (num >= 1 && num <= PASSIVE_TRAITS.length) {
          e.preventDefault();
          togglePassive(PASSIVE_TRAITS[num - 1].id);
        }
        return;
      }

      if (step === 7) {
        if (hasMiracle) return;
        if (delta !== 0) {
          e.preventDefault();
          setCursor((c) =>
            c < 0
              ? delta > 0
                ? 0
                : CURSES.length - 1
              : (c + delta + CURSES.length) % CURSES.length
          );
        } else if (e.key === ' ') {
          e.preventDefault();
          if (cursor >= 0) {
            toggleCurse(CURSES[cursor % CURSES.length].id);
          }
        } else if (num >= 1 && num <= CURSES.length) {
          e.preventDefault();
          toggleCurse(CURSES[num - 1].id);
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const formatSigned = (val: number) => (val >= 0 ? `+${val}` : `${val}`);

  return (
    <div className="creator-shell min-h-screen bg-[#0D0E12] text-[#F2EDE4] flex flex-col">
      {/* Top Bar */}
      <header className="creator-header border-b border-[#F2EDE4]/10 bg-[#13151B] px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#D4A853] whitespace-nowrap">
            Création du Personnage
          </h1>
          <span className="hidden md:inline text-sm text-[#A59D8E] truncate">
            Étape {step + 1} sur {STEPS.length} · {STEPS[step]}
          </span>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm rounded-lg border border-[#F2EDE4]/20 text-[#D1C9BA] hover:text-[#F2EDE4] hover:border-[#F2EDE4]/40 transition-colors whitespace-nowrap cursor-pointer"
        >
          Retour au titre
        </button>
      </header>

      {/* Step Navigation Bar */}
      <nav aria-label="Étapes de création" className="creator-nav border-b border-[#F2EDE4]/10 bg-[#101218] px-6 py-3 overflow-x-auto">
        <ol className="flex items-center gap-2 min-w-max">
          {STEPS.map((label, idx) => {
            const active = idx === step;
            const done = idx < step;
            return (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => {
                    setValidationError(null);
                    setStep(idx);
                  }}
                  className={`creator-step px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#D4A853] text-[#0D0E12] font-semibold'
                      : done
                      ? 'bg-[#1D202B] text-[#E2BC6E] hover:bg-[#262A38]'
                      : 'text-[#A59D8E] hover:text-[#F2EDE4] hover:bg-[#1A1C24]'
                  }`}
                >
                  {idx + 1}. {label}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main Content Split */}
      <div className="creator-main flex-1 max-w-7xl w-full mx-auto px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Active Step Controls */}
        <section className="creator-section lg:col-span-8 space-y-4">
          {/* STEP 0: GENDER & NAME */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F2EDE4]">
                  1. Identité et Genre du Héros
                </h2>
                <p className="text-sm text-[#A59D8E] mt-1">
                  Choisissez votre nom et votre genre. Ce choix façonne la façon dont les chroniques
                  et la cour royale s’adressent à vous.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="hero-name-input" className="block text-sm font-medium text-[#D1C9BA]">
                  Nom du personnage
                </label>
                <div className="flex items-center gap-2 max-w-md">
                  <input
                    id="hero-name-input"
                    type="text"
                    maxLength={32}
                    autoFocus
                    value={build.name}
                    onChange={(e) => {
                      setValidationError(null);
                      setBuild((prev) => ({ ...prev, name: e.target.value }));
                    }}
                    placeholder="Ex. Kaelen, Isolde, Grom..."
                    className="w-full px-4 py-2.5 rounded-lg bg-[#171920] border border-[#F2EDE4]/20 text-[#F2EDE4] focus:outline-none focus:border-[#D4A853]"
                  />
                  <button
                    type="button"
                    title="Nom au hasard"
                    aria-label="Nom au hasard"
                    onClick={() => {
                      setValidationError(null);
                      setBuild((prev) => ({
                        ...prev,
                        name: randomHeroName(prev.gender, prev.name),
                      }));
                    }}
                    className="shrink-0 w-11 h-11 rounded-lg bg-[#1E212B] border border-[#D4A853]/40 text-xl text-[#D4A853] hover:border-[#D4A853] hover:bg-[#242836] transition-colors cursor-pointer"
                  >
                    🎲
                  </button>
                </div>
                <p className="text-xs text-[#A59D8E]">↑ ↓ Changer de genre même en écrivant le nom</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {GENDERS.map((g) => {
                  const selected = build.gender === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setBuild((prev) => ({ ...prev, gender: g.id }))}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1E212B] border-[#D4A853]'
                          : 'bg-[#15171E] border-[#F2EDE4]/10 hover:border-[#F2EDE4]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-base text-[#F2EDE4]">{g.label}</span>
                        <span className="text-xs text-[#D4A853]">Titre : {g.titleSuffix}</span>
                      </div>
                      <p className="text-sm text-[#A59D8E] mt-1.5 leading-relaxed">
                        {g.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {build.gender === 'autre' && (
                <div className="space-y-2">
                  <label htmlFor="custom-gender-input" className="block text-sm font-medium text-[#D1C9BA]">
                    Titre royal personnalisé (optionnel)
                  </label>
                  <input
                    id="custom-gender-input"
                    type="text"
                    maxLength={24}
                    value={build.customGenderLabel ?? ''}
                    onChange={(e) =>
                      setBuild((prev) => ({ ...prev, customGenderLabel: e.target.value }))
                    }
                    placeholder="Ex. Archonte, Souverain·e, Élu·e..."
                    className="w-full max-w-md px-4 py-2.5 rounded-lg bg-[#171920] border border-[#F2EDE4]/20 text-[#F2EDE4] focus:outline-none focus:border-[#D4A853]"
                  />
                </div>
              )}
            </div>
          )}

          {/* STEP 1: RACE */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F2EDE4]">
                  2. Choix de la Race
                </h2>
                <p className="text-sm text-[#A59D8E] mt-1">
                  Votre race transforme profondément les réactions des PNJ, les options de dialogue et
                  la fin du jeu sur le trône.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {RACES.map((r) => {
                  const selected = build.race === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleSelectRace(r.id)}
                      className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1E212B] border-[#D4A853]'
                          : 'bg-[#15171E] border-[#F2EDE4]/10 hover:border-[#F2EDE4]/30'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <BustPortrait
                          label={r.name}
                          race={r.id}
                          gender={build.gender}
                          kind="player"
                          size="sm"
                        />
                        <div>
                          <div className="font-display text-lg font-bold text-[#F2EDE4]">
                            {r.name}
                          </div>
                          <div className="text-xs text-[#D4A853]">{r.subtitle}</div>
                        </div>
                      </div>
                      <p className="text-sm text-[#D1C9BA] mt-3 leading-relaxed">{r.description}</p>
                      <p className="text-xs text-[#A59D8E] mt-2.5 pt-2.5 border-t border-[#F2EDE4]/10">
                        {r.socialReaction}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: SUBRACE */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F2EDE4]">
                  3. Sous-race de {selectedRace.name}
                </h2>
                <p className="text-sm text-[#A59D8E] mt-1">
                  Affinez votre lignée et vos bonus héréditaires.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {availableSubraces.map((sr) => {
                  const selected = build.subrace === sr.id;
                  return (
                    <button
                      key={sr.id}
                      type="button"
                      onClick={() => setBuild((prev) => ({ ...prev, subrace: sr.id }))}
                      className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1E212B] border-[#D4A853]'
                          : 'bg-[#15171E] border-[#F2EDE4]/10 hover:border-[#F2EDE4]/30'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-lg font-bold text-[#F2EDE4]">
                          {sr.name}
                        </span>
                        <span className="text-xs font-mono-num text-[#D4A853]">
                          {sr.traitNote}
                        </span>
                      </div>
                      <p className="text-sm text-[#D1C9BA] mt-2 leading-relaxed">
                        {sr.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: CLASS */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F2EDE4]">
                  4. Classe de Personnage
                </h2>
                <p className="text-sm text-[#A59D8E] mt-1">
                  Votre classe détermine vos points de vie, votre statistique d’attaque principale et
                  vos options d’interaction.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CLASSES.map((c) => {
                  const selected = build.charClass === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectClass(c.id)}
                      className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1E212B] border-[#D4A853]'
                          : 'bg-[#15171E] border-[#F2EDE4]/10 hover:border-[#F2EDE4]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-lg font-bold text-[#F2EDE4]">
                          {c.name}
                        </span>
                        <span className="text-xs font-mono-num text-[#D4A853]">
                          PV {c.baseHp} · ATQ {c.baseAtk} · DÉF {c.baseDef}
                        </span>
                      </div>
                      <p className="text-sm text-[#D1C9BA] mt-2 leading-relaxed">{c.description}</p>
                      <p className="text-xs text-[#A59D8E] mt-2">
                        Statistique maîtresse : {STAT_LABELS[c.primaryStat].name}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: SUBCLASS */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F2EDE4]">
                  5. Spécialisation de {selectedClass.name}
                </h2>
                <p className="text-sm text-[#A59D8E] mt-1">
                  Choisissez votre voie élémentaire ou martiale ainsi que votre capacité signature en
                  combat automatique.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {availableSubclasses.map((sc) => {
                  const selected = build.subclass === sc.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setBuild((prev) => ({ ...prev, subclass: sc.id }))}
                      className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1E212B] border-[#D4A853]'
                          : 'bg-[#15171E] border-[#F2EDE4]/10 hover:border-[#F2EDE4]/30'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-lg font-bold text-[#F2EDE4]">
                          {sc.name}
                        </span>
                        <span className="text-xs text-[#D4A853]">
                          Sort / Technique : {sc.signatureSkillName}
                        </span>
                      </div>
                      <p className="text-sm text-[#D1C9BA] mt-2">{sc.description}</p>
                      <p className="text-xs text-[#A59D8E] mt-2">{sc.signatureSkillDesc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5: STATS */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#F2EDE4]">
                    6. Répartition des Statistiques
                  </h2>
                  <p className="text-sm text-[#A59D8E] mt-1">
                    Répartissez vos points d’attributs (entre {MIN_ALLOCATED_STAT} et{' '}
                    {MAX_ALLOCATED_STAT} avant bonus raciaux et de classe).
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono-num text-[#D4A853]">
                    Points restants : {pointsRemaining}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setBuild((prev) => ({
                        ...prev,
                        allocatedStats: { ...DEFAULT_ALLOCATED_STATS },
                      }))
                    }
                    className="px-3 py-1.5 text-xs rounded-md border border-[#F2EDE4]/20 text-[#D1C9BA] hover:text-[#F2EDE4] cursor-pointer"
                  >
                    Réinitialiser
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {(Object.keys(STAT_LABELS) as StatKey[]).map((key, statIdx) => {
                  const meta = STAT_LABELS[key];
                  const baseVal = build.allocatedStats[key];
                  const finalVal = derived.finalStats[key];
                  const mod = derived.modifiers[key];
                  const isCursor = statIdx === cursor;
                  return (
                    <div
                      key={key}
                      className={`p-4 rounded-xl bg-[#15171E] border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isCursor ? 'border-[#D4A853] ring-1 ring-[#D4A853]/60' : 'border-[#F2EDE4]/10'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-base text-[#F2EDE4]">
                            {meta.name}
                          </span>
                          <span className="text-xs font-mono-num text-[#A59D8E]">
                            {meta.short}
                          </span>
                        </div>
                        <p className="text-xs text-[#A59D8E]">{meta.desc}</p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Diminuer ${meta.name}`}
                            disabled={baseVal <= MIN_ALLOCATED_STAT}
                            onClick={() => adjustStat(key, -1)}
                            className="w-9 h-9 rounded-lg border border-[#F2EDE4]/20 bg-[#1B1E28] text-[#F2EDE4] disabled:opacity-35 hover:border-[#D4A853] cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-mono-num text-sm text-[#D1C9BA]">
                            {baseVal}
                          </span>
                          <button
                            type="button"
                            aria-label={`Augmenter ${meta.name}`}
                            disabled={baseVal >= MAX_ALLOCATED_STAT || pointsRemaining <= 0}
                            onClick={() => adjustStat(key, 1)}
                            className="w-9 h-9 rounded-lg border border-[#F2EDE4]/20 bg-[#1B1E28] text-[#F2EDE4] disabled:opacity-35 hover:border-[#D4A853] cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <div className="w-24 text-right font-mono-num">
                          <div className="text-base font-bold text-[#F2EDE4]">{finalVal}</div>
                          <div className="text-xs text-[#D4A853]">Jet {formatSigned(mod)}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 6: PASSIVE TRAITS */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#F2EDE4]">
                    7. Compétences Passives de Départ
                  </h2>
                  <p className="text-sm text-[#A59D8E] mt-1">
                    Choisissez exactement 2 dons passifs. Le trait rare{' '}
                    <strong className="text-[#D4A853]">Miraculé</strong> vous dispense de toute
                    malédiction à l’étape suivante.
                  </p>
                </div>
                <span className="text-sm font-mono-num text-[#D4A853]">
                  Sélection : {build.passives.length}/2
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PASSIVE_TRAITS.map((p, pIdx) => {
                  const selected = build.passives.includes(p.id);
                  const isCursor = pIdx === cursor;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePassive(p.id)}
                      className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1E212B] border-[#D4A853]'
                          : 'bg-[#15171E] border-[#F2EDE4]/10 hover:border-[#F2EDE4]/30'
                      } ${isCursor ? 'ring-2 ring-[#F2EDE4]/70' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#F2EDE4]">{p.name}</span>
                        {p.isMiracle && (
                          <span className="text-xs text-[#D4A853]">Annule les malédictions</span>
                        )}
                      </div>
                      <p className="text-xs text-[#D1C9BA] mt-1">{p.description}</p>
                      <p className="text-xs text-[#A59D8E] mt-1">{p.mechanicalEffect}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 7: CURSES */}
          {step === 7 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#F2EDE4]">
                    8. Malédictions de Départ
                  </h2>
                  <p className="text-sm text-[#A59D8E] mt-1">
                    Chaque aventurier porte deux fardeaux en début d’aventure… sauf les miraculés.
                  </p>
                </div>
                {!hasMiracle && (
                  <span className="text-sm font-mono-num text-[#C94A4A]">
                    Handicaps choisis : {build.curses.length}/2
                  </span>
                )}
              </div>

              {hasMiracle ? (
                <div className="p-6 rounded-xl bg-[#19231E] border border-[#3A9D6B]/60 space-y-2">
                  <h3 className="font-display text-lg font-bold text-[#6CE0A3]">
                    Grâce du Trait Miraculé Active
                  </h3>
                  <p className="text-sm text-[#D1C9BA] leading-relaxed">
                    Parce que vous avez sélectionné <strong>Miraculé</strong> à l’étape précédente,
                    les dieux ont dissipé vos deux malédictions. Vous commencez la partie sans aucun
                    handicap !
                  </p>
                </div>
              ) : null}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CURSES.map((c, cIdx) => {
                  const selected = build.curses.includes(c.id);
                  const isCursor = cIdx === cursor;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      disabled={hasMiracle}
                      onClick={() => toggleCurse(c.id)}
                      className={`text-left p-4 rounded-xl border transition-colors ${
                        hasMiracle
                          ? 'opacity-45 bg-[#13151B] border-[#F2EDE4]/10 cursor-not-allowed line-through'
                          : selected
                          ? 'bg-[#25171A] border-[#C94A4A] cursor-pointer'
                          : 'bg-[#15171E] border-[#F2EDE4]/10 hover:border-[#F2EDE4]/30 cursor-pointer'
                      } ${isCursor && !hasMiracle ? 'ring-2 ring-[#F2EDE4]/70' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-base text-[#F2EDE4]">{c.name}</span>
                        {selected && !hasMiracle && (
                          <span className="text-xs text-[#F08080]">Sélectionnée</span>
                        )}
                      </div>
                      <p className="text-sm text-[#D1C9BA] mt-1.5">{c.description}</p>
                      <p className="text-xs text-[#E5989B] mt-2">{c.mechanicalPenalty}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {validationError && (
            <p role="alert" className="text-sm text-[#F08080] bg-[#2B1518] border border-[#C94A4A]/50 px-4 py-3 rounded-lg">
              {validationError}
            </p>
          )}

          <p className="creator-kbdhint text-xs text-[#A59D8E]">
            Clavier :{' '}
            {step === 0
              ? '↑ ↓ Changer de genre · '
              : step === 5
              ? '↑ ↓ Choisir une stat · ← → Ajuster · '
              : step === 6 || step === 7
              ? 'Flèches Naviguer · Espace Cocher · 1-9 Cocher direct · '
              : 'Flèches Changer la sélection · 1-9 Sélection directe · '}
            Entrée Suivant · Ret. arrière Précédent · Échap Titre
          </p>

          {/* Step Footer Controls */}
          <div className="creator-footer flex items-center justify-between gap-4 pt-4 border-t border-[#F2EDE4]/10">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => {
                setValidationError(null);
                setStep((s) => Math.max(0, s - 1));
              }}
              className="px-5 py-2.5 rounded-lg border border-[#F2EDE4]/20 text-sm text-[#D1C9BA] hover:text-[#F2EDE4] disabled:opacity-35 cursor-pointer"
            >
              Précédent
            </button>

            <div className="flex items-center gap-3">
              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-sm hover:bg-[#E2BC6E] transition-colors cursor-pointer"
                >
                  Suivant
                </button>
              ) : (
                <button
                  type="button"
                  data-launch-adventure="true"
                  onClick={handleLaunch}
                  className="px-6 py-2.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-sm hover:bg-[#E2BC6E] transition-colors cursor-pointer"
                >
                  Lancer l’aventure
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right: Live Character Sheet Summary (masquée à l'étape identité) */}
        {step !== 0 && (
        <aside className="creator-aside lg:col-span-4 bg-[#15171E] border border-[#F2EDE4]/12 rounded-2xl p-6 space-y-5 sticky top-6">
          <div className="flex items-center gap-4">
            <BustPortrait
              label={build.name || 'Héros'}
              race={build.race}
              charClass={build.charClass}
              subclass={build.subclass}
              gender={build.gender}
              kind="player"
              size="lg"
            />
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-[#F2EDE4] truncate">
                {build.name || 'Sans nom'}
              </h3>
              <p className="text-xs text-[#D4A853] mt-0.5">
                {selectedGender.label} · {selectedSubrace.name}
              </p>
              <p className="text-xs text-[#A59D8E] mt-0.5">{selectedSubclass.name}</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 pt-3 border-t border-[#F2EDE4]/10 text-center font-mono-num">
            <div>
              <div className="text-[11px] text-[#A59D8E]">PV MAX</div>
              <div className="text-base font-bold text-[#6CE0A3]">{derived.maxHp}</div>
            </div>
            <div>
              <div className="text-[11px] text-[#A59D8E]">ATQ</div>
              <div className="text-base font-bold text-[#F2EDE4]">{derived.attack}</div>
            </div>
            <div>
              <div className="text-[11px] text-[#A59D8E]">DÉF</div>
              <div className="text-base font-bold text-[#F2EDE4]">{derived.defense}</div>
            </div>
            <div>
              <div className="text-[11px] text-[#A59D8E]">VIT</div>
              <div className="text-base font-bold text-[#F2EDE4]">{derived.speed}</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#F2EDE4]/10 text-center font-mono-num">
            {(Object.keys(STAT_LABELS) as StatKey[]).map((key) => (
              <div key={key} className="py-1.5 rounded-lg bg-[#101218]">
                <div className="text-[11px] text-[#A59D8E]">{STAT_LABELS[key].short}</div>
                <div className="text-sm font-semibold text-[#F2EDE4]">
                  {derived.finalStats[key]}{' '}
                  <span className="text-[#D4A853] text-xs">
                    ({formatSigned(derived.modifiers[key])})
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-3 border-t border-[#F2EDE4]/10 text-xs">
            <div className="text-[#A59D8E]">
              <span className="text-[#F2EDE4] font-medium">Réaction sociale : </span>
              {selectedRace.socialReaction}
            </div>
            <div className="text-[#A59D8E]">
              <span className="text-[#F2EDE4] font-medium">Passifs : </span>
              {build.passives
                .map((id) => PASSIVE_TRAITS.find((p) => p.id === id)?.name)
                .filter(Boolean)
                .join(' · ') || 'Aucun'}
            </div>
            <div className="text-[#A59D8E]">
              <span className="text-[#F2EDE4] font-medium">Malédictions : </span>
              {hasMiracle ? (
                <span className="text-[#6CE0A3]">Aucune (Miraculé)</span>
              ) : (
                build.curses
                  .map((id) => CURSES.find((c) => c.id === id)?.name)
                  .filter(Boolean)
                  .join(' · ') || 'Aucune'
              )}
            </div>
          </div>
        </aside>
        )}
      </div>
    </div>
  );
};
