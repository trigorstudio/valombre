import type { CharacterBuild, EndingEffectType, EndingSummary, GameFlags, RaceId, SubclassId } from '../types';
import { GENDERS, RACES, SUBCLASSES } from './characterData';

export const ENDING_IMAGES: Record<RaceId, string> = {
  humain: '/src/assets/images/ending_humain_1795899828771.jpg',
  elfe: '/src/assets/images/ending_elfe_1795899829117.jpg',
  orc: '/src/assets/images/ending_orc_1795899828402.jpg',
  squelette: '/src/assets/images/ending_squelette_1795899830594.jpg',
  nain: '/src/assets/images/ending_nain_1795899830561.jpg',
};

interface SubclassCalamity {
  calamityTitle: string;
  effectType: EndingEffectType;
  calamityText: string;
}

const SUBCLASS_CALAMITIES: Record<SubclassId, SubclassCalamity> = {
  magicien_foudre: {
    calamityTitle: 'L’Âge de Foudre',
    effectType: 'storm',
    calamityText:
      'En plus, vos pouvoirs de Magicien de Foudre font advenir sur le royaume l’Âge de Foudre : il pleut des cordes sans jamais s’arrêter, un orage violet frappe les clochers toutes les trente secondes, les parapluies en fer sont interdits et vos derniers sujets vivent trempés jusqu’aux os, les cheveux dressés sur la tête.',
  },
  magicien_feu: {
    calamityTitle: 'L’Âge de Cendre',
    effectType: 'fire',
    calamityText:
      'Pour couronner le tout, votre magie pyromancienne déclenche l’Âge de Cendre : les rivières bouillonnent, les toits fument en permanence, chaque miche de pain sort du four déjà carbonisée et l’on paie ses impôts avec des seaux d’eau tiède.',
  },
  magicien_tenebres: {
    calamityTitle: 'La Nuit Sans Aube',
    effectType: 'dark',
    calamityText:
      'En tant que Magicien des Ténèbres, vous éteignez définitivement le soleil par décret royal : le royaume plonge dans une nuit poisseuse où les légumes refusent de pousser, les bougies sont rationnées et tout le monde se cogne le petit orteil douze fois par jour.',
  },
  magicien_givre: {
    calamityTitle: 'L’Hiver Éternel',
    effectType: 'frost',
    calamityText:
      'Fidèle à vos sortilèges de Givre, vous gelez Valombre pour l’éternité : la soupe gèle dans la cuillère avant d’atteindre la bouche, les vaches patinent jusqu’à l’étable et quiconque ose bâiller dehors garde la mâchoire bloquée jusqu’au printemps qui ne vient jamais.',
  },
  guerrier_rempart: {
    calamityTitle: 'L’Âge du Mur Absolu',
    effectType: 'iron',
    calamityText:
      'Obsédé par la défense absolue, le Chevalier du Rempart que vous êtes fait ériger des remparts de quatorze mètres autour de chaque chaumière, de chaque lit et de chaque taverne, jusqu’à ce que plus personne ne puisse sortir de chez soi sans une échelle de siège.',
  },
  guerrier_berserker: {
    calamityTitle: 'L’Âge de la Rage Obligatoire',
    effectType: 'blood',
    calamityText:
      'Votre âme de Berserker abolit la courtoisie : chuchoter devient un crime, les salutations sont remplacées par des coups de boule affectueux et la moitié du trésor royal passe chaque mardi à remplacer les tables brisées du palais.',
  },
  guerrier_duelliste: {
    calamityTitle: 'L’Âge du Duel Judiciaire',
    effectType: 'iron',
    calamityText:
      'En Maître d’Armes maniaque, vous imposez le duel d’honneur pour le moindre litige : contester le prix d’un poireau ou réclamer la priorité sur le pont se règle désormais au premier sang, obligeant même les boulangers à pétrir en armure de plates.',
  },
  rodeur_ombre: {
    calamityTitle: 'L’Âge des Espions Paranoïaques',
    effectType: 'dark',
    calamityText:
      'Votre obsession d’Ombre-Lame remplit chaque buisson et chaque armoire d’espions chargés de s’espionner mutuellement ; personne n’ose plus tourner le dos à un pot de fleurs et même les chats du village possèdent un double fond.',
  },
  rodeur_traqueur: {
    calamityTitle: 'L’Âge des Pièges Domestiques',
    effectType: 'nature',
    calamityText:
      'Traumatisé par la Forêt des Murmures, vous truffez jusqu’aux couloirs du château et aux places du marché de collets et de fosses à ronces : aller acheter du pain exige désormais un jet de Dextérité réussi sous peine de finir pendu par la cheville.',
  },
  rodeur_charmeur: {
    calamityTitle: 'L’Âge de la Flatterie Forcée',
    effectType: 'light',
    calamityText:
      'Votre vanité de Bretteur Charmeur instaure quatre heures obligatoires de compliments quotidiens devant votre statue ; quiconque récite un poème jugé tiède ou baille pendant votre monologue est immédiatement jeté aux douves.',
  },
  clerc_aube: {
    calamityTitle: 'L’Âge de la Lumière Aveuglante',
    effectType: 'light',
    calamityText:
      'Votre ferveur de Clerc de l’Aube maintient un soleil artificiel aveuglant jour et nuit au-dessus du donjon : dormir devient impossible, les hiboux s’écrasent contre les murs et les habitants portent tous des seaux percés sur la tête pour ne pas devenir aveugles.',
  },
  clerc_inquisiteur: {
    calamityTitle: 'L’Âge de l’Inquisition Pointilleuse',
    effectType: 'fire',
    calamityText:
      'Sous votre règne d’Inquisiteur de Fer, tout ce qui ressemble de près ou de loin à du plaisir — chanter faux, épicer son ragoût ou sourire un lundi — est jugé hérétique par des escouades de moines armés de marteaux et de registres.',
  },
  clerc_tombes: {
    calamityTitle: 'L’Âge des Funérailles Préventives',
    effectType: 'dark',
    calamityText:
      'En Prêtre des Tombes scrupuleux, vous imposez à chaque citoyen vivant d’assister deux fois par semaine à la répétition générale de son propre enterrement, transformant les baptêmes et les marchés aux bestiaux en veillées lugubres.',
  },
  occultiste_abysse: {
    calamityTitle: 'L’Âge des Murmures Abyssaux',
    effectType: 'astral',
    calamityText:
      'Votre pacte avec l’Abysse fait pousser d’innocents mais répugnants tentacules dans chaque puits et chaque tasse de tisane, chuchotant des vérités cosmiques insoutenables pendant que les villageois tentent d’avaler leur bouillie.',
  },
  occultiste_sang: {
    calamityTitle: 'L’Âge de la Dîme Écarlate',
    effectType: 'blood',
    calamityText:
      'En tant que Siphonneur de Sang, vous remplacez la monnaie d’or par une dîme hebdomadaire d’une demi-pinte de sang frais prélevée chaque vendredi matin ; la moitié du royaume titube désormais dans les rues avec le teint vert.',
  },
  occultiste_astres: {
    calamityTitle: 'L’Âge des Étoiles Détraquées',
    effectType: 'astral',
    calamityText:
      'Après avoir redessiné toutes les constellations à votre effigie, la gravité du royaume déraille à chaque pleine lune, faisant brièvement flotter les vaches, les charrettes et les collecteurs d’impôts vers la stratosphère.',
  },
};

