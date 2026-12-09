export type CharacterCategory =
  | 'adults'
  | 'seniors'
  | 'kids'
  | 'companions'
  | 'portraits'
  | 'monograms';

export interface CharacterAvatarDef {
  id: string;
  label: string;
  category: CharacterCategory;
  avatarUrl?: string;
  avatarBg: string;
  accentColor: string;
}

export const AVATAR_BG_SWATCHES: { id: string; hex: string; accent: string }[] = [
  { id: 'peach', hex: '#FFD4B8', accent: '#D95765' },
  { id: 'rose', hex: '#FAD1D6', accent: '#B83D4C' },
  { id: 'apricot', hex: '#FFE6CF', accent: '#D95765' },
  { id: 'butter', hex: '#FFF0BF', accent: '#C47B2B' },
  { id: 'sage', hex: '#D6ECDC', accent: '#3F8363' },
  { id: 'sky', hex: '#D4E8FA', accent: '#3E72A8' },
  { id: 'lavender', hex: '#E6DCFA', accent: '#7558B2' },
  { id: 'coral', hex: '#FCC8BE', accent: '#C24D5B' },
];

export const CHARACTER_CATALOG: CharacterAvatarDef[] = [
  // Adults (8 vector characters)
  { id: 'char:mom_bun', label: 'Warm Mom', category: 'adults', avatarUrl: 'char:mom_bun', avatarBg: '#FFD4B8', accentColor: '#D95765' },
  { id: 'char:dad_beard', label: 'Caring Dad', category: 'adults', avatarUrl: 'char:dad_beard', avatarBg: '#D4E8FA', accentColor: '#3E72A8' },
  { id: 'char:woman_glasses', label: 'Smart Bob', category: 'adults', avatarUrl: 'char:woman_glasses', avatarBg: '#FAD1D6', accentColor: '#B83D4C' },
  { id: 'char:man_curls', label: 'Smiling Curls', category: 'adults', avatarUrl: 'char:man_curls', avatarBg: '#D6ECDC', accentColor: '#3F8363' },
  { id: 'char:woman_hijab', label: 'Graceful Scarf', category: 'adults', avatarUrl: 'char:woman_hijab', avatarBg: '#E6DCFA', accentColor: '#7558B2' },
  { id: 'char:dad_cap', label: 'Sporty Cap', category: 'adults', avatarUrl: 'char:dad_cap', avatarBg: '#FFE6CF', accentColor: '#D95765' },
  { id: 'char:woman_wavy', label: 'Sunny Waves', category: 'adults', avatarUrl: 'char:woman_wavy', avatarBg: '#FFF0BF', accentColor: '#C47B2B' },
  { id: 'char:uncle_stache', label: 'Kind Uncle', category: 'adults', avatarUrl: 'char:uncle_stache', avatarBg: '#FCC8BE', accentColor: '#C24D5B' },

  // Seniors (4 vector characters)
  { id: 'char:grandma_bun', label: 'Cozy Grandma', category: 'seniors', avatarUrl: 'char:grandma_bun', avatarBg: '#FAD1D6', accentColor: '#C24D5B' },
  { id: 'char:grandpa_glasses', label: 'Warm Grandpa', category: 'seniors', avatarUrl: 'char:grandpa_glasses', avatarBg: '#D4E8FA', accentColor: '#3E72A8' },
  { id: 'char:nana_curls', label: 'Sweet Nana', category: 'seniors', avatarUrl: 'char:nana_curls', avatarBg: '#E6DCFA', accentColor: '#7558B2' },
  { id: 'char:papa_vest', label: 'Cheerful Papa', category: 'seniors', avatarUrl: 'char:papa_vest', avatarBg: '#D6ECDC', accentColor: '#3F8363' },

  // Kids & Babies (8 vector characters)
  { id: 'char:girl_pigtails', label: 'Happy Pigtails', category: 'kids', avatarUrl: 'char:girl_pigtails', avatarBg: '#FFE6CF', accentColor: '#D95765' },
  { id: 'char:boy_messy', label: 'Playful Boy', category: 'kids', avatarUrl: 'char:boy_messy', avatarBg: '#D4E8FA', accentColor: '#3E72A8' },
  { id: 'char:kid_glasses', label: 'Curious Reader', category: 'kids', avatarUrl: 'char:kid_glasses', avatarBg: '#FFF0BF', accentColor: '#C47B2B' },
  { id: 'char:kid_beanie', label: 'Cozy Beanie', category: 'kids', avatarUrl: 'char:kid_beanie', avatarBg: '#D6ECDC', accentColor: '#3F8363' },
  { id: 'char:toddler_curls', label: 'Little Curls', category: 'kids', avatarUrl: 'char:toddler_curls', avatarBg: '#FFD4B8', accentColor: '#D95765' },
  { id: 'char:sweet_baby', label: 'Sweet Baby', category: 'kids', avatarUrl: 'char:sweet_baby', avatarBg: '#FAD1D6', accentColor: '#B83D4C' },
  { id: 'char:teen_headphones', label: 'Music Teen', category: 'kids', avatarUrl: 'char:teen_headphones', avatarBg: '#E6DCFA', accentColor: '#7558B2' },
  { id: 'char:teen_hoodie', label: 'Hoodie Teen', category: 'kids', avatarUrl: 'char:teen_hoodie', avatarBg: '#FCC8BE', accentColor: '#C24D5B' },

  // Cute Companions (8 vector characters)
  { id: 'char:pet_cat', label: 'Ginger Cat', category: 'companions', avatarUrl: 'char:pet_cat', avatarBg: '#FFE6CF', accentColor: '#D95765' },
  { id: 'char:pet_dog', label: 'Golden Puppy', category: 'companions', avatarUrl: 'char:pet_dog', avatarBg: '#FFF0BF', accentColor: '#C47B2B' },
  { id: 'char:pet_bear', label: 'Cozy Bear', category: 'companions', avatarUrl: 'char:pet_bear', avatarBg: '#FFD4B8', accentColor: '#B83D4C' },
  { id: 'char:pet_panda', label: 'Gentle Panda', category: 'companions', avatarUrl: 'char:pet_panda', avatarBg: '#D6ECDC', accentColor: '#3F8363' },
  { id: 'char:pet_fox', label: 'Little Fox', category: 'companions', avatarUrl: 'char:pet_fox', avatarBg: '#FCC8BE', accentColor: '#D95765' },
  { id: 'char:pet_bunny', label: 'Soft Bunny', category: 'companions', avatarUrl: 'char:pet_bunny', avatarBg: '#FAD1D6', accentColor: '#B83D4C' },
  { id: 'char:pet_owl', label: 'Wise Owl', category: 'companions', avatarUrl: 'char:pet_owl', avatarBg: '#E6DCFA', accentColor: '#7558B2' },
  { id: 'char:pet_koala', label: 'Sunny Koala', category: 'companions', avatarUrl: 'char:pet_koala', avatarBg: '#D4E8FA', accentColor: '#3E72A8' },

  // Painted Family Portraits (4)
  {
    id: 'portrait-claire',
    label: 'Warm Rose',
    category: 'portraits',
    avatarUrl: '/src/assets/images/avatar_claire_1796599133807.jpg',
    avatarBg: '#FFD4B8',
    accentColor: '#D95765',
  },
  {
    id: 'portrait-david',
    label: 'Soft Apricot',
    category: 'portraits',
    avatarUrl: '/src/assets/images/avatar_david_1796599133641.jpg',
    avatarBg: '#FFE4D4',
    accentColor: '#E17A70',
  },
  {
    id: 'portrait-maya',
    label: 'Sunny Coral',
    category: 'portraits',
    avatarUrl: '/src/assets/images/avatar_maya_1796599135895.jpg',
    avatarBg: '#FFF0E5',
    accentColor: '#F28B83',
  },
  {
    id: 'portrait-eleanor',
    label: 'Blush Cream',
    category: 'portraits',
    avatarUrl: '/src/assets/images/avatar_eleanor_1796599135618.jpg',
    avatarBg: '#FDE0D2',
    accentColor: '#C24D5B',
  },

  // Warm Monograms (4)
  { id: 'monogram-peach', label: 'Peach Initials', category: 'monograms', avatarBg: '#FFD4B8', accentColor: '#D95765' },
  { id: 'monogram-coral', label: 'Coral Initials', category: 'monograms', avatarBg: '#F8C4BC', accentColor: '#B83D4C' },
  { id: 'monogram-sage', label: 'Sage Initials', category: 'monograms', avatarBg: '#D6ECDC', accentColor: '#3F8363' },
  { id: 'monogram-lavender', label: 'Lavender Initials', category: 'monograms', avatarBg: '#E6DCFA', accentColor: '#7558B2' },
];

