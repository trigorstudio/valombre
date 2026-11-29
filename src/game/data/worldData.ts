import type { EnemyDef, NpcDef, TrapDef, ZoneDef, ZoneId } from '../types';

export const ZONES: Record<ZoneId, ZoneDef> = {
  castle: {
    id: 'castle',
    name: 'Salle du Trône — Château de Valombre',
    subtitle: 'À l’Ouest du Village · Siège du Roi Aldéric IV',
    description:
      'Les bannières pourpres flottent sous les voûtes de granit. Au bout du tapis écarlate trône le Roi Aldéric IV, entouré de sa garde invisible de légende.',
    bgImage: '/src/assets/images/zone_castle_ink.jpg',
    leftZone: null,
    rightZone: 'village',
    rightLabel: 'Retourner au Village →',
  },
  village: {
    id: 'village',
    name: 'Place de Valombre',
    subtitle: 'Point de départ · Carrefour du Royaume',
    description:
      'Des lanternes d’ambre éclairent les façades à colombages. À l’ouest s’élève la citadelle du Roi ; à l’est s’étendent la prairie dorée et les bois maudits.',
    bgImage: '/src/assets/images/zone_village_ink.jpg',
    leftZone: 'castle',
    rightZone: 'meadow',
    leftLabel: '← Vers le Château',
    rightLabel: 'Vers la Prairie →',
  },
  meadow: {
    id: 'meadow',
    name: 'La Prairie Dorée',
    subtitle: 'À l’Est du Village · Sentier des Herboristes',
    description:
      'Le vent couche les fleurs sauvages sur un chemin de terre battue. Des mercenaires désœuvrés et des guérisseuses y croisent les voyageurs audacieux.',
    bgImage: '/src/assets/images/zone_meadow_ink.jpg',
    leftZone: 'village',
    rightZone: 'forest',
    leftLabel: '← Vers le Village',
    rightLabel: 'Vers la Forêt →',
  },
  forest: {
    id: 'forest',
    name: 'La Forêt des Murmures',
    subtitle: 'Bois Piégés · En route vers la Grotte',
    description:
      'Une brume verdâtre rampe entre les racines noueuses. Braconniers et sorcières ont truffé ce sentier de pièges mortels : avancez avec prudence.',
    bgImage: '/src/assets/images/zone_forest_ink.jpg',
    leftZone: 'meadow',
    rightZone: 'cave',
    leftLabel: '← Vers la Prairie',
    rightLabel: 'Entrer dans la Grotte →',
  },
  cave: {
    id: 'cave',
    name: 'La Grotte du Trésor Ancien',
    subtitle: 'Au fond de la Forêt · Antre du Gardien',
    description:
      'Des piliers gravés de runes orangées veillent sur un coffre scellé. Quiconque survit à son gardien d’obsidienne obtiendra la puissance d’un souverain.',
    bgImage: '/src/assets/images/zone_cave_ink.jpg',
    leftZone: 'forest',
    rightZone: null,
    leftLabel: '← Sortir vers la Forêt',
  },
};

export const ZONE_ORDER: ZoneId[] = ['castle', 'village', 'meadow', 'forest', 'cave'];

export const ENEMIES: Record<string, EnemyDef> = {
  meadow_slime: {
    id: 'meadow_slime',
    name: 'Gluant Doré',
    title: 'Gelée Gloutonne des Prés',
    zoneId: 'meadow',
    maxHp: 46,
    attack: 9,
    defense: 2,
    speed: 9,
    tokenColor: '#CA8A04',
    specialAbilityName: 'Éclaboussure Acide',
    specialMultiplier: 1.35,
    rewardGold: 14,
    rewardPotions: 1,
    rewardHp: 6,
    rewardItem: 'Gelée Solaire (+6 PV, +1 Potion)',
  },
  meadow_wolf: {
    id: 'meadow_wolf',
    name: 'Loup des Hautes Herbes',
    title: 'Prédateur Agile de la Prairie',
    zoneId: 'meadow',
    maxHp: 56,
    attack: 12,
    defense: 3,
    speed: 13,
    tokenColor: '#64748B',
    specialAbilityName: 'Bond à la Gorge',
    specialMultiplier: 1.45,
    rewardGold: 18,
    rewardAtk: 2,
    rewardHp: 5,
    rewardItem: 'Croc du Loup des Prés (+2 ATQ, +5 PV)',
  },
  garrick_duel: {
    id: 'garrick_duel',
    name: 'Garrick le Balafré',
    title: 'Mercenaire de la Prairie',
    zoneId: 'meadow',
    artId: 'npc_garrick',
    maxHp: 58,
    attack: 11,
    defense: 3,
    speed: 11,
    tokenColor: '#8B5A2B',
    specialAbilityName: 'Fente de Vétéran',
    specialMultiplier: 1.4,
    rewardGold: 20,
    rewardAtk: 3,
    rewardHp: 8,
    rewardItem: 'Gantelet de Mercenaire (+3 ATQ, +8 PV)',
  },
  forest_goblin: {
    id: 'forest_goblin',
    name: 'Gribouille le Coupe-Bourse',
    title: 'Pillard Gobelin des Bois',
    zoneId: 'forest',
    maxHp: 68,
    attack: 13,
    defense: 4,
    speed: 12,
    tokenColor: '#4D7C0F',
    specialAbilityName: 'Coup de Surin Vicieux',
    specialMultiplier: 1.45,
    rewardGold: 24,
    rewardAtk: 2,
    rewardPotions: 1,
    rewardItem: 'Dague Dentelée de Gobelin (+2 ATQ, +1 Potion)',
  },
  forest_spider: {
    id: 'forest_spider',
    name: 'Veuve des Murmures',
    title: 'Araignée Géante de la Canopée',
    zoneId: 'forest',
    maxHp: 84,
    attack: 15,
    defense: 5,
    speed: 13,
    tokenColor: '#581C87',
    specialAbilityName: 'Morsure Paralysante',
    specialMultiplier: 1.5,
    rewardGold: 28,
    rewardDef: 2,
    rewardHp: 10,
    rewardItem: 'Carapace Chitineuse (+2 DÉF, +10 PV)',
  },
  forest_boar: {
    id: 'forest_boar',
    name: 'Sanglier Corrompu',
    title: 'Bête Sauvage des Racines',
    zoneId: 'forest',
    maxHp: 92,
    attack: 16,
    defense: 5,
    speed: 10,
    tokenColor: '#7C2D12',
    specialAbilityName: 'Charge d’Ivoire Maudite',
    specialMultiplier: 1.5,
    rewardGold: 30,
    rewardAtk: 3,
    rewardHp: 8,
    rewardItem: 'Défense d’Ivoire (+3 ATQ, +8 PV)',
  },
  cave_guardian: {
    id: 'cave_guardian',
    name: 'Gorgoroth d’Obsidienne',
    title: 'Gardien Séculaire du Trésor',
    zoneId: 'cave',
    maxHp: 115,
    attack: 16,
    defense: 5,
    speed: 10,
    tokenColor: '#9A4726',
    isBoss: true,
    specialAbilityName: 'Onde Tellurique',
    specialMultiplier: 1.55,
    rewardGold: 45,
    rewardAtk: 4,
    rewardItem: 'Clé Runique du Coffre',
  },
  king_alderic: {
    id: 'king_alderic',
    name: 'Roi Aldéric IV',
    title: 'Souverain de Valombre',
    zoneId: 'castle',
    maxHp: 500,
    attack: 25,
    defense: 9,
    speed: 14,
    tokenColor: '#B8860B',
    isBoss: true,
    isKing: true,
    specialAbilityName: 'Sentence de la Couronne',
    specialMultiplier: 1.65,
    rewardGold: 150,
    rewardItem: 'Couronne de Valombre',
  },
  betrayer_malakor: {
    id: 'betrayer_malakor',
    name: 'Malakor l’Usurpateur',
    title: 'Traître du Pacte Sombre',
    zoneId: 'castle',
    artId: 'npc_malakor',
    maxHp: 400,
    attack: 22,
    defense: 6,
    speed: 15,
    tokenColor: '#6D28D9',
    isBoss: true,
    isBetrayer: true,
    specialAbilityName: 'Dague de la Trahison',
    specialMultiplier: 1.6,
    rewardGold: 80,
    rewardItem: 'Sceau de l’Ombre Purifié',
  },
  betrayer_vespera: {
    id: 'betrayer_vespera',
    name: 'Vespera la Régente Pourpre',
    title: 'Sorcière du Pacte Sylvestre',
    zoneId: 'castle',
    artId: 'npc_vespera',
    maxHp: 400,
    attack: 23,
    defense: 5,
    speed: 14,
    tokenColor: '#BE185D',
    isBoss: true,
    isBetrayer: true,
    specialAbilityName: 'Maléfice des Racines',
    specialMultiplier: 1.6,
    rewardGold: 80,
    rewardItem: 'Couronne d’Épines Apaisée',
  },
};

