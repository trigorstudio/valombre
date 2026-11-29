export type GameScreenState = 'title' | 'creation' | 'playing' | 'paused' | 'gameover';

export type GenderId = 'homme' | 'femme' | 'non_binaire' | 'fluide' | 'autre';

export type RaceId = 'humain' | 'elfe' | 'orc' | 'squelette' | 'nain';

export type SubraceId =
  | 'humain_imperial'
  | 'humain_nordique'
  | 'humain_cotier'
  | 'elfe_solaire'
  | 'elfe_sylvain'
  | 'elfe_noir'
  | 'orc_steppes'
  | 'orc_fer'
  | 'orc_cendres'
  | 'squelette_chevalier'
  | 'squelette_erudit'
  | 'squelette_spectre'
  | 'nain_profondeurs'
  | 'nain_forges';

export type ClassId = 'magicien' | 'guerrier' | 'rodeur' | 'clerc' | 'occultiste';

export type SubclassId =
  | 'magicien_feu'
  | 'magicien_tenebres'
  | 'magicien_foudre'
  | 'magicien_givre'
  | 'guerrier_rempart'
  | 'guerrier_berserker'
  | 'guerrier_duelliste'
  | 'rodeur_ombre'
  | 'rodeur_traqueur'
  | 'rodeur_charmeur'
  | 'clerc_aube'
  | 'clerc_inquisiteur'
  | 'clerc_tombes'
  | 'occultiste_abysse'
  | 'occultiste_sang'
  | 'occultiste_astres';

export type StatKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export type StatsBlock = Record<StatKey, number>;

export type PassiveId =
  | 'nyctalope'
  | 'discretion'
  | 'eloquence_doree'
  | 'peau_de_pierre'
  | 'sixieme_sens'
  | 'sang_froid'
  | 'main_leste'
  | 'miracule';

export type CurseId =
  | 'myope'
  | 'unijambiste'
  | 'langue_fourchue'
  | 'os_de_verre'
  | 'poisse_chronique'
  | 'phobie_du_sang';

export type ZoneId = 'castle' | 'village' | 'meadow' | 'forest' | 'cave';

export interface GenderOption {
  id: GenderId;
  label: string;
  pronoun: string;
  titleSuffix: string;
  description: string;
}

export interface RaceOption {
  id: RaceId;
  name: string;
  subtitle: string;
  description: string;
  socialReaction: string;
  tokenColor: string;
  tokenAccent: string;
  statBonuses: Partial<StatsBlock>;
}

export interface SubraceOption {
  id: SubraceId;
  raceId: RaceId;
  name: string;
  description: string;
  traitNote: string;
  statBonuses: Partial<StatsBlock>;
}

export interface ClassOption {
  id: ClassId;
  name: string;
  description: string;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  primaryStat: StatKey;
  statBonuses: Partial<StatsBlock>;
}

export interface SubclassOption {
  id: SubclassId;
  classId: ClassId;
  name: string;
  description: string;
  signatureSkillName: string;
  signatureSkillDesc: string;
  skillPowerMultiplier: number;
  skillHealRatio?: number;
  skillDrainRatio?: number;
  statBonuses: Partial<StatsBlock>;
}

export interface PassiveOption {
  id: PassiveId;
  name: string;
  description: string;
  mechanicalEffect: string;
  isMiracle?: boolean;
}

export interface CurseOption {
  id: CurseId;
  name: string;
  description: string;
  mechanicalPenalty: string;
}

export interface CharacterBuild {
  name: string;
  gender: GenderId;
  customGenderLabel?: string;
  race: RaceId;
  subrace: SubraceId;
  charClass: ClassId;
  subclass: SubclassId;
  allocatedStats: StatsBlock;
  passives: PassiveId[];
  curses: CurseId[];
}

export interface DerivedStats {
  finalStats: StatsBlock;
  modifiers: StatsBlock;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  trapBonus: number;
  d20Penalty: number;
  dodgeChance: number;
  accuracyBonus: number;
  cursesNegated: boolean;
  effectiveCurses: CurseId[];
}

export interface GameFlags {
  talkedNpcs: string[];
  completedQuests: string[];
  pactsSigned: string[];
  triggeredTraps: string[];
  defeatedEnemies: string[];
  treasureLooted: boolean;
  kingDefeated: boolean;
  betrayalResolved: boolean;
  bonusHp: number;
  bonusAtk: number;
  bonusDef: number;
  gold: number;
  potions: number;
  items: string[];
}