export function isCharacterAvatar(avatarUrl?: string): boolean {
  return Boolean(avatarUrl && avatarUrl.startsWith('char:'));
}

interface HumanConfig {
  skin: string;
  cheek: string;
  hair: string;
  shirt: string;
  shirtAccent?: string;
  hairStyle:
    | 'bun'
    | 'short_beard'
    | 'bob_glasses'
    | 'curls'
    | 'hijab'
    | 'cap'
    | 'wavy'
    | 'stache'
    | 'grandma_bun'
    | 'grandpa_beard'
    | 'nana_curls'
    | 'papa_part'
    | 'pigtails'
    | 'messy'
    | 'kid_glasses'
    | 'beanie'
    | 'toddler_curls'
    | 'baby'
    | 'headphones'
    | 'hoodie';
  glasses?: boolean;
  pearls?: boolean;
  scaleHead?: number;
}

const HUMAN_MAP: Record<string, HumanConfig> = {
  mom_bun: {
    skin: '#F6C8A8',
    cheek: '#F28B83',
    hair: '#4A2E2B',
    shirt: '#D95765',
    shirtAccent: '#FFD4B8',
    hairStyle: 'bun',
  },
  dad_beard: {
    skin: '#EBB692',
    cheek: '#E28A7C',
    hair: '#3B2A28',
    shirt: '#4A6FA5',
    shirtAccent: '#D4E8FA',
    hairStyle: 'short_beard',
  },
  woman_glasses: {
    skin: '#FCE0CB',
    cheek: '#F59A93',
    hair: '#6B3E2E',
    shirt: '#B85468',
    shirtAccent: '#FAD1D6',
    hairStyle: 'bob_glasses',
    glasses: true,
  },
  man_curls: {
    skin: '#C4845C',
    cheek: '#C96B5E',
    hair: '#241B19',
    shirt: '#488A6B',
    shirtAccent: '#D6ECDC',
    hairStyle: 'curls',
  },
  woman_hijab: {
    skin: '#E6B28D',
    cheek: '#E88B82',
    hair: '#7F5AA2',
    shirt: '#6B4E8E',
    shirtAccent: '#E6DCFA',
    hairStyle: 'hijab',
  },
  dad_cap: {
    skin: '#F1C19E',
    cheek: '#ED8C82',
    hair: '#4C332B',
    shirt: '#E07A5F',
    shirtAccent: '#FFE6CF',
    hairStyle: 'cap',
  },
  woman_wavy: {
    skin: '#AD6F4B',
    cheek: '#C4685D',
    hair: '#2B1D1B',
    shirt: '#D4943A',
    shirtAccent: '#FFF0BF',
    hairStyle: 'wavy',
  },
  uncle_stache: {
    skin: '#DE9F78',
    cheek: '#D97C70',
    hair: '#3E2D2A',
    shirt: '#C2595D',
    shirtAccent: '#FCC8BE',
    hairStyle: 'stache',
  },
  grandma_bun: {
    skin: '#F5C9AC',
    cheek: '#F2938B',
    hair: '#E5E1E6',
    shirt: '#C95E72',
    shirtAccent: '#FFF7F2',
    hairStyle: 'grandma_bun',
    glasses: true,
    pearls: true,
  },
  grandpa_glasses: {
    skin: '#E9B998',
    cheek: '#DF8B7E',
    hair: '#DCD8DE',
    shirt: '#537396',
    shirtAccent: '#FFE6CF',
    hairStyle: 'grandpa_beard',
    glasses: true,
  },
  nana_curls: {
    skin: '#BA7C57',
    cheek: '#C86D61',
    hair: '#EAE6EB',
    shirt: '#7E5E9C',
    shirtAccent: '#E6DCFA',
    hairStyle: 'nana_curls',
    pearls: true,
  },
  papa_vest: {
    skin: '#F6CFB4',
    cheek: '#EE958B',
    hair: '#D5D1D8',
    shirt: '#4F826A',
    shirtAccent: '#FFF7F2',
    hairStyle: 'papa_part',
  },
  girl_pigtails: {
    skin: '#F7CAA9',
    cheek: '#F48C85',
    hair: '#5A3228',
    shirt: '#EB6D78',
    shirtAccent: '#FFD4B8',
    hairStyle: 'pigtails',
    scaleHead: 0.94,
  },
  boy_messy: {
    skin: '#EAB893',
    cheek: '#E68A7F',
    hair: '#432B23',
    shirt: '#4A89C4',
    shirtAccent: '#D4E8FA',
    hairStyle: 'messy',
    scaleHead: 0.94,
  },
  kid_glasses: {
    skin: '#C88B63',
    cheek: '#CC7064',
    hair: '#261C1B',
    shirt: '#D88C3A',
    shirtAccent: '#FFF0BF',
    hairStyle: 'kid_glasses',
    glasses: true,
    scaleHead: 0.94,
  },
  kid_beanie: {
    skin: '#F9D6BC',
    cheek: '#F2948D',
    hair: '#7A462F',
    shirt: '#4B8E70',
    shirtAccent: '#D95765',
    hairStyle: 'beanie',
    scaleHead: 0.94,
  },
  toddler_curls: {
    skin: '#DC9D74',
    cheek: '#E07F75',
    hair: '#35221D',
    shirt: '#F08074',
    shirtAccent: '#FFE6CF',
    hairStyle: 'toddler_curls',
    scaleHead: 0.9,
  },
  sweet_baby: {
    skin: '#FBE0CB',
    cheek: '#F79A95',
    hair: '#8A563C',
    shirt: '#F28B83',
    shirtAccent: '#FFF7F2',
    hairStyle: 'baby',
    scaleHead: 0.88,
  },
  teen_headphones: {
    skin: '#F2C3A3',
    cheek: '#EE8F87',
    hair: '#392836',
    shirt: '#7A5EA8',
    shirtAccent: '#D95765',
    hairStyle: 'headphones',
  },
  teen_hoodie: {
    skin: '#B67752',
    cheek: '#C2675C',
    hair: '#221A19',
    shirt: '#D95765',
    shirtAccent: '#FFF0E5',
    hairStyle: 'hoodie',
  },
};