export const FOREST_TRAPS: TrapDef[] = [
  {
    id: 'trap_snare',
    zoneId: 'forest',
    name: 'Collet de Braconnier',
    description: 'Une corde dissimulée sous les feuilles mortes menace de vous hisser la tête en bas.',
    xPercent: 28,
    dc: 12,
    stat: 'dex',
    damageOnFail: 12,
    damageOnCritFail: 22,
    critFailEvent:
      'ÉCHEC CRITIQUE ! La corde se referme sur votre cheville et vous propulse la tête la première dans un buisson de ronces. Un écureuil vous vole 3 pièces d’or pendant que vous pendez dans le vide !',
    failEvent:
      'Le collet claque sous votre botte et vous blesse la jambe avant que vous ne parveniez à trancher la corde.',
    successEvent:
      'Vous repérez la tension du filin au dernier instant et l’enjambez avec souplesse.',
    critSuccessEvent:
      'RÉUSSITE CRITIQUE ! Non seulement vous esquivez le collet, mais vous le retournez avec brio et récupérez une vieille dague oubliée à côté (+2 ATQ) !',
  },
  {
    id: 'trap_thorns',
    zoneId: 'forest',
    name: 'Fosse de Ronces Venimeuses',
    description: 'Des branchages fragiles dissimulent un fossé hérissé d’épines luisantes.',
    xPercent: 54,
    dc: 13,
    stat: 'wis',
    damageOnFail: 14,
    damageOnCritFail: 25,
    critFailEvent:
      'ÉCHEC CRITIQUE ! Vous marchez avec panache sur la planche pourrie, glissez dans la fosse et éternuez si fort qu’un nuage de pollen toxique vous étourdit !',
    failEvent:
      'Le sol cède partiellement : des ronces acérées vous écorchent avant que vous ne remontiez sur le sentier.',
    successEvent:
      'Votre instinct vous fait contourner la terre fraîchement retournée sans une égratignure.',
    critSuccessEvent:
      'RÉUSSITE CRITIQUE ! Vous cueillez au vol une baie médicinale intacte au bord du gouffre et reprenez des forces (+10 PV) !',
  },
  {
    id: 'trap_rune',
    zoneId: 'forest',
    name: 'Rune d’Explosion Sylvestre',
    description: 'Un glyphe instable pulse d’une lueur ambrée au milieu des racines.',
    xPercent: 78,
    dc: 14,
    stat: 'int',
    damageOnFail: 15,
    damageOnCritFail: 26,
    critFailEvent:
      'ÉCHEC CRITIQUE ! Vous tentez de lire la rune à l’envers et prononcez un mot ridicule qui déclenche un geyser de boue brûlante droit sur votre visage !',
    failEvent:
      'La rune grésille et éclate en étincelles brûlantes, roussissant votre équipement.',
    successEvent:
      'Vous tracez un contre-signe dans la mousse et désamorcez la rune en silence.',
    critSuccessEvent:
      'RÉUSSITE CRITIQUE ! Vous absorbez l’énergie pure de la rune dans votre âme (+3 ATQ permanent) !',
  },
];