export type RollOutcomeTier = 'crit_fail' | 'fail' | 'success' | 'crit_success';

export interface D20RollResult {
  raw: number;
  modifier: number;
  penalty: number;
  total: number;
  dc: number;
  tier: RollOutcomeTier;
}

export interface ChoiceCondition {
  races?: RaceId[];
  excludeRaces?: RaceId[];
  subraces?: SubraceId[];
  classes?: ClassId[];
  subclasses?: SubclassId[];
  genders?: GenderId[];
  passives?: PassiveId[];
  curses?: CurseId[];
  requireFlag?: string;
  forbidFlag?: string;
  minGold?: number;
}

export interface ChoiceOutcome {
  narrative: string;
  grantGold?: number;
  grantPotions?: number;
  grantHp?: number;
  healHp?: number;
  damageHp?: number;
  grantAtk?: number;
  grantDef?: number;
  grantItem?: string;
  markQuest?: string;
  signPact?: string;
  startCombatEnemyId?: string;
  markTalked?: boolean;
}

export interface DialogueChoice {
  id: string;
  label: string;
  tag?: string;
  condition?: ChoiceCondition;
  rollStat?: StatKey;
  dc?: number;
  bonusIfPassives?: PassiveId[];
  penaltyIfCurses?: CurseId[];
  outcomes: {
    crit_success?: ChoiceOutcome;
    success: ChoiceOutcome;
    fail?: ChoiceOutcome;
    crit_fail?: ChoiceOutcome;
  };
}

export interface NpcDef {
  id: string;
  zoneId: ZoneId;
  name: string;
  role: string;
  xPercent: number;
  tokenColor: string;
  tokenInitials: string;
  kind: 'npc' | 'mob' | 'boss' | 'chest';
  enemyId?: string;
  isAggressive?: boolean;
  intercepts?: boolean;
  greetingByRace: Record<RaceId, string>;
  choices: DialogueChoice[];
}

export interface TrapDef {
  id: string;
  zoneId: ZoneId;
  name: string;
  description: string;
  xPercent: number;
  dc: number;
  stat: StatKey;
  damageOnFail: number;
  damageOnCritFail: number;
  critFailEvent: string;
  failEvent: string;
  successEvent: string;
  critSuccessEvent: string;
}

export interface ZoneDef {
  id: ZoneId;
  name: string;
  subtitle: string;
  description: string;
  bgImage: string;
  leftZone: ZoneId | null;
  rightZone: ZoneId | null;
  leftLabel?: string;
  rightLabel?: string;
}

export interface EnemyDef {
  id: string;
  name: string;
  title: string;
  zoneId: ZoneId;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  tokenColor: string;
  isBoss?: boolean;
  isKing?: boolean;
  isBetrayer?: boolean;
  artId?: string;
  specialAbilityName: string;
  specialMultiplier: number;
  rewardGold: number;
  rewardItem?: string;
  rewardAtk?: number;
  rewardDef?: number;
  rewardHp?: number;
  rewardPotions?: number;
}

export interface CombatLogEntry {
  turn: number;
  actor: 'player' | 'enemy' | 'system';
  text: string;
  damage?: number;
  heal?: number;
  isCrit?: boolean;
  isSpecial?: boolean;
  isDodge?: boolean;
}

export interface CombatState {
  enemy: EnemyDef;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  turn: number;
  nextActor: 'player' | 'enemy';
  status: 'fighting' | 'victory' | 'defeat';
  playerPotions: number;
  logs: CombatLogEntry[];
  lastHitActor: 'player' | 'enemy' | null;
  lastHitText: string | null;
  lastHitWasDodge?: boolean;
}

export type EndingEffectType =
  | 'storm'
  | 'fire'
  | 'dark'
  | 'frost'
  | 'iron'
  | 'blood'
  | 'nature'
  | 'light'
  | 'astral';

export interface EndingSummary {
  title: string;
  subtitle: string;
  epilogue: string[];
  badgeLabel: string;
  calamityTitle: string;
  effectType: EndingEffectType;
  imageUrl: string;
  betrayalNote: string | null;
}
