import React from 'react';
import type { ClassId, GenderId, RaceId, SubclassId } from '../game/types';

export interface BustPortraitProps {
  label: string;
  race?: RaceId;
  charClass?: ClassId;
  subclass?: SubclassId;
  gender?: GenderId;
  npcId?: string;
  enemyId?: string;
  kind?: 'player' | 'npc' | 'mob' | 'boss' | 'chest';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero' | 'map' | 'giant';
  facing?: 'left' | 'right';
  highlight?: boolean;
  hitFlash?: boolean;
  crowned?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BustPortraitProps['size']>, string> = {
  sm: 'w-11 h-12',
  md: 'w-20 h-24',
  lg: 'w-24 h-28',
  xl: 'w-28 h-32',
  hero: 'w-[30vh] h-[33vh]',
  map: 'w-[22vh] h-[24vh]',
  giant: 'w-[44vh] h-[66vh]',
};

function getSubclassAuraColor(subclass?: SubclassId): string {
  if (!subclass) return '#D4A853';
  if (subclass === 'magicien_feu' || subclass === 'clerc_inquisiteur') return '#F97316';
  if (subclass === 'magicien_foudre') return '#38BDF8';
  if (subclass === 'magicien_givre') return '#BAE6FD';
  if (subclass === 'magicien_tenebres' || subclass === 'occultiste_abysse') return '#A855F7';
  if (subclass === 'occultiste_sang' || subclass === 'guerrier_berserker') return '#EF4444';
  if (subclass === 'clerc_aube' || subclass === 'rodeur_charmeur') return '#FACC15';
  if (subclass === 'rodeur_traqueur') return '#4ADE80';
  return '#D4A853';
}

function renderPlayerBust(
  race: RaceId = 'humain',
  charClass: ClassId = 'magicien',
  subclass?: SubclassId,
  gender: GenderId = 'homme',
  crowned?: boolean
) {
  const aura = getSubclassAuraColor(subclass);

  // Palette per race
  const skin =
    race === 'elfe'
      ? { base: '#F1D6C2', shade: '#D4AC92', rim: '#FFF0E5' }
      : race === 'orc'
      ? { base: '#6D8C48', shade: '#48612C', rim: '#93B668' }
      : race === 'squelette'
      ? { base: '#E4DFD3', shade: '#A9A295', rim: '#F7F4EC' }
      : race === 'nain'
      ? { base: '#DFAD8C', shade: '#B57D5D', rim: '#F2CCB3' }
      : { base: '#E5B99A', shade: '#BD8A6A', rim: '#F6D5BE' };

  const hairColor =
    race === 'elfe'
      ? '#EBD8A0'
      : race === 'orc'
      ? '#1E201D'
      : race === 'nain'
      ? '#9A4824'
      : '#3D2B22';

  const armor =
    charClass === 'guerrier'
      ? { main: '#5A6372', dark: '#313742', trim: '#D4A853' }
      : charClass === 'magicien'
      ? { main: '#25395C', dark: '#141F36', trim: aura }
      : charClass === 'rodeur'
      ? { main: '#2A543B', dark: '#173122', trim: '#B68A52' }
      : charClass === 'clerc'
      ? { main: '#6E6454', dark: '#3F382F', trim: '#F3D285' }
      : { main: '#3D234A', dark: '#211129', trim: '#C084FC' };

  const longHair = gender === 'femme' || gender === 'fluide' || race === 'elfe';

  return (
    <g>
      {/* Back cloak / hood / hair flowing in 3/4 perspective */}
      {longHair && race !== 'squelette' && (
        <path
          d="M36 42 C24 58, 22 86, 28 112 L52 108 L54 44 Z"
          fill={hairColor}
          stroke="#111319"
          strokeWidth="1.5"
        />
      )}
      {charClass === 'rodeur' && (
        <path
          d="M34 32 C22 48, 20 82, 24 114 L50 112 L48 36 Z"
          fill={armor.dark}
          stroke="#0D0E12"
          strokeWidth="1.5"
        />
      )}
      {charClass === 'guerrier' && (
        <path d="M26 76 L16 122 L42 124 L48 80 Z" fill="#7D2424" stroke="#111319" strokeWidth="1.5" />
      )}

      {/* 3/4 Torso & Shoulders (angled rightward in 3/4 view) */}
      <path
        d="M24 128 C25 96, 36 82, 54 78 L78 79 C92 84, 98 98, 97 128 Z"
        fill={armor.main}
        stroke="#0D0E12"
        strokeWidth="2"
      />
      {/* Torso shading on far side */}
      <path
        d="M72 79 C88 84, 96 98, 96 128 L76 128 L70 84 Z"
        fill={armor.dark}
        opacity="0.7"
      />
      {/* Near Shoulder Pauldron / Mantle (left/front shoulder larger in 3/4 view) */}
      <path
        d="M19 102 C18 82, 34 74, 52 80 C46 92, 38 102, 22 106 Z"
        fill={armor.main}
        stroke={armor.trim}
        strokeWidth="2"
      />
      {/* Far Shoulder */}
      <path
        d="M78 80 C92 78, 101 86, 100 98 C92 98, 84 94, 78 84 Z"
        fill={armor.dark}
        stroke={armor.trim}
        strokeWidth="1.5"
      />

      {/* Class Chest Details */}
      {charClass === 'rodeur' && (
        <path d="M36 82 L80 126" stroke="#855832" strokeWidth="6" strokeLinecap="round" />
      )}
      {charClass === 'clerc' && (
        <g>
          <path d="M48 82 L54 126 M74 82 L68 126" stroke={armor.trim} strokeWidth="4.5" />
          <circle cx="62" cy="100" r="6" fill={armor.trim} stroke="#111319" strokeWidth="1.5" />
        </g>
      )}
      {charClass === 'occultiste' && (
        <g>
          <path d="M32 78 L42 62 L52 80 M76 78 L86 64 L90 82" fill={armor.dark} stroke={armor.trim} strokeWidth="1.6" />
          <circle cx="24" cy="70" r="5" fill={aura} opacity="0.85" />
        </g>
      )}
      {charClass === 'magicien' && (
        <g>
          <path d="M40 80 L64 106 L82 82" fill="none" stroke={armor.trim} strokeWidth="2.5" />
          <circle cx="96" cy="70" r="6" fill={aura} opacity="0.9" />
          <circle cx="96" cy="70" r="10" fill={aura} opacity="0.25" />
        </g>
      )}
      {charClass === 'guerrier' && (
        <path d="M48 84 L64 108 L78 84" fill="none" stroke={armor.trim} strokeWidth="2.5" />
      )}

      {/* Neck */}
      {race === 'squelette' ? (
        <path d="M54 66 L54 84 M62 66 L62 84 M69 66 L69 84" stroke={skin.shade} strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <path d="M50 66 L50 86 C56 90, 68 89, 72 82 L70 64 Z" fill={skin.shade} />
      )}

      {/* 3/4 Head */}
      {race === 'squelette' ? (
        <g>
          {/* 3/4 Skull cranium + cheekbone + jaw */}
          <path
            d="M42 42 C42 22, 82 20, 84 44 C85 52, 81 58, 78 62 L76 72 C70 76, 56 76, 50 71 L48 61 C43 56, 42 49, 42 42 Z"
            fill={skin.base}
            stroke="#111319"
            strokeWidth="2"
          />
          <path d="M70 28 C81 30, 84 46, 78 58 L74 71" fill="none" stroke={skin.shade} strokeWidth="3" opacity="0.6" />
          {/* Eye sockets with soul glow */}
          <ellipse cx="58" cy="48" rx="5.5" ry="6" fill="#13151B" />
          <ellipse cx="75" cy="48" rx="4.5" ry="5.5" fill="#13151B" />
          <circle cx="59" cy="48" r="2.2" fill="#93C5FD" />
          <circle cx="75" cy="48" r="2" fill="#93C5FD" />
          {/* Nasal cavity + teeth */}
          <path d="M68 54 L65 61 L71 61 Z" fill="#1E2028" />
          <path d="M55 67 H74 M59 64 V71 M64 64 V71 M69 64 V71" stroke="#2B2E38" strokeWidth="1.6" />
        </g>
      ) : (
        <g>
          {/* Far ear (barely visible on right/far side) */}
          {race === 'elfe' && (
            <path d="M81 44 L96 36 L83 52 Z" fill={skin.shade} stroke="#111319" strokeWidth="1.4" />
          )}

          {/* Main 3/4 Face contour */}
          <path
            d="M44 42 C44 22, 82 22, 84 44 C85 56, 79 68, 69 73 C61 76, 51 72, 46 61 C44 55, 44 48, 44 42 Z"
            fill={skin.base}
            stroke="#111319"
            strokeWidth="2"
          />
          {/* Far cheek shadow */}
          <path
            d="M73 30 C82 36, 84 54, 76 66 C73 70, 69 72, 66 73 C74 64, 77 48, 73 30 Z"
            fill={skin.shade}
            opacity="0.55"
          />

          {/* Near ear (left side in 3/4 view) */}
          {race === 'elfe' ? (
            <path d="M45 45 L24 34 L42 54 Z" fill={skin.base} stroke="#111319" strokeWidth="1.6" />
          ) : (
            <ellipse cx="44" cy="50" rx="3.5" ry="5.5" fill={skin.base} stroke="#111319" strokeWidth="1.5" />
          )}

          {/* Eyes & Brows in 3/4 perspective */}
          <path d="M53 42 Q59 39 64 42" fill="none" stroke="#1E1B18" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M71 42 Q76 39 80 42" fill="none" stroke="#1E1B18" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="59" cy="47" rx="3.4" ry="2.4" fill="#FFFDF9" />
          <circle cx="60" cy="47" r="1.7" fill={race === 'elfe' ? '#10B981' : race === 'orc' ? '#DC2626' : '#2563EB'} />
          <ellipse cx="75" cy="47" rx="2.7" ry="2.2" fill="#FFFDF9" />
          <circle cx="76" cy="47" r="1.4" fill={race === 'elfe' ? '#10B981' : race === 'orc' ? '#DC2626' : '#2563EB'} />

          {/* 3/4 Nose */}
          <path d="M68 46 L72 56 L66 58" fill="none" stroke={skin.shade} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Mouth / Orc Tusks */}
          <path d="M61 64 Q67 66 73 63" fill="none" stroke="#5A3327" strokeWidth="2" strokeLinecap="round" />
          {race === 'orc' && (
            <g fill="#F8F3E6" stroke="#111319" strokeWidth="1.2">
              <path d="M58 66 L56 58 L61 64 Z" />
              <path d="M73 64 L76 57 L76 63 Z" />
            </g>
          )}

          {/* Dwarf Thick Braided Beard */}
          {race === 'nain' && (
            <g>
              <path
                d="M46 56 C44 74, 52 94, 65 98 C78 96, 84 78, 82 58 C76 66, 60 68, 46 56 Z"
                fill={hairColor}
                stroke="#111319"
                strokeWidth="1.8"
              />
              <rect x="61" y="84" width="7" height="5" rx="1.5" fill="#D4A853" stroke="#111319" strokeWidth="1" />
            </g>
          )}

          {/* Top Hair / Crown / Wizard Hat */}
          <path
            d="M41 44 C38 24, 56 16, 76 21 C86 24, 88 36, 84 42 C78 30, 58 28, 46 42 Z"
            fill={hairColor}
            stroke="#111319"
            strokeWidth="1.6"
          />
          {charClass === 'magicien' && !crowned && (
            <path
              d="M32 34 L63 8 L90 33 Q64 38 32 34 Z"
              fill={armor.main}
              stroke={armor.trim}
              strokeWidth="1.8"
            />
          )}
        </g>
      )}

      {/* Optional Royal Crown */}
      {crowned && (
        <path
          d="M45 27 L42 13 L55 21 L64 9 L73 21 L85 13 L82 27 Z"
          fill="#F3D285"
          stroke="#7C5812"
          strokeWidth="1.6"
        />
      )}
    </g>
  );
}