export interface EndingArchiveEntry {
  id: string;
  raceId: RaceId;
  subclassId: SubclassId;
  unlockedAt: string;
}

export const ENDING_ARCHIVE_STORAGE_KEY = 'chroniques_valombre_endings_v1';
export const TOTAL_ENDING_COUNT = RACES.length * SUBCLASSES.length;

const ENDING_RACE_LABELS: Record<RaceId, string> = {
  humain: 'Fin Humaine',
  elfe: 'Fin Elfique',
  orc: 'Fin Orc',
  squelette: 'Fin Squelette',
  nain: 'Fin Naine',
};

export function createEndingArchiveId(raceId: RaceId, subclassId: SubclassId): string {
  return `${raceId}:${subclassId}`;
}

export function readEndingArchive(): EndingArchiveEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ENDING_ARCHIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as EndingArchiveEntry[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry) =>
        entry &&
        typeof entry.id === 'string' &&
        typeof entry.unlockedAt === 'string' &&
        RACES.some((race) => race.id === entry.raceId) &&
        SUBCLASSES.some((subclass) => subclass.id === entry.subclassId)
    );
  } catch {
    return [];
  }
}

export function recordEndingArchive(character: CharacterBuild): EndingArchiveEntry[] {
  const entries = readEndingArchive();
  const id = createEndingArchiveId(character.race, character.subclass);
  if (entries.some((entry) => entry.id === id)) return entries;

  const nextEntries = [
    ...entries,
    {
      id,
      raceId: character.race,
      subclassId: character.subclass,
      unlockedAt: new Date().toISOString(),
    },
  ];

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ENDING_ARCHIVE_STORAGE_KEY, JSON.stringify(nextEntries));
    } catch {
      return entries;
    }
  }
  return nextEntries;
}

export function describeEndingArchiveEntry(entry: EndingArchiveEntry): {
  raceLabel: string;
  subclassName: string;
  calamityTitle: string;
} {
  const subclass = SUBCLASSES.find((s) => s.id === entry.subclassId);
  return {
    raceLabel: ENDING_RACE_LABELS[entry.raceId],
    subclassName: subclass?.name ?? entry.subclassId,
    calamityTitle: SUBCLASS_CALAMITIES[entry.subclassId].calamityTitle,
  };
}

