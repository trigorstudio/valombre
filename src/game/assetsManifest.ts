// Manifeste des assets à précharger au lancement (barre de chargement).
// Généré depuis les données du jeu : ajouter un PNJ/mob/portrait l'ajoute ici.
import { NPCS, ENEMIES } from './data/worldData';
import { RACES } from './data/characterData';
import { ENDING_IMAGES } from './data/endingsData';

const GENDER_VARIANTS = ['homme', 'femme', 'neutre'] as const;

const portraitUrls = [
  ...NPCS.map((n) => `/assets/portraits/${n.id}.png`),
  ...Object.values(ENEMIES).map(
    (e) =>
      `/assets/portraits/${
        e.artId ?? `${e.isBoss || e.isBetrayer ? 'boss' : 'mob'}_${e.id}`
      }.png`
  ),
  ...RACES.flatMap((r) =>
    GENDER_VARIANTS.map((g) => `/assets/portraits/race_${r.id}_${g}.png`)
  ),
];

const sceneUrls = [
  '/src/assets/images/title_bg_ink.jpg',
  '/src/assets/images/zone_castle_ink.jpg',
  '/src/assets/images/zone_village_ink.jpg',
  '/src/assets/images/zone_meadow_ink.jpg',
  '/src/assets/images/zone_forest_ink.jpg',
  '/src/assets/images/zone_cave_ink.jpg',
  ...Object.values(ENDING_IMAGES),
];

export const PRELOAD_IMAGES: string[] = [...portraitUrls, ...sceneUrls];

// musiques + voix enregistrées : fetch (cache réseau), pas de décodage image
export const PRELOAD_FETCHES: string[] = [
  '/assets/aistudio/titlescreen.mp3',
  '/assets/aistudio/exploration_6657e11e.mp3',
  '/assets/aistudio/battle_b0a551a1.mp3',
  '/assets/aistudio/boss.mp3',
  '/assets/aistudio/roi_boss.mp3',
];