function renderNpcOrEnemyBust(npcId?: string, enemyId?: string, kind?: BustPortraitProps['kind'], crowned?: boolean) {
  const id = enemyId || npcId || '';

  // TREASURE CHEST (3/4 isometric cutout)
  if (kind === 'chest' || npcId === 'chest_cave_treasure') {
    return (
      <g>
        <path d="M22 66 L60 48 L98 64 L98 110 L60 128 L22 110 Z" fill="#784212" stroke="#111319" strokeWidth="2.2" />
        <path d="M22 66 L60 82 L98 64 L60 48 Z" fill="#B4691E" stroke="#F3D285" strokeWidth="2" />
        <path d="M22 66 L60 82 L60 128 L22 110 Z" fill="#8C4E14" stroke="#D4A853" strokeWidth="2" />
        <path d="M60 82 L98 64 L98 110 L60 128 Z" fill="#5E330C" stroke="#D4A853" strokeWidth="2" />
        <circle cx="78" cy="92" r="7" fill="#F3D285" stroke="#111319" strokeWidth="1.8" />
        <circle cx="78" cy="92" r="12" fill="#F3D285" opacity="0.25" />
      </g>
    );
  }

  // MEADOW SLIME (3/4 translucent golden slime with floating potion inside!)
  if (id === 'meadow_slime' || id === 'mob_meadow_slime') {
    return (
      <g>
        <path
          d="M22 114 C16 86, 30 48, 60 46 C90 44, 104 80, 98 114 C86 126, 34 126, 22 114 Z"
          fill="#EAB308"
          fillOpacity="0.88"
          stroke="#713F12"
          strokeWidth="2.2"
        />
        <ellipse cx="46" cy="64" rx="10" ry="5" transform="rotate(-22 46 64)" fill="#FEF08A" opacity="0.7" />
        {/* Floating vial inside */}
        <rect x="34" y="84" width="12" height="16" rx="4" transform="rotate(-18 40 92)" fill="#EF4444" opacity="0.75" stroke="#FEF2F2" strokeWidth="1.2" />
        {/* 3/4 menacing cute eyes */}
        <ellipse cx="58" cy="76" rx="4.5" ry="5.5" fill="#1C1917" />
        <ellipse cx="77" cy="75" rx="4" ry="5" fill="#1C1917" />
        <circle cx="59" cy="74" r="1.5" fill="#FEF9C3" />
        <circle cx="78" cy="73" r="1.3" fill="#FEF9C3" />
      </g>
    );
  }

  // MEADOW WOLF (3/4 snarling silver wolf bust)
  if (id === 'meadow_wolf' || id === 'mob_meadow_wolf') {
    return (
      <g>
        {/* Shaggy neck/chest fur */}
        <path d="M22 126 C24 94, 38 76, 56 72 L86 78 C96 92, 98 112, 96 126 Z" fill="#475569" stroke="#0F172A" strokeWidth="2" />
        <path d="M36 86 L46 112 L58 94 L68 114 L78 88" fill="#94A3B8" opacity="0.7" />
        {/* Wolf head & snout in 3/4 */}
        <path d="M36 48 L30 22 L52 38 L70 34 L82 18 L84 44 L98 58 L92 70 L72 74 L46 72 Z" fill="#64748B" stroke="#0F172A" strokeWidth="2" />
        <path d="M74 52 L98 58 L90 68 L70 68 Z" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="95" cy="58" r="3" fill="#0F172A" />
        <circle cx="62" cy="48" r="3.5" fill="#FACC15" />
        <circle cx="78" cy="47" r="3" fill="#FACC15" />
        <path d="M76 66 L78 72 L82 66 L86 71 L89 65" fill="#F8FAFC" />
      </g>
    );
  }

  // FOREST GOBLIN (3/4 green goblin thief with notched dagger)
  if (id === 'forest_goblin' || id === 'mob_forest_goblin') {
    return (
      <g>
        <path d="M26 126 C28 96, 40 82, 58 80 L84 82 C94 92, 96 110, 96 126 Z" fill="#3F2E21" stroke="#0D0E12" strokeWidth="2" />
        {/* Big goblin ears */}
        <path d="M44 48 L12 36 L40 60 Z" fill="#65A30D" stroke="#0D0E12" strokeWidth="1.8" />
        <path d="M80 46 L108 32 L82 58 Z" fill="#4D7C0F" stroke="#0D0E12" strokeWidth="1.8" />
        {/* Goblin face */}
        <path d="M42 46 C42 26, 82 26, 84 46 C85 62, 75 74, 62 74 C49 74, 42 62, 42 46 Z" fill="#84CC16" stroke="#0D0E12" strokeWidth="2" />
        <path d="M68 48 L88 58 L70 62 Z" fill="#65A30D" stroke="#0D0E12" strokeWidth="1.5" />
        <circle cx="57" cy="46" r="3.6" fill="#FEF08A" />
        <circle cx="74" cy="46" r="3.2" fill="#FEF08A" />
        <circle cx="58" cy="46" r="1.4" fill="#111319" />
        <circle cx="75" cy="46" r="1.3" fill="#111319" />
        <path d="M54 64 Q64 70 75 63" fill="none" stroke="#111319" strokeWidth="2" />
        {/* Dagger */}
        <path d="M92 84 L106 54 L98 92 Z" fill="#CBD5E1" stroke="#0D0E12" strokeWidth="1.5" />
      </g>
    );
  }

  // FOREST SPIDER (3/4 giant violet arachnid bust)
  if (id === 'forest_spider' || id === 'mob_forest_spider') {
    return (
      <g>
        {/* Spider legs framing 3/4 */}
        <path d="M32 82 L12 52 L22 104 M28 96 L8 88 L18 122 M88 80 L108 50 L98 102 M90 96 L112 86 L102 122" fill="none" stroke="#3B0764" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Cephalothorax */}
        <ellipse cx="60" cy="78" rx="30" ry="26" fill="#581C87" stroke="#0D0E12" strokeWidth="2.2" />
        {/* 6 glowing eyes */}
        <circle cx="50" cy="70" r="3.5" fill="#E879F9" />
        <circle cx="66" cy="70" r="3.5" fill="#E879F9" />
        <circle cx="42" cy="64" r="2.2" fill="#C084FC" />
        <circle cx="74" cy="64" r="2.2" fill="#C084FC" />
        <circle cx="54" cy="60" r="2" fill="#C084FC" />
        <circle cx="62" cy="60" r="2" fill="#C084FC" />
        {/* Fangs */}
        <path d="M48 90 L52 108 L56 92 M64 90 L68 108 L72 92" fill="#E2E8F0" stroke="#0D0E12" strokeWidth="1.4" />
      </g>
    );
  }

  // FOREST BOAR (3/4 charging corrupted boar bust)
  if (id === 'forest_boar' || id === 'mob_forest_boar') {
    return (
      <g>
        <path d="M18 126 C18 88, 34 68, 60 66 C86 64, 102 86, 102 126 Z" fill="#451A03" stroke="#0D0E12" strokeWidth="2.2" />
        {/* Spiky mane */}
        <path d="M38 42 L48 24 L58 38 L70 22 L78 40 Z" fill="#1C1917" />
        {/* Head */}
        <path d="M32 62 C34 38, 80 34, 88 58 L98 76 L80 86 L46 84 Z" fill="#7C2D12" stroke="#0D0E12" strokeWidth="2" />
        {/* Snout */}
        <ellipse cx="90" cy="74" rx="10" ry="8" fill="#A16207" stroke="#0D0E12" strokeWidth="1.8" />
        <circle cx="60" cy="54" r="3.4" fill="#EF4444" />
        <circle cx="78" cy="54" r="3" fill="#EF4444" />
        {/* Curved Ivory Tusks */}
        <path d="M74 80 Q68 62 56 58 Q66 74 72 86 Z" fill="#FEF3C7" stroke="#0D0E12" strokeWidth="1.5" />
        <path d="M96 78 Q106 64 102 52 Q98 68 92 80 Z" fill="#FEF3C7" stroke="#0D0E12" strokeWidth="1.5" />
      </g>
    );
  }

  // CAVE GUARDIAN (Obsidian Rune Golem)
  if (id === 'cave_guardian' || id === 'boss_cave_guardian') {
    return (
      <g>
        <path d="M16 128 L24 72 L50 64 L76 64 L98 76 L104 128 Z" fill="#292524" stroke="#0D0E12" strokeWidth="2.2" />
        {/* Magma cracks */}
        <path d="M40 84 L56 98 L48 118 M74 82 L64 100 L78 116" fill="none" stroke="#F97316" strokeWidth="2.6" strokeLinecap="round" />
        {/* Blocky Golem Head */}
        <path d="M40 32 L64 22 L84 34 L82 68 L44 68 Z" fill="#44403C" stroke="#0D0E12" strokeWidth="2.2" />
        <path d="M48 46 H62 M68 46 H78" stroke="#FB923C" strokeWidth="4" strokeLinecap="round" />
      </g>
    );
  }

  // KING ALDERIC IV (Regal golden armor + crown + ermine cloak)
  if (id === 'king_alderic' || id === 'boss_king_alderic' || crowned) {
    return (
      <g>
        {/* Ermine Crimson Cloak */}
        <path d="M18 128 C20 88, 34 74, 58 72 L86 76 C98 86, 102 104, 102 128 Z" fill="#7F1D1D" stroke="#0D0E12" strokeWidth="2" />
        {/* Golden Breastplate */}
        <path d="M28 128 C30 92, 40 82, 58 80 L78 82 C88 88, 92 102, 92 128 Z" fill="#D4A853" stroke="#78350F" strokeWidth="2" />
        <path d="M20 96 C20 78, 36 74, 50 82 L32 102 Z" fill="#EAB308" stroke="#78350F" strokeWidth="1.8" />
        {/* Neck & Face */}
        <path d="M52 66 V84 H70 V66 Z" fill="#C9987A" />
        <path d="M44 42 C44 24, 82 24, 84 44 C84 58, 76 70, 66 74 C56 76, 45 64, 44 42 Z" fill="#E5B99A" stroke="#111319" strokeWidth="2" />
        {/* Regal Beard & Mustache */}
        <path d="M48 58 C50 74, 62 82, 72 78 C78 72, 82 62, 80 56 C72 62, 56 62, 48 58 Z" fill="#D6D3D1" stroke="#111319" strokeWidth="1.6" />
        <circle cx="59" cy="46" r="2.2" fill="#1E293B" />
        <circle cx="75" cy="46" r="1.9" fill="#1E293B" />
        {/* Heavy Royal Crown */}
        <path d="M42 32 L38 12 L54 22 L64 6 L74 22 L88 12 L84 32 Z" fill="#FACC15" stroke="#78350F" strokeWidth="1.8" />
        <circle cx="64" cy="22" r="3" fill="#DC2626" />
      </g>
    );
  }

  // NAMED NPCS
  if (id === 'npc_barnabe') {
    return (
      <g>
        <path d="M22 128 C24 94, 36 80, 58 78 L84 80 C94 88, 98 106, 98 128 Z" fill="#78350F" stroke="#0D0E12" strokeWidth="2" />
        <path d="M42 82 L46 128 H82 L80 82 Z" fill="#E7E5E4" stroke="#111319" strokeWidth="1.5" />
        <path d="M44 42 C44 22, 82 22, 84 44 C84 60, 74 72, 62 72 C50 72, 44 60, 44 42 Z" fill="#E5B99A" stroke="#111319" strokeWidth="2" />
        <path d="M46 56 C48 70, 62 78, 76 70 C80 64, 82 58, 80 54 C70 60, 56 60, 46 56 Z" fill="#92400E" />
        <circle cx="59" cy="46" r="2" fill="#1C1917" />
        <circle cx="75" cy="46" r="1.8" fill="#1C1917" />
        {/* Wooden Beer Mug */}
        <rect x="86" y="84" width="16" height="20" rx="2" fill="#B45309" stroke="#111319" strokeWidth="1.6" />
        <ellipse cx="94" cy="84" rx="9" ry="4" fill="#FEF3C7" />
      </g>
    );
  }

  if (id === 'npc_borin') {
    return renderPlayerBust('nain', 'guerrier', undefined, 'homme', false);
  }

  if (id === 'npc_malakor' || id === 'betrayer_malakor') {
    return (
      <g>
        <path d="M22 128 C24 92, 36 78, 56 76 L86 78 C96 88, 98 106, 98 128 Z" fill="#3B0764" stroke="#0D0E12" strokeWidth="2" />
        {/* High Courtier Collar */}
        <path d="M36 80 L30 46 L52 68 L74 68 L92 46 L86 80 Z" fill="#581C87" stroke="#D4A853" strokeWidth="1.6" />
        <path d="M45 42 C45 22, 81 22, 83 44 C83 58, 74 70, 63 72 C53 72, 45 58, 45 42 Z" fill="#D6C7C2" stroke="#111319" strokeWidth="2" />
        <path d="M43 40 C43 20, 66 16, 82 28 C76 28, 56 28, 46 42 Z" fill="#1E1B4B" />
        <path d="M53 42 L63 45 M72 44 L80 41" stroke="#1E1B4B" strokeWidth="2" />
        <circle cx="59" cy="48" r="2" fill="#9333EA" />
        <circle cx="75" cy="48" r="1.8" fill="#9333EA" />
        <path d="M60 63 Q68 60 74 63" fill="none" stroke="#4C1D95" strokeWidth="1.8" />
      </g>
    );
  }

  if (id === 'npc_elara') {
    return (
      <g>
        <path d="M24 128 C26 94, 38 80, 58 78 L84 80 C94 90, 96 108, 96 128 Z" fill="#166534" stroke="#0D0E12" strokeWidth="2" />
        <path d="M38 80 L78 124" stroke="#92400E" strokeWidth="5" />
        <path d="M44 42 C44 22, 82 22, 84 44 C84 58, 74 70, 63 72 C52 72, 44 58, 44 42 Z" fill="#F1D4BF" stroke="#111319" strokeWidth="2" />
        <path d="M38 46 C34 22, 62 14, 84 26 C88 34, 88 52, 84 62 L76 42 C64 30, 48 34, 38 46 Z" fill="#78350F" />
        {/* Flower Crown */}
        <circle cx="48" cy="30" r="4" fill="#F472B6" />
        <circle cx="62" cy="25" r="4" fill="#FACC15" />
        <circle cx="76" cy="30" r="4" fill="#A7F3D0" />
        <circle cx="59" cy="47" r="2" fill="#14532D" />
        <circle cx="75" cy="47" r="1.8" fill="#14532D" />
      </g>
    );
  }

  if (id === 'npc_garrick' || id === 'garrick_duel') {
    return (
      <g>
        <path d="M22 128 C24 92, 36 80, 56 78 L86 80 C96 90, 98 108, 98 128 Z" fill="#57534E" stroke="#0D0E12" strokeWidth="2" />
        <path d="M20 100 C20 82, 36 76, 52 84 L32 104 Z" fill="#78716C" stroke="#D6D3D1" strokeWidth="1.8" />
        <path d="M44 42 C44 22, 82 22, 84 44 C84 58, 74 70, 63 72 C52 72, 44 58, 44 42 Z" fill="#D9A889" stroke="#111319" strokeWidth="2" />
        {/* Cheek Scar */}
        <path d="M55 40 L63 58" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" />
        <path d="M42 36 C44 20, 76 18, 84 34 C72 28, 52 28, 42 36 Z" fill="#292524" />
        <circle cx="59" cy="47" r="2" fill="#1C1917" />
        <circle cx="75" cy="47" r="1.8" fill="#1C1917" />
      </g>
    );
  }

  if (id === 'npc_vespera' || id === 'betrayer_vespera') {
    return (
      <g>
        <path d="M22 128 C24 92, 36 78, 58 76 L86 78 C96 88, 98 108, 98 128 Z" fill="#831843" stroke="#0D0E12" strokeWidth="2" />
        {/* Thorny Antlers */}
        <path d="M46 30 L32 10 M40 22 L26 24 M76 30 L90 10 M82 22 L96 24" stroke="#4C1D95" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M44 42 C44 22, 82 22, 84 44 C84 58, 74 70, 63 72 C52 72, 44 58, 44 42 Z" fill="#E8D5E0" stroke="#111319" strokeWidth="2" />
        <path d="M40 42 C40 22, 74 18, 84 36 C74 30, 52 30, 40 42 Z" fill="#1F122B" />
        <circle cx="59" cy="47" r="2.2" fill="#DB2777" />
        <circle cx="75" cy="47" r="2" fill="#DB2777" />
      </g>
    );
  }

  if (id === 'npc_kaelen') {
    return (
      <g>
        <path d="M22 128 C24 94, 38 80, 58 78 L86 80 C96 90, 98 110, 98 128 Z" fill="#334155" stroke="#0D0E12" strokeWidth="2" />
        <path d="M44 42 C44 22, 82 22, 84 44 C84 58, 74 70, 63 72 C52 72, 44 58, 44 42 Z" fill="#DFC3B0" stroke="#111319" strokeWidth="2" />
        {/* Blindfold */}
        <path d="M43 42 H85 V52 H43 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="1.5" />
        {/* Long Hermit Beard */}
        <path d="M48 60 C48 84, 58 106, 66 108 C76 104, 82 84, 80 60 Z" fill="#E2E8F0" stroke="#111319" strokeWidth="1.6" />
      </g>
    );
  }

  if (id === 'npc_senechal') {
    return (
      <g>
        <path d="M22 128 C24 92, 36 80, 58 78 L84 80 C94 90, 96 108, 96 128 Z" fill="#312E81" stroke="#0D0E12" strokeWidth="2" />
        <path d="M44 82 L62 104 L78 82" fill="none" stroke="#FACC15" strokeWidth="3.5" />
        <path d="M44 42 C44 22, 82 22, 84 44 C84 58, 74 70, 63 72 C52 72, 44 58, 44 42 Z" fill="#ECC7B0" stroke="#111319" strokeWidth="2" />
        {/* Velvet Beret */}
        <ellipse cx="62" cy="24" rx="24" ry="9" fill="#4338CA" stroke="#FACC15" strokeWidth="1.6" />
        {/* Monocle */}
        <circle cx="59" cy="47" r="4.5" fill="none" stroke="#FACC15" strokeWidth="1.6" />
        <circle cx="59" cy="47" r="1.8" fill="#1E293B" />
        <circle cx="75" cy="47" r="1.8" fill="#1E293B" />
      </g>
    );
  }

  return renderPlayerBust('humain', 'guerrier');
}