function renderHumanCharacter(cfg: HumanConfig) {
  const isChild = Boolean(cfg.scaleHead);
  const headY = isChild ? 51 : 48;
  const headRx = isChild ? 20.5 : 19.5;
  const headRy = isChild ? 21 : 21.5;

  return (
    <svg
      viewBox="0 0 100 100"
      className="w-full h-full block"
      aria-hidden="true"
    >
      {/* Back Hair Layer */}
      {cfg.hairStyle === 'bun' && (
        <>
          <circle cx="50" cy="20" r="11" fill={cfg.hair} />
          <path
            d="M39 22 Q50 18 61 22"
            stroke="#F28B83"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="50" cy="46" rx="23" ry="22" fill={cfg.hair} />
        </>
      )}
      {cfg.hairStyle === 'grandma_bun' && (
        <>
          <circle cx="50" cy="19" r="10.5" fill={cfg.hair} />
          <ellipse cx="50" cy="45" rx="22.5" ry="21" fill={cfg.hair} />
        </>
      )}
      {cfg.hairStyle === 'bob_glasses' && (
        <path
          d="M27 50 C26 28 36 22 50 22 C64 22 74 28 73 50 C73 61 70 67 66 68 L34 68 C30 67 27 61 27 50 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'wavy' && (
        <path
          d="M25 52 C24 27 35 20 50 20 C65 20 76 27 75 52 C76 66 72 75 67 78 L33 78 C28 75 24 66 25 52 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'pigtails' && (
        <>
          <circle cx="24" cy="46" r="10.5" fill={cfg.hair} />
          <circle cx="76" cy="46" r="10.5" fill={cfg.hair} />
          <circle cx="29" cy="41" r="3.2" fill="#D95765" />
          <circle cx="71" cy="41" r="3.2" fill="#D95765" />
          <ellipse cx="50" cy="48" rx="22" ry="20" fill={cfg.hair} />
        </>
      )}
      {cfg.hairStyle === 'nana_curls' && (
        <g fill={cfg.hair}>
          <circle cx="31" cy="36" r="9" />
          <circle cx="69" cy="36" r="9" />
          <circle cx="28" cy="48" r="8" />
          <circle cx="72" cy="48" r="8" />
          <circle cx="39" cy="27" r="9" />
          <circle cx="61" cy="27" r="9" />
          <circle cx="50" cy="25" r="9.5" />
        </g>
      )}
      {cfg.hairStyle === 'curls' && (
        <g fill={cfg.hair}>
          <circle cx="34" cy="31" r="8.5" />
          <circle cx="44" cy="25" r="9" />
          <circle cx="56" cy="25" r="9" />
          <circle cx="66" cy="31" r="8.5" />
          <circle cx="30" cy="40" r="6.5" />
          <circle cx="70" cy="40" r="6.5" />
        </g>
      )}
      {cfg.hairStyle === 'toddler_curls' && (
        <g fill={cfg.hair}>
          <circle cx="35" cy="34" r="7.5" />
          <circle cx="45" cy="29" r="8" />
          <circle cx="55" cy="29" r="8" />
          <circle cx="65" cy="34" r="7.5" />
          <circle cx="31" cy="44" r="6" />
          <circle cx="69" cy="44" r="6" />
        </g>
      )}
      {cfg.hairStyle === 'hijab' && (
        <path
          d="M26 52 C26 28 36 21 50 21 C64 21 74 28 74 52 L77 82 C68 88 32 88 23 82 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'headphones' && (
        <ellipse cx="50" cy="46" rx="22" ry="22" fill={cfg.hair} />
      )}
      {cfg.hairStyle === 'hoodie' && (
        <path
          d="M25 60 C24 30 35 21 50 21 C65 21 76 30 75 60 L82 96 L18 96 Z"
          fill={cfg.shirt}
        />
      )}

      {/* Shoulders & Shirt */}
      <path
        d="M19 98 C21 77 33 71 50 71 C67 71 79 77 81 98 Z"
        fill={cfg.shirt}
      />
      {cfg.hairStyle === 'papa_part' && (
        <path d="M40 72 L50 88 L60 72 Z" fill={cfg.shirtAccent} />
      )}
      {cfg.hairStyle === 'hoodie' && (
        <>
          <line x1="43" y1="77" x2="43" y2="91" stroke={cfg.shirtAccent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="57" y1="77" x2="57" y2="91" stroke={cfg.shirtAccent} strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {cfg.hairStyle === 'baby' && (
        <path
          d="M36 73 Q50 86 64 73 Q61 90 50 91 Q39 90 36 73 Z"
          fill={cfg.shirtAccent}
        />
      )}
      {cfg.hairStyle === 'hijab' && (
        <path
          d="M27 72 Q50 87 73 72 L76 92 Q50 99 24 92 Z"
          fill={cfg.hair}
          opacity="0.95"
        />
      )}

      {/* Neck */}
      <rect x="44" y="63" width="12" height="12" rx="6" fill={cfg.skin} />

      {/* Pearls Necklace */}
      {cfg.pearls && (
        <g fill="#FFFDF9">
          <circle cx="40" cy="74" r="2.2" />
          <circle cx="45" cy="76.5" r="2.2" />
          <circle cx="50" cy="77.2" r="2.2" />
          <circle cx="55" cy="76.5" r="2.2" />
          <circle cx="60" cy="74" r="2.2" />
        </g>
      )}

      {/* Ears */}
      {cfg.hairStyle !== 'hijab' && (
        <>
          <circle cx={50 - headRx} cy={headY + 2} r="4.5" fill={cfg.skin} />
          <circle cx={50 + headRx} cy={headY + 2} r="4.5" fill={cfg.skin} />
        </>
      )}

      {/* Head */}
      <ellipse cx="50" cy={headY} rx={headRx} ry={headRy} fill={cfg.skin} />

      {/* Rosy Cheeks */}
      <ellipse cx="38" cy={headY + 5.5} rx="4" ry="2.3" fill={cfg.cheek} opacity="0.42" />
      <ellipse cx="62" cy={headY + 5.5} rx="4" ry="2.3" fill={cfg.cheek} opacity="0.42" />

      {/* Eyes */}
      <circle cx="42" cy={headY} r="2.4" fill="#302629" />
      <circle cx="58" cy={headY} r="2.4" fill="#302629" />
      <circle cx="42.8" cy={headY - 0.8} r="0.8" fill="#FFFFFF" />
      <circle cx="58.8" cy={headY - 0.8} r="0.8" fill="#FFFFFF" />

      {/* Eyebrows */}
      <path
        d={`M38 ${headY - 6} Q42 ${headY - 8} 46 ${headY - 6}`}
        stroke={cfg.hairStyle === 'hijab' ? '#3E2B26' : cfg.hair}
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M54 ${headY - 6} Q58 ${headY - 8} 62 ${headY - 6}`}
        stroke={cfg.hairStyle === 'hijab' ? '#3E2B26' : cfg.hair}
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />

      {/* Glasses */}
      {cfg.glasses && (
        <g fill="none" stroke="#302629" strokeWidth="1.9">
          <circle cx="41.5" cy={headY} r="6.2" fill="#FFFFFF" fillOpacity="0.22" />
          <circle cx="58.5" cy={headY} r="6.2" fill="#FFFFFF" fillOpacity="0.22" />
          <line x1="47.7" y1={headY} x2="52.3" y2={headY} />
        </g>
      )}

      {/* Beards & Mustaches */}
      {cfg.hairStyle === 'short_beard' && (
        <path
          d="M32 52 C32 65 40 70 50 70 C60 70 68 65 68 52 C65 58 58 61 50 61 C42 61 35 58 32 52 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'grandpa_beard' && (
        <path
          d="M31 51 C31 67 40 73 50 73 C60 73 69 67 69 51 C66 58 58 61 50 61 C42 61 34 58 31 51 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'stache' && (
        <path
          d="M41 56 Q45.5 52 50 55 Q54.5 52 59 56 Q55 58.5 50 57 Q45 58.5 41 56 Z"
          fill={cfg.hair}
        />
      )}

      {/* Smile / Pacifier */}
      {cfg.hairStyle === 'baby' ? (
        <g>
          <circle cx="50" cy={headY + 10} r="4.6" fill="#FFD4B8" stroke="#D95765" strokeWidth="1.8" />
          <circle cx="50" cy={headY + 10} r="2" fill="#D95765" />
        </g>
      ) : (
        <path
          d={`M44 ${headY + 9} Q50 ${headY + 14.5} 56 ${headY + 9}`}
          stroke={
            cfg.hairStyle === 'short_beard' || cfg.hairStyle === 'grandpa_beard'
              ? '#FFF7F2'
              : '#302629'
          }
          strokeWidth="2.1"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Front Hair & Headwear Layer */}
      {(cfg.hairStyle === 'bun' || cfg.hairStyle === 'grandma_bun') && (
        <path
          d="M30 44 C31 28 42 25 50 26 C58 25 69 28 70 44 C64 35 56 34 50 36 C44 34 36 35 30 44 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'short_beard' && (
        <path
          d="M30 44 C29 29 38 23 50 23 C62 23 71 29 70 44 C66 36 60 33 50 33 C40 33 34 36 30 44 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'bob_glasses' && (
        <path
          d="M30 43 C32 27 42 24 50 24 C60 24 68 29 70 43 C63 34 53 33 44 35 C37 36 33 39 30 43 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'wavy' && (
        <path
          d="M30 43 C31 27 41 24 50 24 C59 24 69 27 70 43 C63 34 56 32 50 34 C44 32 37 34 30 43 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'stache' && (
        <path
          d="M30 43 C30 28 38 24 50 24 C62 24 70 28 70 43 C65 34 56 31 46 32 C38 33 33 36 30 43 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'grandpa_beard' && (
        <>
          <path d="M29 45 C29 35 33 31 36 33 L35 44 Z" fill={cfg.hair} />
          <path d="M71 45 C71 35 67 31 64 33 L65 44 Z" fill={cfg.hair} />
        </>
      )}
      {cfg.hairStyle === 'papa_part' && (
        <path
          d="M30 43 C30 28 39 24 50 24 C61 24 70 28 70 43 C65 34 56 32 45 33 C38 34 33 37 30 43 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'pigtails' && (
        <path
          d="M29 47 C30 31 40 27 50 27 C60 27 70 31 71 47 C64 38 56 36 50 38 C44 36 36 38 29 47 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'messy' && (
        <path
          d="M29 47 C28 32 36 27 44 28 L47 23 L52 28 L58 24 L61 29 C67 30 72 35 71 47 C65 39 58 37 50 38 C42 37 35 39 29 47 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'kid_glasses' && (
        <path
          d="M29 46 C29 31 38 26 50 26 C62 26 71 31 71 46 C64 37 57 35 50 36 C43 35 36 37 29 46 Z"
          fill={cfg.hair}
        />
      )}
      {cfg.hairStyle === 'baby' && (
        <path
          d="M46 31 C45 24 53 22 54 27 C55 30 51 32 49 30"
          stroke={cfg.hair}
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {cfg.hairStyle === 'cap' && (
        <g>
          <path d="M29 40 C30 25 40 20 50 20 C60 20 70 25 71 40 Z" fill="#D95765" />
          <path d="M26 39 Q50 34 78 41 Q76 44 68 43 Q50 39 28 42 Z" fill="#B83D4C" />
        </g>
      )}
      {cfg.hairStyle === 'beanie' && (
        <g>
          <circle cx="50" cy="21" r="5" fill="#D95765" />
          <path d="M29 44 C30 28 39 23 50 23 C61 23 70 28 71 44 Z" fill="#D95765" />
          <rect x="28" y="38" width="44" height="7" rx="3.5" fill="#B83D4C" />
        </g>
      )}
      {cfg.hairStyle === 'hijab' && (
        <path
          d="M29 49 C29 31 38 25 50 25 C62 25 71 31 71 49 C68 35 60 31 50 31 C40 31 32 35 29 49 Z"
          fill={cfg.shirtAccent}
          opacity="0.55"
        />
      )}
      {cfg.hairStyle === 'headphones' && (
        <g>
          <path
            d="M30 43 C31 28 40 25 50 25 C60 25 69 28 70 43 C63 35 55 34 45 36 C37 37 33 40 30 43 Z"
            fill={cfg.hair}
          />
          <path
            d="M27 49 C27 28 37 19 50 19 C63 19 73 28 73 49"
            fill="none"
            stroke="#D95765"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <rect x="22.5" y="42" width="7" height="14" rx="3.5" fill="#D95765" />
          <rect x="70.5" y="42" width="7" height="14" rx="3.5" fill="#D95765" />
        </g>
      )}
      {cfg.hairStyle === 'hoodie' && (
        <path
          d="M31 43 C31 30 40 27 50 27 C60 27 69 30 69 43 C63 35 56 34 50 35 C44 34 37 35 31 43 Z"
          fill={cfg.hair}
        />
      )}
    </svg>
  );
}

function renderAnimalCharacter(kind: string) {
  switch (kind) {
    case 'pet_cat':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full block" aria-hidden="true">
          <path d="M22 98 C24 77 35 72 50 72 C65 72 76 77 78 98 Z" fill="#F28B83" />
          {/* Ears */}
          <path d="M27 46 L25 22 L44 33 Z" fill="#E8925A" />
          <path d="M73 46 L75 22 L56 33 Z" fill="#E8925A" />
          <path d="M29 42 L28 28 L40 35 Z" fill="#FFD4B8" />
          <path d="M71 42 L72 28 L60 35 Z" fill="#FFD4B8" />
          {/* Head */}
          <ellipse cx="50" cy="53" rx="25" ry="22" fill="#F2A46F" />
          {/* Forehead stripes */}
          <path d="M46 32 L46 38 M50 31 L50 39 M54 32 L54 38" stroke="#C76D3A" strokeWidth="2.4" strokeLinecap="round" />
          {/* Cheeks & Muzzle */}
          <ellipse cx="50" cy="60" rx="11" ry="8" fill="#FFF4EC" />
          <ellipse cx="35" cy="58" rx="4" ry="2.4" fill="#F28B83" opacity="0.5" />
          <ellipse cx="65" cy="58" rx="4" ry="2.4" fill="#F28B83" opacity="0.5" />
          {/* Eyes */}
          <circle cx="40" cy="51" r="2.8" fill="#302629" />
          <circle cx="60" cy="51" r="2.8" fill="#302629" />
          <circle cx="41" cy="50" r="0.9" fill="#FFF" />
          <circle cx="61" cy="50" r="0.9" fill="#FFF" />
          {/* Nose & Mouth */}
          <polygon points="47,57 53,57 50,60.5" fill="#D95765" />
          <path d="M45 62 Q47.5 65 50 62 Q52.5 65 55 62" stroke="#302629" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          {/* Whiskers */}
          <path d="M24 56 L34 57 M23 61 L34 60 M76 56 L66 57 M77 61 L66 60" stroke="#7A4D3B" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'pet_dog':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full block" aria-hidden="true">
          <path d="M22 98 C24 77 35 72 50 72 C65 72 76 77 78 98 Z" fill="#D95765" />
          {/* Floppy Ears */}
          <ellipse cx="26" cy="52" rx="9" ry="17" transform="rotate(14 26 52)" fill="#B97B48" />
          <ellipse cx="74" cy="52" rx="9" ry="17" transform="rotate(-14 74 52)" fill="#B97B48" />
          {/* Head */}
          <ellipse cx="50" cy="52" rx="23" ry="22" fill="#E3AA72" />
          <ellipse cx="50" cy="60" rx="12" ry="9" fill="#FFF3E5" />
          {/* Blush */}
          <ellipse cx="35" cy="57" rx="3.8" ry="2.2" fill="#F28B83" opacity="0.45" />
          <ellipse cx="65" cy="57" rx="3.8" ry="2.2" fill="#F28B83" opacity="0.45" />
          {/* Eyes */}
          <circle cx="41" cy="49" r="2.9" fill="#302629" />
          <circle cx="59" cy="49" r="2.9" fill="#302629" />
          <circle cx="42" cy="48" r="0.9" fill="#FFF" />
          <circle cx="60" cy="48" r="0.9" fill="#FFF" />
          {/* Nose & Happy Tongue */}
          <ellipse cx="50" cy="56.5" rx="4.2" ry="3.2" fill="#302629" />
          <path d="M46 62 Q50 66 54 62" stroke="#302629" strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <path d="M48 64 C48 69 52 69 52 64 Z" fill="#F28B83" />
        </svg>
      );

    case 'pet_bear':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full block" aria-hidden="true">
          <path d="M22 98 C24 77 35 72 50 72 C65 72 76 77 78 98 Z" fill="#4F826A" />
          <circle cx="31" cy="34" r="9.5" fill="#9C6B4B" />
          <circle cx="69" cy="34" r="9.5" fill="#9C6B4B" />
          <circle cx="31" cy="34" r="5" fill="#E5B996" />
          <circle cx="69" cy="34" r="5" fill="#E5B996" />
          <ellipse cx="50" cy="53" rx="23" ry="21.5" fill="#A97654" />
          <ellipse cx="50" cy="60" rx="11.5" ry="8.5" fill="#F5DEC9" />
          <ellipse cx="36" cy="57" rx="3.8" ry="2.2" fill="#F28B83" opacity="0.45" />
          <ellipse cx="64" cy="57" rx="3.8" ry="2.2" fill="#F28B83" opacity="0.45" />
          <circle cx="41" cy="49" r="2.7" fill="#302629" />
          <circle cx="59" cy="49" r="2.7" fill="#302629" />
          <circle cx="42" cy="48" r="0.8" fill="#FFF" />
          <circle cx="60" cy="48" r="0.8" fill="#FFF" />
          <ellipse cx="50" cy="56.5" rx="4" ry="2.8" fill="#302629" />
          <path d="M46 62 Q50 65.5 54 62" stroke="#302629" strokeWidth="1.9" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'pet_panda':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full block" aria-hidden="true">
          <path d="M22 98 C24 77 35 72 50 72 C65 72 76 77 78 98 Z" fill="#302629" />
          <circle cx="30" cy="34" r="9.5" fill="#302629" />
          <circle cx="70" cy="34" r="9.5" fill="#302629" />
          <ellipse cx="50" cy="53" rx="24" ry="21.5" fill="#FFFDFB" />
          {/* Eye Patches */}
          <ellipse cx="39.5" cy="50" rx="7" ry="8.5" transform="rotate(14 39.5 50)" fill="#302629" />
          <ellipse cx="60.5" cy="50" rx="7" ry="8.5" transform="rotate(-14 60.5 50)" fill="#302629" />
          <circle cx="40.5" cy="49.5" r="2.4" fill="#FFF" />
          <circle cx="59.5" cy="49.5" r="2.4" fill="#FFF" />
          <circle cx="41" cy="49.5" r="1.1" fill="#302629" />
          <circle cx="59" cy="49.5" r="1.1" fill="#302629" />
          <ellipse cx="34" cy="60" rx="3.8" ry="2.2" fill="#F28B83" opacity="0.55" />
          <ellipse cx="66" cy="60" rx="3.8" ry="2.2" fill="#F28B83" opacity="0.55" />
          <ellipse cx="50" cy="57.5" rx="3.6" ry="2.5" fill="#302629" />
          <path d="M46 62.5 Q50 65.5 54 62.5" stroke="#302629" strokeWidth="1.9" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'pet_fox':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full block" aria-hidden="true">
          <path d="M22 98 C24 77 35 72 50 72 C65 72 76 77 78 98 Z" fill="#4A6FA5" />
          <path d="M26 48 L24 20 L45 34 Z" fill="#E36D45" />
          <path d="M74 48 L76 20 L55 34 Z" fill="#E36D45" />
          <path d="M29 44 L28 27 L40 36 Z" fill="#FFF5EE" />
          <path d="M71 44 L72 27 L60 36 Z" fill="#FFF5EE" />
          <ellipse cx="50" cy="54" rx="24" ry="21" fill="#EA7B4F" />
          {/* White Fox Cheeks */}
          <path d="M26 54 Q38 56 50 66 Q62 56 74 54 C72 68 62 75 50 75 C38 75 28 68 26 54 Z" fill="#FFF7F2" />
          <circle cx="40" cy="50" r="2.7" fill="#302629" />
          <circle cx="60" cy="50" r="2.7" fill="#302629" />
          <circle cx="41" cy="49" r="0.9" fill="#FFF" />
          <circle cx="61" cy="49" r="0.9" fill="#FFF" />
          <ellipse cx="50" cy="59" rx="3.8" ry="2.7" fill="#302629" />
          <path d="M46 64 Q50 67 54 64" stroke="#302629" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'pet_bunny':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full block" aria-hidden="true">
          <path d="M23 98 C25 79 35 74 50 74 C65 74 75 79 77 98 Z" fill="#D95765" />
          {/* Tall Bunny Ears */}
          <ellipse cx="38" cy="27" rx="7.5" ry="18" transform="rotate(-10 38 27)" fill="#FFFDFB" />
          <ellipse cx="62" cy="27" rx="7.5" ry="18" transform="rotate(10 62 27)" fill="#FFFDFB" />
          <ellipse cx="38" cy="28" rx="4" ry="12" transform="rotate(-10 38 28)" fill="#FAD1D6" />
          <ellipse cx="62" cy="28" rx="4" ry="12" transform="rotate(10 62 28)" fill="#FAD1D6" />
          {/* Head */}
          <ellipse cx="50" cy="57" rx="22" ry="19.5" fill="#FFFDFB" />
          <ellipse cx="36" cy="61" rx="4" ry="2.4" fill="#F28B83" opacity="0.55" />
          <ellipse cx="64" cy="61" rx="4" ry="2.4" fill="#F28B83" opacity="0.55" />
          <circle cx="41" cy="55" r="2.7" fill="#302629" />
          <circle cx="59" cy="55" r="2.7" fill="#302629" />
          <circle cx="42" cy="54" r="0.9" fill="#FFF" />
          <circle cx="60" cy="54" r="0.9" fill="#FFF" />
          <ellipse cx="50" cy="60" rx="3" ry="2.1" fill="#F28B83" />
          <path d="M46 64 Q48 66.5 50 64 Q52 66.5 54 64" stroke="#302629" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'pet_owl':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full block" aria-hidden="true">
          <ellipse cx="50" cy="76" rx="26" ry="24" fill="#7D649E" />
          <ellipse cx="50" cy="80" rx="15" ry="15" fill="#EFE6FA" />
          {/* Ear Tufts */}
          <path d="M29 39 L26 24 L42 32 Z" fill="#6B528C" />
          <path d="M71 39 L74 24 L58 32 Z" fill="#6B528C" />
          <ellipse cx="50" cy="50" rx="23" ry="21" fill="#7D649E" />
          {/* Big Owl Eye Discs */}
          <circle cx="40" cy="49" r="10.5" fill="#FFF9F3" />
          <circle cx="60" cy="49" r="10.5" fill="#FFF9F3" />
          <circle cx="40.5" cy="49" r="4.5" fill="#302629" />
          <circle cx="59.5" cy="49" r="4.5" fill="#302629" />
          <circle cx="42" cy="47.5" r="1.4" fill="#FFF" />
          <circle cx="61" cy="47.5" r="1.4" fill="#FFF" />
          {/* Beak */}
          <polygon points="46,55 54,55 50,62" fill="#F2A65A" />
        </svg>
      );

    case 'pet_koala':
    default:
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full block" aria-hidden="true">
          <path d="M22 98 C24 77 35 72 50 72 C65 72 76 77 78 98 Z" fill="#4A89C4" />
          <circle cx="26" cy="46" r="12" fill="#8E96A0" />
          <circle cx="74" cy="46" r="12" fill="#8E96A0" />
          <circle cx="27" cy="46" r="6.5" fill="#EFEAE6" />
          <circle cx="73" cy="46" r="6.5" fill="#EFEAE6" />
          <ellipse cx="50" cy="53" rx="22" ry="21" fill="#A5ADB7" />
          <ellipse cx="36" cy="59" rx="3.8" ry="2.2" fill="#F28B83" opacity="0.5" />
          <ellipse cx="64" cy="59" rx="3.8" ry="2.2" fill="#F28B83" opacity="0.5" />
          <circle cx="39" cy="51" r="2.7" fill="#302629" />
          <circle cx="61" cy="51" r="2.7" fill="#302629" />
          <circle cx="40" cy="50" r="0.9" fill="#FFF" />
          <circle cx="62" cy="50" r="0.9" fill="#FFF" />
          {/* Iconic Oval Koala Nose */}
          <ellipse cx="50" cy="56" rx="5.2" ry="7.2" fill="#3E3B42" />
          <path d="M46 65.5 Q50 68.5 54 65.5" stroke="#302629" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );
  }
}

export function CharacterAvatarArt({ avatarUrl }: { avatarUrl: string }) {
  const key = avatarUrl.replace(/^char:/, '');
  if (key in HUMAN_MAP) {
    return renderHumanCharacter(HUMAN_MAP[key]);
  }
  return renderAnimalCharacter(key);
}
