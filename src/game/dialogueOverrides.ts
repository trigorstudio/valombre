import { NPCS } from './data/worldData';
import type { RaceId } from './types';

// ===== Mode Admin =====
// Visible en dev local (npm run dev), masqué dans le build de production (Vercel).
export const ADMIN_ENABLED = import.meta.env.DEV;

const STORAGE_KEY = 'admin_dialogue_overrides_v1';
const FILE_URL = '/dialogue-overrides.json';

export interface OutcomeOverride {
  narrative?: string;
}

export interface ChoiceOverride {
  label?: string;
  tag?: string;
  outcomes?: Record<string, OutcomeOverride>;
}

export interface NpcDialogueOverride {
  greetingByRace?: Partial<Record<RaceId, string>>;
  choices?: Record<string, ChoiceOverride>;
}

export type DialogueOverrides = Record<string, NpcDialogueOverride>;

// Textes originaux capturés à l'import, avant toute mutation :
// le panneau admin affiche « l'ancien dialogue » à partir de ça.
const ORIGINAL: DialogueOverrides = {};
for (const npc of NPCS) {
  ORIGINAL[npc.id] = {
    greetingByRace: { ...npc.greetingByRace },
    choices: Object.fromEntries(
      npc.choices.map((c) => [
        c.id,
        {
          label: c.label,
          tag: c.tag,
          outcomes: Object.fromEntries(
            Object.entries(c.outcomes).map(([tier, o]) => [
              tier,
              { narrative: o?.narrative ?? '' },
            ])
          ),
        },
      ])
    ),
  };
}
export const ORIGINAL_DIALOGUES = ORIGINAL;

export function getLocalOverrides(): DialogueOverrides {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as DialogueOverrides;
  } catch {
    return {};
  }
}

export function saveLocalOverrides(overrides: DialogueOverrides) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
}

export function applyDialogueOverrides(overrides: DialogueOverrides) {
  for (const npc of NPCS) {
    const o = overrides[npc.id];
    if (!o) continue;
    if (o.greetingByRace) {
      for (const [race, text] of Object.entries(o.greetingByRace)) {
        if (text) npc.greetingByRace[race as RaceId] = text;
      }
    }
    if (o.choices) {
      for (const choice of npc.choices) {
        const co = o.choices[choice.id];
        if (!co) continue;
        if (co.label) choice.label = co.label;
        if (co.tag !== undefined) choice.tag = co.tag;
        if (co.outcomes) {
          for (const [tier, oo] of Object.entries(co.outcomes)) {
            const outcome = choice.outcomes[tier as keyof typeof choice.outcomes];
            if (outcome && oo.narrative) outcome.narrative = oo.narrative;
          }
        }
      }
    }
  }
}

// Applique localStorage immédiatement, puis le fichier public/dialogue-overrides.json s'il existe
// (fichier exporté depuis le panneau admin et versionné avec le jeu).
export function initDialogueOverrides(onFileApplied?: () => void) {
  applyDialogueOverrides(getLocalOverrides());
  fetch(FILE_URL)
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => {
      if (json) {
        applyDialogueOverrides(json as DialogueOverrides);
        onFileApplied?.();
      }
    })
    .catch(() => {});
}

export function exportOverridesJson(overrides: DialogueOverrides) {
  const blob = new Blob([JSON.stringify(overrides, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dialogue-overrides.json';
  a.click();
  URL.revokeObjectURL(url);
}