const BustPortraitBase: React.FC<BustPortraitProps> = ({
  label,
  race,
  charClass,
  subclass,
  gender,
  npcId,
  enemyId,
  kind = 'npc',
  size = 'md',
  facing = 'right',
  highlight = false,
  hitFlash = false,
  crowned = false,
  className = '',
}) => {
  const dropShadow = hitFlash
    ? 'drop-shadow(0 0 12px rgba(239,68,68,0.95))'
    : highlight
    ? 'drop-shadow(0 0 10px rgba(246,211,122,0.85)) drop-shadow(0 8px 12px rgba(0,0,0,0.75))'
    : 'drop-shadow(0 8px 12px rgba(0,0,0,0.82))';

  // artwork détouré généré (public/assets/portraits/) ; repli SVG si absent
  // joueur : variante de genre (femme/homme/neutre) puis repli sur le portrait générique de race
  const USE_GENERATED_ART = true; // artworks IA détourés dans public/assets/portraits/
  const artKeys = !USE_GENERATED_ART
    ? [undefined]
    : kind === 'player'
      ? [
          `race_${race}_${gender === 'femme' ? 'femme' : gender === 'homme' ? 'homme' : 'neutre'}`,
          `race_${race}`,
        ]
      : [npcId ?? (enemyId ? `${kind}_${enemyId}` : undefined)];
  const [keyIdx, setKeyIdx] = React.useState(0);
  const [loadedKey, setLoadedKey] = React.useState<string | null>(null);
  const artKey = artKeys[keyIdx] ?? artKeys[0];
  const artOk = loadedKey === artKey;
  // désynchronise la respiration entre les personnages à l'écran
  const breatheDelay = `${(label.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 34) / 10}s`;

  return (
    <div
      className={`relative inline-flex items-end justify-center select-none transition-transform duration-150 ${
        SIZE_CLASSES[size]
      } ${hitFlash ? 'scale-110 brightness-150' : ''} ${className}`}
      style={{
        transform: facing === 'left' ? 'scaleX(-1)' : undefined,
        filter: dropShadow,
      }}
      aria-label={label}
    >
      {!artOk && (
        <svg
          viewBox="0 0 120 132"
          className="w-full h-full overflow-visible breathe"
          style={{ animationDelay: breatheDelay }}
          aria-hidden="true"
        >
          {kind === 'player'
            ? renderPlayerBust(race, charClass, subclass, gender, crowned)
            : renderNpcOrEnemyBust(npcId, enemyId, kind, crowned)}
        </svg>
      )}
      {artKey && (
        <img
          src={`/assets/portraits/${artKey}.png`}
          alt=""
          aria-hidden="true"
          draggable={false}
          onLoad={() => setLoadedKey(artKey ?? null)}
          onError={() => setKeyIdx((i) => Math.min(i + 1, artKeys.length - 1))}
          className={`absolute inset-0 w-full h-full object-contain object-bottom breathe ${artOk ? '' : 'invisible'}`}
          style={{ animationDelay: breatheDelay }}
        />
      )}
    </div>
  );
};

export const BustPortrait = React.memo(BustPortraitBase);