export const NPCS: NpcDef[] = [
  // ======================== VILLAGE ========================
  {
    id: 'npc_barnabe',
    zoneId: 'village',
    name: 'Barnabé le Tavernier',
    role: 'Aubergiste de la Chopine Dorée',
    xPercent: 28,
    tokenColor: '#92400E',
    tokenInitials: 'BA',
    kind: 'npc',
    greetingByRace: {
      humain:
        '« Bien le bonjour, voyageur ! Une pinte fraîche et un conseil gratuit : le Roi Aldéric est invincible sans le trésor de la Grotte à l’est. »',
      elfe:
        '« Par les étoiles… quelle grâce ! Jamais créature si radieuse n’a foulé mes pavés. Mon auberge, ma bourse, tout est à vous si vous daignez sourire ! »',
      orc:
        '« Hors de ma vue, peau-verte ! Je ne sers pas les monstres des steppes. Dégage avant que je n’appelle la milice ! »',
      squelette:
        '« AAAAAH ! UN MORT-VIVANT ! LES OS MARCHENT ! AU SECOURS, QUELQU’UN, CHASSEZ CETTE ABOMINATION ! »',
      nain:
        '« Haha, un fier enfant des montagnes ! Tire-toi un tabouret, mais ne me casse pas les chopes avec ta hache ! »',
    },
    choices: [
      {
        id: 'barnabe_man_comrade',
        label: 'Trinquer « entre hommes » à la santé du Roi',
        tag: 'Homme · Camaraderie',
        condition: { genders: ['homme'], forbidFlag: 'quest_barnabe_done' },
        rollStat: 'cha',
        dc: 10,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Barnabé tape dans votre dos si fort que vous recrachez votre première gorgée : « ÇA c’est un homme ! » Il débouche sa bouteille personnelle de 40 ans et vous glisse une bourse de vétérans (+30 Or, +2 Potions).',
            grantGold: 30,
            grantPotions: 2,
            markQuest: 'quest_barnabe_done',
          },
          success: {
            narrative:
              'Heureux de trinquer avec « un vrai gaillard », Barnabé vous offre la tournée et vous confie sa meilleure potion de la cave (+1 Potion, +8 PV).',
            grantPotions: 1,
            healHp: 8,
            markQuest: 'quest_barnabe_done',
          },
          fail: {
            narrative:
              'Vous toussez au premier contact de la gnôle : « Pff, on reconnaît les mauviettes de la capitale. » Il vous fait payer le plein tarif, vexé.',
            damageHp: 3,
            markQuest: 'quest_barnabe_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Vous trinquez si fort que la chope explose dans votre œil. Barnabé pleure de rire en ramassant les morceaux… que vous lui devrez (-4 PV).',
            damageHp: 4,
            markQuest: 'quest_barnabe_done',
          },
        },
      },
      {
        id: 'barnabe_woman_flirt',
        label: 'Repousser ses avances lourdes et exiger l’addition gratuite',
        tag: 'Femme · Rebuffade',
        condition: { genders: ['femme'], forbidFlag: 'quest_barnabe_done' },
        rollStat: 'cha',
        dc: 11,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! « Ohla, ma douce, laisse-moi… » « Non. » Claquée du bec, il sirote sa honte et vous sert le repas du Roi pour oublier (+15 PV, +1 Potion, rumeur chiffrée).',
            healHp: 15,
            grantPotions: 1,
            grantGold: 10,
            markQuest: 'quest_barnabe_done',
          },
          success: {
            narrative:
              'Il se prend un râteau magistral devant toute la salle. Pour se racheter une dignité il offre la soupe « sur la maison » (+10 PV).',
            healHp: 10,
            markQuest: 'quest_barnabe_done',
          },
          fail: {
            narrative:
              'Il insiste avec une odeur d’oignon confite. Vous partez avec l’addition ET sa moralité. Rien de gagné.',
            markQuest: 'quest_barnabe_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Votre assiette de ragoût lui part dans la figure ; la salle entière hue, et lui facture le nettoyage à votre solde (-8 Or s’il en reste).',
            grantGold: -8,
            markQuest: 'quest_barnabe_done',
          },
        },
      },
      {
        id: 'barnabe_elf_gift',
        label: 'Accepter avec noblesse les offrandes de Barnabé',
        tag: 'Elfe · Fascination',
        condition: { races: ['elfe'], forbidFlag: 'quest_barnabe_done' },
        rollStat: 'cha',
        dc: 9,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Barnabé pleure d’émotion devant votre beauté céleste. Il vous vide sa caisse, vous offre un médaillon secret, une potion et une soupe royale (+35 Or, +12 PV Max, +2 DEF, +1 Potion) !',
            grantGold: 35,
            grantPotions: 1,
            grantHp: 12,
            healHp: 25,
            grantDef: 2,
            grantItem: 'Médaillon d’Ambre de Barnabé',
            markQuest: 'quest_barnabe_done',
          },
          success: {
            narrative:
              'Ébloui, Barnabé vous remet toute sa bourse du jour, une fiole de soin et un pendentif caché sous son comptoir (+25 Or, +2 DEF, +1 Potion).',
            grantGold: 25,
            grantPotions: 1,
            grantDef: 2,
            grantItem: 'Bourse Secrète de l’Auberge',
            markQuest: 'quest_barnabe_done',
          },
          fail: {
            narrative:
              'Barnabé rougit si fort qu’il renverse la bourse dans le tonneau de bière. Vous récupérez tout de même quelques pièces poisseuses (+10 Or).',
            grantGold: 10,
            markQuest: 'quest_barnabe_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! En voulant poser avec grâce, vous faites tomber un râtelier de chopes sur la tête de Barnabé. Il vous chasse à coups de balai !',
            damageHp: 6,
            markQuest: 'quest_barnabe_done',
          },
        },
      },
      {
        id: 'barnabe_orc_intimidate',
        label: 'Frapper le comptoir du poing pour le forcer à parler',
        tag: 'Orc · Intimidation',
        condition: { races: ['orc'], forbidFlag: 'quest_barnabe_done' },
        rollStat: 'str',
        dc: 12,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Le comptoir se fend en deux dans un craquement héroïque. Barnabé, terrifié mais admiratif, vous glisse sa réserve de viande séchée, une potion et d’or (+25 Or, +12 PV Max, +1 Potion) !',
            grantGold: 25,
            grantPotions: 1,
            grantHp: 12,
            healHp: 20,
            markQuest: 'quest_barnabe_done',
          },
          success: {
            narrative:
              'Barnabé déglutit et vous jette une bourse pour acheter la paix (+15 Or, rumeur sur la Grotte).',
            grantGold: 15,
            markQuest: 'quest_barnabe_done',
          },
          fail: {
            narrative:
              'Barnabé sort une arbalète chargée de sous le comptoir et vous somme de déguerpir.',
            damageHp: 5,
            markQuest: 'quest_barnabe_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Vous ratez le comptoir et frappez un tonneau de vinaigre bouillant qui explose sur vos bottes ! Les villageois rient sous cape.',
            damageHp: 12,
            markQuest: 'quest_barnabe_done',
          },
        },
      },
      {
        id: 'barnabe_skeleton_scare',
        label: 'Claquer des mâchoires et fouiller la caisse pendant qu’il se cache',
        tag: 'Squelette · Terreur',
        condition: { races: ['squelette'], forbidFlag: 'quest_barnabe_done' },
        rollStat: 'dex',
        dc: 11,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Barnabé s’évanouit dans un sac de farine. Vous récupérez tranquillement un anneau porte-bonheur, une potion et sa bourse (+25 Or, +2 ATQ, +1 Potion) !',
            grantGold: 25,
            grantPotions: 1,
            grantAtk: 2,
            grantItem: 'Anneau de l’Aubergiste Évanoui',
            markQuest: 'quest_barnabe_done',
          },
          success: {
            narrative:
              'Tandis qu’il hurle sous son tablier, vous empochez discrètement une poignée de pièces (+15 Or).',
            grantGold: 15,
            markQuest: 'quest_barnabe_done',
          },
          fail: {
            narrative:
              'Barnabé vous lance une poêle en fonte en hurlant et s’enfuit par la porte de derrière !',
            damageHp: 8,
            markQuest: 'quest_barnabe_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Un chien errant entre dans l’auberge, prend votre fémur gauche pour son dîner et s’enfuit avec pendant deux minutes !',
            damageHp: 14,
            markQuest: 'quest_barnabe_done',
          },
        },
      },
      {
        id: 'barnabe_normal_rumor',
        label: 'Négocier un remontant et des informations sur le Château',
        tag: 'Persuasion',
        condition: { excludeRaces: ['orc', 'squelette'], forbidFlag: 'quest_barnabe_done' },
        rollStat: 'cha',
        dc: 11,
        bonusIfPassives: ['eloquence_doree'],
        penaltyIfCurses: ['langue_fourchue'],
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Votre éloquence convainc toute la tablée que vous êtes l’héritier légitime ! Barnabé vous offre son élixir familial (+15 PV Max, +18 Or) !',
            grantGold: 18,
            grantHp: 15,
            healHp: 25,
            grantItem: 'Élixir du Grand-Père Barnabé',
            markQuest: 'quest_barnabe_done',
          },
          success: {
            narrative:
              'Barnabé vous sert un ragoût fortifiant et vous confie que le Gardien de la Grotte garde la Couronne Brisée (+10 PV Max, +10 Or).',
            grantGold: 10,
            grantHp: 10,
            healHp: 15,
            markQuest: 'quest_barnabe_done',
          },
          fail: {
            narrative:
              'Barnabé hausse les épaules : « Pas d’or, pas de ragoût. Mais méfiez-vous du courtisan Malakor sur la place ! »',
            markQuest: 'quest_barnabe_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Vous trébuchez dans le crachoir de l’auberge et insultez par mégarde la bière locale. Barnabé vous facture le nettoyage (-5 Or).',
            grantGold: -5,
            markQuest: 'quest_barnabe_done',
          },
        },
      },
      {
        id: 'barnabe_mage_fire',
        label: 'Allumer sa cheminée d’un claquement de doigts enflammé',
        tag: 'Magicien de Feu',
        condition: { subclasses: ['magicien_feu'], forbidFlag: 'quest_barnabe_fire' },
        outcomes: {
          success: {
            narrative:
              'Émerveillé par vos flammes maîtrisées, Barnabé vous offre un flacon d’huile solaire pour vos sorts (+3 ATQ).',
            grantAtk: 3,
            markQuest: 'quest_barnabe_fire',
          },
        },
      },
      {
        id: 'barnabe_buy_potion',
        label: 'Acheter une Potion de Soin (+30 PV) — 12 Or',
        tag: '12 Or',
        condition: { excludeRaces: ['orc', 'squelette'], minGold: 12 },
        outcomes: {
          success: {
            narrative:
              'Barnabé sort une fiole rubis de sous son comptoir : « À boire dès que ça chauffe ! » (+1 Potion de Soin).',
            grantGold: -12,
            grantPotions: 1,
          },
        },
      },
      {
        id: 'barnabe_leave',
        label: 'Saluer et continuer son chemin',
        outcomes: {
          success: { narrative: 'Vous quittez l’auberge pour explorer la place.' },
        },
      },
    ],
  },
  {
    id: 'npc_borin',
    zoneId: 'village',
    name: 'Borin Martel-d’Acier',
    role: 'Maître Forgeron du Bourg',
    xPercent: 56,
    tokenColor: '#B45309',
    tokenInitials: 'BO',
    kind: 'npc',
    greetingByRace: {
      humain:
        '« L’acier ne ment jamais, l’ami. Montre-moi ce que tu vaux devant l’enclume et je renforcerai ton équipement. »',
      elfe:
        '« Un Elfe devant ma forge ! Si tes mains délicates savent tenir un marteau, j’ai peut-être un bijou d’acier pour toi. »',
      orc:
        '« Enfin un client avec des épaules dignes d’une enclume ! Laisse les idiots du village jacasser, ici on respecte le muscle. »',
      squelette:
        '« Par la barbe de mes ancêtres ! Un tas d’os qui respire… enfin, qui cliquette ! Reste loin du feu si tu ne veux pas devenir de la cendre ! »',
      nain:
        '« Salut à toi, cousin de la pierre ! Viens goûter au chant de la forge, j’ai réservé mon meilleur acier pour un frère ! »',
    },
    choices: [
      {
        id: 'borin_woman_anvil',
        label: '« Une dame à l’enclume ? » Prendre le marteau et lui montrer',
        tag: 'Femme · Force Prouvée',
        condition: { genders: ['femme'], forbidFlag: 'quest_borin_done' },
        rollStat: 'str',
        dc: 12,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Votre frappe fait chanter l’enclume comme les cloches du village. Borin retire son chapeau, rouge : « J’ai jamais rien vu de si beau en trente ans. » Il trempe gratuitement votre lame (+3 ATQ, +1 Potion).',
            grantAtk: 3,
            grantPotions: 1,
            markQuest: 'quest_borin_done',
          },
          success: {
            narrative:
              'L’enclume résonne. Borin hoche gravement et offre la retrempe d’arme « aux prix des filles qu’il n’a pas eues » (+2 ATQ).',
            grantAtk: 2,
            markQuest: 'quest_borin_done',
          },
          fail: {
            narrative:
              'Le marteau ricoche et manque votre pied. « Retourne chez ta mère, poupée. » Vous repartez sans rien, l’ego froissé (-3 PV).',
            damageHp: 3,
            markQuest: 'quest_borin_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Le marteau file dans la caisse à charbon qui explose en pluie noire. Borin vous met dehors en pestant et la forge s’offre un badigeon gratuit (-8 PV, fierté incluse).',
            damageHp: 8,
            markQuest: 'quest_borin_done',
          },
        },
      },
      {
        id: 'borin_beyond_gender',
        label: 'Expliquer que le métal ne juge pas les identités',
        tag: 'Âme Libre · Respect du Métal',
        condition: { genders: ['non_binaire', 'fluide', 'autre'], forbidFlag: 'quest_borin_done' },
        outcomes: {
          success: {
            narrative:
              'Borin vous fixe un long moment, se gratte la barbe… puis hausse les épaules : « Marteau connaît pas les catégories, martèle pour tout le monde. Viens voir. » Sa franchise brute vous gagne : retrempe offerte et un sac de clous porte-bonheur (+2 ATQ, +8 PV).',
            grantAtk: 2,
            healHp: 8,
            grantItem: 'Clous du Forgeron Philosophe',
            markQuest: 'quest_borin_done',
          },
        },
      },
      {
        id: 'borin_dwarf_gift',
        label: 'Échanger les secrets des forges naines avec Borin',
        tag: 'Nain · Fraternité',
        condition: { races: ['nain'], forbidFlag: 'quest_borin_done' },
        outcomes: {
          success: {
            narrative:
              'Borin éclate d’un rire tonitruant et vous forge gratuitement une plaque de mithril (+4 ATQ, +3 DEF).',
            grantAtk: 4,
            grantDef: 3,
            grantItem: 'Plaque Runique de Borin',
            markQuest: 'quest_borin_done',
          },
        },
      },
      {
        id: 'borin_forge_test',
        label: 'Soulever son marteau de guerre pour mériter une arme trempée',
        tag: 'Épreuve de Force',
        condition: { excludeRaces: ['squelette'], forbidFlag: 'quest_borin_done' },
        rollStat: 'str',
        dc: 12,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Vous forgez une lame chantante en trois coups parfaits ! Borin, bouche bée, vous la cède sur-le-champ (+6 ATQ, +2 DEF) !',
            grantAtk: 6,
            grantDef: 2,
            grantItem: 'Lame Trempée de Valombre',
            markQuest: 'quest_borin_done',
          },
          success: {
            narrative:
              'Vous frappez le métal avec assurance. Satisfait, Borin aiguise et renforce votre armement (+4 ATQ).',
            grantAtk: 4,
            grantItem: 'Acier Aiguisé de Borin',
            markQuest: 'quest_borin_done',
          },
          fail: {
            narrative:
              'Le marteau est trop lourd et vous ratez l’enclume. Borin soupire et vous vend tout de même une pierre à aiguiser (+1 ATQ).',
            grantAtk: 1,
            markQuest: 'quest_borin_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Le marteau rebondit sur l’enclume et vous assomme net devant trois apprentis hilares (-10 PV) !',
            damageHp: 10,
            markQuest: 'quest_borin_done',
          },
        },
      },
      {
        id: 'borin_skeleton_calm',
        label: 'Prouver que vous ne lui voulez aucun mal et négocier une armure d’os',
        tag: 'Squelette · Calme',
        condition: { races: ['squelette'], forbidFlag: 'quest_borin_done' },
        rollStat: 'int',
        dc: 12,
        bonusIfPassives: ['eloquence_doree'],
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Fasciné par votre articulation osseuse, Borin soude des rivets d’acier sur vos côtes (+4 DEF, +3 ATQ) !',
            grantAtk: 3,
            grantDef: 4,
            grantItem: 'Rivets d’Acier Sépulcraux',
            markQuest: 'quest_borin_done',
          },
          success: {
            narrative:
              'Borin finit par rire nerveusement et vous lance une vieille hachette pour que vous partiez vite (+3 ATQ).',
            grantAtk: 3,
            markQuest: 'quest_borin_done',
          },
          fail: {
            narrative:
              'Borin brandit ses tenailles brûlantes et vous repousse hors de la forge.',
            damageHp: 7,
            markQuest: 'quest_borin_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Une étincelle enflamme vos vieux bandages funéraires : vous courez en rond en cliquetant comme un chandelier fou !',
            damageHp: 15,
            markQuest: 'quest_borin_done',
          },
        },
      },
      {
        id: 'borin_leave',
        label: 'Quitter la forge',
        outcomes: { success: { narrative: 'Vous laissez résonner le marteau derrière vous.' } },
      },
    ],
  },
  {
    id: 'npc_malakor',
    zoneId: 'village',
    name: 'Malakor le Courtisan Déchu',
    role: 'Éminence Grise · Pactes Interdits',
    xPercent: 80,
    tokenColor: '#5B21B6',
    tokenInitials: 'MA',
    kind: 'npc',
    intercepts: true,
    greetingByRace: {
      humain:
        '« Chut… Le Roi Aldéric m’a banni pour avoir vu la vérité. Signe un pacte avec moi et je t’offrirai une puissance immédiate pour prendre sa couronne. »',
      elfe:
        '« Quelle splendeur… Les imbéciles t’adorent déjà. Avec mon pacte occulte, le trône sera à toi avant demain soir. »',
      orc:
        '« Ils te méprisent tous ici, Orc. Moi, j’aime les conquérants. Scelle mon pacte et écrasons ce Roi arrogant. »',
      squelette:
        '« Oh, délicieux ! Un revenant qui ose marcher en plein jour ! Tu n’as pas peur de la mort, signons un pacte d’ombres… »',
      nain:
        '« L’or des montagnes ne suffit pas à renverser Aldéric, Nain. Mon pacte, si. À toi de choisir ton destin. »',
    },
    choices: [
      {
        id: 'malakor_sign_pact',
        label: 'Signer le Pacte Sombre de Malakor (Gros bonus immédiat, conséquences futures)',
        tag: 'Pacte · Destin lié',
        condition: { forbidFlag: 'pact_malakor' },
        outcomes: {
          success: {
            narrative:
              'Une flamme violette scelle le parchemin entre vos mains. Vous sentez un afflux de puissance brute (+18 PV Max, +5 ATQ, +30 Or). Malakor murmure : « Nous nous reverrons dans la salle du trône… »',
            grantHp: 18,
            healHp: 25,
            grantAtk: 5,
            grantGold: 30,
            grantItem: 'Anneau du Pacte de Malakor',
            signPact: 'pact_malakor',
          },
        },
      },
      {
        id: 'malakor_pickpocket',
        label: 'Tenter de lui dérober sa bourse sans signer son pacte',
        tag: 'Dextérité / Main Leste',
        condition: { forbidFlag: 'quest_malakor_robbed' },
        rollStat: 'dex',
        dc: 13,
        bonusIfPassives: ['main_leste', 'discretion'],
        penaltyIfCurses: ['myope', 'unijambiste'],
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Vous lui soutirez sa bourse ET sa bague runique pendant qu’il ajuste sa cape ! Il ne remarque rien (+30 Or, +2 ATQ) !',
            grantGold: 30,
            grantAtk: 2,
            markQuest: 'quest_malakor_robbed',
          },
          success: {
            narrative:
              'D’un geste vif, vous empochez quelques pièces sans qu’il s’en aperçoive (+16 Or).',
            grantGold: 16,
            markQuest: 'quest_malakor_robbed',
          },
          fail: {
            narrative:
              'Malakor attrape votre poignet avec un sourire glacé et vous repousse vivement.',
            damageHp: 8,
            markQuest: 'quest_malakor_robbed',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Vous attrapez par erreur son flacon de poivre alchimique qui vous explose au nez ! Vous éternuez pendant dix minutes (-12 PV).',
            damageHp: 12,
            markQuest: 'quest_malakor_robbed',
          },
        },
      },
      {
        id: 'malakor_refuse',
        label: 'Refuser ses manigances et s’éloigner',
        outcomes: {
          success: { narrative: 'Malakor s’incline avec un rictus ambigu et disparaît dans l’ombre.' },
        },
      },
    ],
  },

  // ======================== MEADOW ========================
  {
    id: 'mob_meadow_slime',
    zoneId: 'meadow',
    name: 'Gluant Doré',
    role: 'Monstre de la Prairie',
    xPercent: 17,
    tokenColor: '#CA8A04',
    tokenInitials: 'GL',
    kind: 'mob',
    enemyId: 'meadow_slime',
    isAggressive: false,
    greetingByRace: {
      humain: 'Une masse gélatineuse dorée vibre dans les fleurs en digérant une vieille fiole intacte.',
      elfe: 'Le Gluant Doré reflète votre beauté comme un miroir de miel, puis tente de vous avaler la botte.',
      orc: '« Blorp ! » Le gluant semble penser que vos bottes sont comestibles.',
      squelette: 'Le gluant glisse sans crainte vers vos tibias propres pour les polir… ou les dissoudre.',
      nain: 'Une gelée jaune luisante rebondit sur les cailloux du sentier.',
    },
    choices: [
      {
        id: 'fight_meadow_slime',
        label: 'Combattre le Gluant Doré (Autobattler · Récompense : +1 Potion, +6 PV Max, +14 Or)',
        tag: 'Monstre · Prairie',
        condition: { forbidFlag: 'defeated_meadow_slime' },
        outcomes: {
          success: {
            narrative: 'Le Gluant Doré bondit vers vous dans un bruit de flaque !',
            startCombatEnemyId: 'meadow_slime',
          },
        },
      },
      {
        id: 'slime_leave',
        label: 'Contourner la gelée',
        outcomes: { success: { narrative: 'Vous contournez prudemment la flaque dorée.' } },
      },
    ],
  },
  {
    id: 'npc_elara',
    zoneId: 'meadow',
    name: 'Élara l’Herboriste',
    role: 'Cueilleuse des Simples',
    xPercent: 39,
    tokenColor: '#15803D',
    tokenInitials: 'ÉL',
    kind: 'npc',
    greetingByRace: {
      humain:
        '« Prends garde aux ronces si tu vas plus à l’est, voyageur. Je peux te préparer un baume si tu m’aides à trier ces racines. »',
      elfe:
        '« Oh ! Un véritable Elfe ! Votre aura fait éclore les fleurs sous vos pas… Tenez, prenez mon philtre le plus rare et toutes mes économies ! »',
      orc:
        '« Reste à dix pas, brute ! Les orcs piétinent toujours mes herbes médicinales. Va-t’en ou je crie ! »',
      squelette:
        '« MISÉRICORDE ! Un squelette dans mes fleurs ! N’approchez pas de mes paniers, tas d’os maudit ! »',
      nain:
        '« Tu as l’air robuste, maître Nain, mais tu distingues à peine une camomille d’une ortie, pas vrai ? »',
    },
    choices: [
      {
        id: 'elara_sisterhood',
        label: 'Répondre au signe discret du Cercle des Sœurs des Simples',
        tag: 'Femme · Sororité',
        condition: { genders: ['femme'], forbidFlag: 'quest_elara_done' },
        rollStat: 'wis',
        dc: 9,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Élara vous prend les deux mains : « Une sœur ! Enfin ! » Elle vous initie au breuvage des trois lunes et vous remplit les poches de fioles (+2 Potions, +15 PV, +2 DEF).',
            grantPotions: 2,
            healHp: 15,
            grantDef: 2,
            markQuest: 'quest_elara_done',
          },
          success: {
            narrative:
              'Elle sourit : « Les sœurs se rendent service. » Une tisane bleutée restaure vos forces et rejoint votre sacoche (+1 Potion, +10 PV).',
            grantPotions: 1,
            healHp: 10,
            markQuest: 'quest_elara_done',
          },
          fail: {
            narrative:
              'Vous inversez le signe et faites le salut des Braconniers : Élara vous jauge, soupçonneuse, et reprend sa cueillette sans mot dire.',
            markQuest: 'quest_elara_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Vous faites le signe à l’envers : c’est l’insulte rituelle du clan rival. Élara vous asperge d’une décoction urticante (-6 PV).',
            damageHp: 6,
            markQuest: 'quest_elara_done',
          },
        },
      },
      {
        id: 'elara_man_distrust',
        label: 'Jurer sur l’honneur que vous ne piétinerez aucune racine',
        tag: 'Homme · Méfiance',
        condition: { genders: ['homme'], forbidFlag: 'quest_elara_done' },
        rollStat: 'cha',
        dc: 12,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Votre serment est si solennel que trois fées s’arrêtent pour écouter. Élara, attendrie malgré elle : « Le premier homme qui me promet sans mentir. » Potion ancienne et baume offerts (+1 Potion, +10 PV Max).',
            grantPotions: 1,
            grantHp: 10,
            markQuest: 'quest_elara_done',
          },
          success: {
            narrative:
              'Elle plisse les yeux, fouille votre regard… et finit par accepter : « Les hommes cassent tout d’habitude. Soigne la prairie, je te soigne. » (+6 PV).',
            healHp: 6,
            markQuest: 'quest_elara_done',
          },
          fail: {
            narrative:
              '« Serment d’homme vaut racine arrachée. » Elle retourne à ses simples, méfiante. Rien de gagné.',
            markQuest: 'quest_elara_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! En jurant, vous reculez et broyez son unique pied de mandragore centenaire. Son cri fait fuir tous les oiseaux de la prairie (-8 PV).',
            damageHp: 8,
            markQuest: 'quest_elara_done',
          },
        },
      },
      {
        id: 'elara_shifting_soul',
        label: 'Lui montrer que votre âme change de forme comme les saisons',
        tag: 'Âme Libre · Breuvage Lunaire',
        condition: { genders: ['non_binaire', 'fluide', 'autre'], forbidFlag: 'quest_elara_done' },
        rollStat: 'wis',
        dc: 10,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Élara touche votre front et chuchote : « Une âme de rivière… tu m’intéresses. » Le breuvage lunaire qu’elle compose pour vous seul·e scintille entre deux teintes (+2 Potions, +12 PV Max, +1 ATQ).',
            grantPotions: 2,
            grantHp: 12,
            grantAtk: 1,
            markQuest: 'quest_elara_done',
          },
          success: {
            narrative:
              '« Les identités fleurissent comme les champignons : nulle part où on les attend, partout où elles veulent. » Elle vous prépare une infusion mouvante (+1 Potion, +8 PV).',
            grantPotions: 1,
            healHp: 8,
            markQuest: 'quest_elara_done',
          },
          fail: {
            narrative:
              'Elle n’arrive pas à lire votre âme ce soir : « Reviens quand les brumes seront claires. » Ni gain, ni perte.',
            markQuest: 'quest_elara_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! L’infusion mouvante refuse votre gosier et vous mordille la langue. Élara note gravement : « Âme enrhumée. » (-5 PV).',
            damageHp: 5,
            markQuest: 'quest_elara_done',
          },
        },
      },
      {
        id: 'elara_elf_devotion',
        label: 'Remercier Élara et accepter son trésor secret',
        tag: 'Elfe · Adoration',
        condition: { races: ['elfe'], forbidFlag: 'quest_elara_done' },
        outcomes: {
          success: {
            narrative:
              'Élara vous offre son Élixir d’Aube Sacrée, deux fioles curatives et sa bourse secrète (+28 Or, +14 PV Max, soin total, +2 DEF, +2 Potions) !',
            grantGold: 28,
            grantPotions: 2,
            grantHp: 14,
            healHp: 999,
            grantDef: 2,
            grantItem: 'Philtre Secret d’Élara',
            markQuest: 'quest_elara_done',
          },
        },
      },
      {
        id: 'elara_skeleton_soothe',
        label: 'Parler d’une voix douce pour lui prouver votre conscience',
        tag: 'Squelette · Éloquence',
        condition: { races: ['squelette'], passives: ['eloquence_doree'], forbidFlag: 'quest_elara_done' },
        rollStat: 'cha',
        dc: 10,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Votre voix mélodieuse sans cordes vocales l’émerveille. Elle vous offre une huile d’os fortifiante (+15 PV Max, +2 DEF) !',
            grantHp: 15,
            healHp: 25,
            grantDef: 2,
            markQuest: 'quest_elara_done',
          },
          success: {
            narrative:
              'Élara baisse son sécateur, rassurée, et vous laisse boire une décoction régénérante (+15 PV).',
            healHp: 15,
            markQuest: 'quest_elara_done',
          },
          fail: {
            narrative: 'Malgré vos beaux mots, le claquement de vos dents la fait fuir dans les hautes herbes.',
            markQuest: 'quest_elara_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Votre mâchoire inférieure se décroche en pleine phrase et roule dans un terrier de blaireau !',
            damageHp: 8,
            markQuest: 'quest_elara_done',
          },
        },
      },
      {
        id: 'elara_herb_check',
        label: 'Aider Élara à identifier les plantes médicinales',
        tag: 'Test de Sagesse',
        condition: { excludeRaces: ['orc', 'squelette'], forbidFlag: 'quest_elara_done' },
        rollStat: 'wis',
        dc: 11,
        bonusIfPassives: ['sixieme_sens'],
        penaltyIfCurses: ['myope'],
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Vous dénichez une racine de Mandragore Royale rarissime ! Élara vous prépare un tonique légendaire et une potion (+16 PV Max, +2 ATQ, soin complet, +1 Potion) !',
            grantHp: 16,
            healHp: 999,
            grantAtk: 2,
            grantPotions: 1,
            grantItem: 'Tonique de Mandragore',
            markQuest: 'quest_elara_done',
          },
          success: {
            narrative:
              'Vous triez parfaitement les herbes. Élara vous récompense avec un baume curatif et une fiole de voyage (+10 PV Max, +20 PV, +1 Potion).',
            grantHp: 10,
            healHp: 20,
            grantPotions: 1,
            markQuest: 'quest_elara_done',
          },
          fail: {
            narrative:
              'Vous confondez la menthe et l’ortie urticante : vos mains vous démangent horriblement (-5 PV).',
            damageHp: 5,
            markQuest: 'quest_elara_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Vous mâchez une feuille toxique pour "vérifier le goût" et voyez trois lunes vertes tourner autour d’Élara (-12 PV) !',
            damageHp: 12,
            markQuest: 'quest_elara_done',
          },
        },
      },
      {
        id: 'elara_buy_potion',
        label: 'Acheter une Potion de Soin aux herbes (+30 PV) — 10 Or',
        tag: '10 Or',
        condition: { excludeRaces: ['orc', 'squelette'], minGold: 10 },
        outcomes: {
          success: {
            narrative:
              'Élara vous remet un flacon vert émeraude distillé à l’aube (+1 Potion de Soin).',
            grantGold: -10,
            grantPotions: 1,
          },
        },
      },
      {
        id: 'elara_leave',
        label: 'Continuer votre route',
        outcomes: { success: { narrative: 'Vous reprenez le sentier de la prairie.' } },
      },
    ],
  },
  {
    id: 'mob_meadow_wolf',
    zoneId: 'meadow',
    name: 'Loup des Hautes Herbes',
    role: 'Prédateur de la Prairie',
    xPercent: 60,
    tokenColor: '#64748B',
    tokenInitials: 'LO',
    kind: 'mob',
    enemyId: 'meadow_wolf',
    isAggressive: true,
    greetingByRace: {
      humain: 'Un loup argenté montre les crocs au milieu des coquelicots, prêt à bondir.',
      elfe: 'Même fasciné une demi-seconde par votre prestance, le loup reste affamé.',
      orc: 'Le loup reconnaît un prédateur plus massif que lui, mais défend son territoire.',
      squelette: 'Le loup renifle vos os avec avidité, persuadé d’avoir trouvé un buffet ambulant !',
      nain: 'Les yeux jaunes du loup se fixent sur votre ceinture.',
    },
    choices: [
      {
        id: 'fight_meadow_wolf',
        label: 'Affronter le Loup des Hautes Herbes (Autobattler · +2 ATQ, +5 PV Max, +18 Or)',
        tag: 'Monstre · Rapide',
        condition: { forbidFlag: 'defeated_meadow_wolf' },
        outcomes: {
          success: {
            narrative: 'Le Loup pousse un hurlement sec et bondit !',
            startCombatEnemyId: 'meadow_wolf',
          },
        },
      },
      {
        id: 'wolf_calm',
        label: 'Apaiser la bête grâce à votre aura ou votre instinct',
        tag: 'Test de Sagesse',
        condition: { forbidFlag: 'defeated_meadow_wolf' },
        rollStat: 'wis',
        dc: 13,
        bonusIfPassives: ['discretion', 'sixieme_sens'],
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Le loup s’assoit docilement et dépose devant vous un croc d’alpha tombé dans l’herbe (+2 ATQ, +15 Or) !',
            grantAtk: 2,
            grantGold: 15,
            markQuest: 'defeated_meadow_wolf',
          },
          success: {
            narrative: 'Le loup baisse la tête et disparaît dans les fourrés sans combattre.',
            markQuest: 'defeated_meadow_wolf',
          },
          fail: {
            narrative: 'Le loup gronde et vous mord la botte avant que vous ne reculiez (-6 PV) !',
            damageHp: 6,
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Vous tentez de lui gratter l’oreille : il vous lacère le manteau avec rage (-12 PV) !',
            damageHp: 12,
          },
        },
      },
      {
        id: 'wolf_leave',
        label: 'Reculer lentement',
        outcomes: { success: { narrative: 'Vous gardez vos distances avec la bête.' } },
      },
    ],
  },
  {
    id: 'npc_garrick',
    zoneId: 'meadow',
    name: 'Garrick le Balafré',
    role: 'Mercenaire · Maître d’Armes',
    xPercent: 82,
    tokenColor: '#9A3412',
    tokenInitials: 'GA',
    kind: 'npc',
    greetingByRace: {
      humain:
        '« Tu comptes vraiment aller dans la Forêt des Murmures avec cette allure ? Prouve-moi que tu sais encaisser un coup avant d’y entrer ! »',
      elfe:
        '« Jolie frimousse, Elfe, mais les épines de la forêt ne s’inclinent pas devant la beauté. Un duel amical pour t’aguerrir ? »',
      orc:
        '« Ha ! Un vrai guerrier ! Les villageois te fuient, mais moi je respecte ta lame. Viens croiser le fer ! »',
      squelette:
        '« Nom d’un chien… Un squelette armé ! Si tu tiens debout sans muscles, voyons si tu encaisses mon épée ! »',
      nain:
        '« Solide sur tes appuis, Nain. Un combat d’entraînement te fera gagner de l’expérience avant la grotte ! »',
    },
    choices: [
      {
        id: 'garrick_fight',
        label: 'Affronter Garrick en duel automatique (Récompense : +3 ATQ, +8 PV, +20 Or)',
        tag: 'Autobattler · Entraînement',
        condition: { forbidFlag: 'defeated_garrick_duel' },
        outcomes: {
          success: {
            narrative: 'Garrick dégaine son épée émoussée : « En garde ! »',
            startCombatEnemyId: 'garrick_duel',
          },
        },
      },
      {
        id: 'garrick_bribe',
        label: 'Payer 15 Or pour qu’il vous enseigne sa botte secrète sans combattre',
        tag: '15 Or',
        condition: { minGold: 15, forbidFlag: 'defeated_garrick_duel' },
        outcomes: {
          success: {
            narrative:
              'Garrick empoche les pièces avec un clin d’œil et vous montre comment briser la garde d’un adversaire (+3 ATQ).',
            grantGold: -15,
            grantAtk: 3,
            markQuest: 'defeated_garrick_duel',
          },
        },
      },
      {
        id: 'garrick_leave',
        label: 'Passer votre chemin vers la forêt',
        outcomes: { success: { narrative: 'Garrick rengaine sa lame et vous observe partir.' } },
      },
    ],
  },

  // ======================== FOREST ========================
  {
    id: 'mob_forest_goblin',
    zoneId: 'forest',
    name: 'Gribouille le Coupe-Bourse',
    role: 'Pillard Gobelin',
    xPercent: 16,
    tokenColor: '#4D7C0F',
    tokenInitials: 'GR',
    kind: 'mob',
    enemyId: 'forest_goblin',
    isAggressive: false,
    intercepts: true,
    greetingByRace: {
      humain: '« Héhé ! Donne ton or ou goûte à ma rouille, grand escogriffe ! »',
      elfe: '« Ooh… si joli… Gribouille veut tes bottes brillantes ET ta bourse ! »',
      orc: '« Aïe ! Un vrai Orc ! Pardon chef, Gribouille voulait juste faire peur aux autres ! »',
      squelette: '« UN TAS D’OS QUI MARCHE ! Maman ! Reste loin de Gribouille ! »',
      nain: '« Courtaud barbu ! Tes poches sonnent plein de pièces, donne tout ! »',
    },
    choices: [
      {
        id: 'goblin_orc_boss',
        label: 'Lui ordonner de vous céder son butin sur-le-champ',
        tag: 'Orc · Domination',
        condition: { races: ['orc'], forbidFlag: 'defeated_forest_goblin' },
        outcomes: {
          success: {
            narrative:
              'Gribouille tremble de tout son corps et vous jette sa dague, une potion et sa bourse (+24 Or, +2 ATQ, +1 Potion) avant de détaler !',
            grantGold: 24,
            grantAtk: 2,
            grantPotions: 1,
            markQuest: 'defeated_forest_goblin',
          },
        },
      },
      {
        id: 'fight_forest_goblin',
        label: 'Combattre Gribouille (Autobattler · +2 ATQ, +1 Potion, +24 Or)',
        tag: 'Monstre · Forêt',
        condition: { forbidFlag: 'defeated_forest_goblin' },
        outcomes: {
          success: {
            narrative: 'Gribouille bondit d’un buisson en ricanant !',
            startCombatEnemyId: 'forest_goblin',
          },
        },
      },
      {
        id: 'goblin_leave',
        label: 'L’ignorer et avancer sous les arbres',
        outcomes: { success: { narrative: 'Le gobelin vous insulte de loin depuis une branche.' } },
      },
    ],
  },
  {
    id: 'npc_vespera',
    zoneId: 'forest',
    name: 'Vespera la Sorcière des Bois',
    role: 'Gardienne des Ronces · Pactes Sylvestres',
    xPercent: 41,
    tokenColor: '#9D174D',
    tokenInitials: 'VE',
    kind: 'npc',
    greetingByRace: {
      humain:
        '« Peu de mortels arrivent jusqu’ici sans tomber dans mes ronces. Cherches-tu la grotte ou un raccourci de sang ? »',
      elfe:
        '« Cousine ou cousin des anciens bois… Ta beauté est une arme, mais la forêt réclame un tribut. »',
      orc:
        '« Ici, nul racisme de villageois, Orc. La nature n’aime que ceux qui survivent. »',
      squelette:
        '« Oh, merveilleux ! Un revenant purifié par la terre ! Enfin quelqu’un qui comprend que la chair n’est qu’un manteau passager ! »',
      nain:
        '« Loin de tes cavernes de pierre, Nain ? Mes racines connaissent les secrets du sous-sol mieux que tes pioches. »',
    },
    choices: [
      {
        id: 'vespera_skeleton_gift',
        label: 'Communier avec Vespera sur les mystères d’outre-tombe',
        tag: 'Squelette · Affinité Occulte',
        condition: { races: ['squelette'], forbidFlag: 'quest_vespera_skeleton' },
        outcomes: {
          success: {
            narrative:
              'Ravie de discuter avec un véritable mort-vivant, Vespera renforce votre ossature d’une sève nocturne (+18 PV Max, +3 ATQ, soin complet) !',
            grantHp: 18,
            healHp: 999,
            grantAtk: 3,
            grantItem: 'Sève d’Ossements de Vespera',
            markQuest: 'quest_vespera_skeleton',
          },
        },
      },
      {
        id: 'vespera_potion_roll',
        label: 'Goûter son chaudron d’arcane pour gagner en puissance',
        tag: 'Test d’Intelligence / Arcane',
        condition: { forbidFlag: 'quest_vespera_brew' },
        rollStat: 'int',
        dc: 12,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Vous stabilisez parfaitement la potion ! Un pouvoir pur explose dans vos veines (+5 ATQ, +12 PV Max) !',
            grantAtk: 5,
            grantHp: 12,
            healHp: 30,
            markQuest: 'quest_vespera_brew',
          },
          success: {
            narrative:
              'Le breuvage est amer mais revigorant : vos réflexes et vos coups s’aiguisent (+3 ATQ, +15 PV).',
            grantAtk: 3,
            healHp: 15,
            markQuest: 'quest_vespera_brew',
          },
          fail: {
            narrative:
              'Votre langue devient violette pendant un instant et une brûlure d’estomac vous secoue (-8 PV).',
            damageHp: 8,
            markQuest: 'quest_vespera_brew',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Vous buvez la louche entière : vous croassez comme une grenouille pendant trois minutes sous le fou rire de Vespera (-14 PV) !',
            damageHp: 14,
            markQuest: 'quest_vespera_brew',
          },
        },
      },
      {
        id: 'vespera_blood_pact',
        label: 'Conclure le Pacte Pourpre de Vespera (+6 ATQ, +15 PV Max, attention à la trahison)',
        tag: 'Pacte · Conséquence future',
        condition: { forbidFlag: 'pact_vespera' },
        outcomes: {
          success: {
            narrative:
              'Une ronce dorée s’enroule autour de votre poignet et disparaît sous votre peau (+6 ATQ, +15 PV Max). Vespera sourit : « Le trône de Valombre nous appartient bientôt… »',
            grantAtk: 6,
            grantHp: 15,
            healHp: 20,
            grantItem: 'Marque Pourpre de Vespera',
            signPact: 'pact_vespera',
          },
        },
      },
      {
        id: 'vespera_buy_potion',
        label: 'Acheter une potion de sève noire (+30 PV) — 12 Or',
        tag: '12 Or',
        condition: { minGold: 12 },
        outcomes: {
          success: {
            narrative:
              'Vespera puise dans son chaudron une fiole d’un noir laiteux : « La sève guérit tous les corps, même ceux que les villages rejettent. » (+1 Potion de Soin).',
            grantGold: -12,
            grantPotions: 1,
          },
        },
      },
      {
        id: 'vespera_leave',
        label: 'Poursuivre vers l’entrée de la grotte',
        outcomes: { success: { narrative: 'Vous vous enfoncez plus loin dans les bois.' } },
      },
    ],
  },
  {
    id: 'mob_forest_spider',
    zoneId: 'forest',
    name: 'Veuve des Murmures',
    role: 'Araignée Géante',
    xPercent: 65,
    tokenColor: '#581C87',
    tokenInitials: 'VM',
    kind: 'mob',
    enemyId: 'forest_spider',
    isAggressive: true,
    greetingByRace: {
      humain: 'Huit yeux violacés luisent dans les toiles tendues entre deux chênes centenaires.',
      elfe: 'La créature claque des mandibules, insensible au charme elfique.',
      orc: 'Une toile épaisse bloque le passage ; une araignée de la taille d’un cheval en descend.',
      squelette: 'Elle tâte prudemment vos os secs, hésitant à y planter ses crochets venimeux.',
      nain: 'Une monstrueuse arachnide rôde au-dessus du sentier mousseux.',
    },
    choices: [
      {
        id: 'fight_forest_spider',
        label: 'Affronter la Veuve des Murmures (Autobattler · +2 DÉF, +10 PV Max, +28 Or)',
        tag: 'Monstre · Venimeux',
        condition: { forbidFlag: 'defeated_forest_spider' },
        outcomes: {
          success: {
            narrative: 'L’araignée géante se laisse tomber de sa toile, crochets luisants !',
            startCombatEnemyId: 'forest_spider',
          },
        },
      },
      {
        id: 'spider_leave',
        label: 'Passer discrètement sous les toiles',
        outcomes: { success: { narrative: 'Vous évitez les fils collants en silence.' } },
      },
    ],
  },
  {
    id: 'mob_forest_boar',
    zoneId: 'forest',
    name: 'Sanglier Corrompu',
    role: 'Colosse des Sous-Bois',
    xPercent: 88,
    tokenColor: '#7C2D12',
    tokenInitials: 'SC',
    kind: 'mob',
    enemyId: 'forest_boar',
    isAggressive: true,
    greetingByRace: {
      humain: 'Un énorme sanglier aux yeux rouges gratte la terre boueuse devant l’entrée de la grotte.',
      elfe: 'Ses défenses maculées de sève noire raclent l’écorce avec fureur.',
      orc: 'Une bête féroce digne des chasses des steppes !',
      squelette: 'Le sanglier renifle bruyamment et charge presque les arbres à votre odeur d’os ancien.',
      nain: '« Un gros morceau de lard maudit ! » grogne votre instinct de guerrier.',
    },
    choices: [
      {
        id: 'fight_forest_boar',
        label: 'Charger le Sanglier Corrompu (Autobattler · +3 ATQ, +8 PV Max, +30 Or)',
        tag: 'Monstre · Robuste',
        condition: { forbidFlag: 'defeated_forest_boar' },
        outcomes: {
          success: {
            narrative: 'Le Sanglier Corrompu pousse un hurlement guttural et fonce droit sur vous !',
            startCombatEnemyId: 'forest_boar',
          },
        },
      },
      {
        id: 'boar_leave',
        label: 'Se glisser vers la grotte',
        outcomes: { success: { narrative: 'Vous contournez les buissons épais.' } },
      },
    ],
  },

  // ======================== CAVE ========================
  {
    id: 'npc_kaelen',
    zoneId: 'cave',
    name: 'Kaelen l’Ermite Aveugle',
    role: 'Veilleur des Runes',
    xPercent: 25,
    tokenColor: '#475569',
    tokenInitials: 'KA',
    kind: 'npc',
    greetingByRace: {
      humain:
        '« Mes yeux ne voient plus depuis longtemps, mais j’entends le cœur de ceux qui entrent ici. Devant toi veille Gorgoroth… »',
      elfe:
        '« Que tu sois beau ou laid m’importe peu, Elfe. Seule ton âme t’aidera face au Gardien. »',
      orc:
        '« Ne grogne pas, Orc. Je suis aveugle : je ne vois pas tes crocs, seulement la détermination dans ton pas. Tu es le bienvenu ici. »',
      squelette:
        '« J’entends tes os cliqueter doucement. N’aie crainte : dans le noir de cette grotte, nul ne s’enfuit devant ton apparence. »',
      nain:
        '« Tes bottes résonnent comme celles d’un fils de la roche. Écoute mon conseil avant d’affronter Gorgoroth. »',
    },
    choices: [
      {
        id: 'kaelen_soul_reading',
        label: 'Laisser l’aveugle lire votre âme au-delà de la chair',
        tag: 'Âme Libre · Lecture de l’Âme',
        condition: { genders: ['non_binaire', 'fluide', 'autre'], forbidFlag: 'quest_kaelen_done' },
        rollStat: 'wis',
        dc: 10,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Kaelen pose sa main osseuse sur votre visage et rit doucement : « Les autres voient un corps. Moi je vois une constellation qui change de dessin à chaque lune. » Sa bénédiction s’inscrit en runes invisibles sur vos paumes (+3 DEF, +10 PV Max, +1 Potion).',
            grantDef: 3,
            grantHp: 10,
            grantPotions: 1,
            markQuest: 'quest_kaelen_done',
          },
          success: {
            narrative:
              '« Ceux qui te nomment te rangent. Toi, tu es partout et nulle part — parfait état pour un conquérant. » Il trace une rune de clarté sur votre front (+2 DEF, +8 PV).',
            grantDef: 2,
            healHp: 8,
            markQuest: 'quest_kaelen_done',
          },
          fail: {
            narrative:
              'Kaelen hoche sans certitude : « Ton âme bouge trop vite ce soir, même pour moi. » Il retourne à ses runes sans délivrer de bénédiction.',
            markQuest: 'quest_kaelen_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! En lisant votre âme mouvante, Kaelen trébuche dans sa propre mare sacrée et vous entraîne. Rune de clarté ratée, dignité trempée (-6 PV).',
            damageHp: 6,
            markQuest: 'quest_kaelen_done',
          },
        },
      },
      {
        id: 'kaelen_fixed_form',
        label: 'Demander ce que voit un aveugle quand il vous regarde',
        tag: 'Destin Fixe · Oracle',
        condition: { genders: ['homme', 'femme'], forbidFlag: 'quest_kaelen_done' },
        rollStat: 'wis',
        dc: 11,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! « Je vois une forme nette, un titre clair… et derrière, une ombre de couronne qui tremble. » Sa vision vous déstabilise assez pour vous rendre plus prudente·nt (+2 DEF, +10 PV).',
            grantDef: 2,
            healHp: 10,
            markQuest: 'quest_kaelen_done',
          },
          success: {
            narrative:
              '« Ta forme est fixe, ton destin ne l’est pas — c’est déjà beaucoup pour un mortel. » Il vous verse une goutte d’eau de rune bénie (+8 PV).',
            healHp: 8,
            markQuest: 'quest_kaelen_done',
          },
          fail: {
            narrative:
              '« Je vois surtout que tu bouscules mes cailloux. » L’oracle se referme, un peu vexé. Rien d’appris.',
            markQuest: 'quest_kaelen_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Kaelen lit en vous un avenir si laid qu’il vous crache dessus par réflexe rituel. La crasse sacrée pique (-4 PV).',
            damageHp: 4,
            markQuest: 'quest_kaelen_done',
          },
        },
      },
      {
        id: 'kaelen_blessing',
        label: 'Méditer avec l’ermite pour soigner vos plaies et trouver le point faible du Boss',
        tag: 'Test de Sagesse',
        condition: { forbidFlag: 'quest_kaelen_done' },
        rollStat: 'wis',
        dc: 10,
        bonusIfPassives: ['nyctalope', 'sixieme_sens'],
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Kaelen vous révèle la faille exacte dans l’armure d’obsidienne, vous bénit et vous glisse une fiole ancienne (+4 ATQ, +3 DEF, soin complet, +1 Potion) !',
            grantAtk: 4,
            grantDef: 3,
            grantPotions: 1,
            healHp: 999,
            markQuest: 'quest_kaelen_done',
          },
          success: {
            narrative:
              'Vous reprenez votre souffle à la lueur des cristaux et réparez vos blessures (+2 ATQ, soin complet).',
            grantAtk: 2,
            healHp: 999,
            markQuest: 'quest_kaelen_done',
          },
          fail: {
            narrative:
              'Votre esprit reste agité, mais l’ermite vous offre tout de même une gourde d’eau pure (+15 PV).',
            healHp: 15,
            markQuest: 'quest_kaelen_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Vous vous cognez le front contre un stalactite en vous relevant dans la pénombre (-8 PV). Kaelen soupire doucement.',
            damageHp: 8,
            markQuest: 'quest_kaelen_done',
          },
        },
      },
      {
        id: 'kaelen_buy_potion',
        label: 'Acheter une fiole d’eau de rune (+30 PV) — 14 Or',
        tag: '14 Or',
        condition: { minGold: 14 },
        outcomes: {
          success: {
            narrative:
              'Kaelen tâtonne dans sa besace et vous tend une fiole froide gravée de runes : « L’eau de la grotte soigne qui la boit, sans jamais demander son nom ni sa race. » (+1 Potion de Soin).',
            grantGold: -14,
            grantPotions: 1,
          },
        },
      },
      {
        id: 'kaelen_leave',
        label: 'S’avancer vers le Gardien et le Coffre',
        outcomes: { success: { narrative: 'Vous approchez des runes luisantes au fond de la grotte.' } },
      },
    ],
  },
  {
    id: 'boss_cave_guardian',
    zoneId: 'cave',
    name: 'Gorgoroth d’Obsidienne',
    role: 'Boss Gardien du Trésor',
    xPercent: 58,
    tokenColor: '#991B1B',
    tokenInitials: 'GO',
    kind: 'boss',
    enemyId: 'cave_guardian',
    isAggressive: true,
    greetingByRace: {
      humain: '« NUL MORTEL NE TOUCHERA AU COFFRE DU PREMIER ROI ! »',
      elfe: '« TA GRÂCE NE BRISERA PAS MON OBSIDIENNE, ELFE ! »',
      orc: '« VIENS MESURER TA FORCE CONTRE LA PIERRE ÉTERNELLE, ORC ! »',
      squelette: '« RETOURNE À LA POUSSIÈRE D’OÙ TU VIENS, REVENANT ! »',
      nain: '« MÊME LES MARTEL-D’ACIER SE SONT BRISÉS SUR MON BOUCLIER ! »',
    },
    choices: [
      {
        id: 'fight_cave_boss',
        label: 'Engager le combat contre le Gardien (Autobattler)',
        tag: 'Boss de la Grotte',
        condition: { forbidFlag: 'defeated_cave_guardian' },
        outcomes: {
          success: {
            narrative: 'Gorgoroth lève son marteau de basalte ! Le combat s’engage automatiquement.',
            startCombatEnemyId: 'cave_guardian',
          },
        },
      },
    ],
  },
  {
    id: 'chest_cave_treasure',
    zoneId: 'cave',
    name: 'Coffre du Trésor Royal',
    role: 'Reliques de Puissance',
    xPercent: 82,
    tokenColor: '#D4A853',
    tokenInitials: 'TR',
    kind: 'chest',
    greetingByRace: {
      humain: 'Un coffre cerclé d’or ancien repose sur un piédestal runique.',
      elfe: 'Un coffre cerclé d’or ancien rayonne doucement devant vous.',
      orc: 'Un coffre massif renfermant les armes des rois d’antan.',
      squelette: 'Un coffre royal dont l’aura fait vibrer vos ossements.',
      nain: 'Un ouvrage d’orfèvrerie naine intact depuis mille ans.',
    },
    choices: [
      {
        id: 'open_royal_chest',
        label: 'Ouvrir le Coffre et revêtir les Reliques Royales (+50 PV Max, +15 ATQ, +6 DEF)',
        tag: 'Quête Principale · Puissance',
        condition: { requireFlag: 'defeated_cave_guardian', forbidFlag: 'treasure_looted' },
        outcomes: {
          success: {
            narrative:
              'Vous ouvrez le coffre ! Une armure d’or céleste, la Lame Souveraine et deux fioles royales s’unissent à vous (+50 PV Max, soin complet, +15 ATQ, +6 DEF, +60 Or, +2 Potions). Vous êtes désormais prêt à affronter le Roi Aldéric IV au Château !',
            grantHp: 50,
            healHp: 999,
            grantAtk: 15,
            grantDef: 6,
            grantGold: 60,
            grantPotions: 2,
            grantItem: 'Reliques du Premier Souverain',
            markQuest: 'treasure_looted',
          },
        },
      },
      {
        id: 'chest_locked',
        label: 'Le coffre est scellé tant que Gorgoroth vit (Vaincre le Gardien d’abord)',
        tag: 'Verrouillé',
        condition: { forbidFlag: 'defeated_cave_guardian' },
        outcomes: {
          success: {
            narrative: 'Une barrière runique protège le coffre. Vous devez d’abord abattre le Gardien d’Obsidienne !',
          },
        },
      },
    ],
  },

  // ======================== CASTLE ========================
  {
    id: 'npc_senechal',
    zoneId: 'castle',
    name: 'Sénéchal Vane',
    role: 'Chambellan du Château',
    xPercent: 32,
    tokenColor: '#4338CA',
    tokenInitials: 'SV',
    kind: 'npc',
    greetingByRace: {
      humain:
        '« Halte ! Sa Majesté ne reçoit les défis que des héros aguerris. Sans le Trésor de la Grotte, vous courez à votre perte. »',
      elfe:
        '« Seigneur ou Dame Elfe… Quelle prestance ! Même au service du Roi, je dois avouer que vous feriez un monarque inoubliable. »',
      orc:
        '« Un ORC dans la salle du trône ?! Les gardes devraient te jeter aux douves ! Dis un mot et je hurle ! »',
      squelette:
        '« Au secours ! Un squelette ! Oh… le Roi dit que même les morts peuvent réclamer duel, mais gardez vos os loin de moi ! »',
      nain:
        '« Un Nain devant le trône ! Votre peuple a forgé cette couronne jadis, mais le Roi ne la cédera pas sans combat. »',
    },
    choices: [
      {
        id: 'senechal_persuade',
        label: 'Soutirer une faiblesse tactique du Roi Aldéric au Sénéchal',
        tag: 'Charisme / Éloquence',
        condition: { excludeRaces: ['orc', 'squelette'], forbidFlag: 'quest_senechal_done' },
        rollStat: 'cha',
        dc: 13,
        bonusIfPassives: ['eloquence_doree'],
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Séduit par votre assurance royale, Vane vous glisse un philtre royal de garde (+4 ATQ, +15 PV Max) !',
            grantAtk: 4,
            grantHp: 15,
            healHp: 30,
            markQuest: 'quest_senechal_done',
          },
          success: {
            narrative:
              'Vane murmure : « Sa Majesté laisse sa garde ouverte après sa Sentence de la Couronne (+2 ATQ). »',
            grantAtk: 2,
            markQuest: 'quest_senechal_done',
          },
          fail: {
            narrative: 'Vane redresse son col et refuse de trahir le moindre secret royal.',
            markQuest: 'quest_senechal_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! Vous trébuchez sur le tapis rouge et renversez le chandelier royal sur votre propre pied (-10 PV) !',
            damageHp: 10,
            markQuest: 'quest_senechal_done',
          },
        },
      },
      {
        id: 'senechal_orc_roar',
        label: 'Rugir au visage du Sénéchal pour briser son arrogance',
        tag: 'Orc · Intimidation',
        condition: { races: ['orc'], forbidFlag: 'quest_senechal_done' },
        rollStat: 'str',
        dc: 12,
        outcomes: {
          crit_success: {
            narrative:
              'RÉUSSITE CRITIQUE ! Vane s’écroule dans ses velours et laisse tomber sa clé de l’armurerie (+4 ATQ, +2 DEF) !',
            grantAtk: 4,
            grantDef: 2,
            markQuest: 'quest_senechal_done',
          },
          success: {
            narrative: 'Vane recule en tremblant et vous laisse passer librement vers le trône.',
            markQuest: 'quest_senechal_done',
          },
          fail: {
            narrative: 'Vane siffle un garde qui vous lance une pique au passage (-8 PV).',
            damageHp: 8,
            markQuest: 'quest_senechal_done',
          },
          crit_fail: {
            narrative:
              'ÉCHEC CRITIQUE ! En voulant rugir, vous avalez une mouche royale et toussez jusqu’aux larmes devant la cour (-10 PV) !',
            damageHp: 10,
            markQuest: 'quest_senechal_done',
          },
        },
      },
      {
        id: 'senechal_leave',
        label: 'S’avancer vers le Trône Royal',
        outcomes: { success: { narrative: 'Vous marchez droit vers le Roi Aldéric IV.' } },
      },
    ],
  },
  {
    id: 'boss_king_alderic',
    zoneId: 'castle',
    name: 'Roi Aldéric IV',
    role: 'Souverain de Valombre · Boss Final',
    xPercent: 72,
    tokenColor: '#CA8A04',
    tokenInitials: 'RO',
    kind: 'boss',
    enemyId: 'king_alderic',
    greetingByRace: {
      humain:
        '« Ainsi tu veux mon trône, sujet ambitieux ? Viens prouver par les armes que tu mérites cette couronne ! »',
      elfe:
        '« Les villageois t’adorent déjà, Elfe, mais une belle figure ne fait pas un monarque. En garde ! »',
      orc:
        '« Un Orc jusqu’au pied de mon trône ! La garde a donc failli… Qu’importe, je t’écraserai moi-même ! »',
      squelette:
        '« Un revenant ! Contrairement à ces paysans terrifiés, un Roi n’a pas peur des os. Relève ton arme ! »',
      nain:
        '« Tes ancêtres ont bâti ces murs, Nain, mais aujourd’hui c’est moi qui commande la salle du trône ! »',
    },
    choices: [
      {
        id: 'challenge_king',
        label: 'Défier le Roi Aldéric IV pour le Trône (Combat Autobattler)',
        tag: 'Quête Principale · Boss Final',
        condition: { forbidFlag: 'king_defeated' },
        outcomes: {
          success: {
            narrative:
              'Le Roi Aldéric IV descend les marches de son trône, lame royale au clair. Le duel pour le royaume commence !',
            startCombatEnemyId: 'king_alderic',
          },
        },
      },
    ],
  },
];