export function buildRacialEnding(character: CharacterBuild, flags: GameFlags): EndingSummary {
  const race = RACES.find((r) => r.id === character.race)!;
  const subclass = SUBCLASSES.find((s) => s.id === character.subclass)!;
  const genderObj = GENDERS.find((g) => g.id === character.gender)!;
  const royalTitle =
    character.gender === 'autre' && character.customGenderLabel
      ? character.customGenderLabel
      : genderObj.titleSuffix;

  const calamity = SUBCLASS_CALAMITIES[character.subclass];
  const heroName = character.name.trim() || 'L’Inconnu·e';

  const hadPact = flags.pactsSigned.length > 0;
  const betrayalNote = hadPact
    ? flags.pactsSigned.includes('pact_malakor')
      ? 'Ironie suprême : vous avez écrasé la trahison de Malakor sur les marches du trône… uniquement pour gouverner dix fois pire que lui.'
      : 'Vous avez réduit la révolte de Vespera en cendres, mais même ses ronces maudites auraient été plus clémentes que votre propre règne.'
    : 'Le plus tragique dans cette histoire ? Vous n’aviez même signé aucun pacte occulte : ce désastre vient entièrement de votre propre génie politique.';

  let raceTitle = '';
  let raceSubtitle = '';
  let raceEpilogue = '';

  switch (character.race) {
    case 'humain':
      raceTitle = `La Tyrannie des Formulaires de ${heroName}`;
      raceSubtitle = `Fin Humaine · ${royalTitle} Bureaucrate`;
      raceEpilogue = `À peine la couronne posée sur votre tête de ${royalTitle} humain·e, vous promettez « l’ordre et la rigueur ». Résultat : il faut désormais remplir trois parchemins tamponnés rien que pour traverser la place, une taxe frappe chaque soupir et la queue de l’administration s’étire du Château jusqu’à l’entrée de la Grotte.`;
      break;
    case 'elfe':
      raceTitle = `La Dictature de la Beauté de ${heroName}`;
      raceSubtitle = `Fin Elfique · ${royalTitle} Eugéniste`;
      raceEpilogue = `Les Elfes étant persuadés d’incarner la perfection esthétique, vous décrétez une épuration impitoyable de tout ce qui vous paraît « laid » : les Orcs, les Nains et les paysans au nez tordu sont chassés ou rayés des registres. Il ne reste plus que des gens ravissants mais terrorisés : dès qu’un couple donne naissance à un bébé jugé moche, il le planque en panique dans la cave derrière un rideau de velours !`;
      break;
    case 'orc':
      raceTitle = `Le Chaos du Dernier Navet de ${heroName}`;
      raceSubtitle = `Fin Orc · Chef·fe de la Famine Joyeuse`;
      raceEpilogue = `Pour vous venger des villageois qui vous traitaient de monstre, vous fracassez le trône, interdisez l’agriculture et transformez l’auberge de Barnabé en arène de boue. Six mois plus tard, les champs sont en ruine et chevaliers comme paysans s’entretuent joyeusement à coups de pelle pour le dernier navet grillé sur votre hache.`;
      break;
    case 'squelette':
      raceTitle = `La Nécropole Silencieuse de ${heroName}`;
      raceSubtitle = `Fin Squelette · Monarque du Néant Propre`;
      raceEpilogue = `Excédé·e par le vacarme des vivants qui hurlaient en vous voyant passer, vous décidez de « libérer » tout le royaume du fardeau fatigant d’avoir de la chair et des poumons. Vous régnez désormais sur un cimetière impeccablement balayé par des serviteurs squelettes muets, en sirotant du vin qui traverse aussitôt vos côtes pour tomber sur le tapis.`;
      break;
    case 'nain':
      raceTitle = `Le Bunker Souterrain de ${heroName}`;
      raceSubtitle = `Fin Naine · Haut·e Paranoïaque des Profondeurs`;
      raceEpilogue = `Convaincu·e que le ciel va vous tomber sur la tête, vous faites murer toutes les fenêtres, cheminées et portes du royaume à coups de blocs de granit. La lumière du soleil est déclarée haute trahison : vos sujets creusent sans fin des galeries humides à la lueur des torches pendant que vous dormez sur un tas d’or inutilisable.`;
      break;
  }

  return {
    title: `${raceTitle} · ${calamity.calamityTitle}`,
    subtitle: `${raceSubtitle} · ${subclass.name}`,
    badgeLabel: `Fin · ${race.name} × ${subclass.name}`,
    calamityTitle: calamity.calamityTitle,
    effectType: calamity.effectType,
    imageUrl: ENDING_IMAGES[character.race],
    epilogue: [raceEpilogue, calamity.calamityText],
    betrayalNote,
  };
}
