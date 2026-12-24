import { useId } from 'react';
import type { SceneArchetype, SceneMood } from '../types';

interface PropertySceneProps {
  archetype: SceneArchetype;
  mood?: SceneMood;
  variant?: 'exterior' | 'interior' | 'view';
  title: string;
  className?: string;
}

interface Palette {
  skyTop: string;
  skyMid: string;
  skyLow: string;
  sun: string;
  sunGlow: string;
  far: string;
  mid: string;
  near: string;
  water: string;
  waterLight: string;
  wall: string;
  wallShade: string;
  roof: string;
  glow: string;
  foliage: string;
  foliageDark: string;
  accent: string;
  stars: boolean;
  aurora: boolean;
}

const ARCHETYPE_PALETTES: Record<SceneArchetype, Palette> = {
  cliff_pavilion: {
    skyTop: '#2E4C5E',
    skyMid: '#7D9AA4',
    skyLow: '#EFC9A2',
    sun: '#FFF2D6',
    sunGlow: '#F4BE7E',
    far: '#526C77',
    mid: '#3D5358',
    near: '#2B3A3B',
    water: '#2F5E72',
    waterLight: '#E8C59B',
    wall: '#C89B73',
    wallShade: '#8A6043',
    roof: '#3B302A',
    glow: '#FFE4A3',
    foliage: '#3D5C48',
    foliageDark: '#263B2F',
    accent: '#D27D56',
    stars: false,
    aurora: false,
  },
  kyoto_machiya: {
    skyTop: '#566C7E',
    skyMid: '#9EB1BC',
    skyLow: '#EFE2CF',
    sun: '#FFF6E5',
    sunGlow: '#E9CFA8',
    far: '#687C87',
    mid: '#4C5E5A',
    near: '#363D36',
    water: '#5D7E84',
    waterLight: '#C9D9D7',
    wall: '#D8C9B2',
    wallShade: '#987E62',
    roof: '#2E3338',
    glow: '#FFD88A',
    foliage: '#4D6B48',
    foliageDark: '#2E422C',
    accent: '#B94E3B',
    stars: false,
    aurora: false,
  },
  amalfi_villa: {
    skyTop: '#2B6E9A',
    skyMid: '#68A9C9',
    skyLow: '#DDF0F6',
    sun: '#FFF9DE',
    sunGlow: '#F9E4A0',
    far: '#4B8AA8',
    mid: '#7C9386',
    near: '#566D52',
    water: '#1F6F99',
    waterLight: '#A8DCEB',
    wall: '#F6F0E4',
    wallShade: '#D7CCB9',
    roof: '#C96D4B',
    glow: '#FFE8B0',
    foliage: '#3B6C43',
    foliageDark: '#24472B',
    accent: '#E9BA3C',
    stars: false,
    aurora: false,
  },
  lofoten_rorbu: {
    skyTop: '#101F33',
    skyMid: '#1F3E59',
    skyLow: '#44728A',
    sun: '#DCEFF5',
    sunGlow: '#6FE2BE',
    far: '#243C52',
    mid: '#1C3042',
    near: '#182530',
    water: '#132C42',
    waterLight: '#5DC8AC',
    wall: '#A94132',
    wallShade: '#742B21',
    roof: '#262C33',
    glow: '#FFD990',
    foliage: '#2B443E',
    foliageDark: '#1A2B27',
    accent: '#E8EDF0',
    stars: true,
    aurora: true,
  },
  patagonia_glass: {
    skyTop: '#2D415A',
    skyMid: '#6D7F97',
    skyLow: '#EAB594',
    sun: '#FFEED8',
    sunGlow: '#F29F74',
    far: '#5A677C',
    mid: '#424E61',
    near: '#6D5D49',
    water: '#3E5E72',
    waterLight: '#D8B29A',
    wall: '#323A42',
    wallShade: '#1F252B',
    roof: '#21272D',
    glow: '#FFD996',
    foliage: '#626342',
    foliageDark: '#41422C',
    accent: '#D48C68',
    stars: false,
    aurora: false,
  },
  desert_monolith: {
    skyTop: '#3E4864',
    skyMid: '#A56F62',
    skyLow: '#F1C695',
    sun: '#FFF0C9',
    sunGlow: '#EE9E68',
    far: '#9A6B56',
    mid: '#7E5442',
    near: '#5E3D31',
    water: '#518796',
    waterLight: '#B6D5D9',
    wall: '#CA8E6E',
    wallShade: '#946148',
    roof: '#6E4735',
    glow: '#FFE09E',
    foliage: '#586A4D',
    foliageDark: '#384631',
    accent: '#E6A15C',
    stars: false,
    aurora: false,
  },
  byron_surf: {
    skyTop: '#3483A4',
    skyMid: '#7DC0CC',
    skyLow: '#F5E7CE',
    sun: '#FFF8DE',
    sunGlow: '#FCE3AA',
    far: '#4E8EA3',
    mid: '#386F66',
    near: '#D8C5A0',
    water: '#238196',
    waterLight: '#C2ECEC',
    wall: '#EFE6D7',
    wallShade: '#C4B399',
    roof: '#5D564E',
    glow: '#FFE8B8',
    foliage: '#2D6B4F',
    foliageDark: '#1C4835',
    accent: '#D87E52',
    stars: false,
    aurora: false,
  },
  dolomites_chalet: {
    skyTop: '#375B7C',
    skyMid: '#7DA2BA',
    skyLow: '#F0D5BA',
    sun: '#FFF3DC',
    sunGlow: '#F2BF96',
    far: '#8C949E',
    mid: '#64727D',
    near: '#4C6447',
    water: '#4E7D8B',
    waterLight: '#C8DFE3',
    wall: '#A87C53',
    wallShade: '#704E32',
    roof: '#3B3430',
    glow: '#FFE19E',
    foliage: '#2E4C37',
    foliageDark: '#1B3022',
    accent: '#E7E9EB',
    stars: false,
    aurora: false,
  },
  mirror_lodge: {
    skyTop: '#2E5974',
    skyMid: '#7CA3B8',
    skyLow: '#DCE8EC',
    sun: '#FFF9E8',
    sunGlow: '#E7E3C6',
    far: '#5F798B',
    mid: '#445C69',
    near: '#2F4649',
    water: '#28566B',
    waterLight: '#BFD9E3',
    wall: '#586A75',
    wallShade: '#2F3D46',
    roof: '#222C33',
    glow: '#FFE3A1',
    foliage: '#2D4D42',
    foliageDark: '#1B3029',
    accent: '#C99B6B',
    stars: false,
    aurora: false,
  },
  marrakech_riad: {
    skyTop: '#31547A',
    skyMid: '#B97861',
    skyLow: '#F3C79A',
    sun: '#FFF1CD',
    sunGlow: '#F0A46C',
    far: '#AE6D54',
    mid: '#945843',
    near: '#764332',
    water: '#2C7F78',
    waterLight: '#9BD4CB',
    wall: '#DA9677',
    wallShade: '#A9694F',
    roof: '#8D523C',
    glow: '#FFE29C',
    foliage: '#3D6841',
    foliageDark: '#264428',
    accent: '#E59A38',
    stars: false,
    aurora: false,
  },
  azores_crater: {
    skyTop: '#4A6E82',
    skyMid: '#8FAEB8',
    skyLow: '#E1EAE3',
    sun: '#FFFBEA',
    sunGlow: '#DDE9D8',
    far: '#4B6F67',
    mid: '#3D6452',
    near: '#2E513F',
    water: '#2D6C6B',
    waterLight: '#9BC7C2',
    wall: '#4D5558',
    wallShade: '#33393B',
    roof: '#8E4F3D',
    glow: '#FFE5A6',
    foliage: '#356649',
    foliageDark: '#21422F',
    accent: '#6889C4',
    stars: false,
    aurora: false,
  },
  banff_aframe: {
    skyTop: '#1A3046',
    skyMid: '#375A74',
    skyLow: '#D3A685',
    sun: '#FFF0CE',
    sunGlow: '#E6A876',
    far: '#496173',
    mid: '#2E4954',
    near: '#223B39',
    water: '#25606C',
    waterLight: '#8CC4C6',
    wall: '#B88352',
    wallShade: '#7A5130',
    roof: '#273035',
    glow: '#FFDA8A',
    foliage: '#203E33',
    foliageDark: '#13261F',
    accent: '#DFB684',
    stars: true,
    aurora: false,
  },
};

function applyMood(base: Palette, mood: SceneMood): Palette {
  if (mood === 'twilight') {
    return {
      ...base,
      skyTop: '#101C2C',
      skyMid: '#243C54',
      skyLow: '#6D6478',
      sun: '#F2E7CE',
      sunGlow: '#B78C7A',
      waterLight: '#9AA8BA',
      stars: true,
    };
  }
  if (mood === 'morning') {
    return {
      ...base,
      skyTop: '#3E7EA1',
      skyMid: '#8CBECF',
      skyLow: '#F4ECDE',
      sun: '#FFFDF0',
      sunGlow: '#F8E7BF',
      stars: false,
    };
  }
  if (mood === 'golden') {
    return {
      ...base,
      skyMid: base.skyMid,
      skyLow: '#F2C79A',
      sunGlow: '#F4B176',
    };
  }
  return base;
}

export function PropertyScene({
  archetype,
  mood = 'golden',
  variant = 'exterior',
  title,
  className = '',
}: PropertySceneProps) {
  const uid = useId().replace(/:/g, '');
  const p = applyMood(ARCHETYPE_PALETTES[archetype], mood);

  const skyGradId = `sky-${uid}`;
  const sunGradId = `sun-${uid}`;
  const waterGradId = `wat-${uid}`;
  const glowGradId = `glo-${uid}`;

  if (variant === 'interior') {
    return (
      <svg
        viewBox="0 0 800 540"
        role="img"
        aria-label={`${title} — interior living space`}
        className={`property-scene-svg ${className}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.skyTop} />
            <stop offset="55%" stopColor={p.skyMid} />
            <stop offset="100%" stopColor={p.skyLow} />
          </linearGradient>
          <radialGradient id={glowGradId} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={p.glow} stopOpacity="0.85" />
            <stop offset="100%" stopColor={p.glow} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm architectural room walls */}
        <rect width="800" height="540" fill="#ECE4D7" />
        <polygon points="0,0 130,68 130,395 0,468" fill="#DED3C1" />
        <polygon points="800,0 670,68 670,395 800,468" fill="#D4C7B2" />
        <polygon points="0,0 800,0 670,68 130,68" fill="#F5EFE6" />
        {/* Timber floor */}
        <polygon points="0,468 130,395 670,395 800,468 800,540 0,540" fill="#B5916D" />
        <g stroke="#9B7857" strokeWidth="1.5" opacity="0.48">
          <line x1="0" y1="490" x2="800" y2="490" />
          <line x1="0" y1="516" x2="800" y2="516" />
          <line x1="170" y1="395" x2="65" y2="540" />
          <line x1="305" y1="395" x2="265" y2="540" />
          <line x1="455" y1="395" x2="480" y2="540" />
          <line x1="590" y1="395" x2="705" y2="540" />
        </g>

        {/* Ceiling beams */}
        <g fill="#7C5C41" opacity="0.9">
          <polygon points="150,0 175,0 220,68 202,68" />
          <polygon points="390,0 412,0 412,68 390,68" />
          <polygon points="625,0 650,0 598,68 580,68" />
        </g>

        {/* Large framed picture window showing landscape */}
        <g>
          <rect x="172" y="96" width="456" height="258" rx="4" fill={`url(#${skyGradId})`} />
          <circle cx="520" cy="176" r="34" fill={p.sun} opacity="0.9" />
          <path d="M172 288 L265 215 L368 265 L490 198 L628 268 L628 354 L172 354 Z" fill={p.far} />
          <path d="M172 308 L295 256 L420 296 L560 250 L628 292 L628 354 L172 354 Z" fill={p.mid} />
          <rect x="172" y="318" width="456" height="36" fill={p.water} opacity="0.82" />
          <rect x="445" y="328" width="120" height="4" rx="2" fill={p.waterLight} opacity="0.6" />
          {/* Steel window frame mullions */}
          <rect
            x="172"
            y="96"
            width="456"
            height="258"
            rx="4"
            fill="none"
            stroke="#2D3134"
            strokeWidth="12"
          />
          <line x1="324" y1="96" x2="324" y2="354" stroke="#2D3134" strokeWidth="6" />
          <line x1="476" y1="96" x2="476" y2="354" stroke="#2D3134" strokeWidth="6" />
        </g>

        {/* Sunlight spill on floor */}
        <polygon points="180,395 620,395 690,540 120,540" fill={p.sunGlow} opacity="0.22" />

        {/* Woven rug */}
        <polygon points="195,436 605,436 668,518 132,518" fill="#DFD5C3" stroke="#C7BA9F" strokeWidth="2" />
        <line x1="210" y1="454" x2="590" y2="454" stroke={p.accent} strokeWidth="2" opacity="0.32" />
        <line x1="175" y1="496" x2="625" y2="496" stroke={p.accent} strokeWidth="2" opacity="0.32" />

        {/* Low designer sofa */}
        <g>
          <rect x="235" y="366" width="330" height="44" rx="12" fill="#F8F4ED" />
          <rect x="220" y="388" width="360" height="40" rx="10" fill="#EFE7DA" />
          <rect x="220" y="422" width="360" height="14" rx="4" fill="#6F5137" />
          {/* Accent pillows */}
          <rect x="248" y="368" width="44" height="36" rx="8" fill={p.accent} opacity="0.88" />
          <rect x="506" y="368" width="44" height="36" rx="8" fill={p.foliage} opacity="0.82" />
          <rect x="300" y="374" width="38" height="30" rx="7" fill="#D5C8B5" />
        </g>

        {/* Coffee table + ceramics */}
        <g>
          <ellipse cx="400" cy="466" rx="78" ry="18" fill="#6E4E34" />
          <ellipse cx="400" cy="460" rx="78" ry="16" fill="#8C6746" />
          <rect x="360" y="472" width="12" height="22" rx="3" fill="#4E3622" />
          <rect x="428" y="472" width="12" height="22" rx="3" fill="#4E3622" />
          <ellipse cx="386" cy="454" rx="10" ry="6" fill="#F4EEE4" />
          <rect x="415" y="440" width="14" height="18" rx="4" fill={p.accent} />
        </g>

        {/* Pendant lamp */}
        <line x1="400" y1="0" x2="400" y2="112" stroke="#2D3134" strokeWidth="2.5" />
        <ellipse cx="400" cy="142" rx="78" ry="52" fill={`url(#${glowGradId})`} />
        <path d="M358 128 Q400 94 442 128 Z" fill={p.wall} stroke="#4C3F34" strokeWidth="2" />

        {/* Potted indoor olive/fig tree */}
        <g>
          <rect x="70" y="388" width="46" height="58" rx="8" fill="#B87A56" />
          <rect x="90" y="302" width="7" height="90" fill="#6D4C34" />
          <circle cx="80" cy="296" r="24" fill={p.foliage} />
          <circle cx="108" cy="288" r="26" fill={p.foliageDark} />
          <circle cx="96" cy="266" r="22" fill={p.foliage} />
        </g>

        {/* Minimalist floor lamp right */}
        <g>
          <line x1="712" y1="240" x2="712" y2="438" stroke="#2D3134" strokeWidth="3.5" />
          <ellipse cx="712" cy="440" rx="22" ry="6" fill="#2D3134" />
          <circle cx="712" cy="240" r="50" fill={`url(#${glowGradId})`} />
          <circle cx="712" cy="236" r="16" fill="#FFF7DE" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 800 540"
      role="img"
      aria-label={`${title} — ${variant === 'view' ? 'scenic terrace view' : 'architectural exterior'}`}
      className={`property-scene-svg ${className}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="56%" stopColor={p.skyMid} />
          <stop offset="100%" stopColor={p.skyLow} />
        </linearGradient>
        <radialGradient id={sunGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={p.sunGlow} stopOpacity="0.85" />
          <stop offset="60%" stopColor={p.sunGlow} stopOpacity="0.22" />
          <stop offset="100%" stopColor={p.sunGlow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={waterGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.waterLight} stopOpacity="0.65" />
          <stop offset="35%" stopColor={p.water} />
          <stop offset="100%" stopColor={p.near} />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="800" height="540" fill={`url(#${skyGradId})`} />

      {/* Stars */}
      {p.stars && (
        <g fill="#FFFFFF">
          {[
            [68, 52, 1.5], [142, 86, 1.2], [218, 42, 1.8], [305, 74, 1.1],
            [396, 36, 1.6], [478, 68, 1.3], [562, 48, 1.9], [648, 92, 1.2],
            [726, 44, 1.6], [112, 134, 1.1], [264, 118, 1.4], [520, 122, 1.2],
            [690, 138, 1.4], [755, 98, 1.0],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} opacity={0.6 + (i % 3) * 0.14} />
          ))}
        </g>
      )}

      {/* Aurora ribbon for Nordic mood */}
      {p.aurora && (
        <g opacity="0.58">
          <path
            d="M40 165 Q190 60 340 130 T640 90 T790 140 L790 215 Q630 145 480 185 T190 130 Q110 155 40 205 Z"
            fill="#66E0BA"
            opacity="0.32"
          />
          <path
            d="M80 140 Q230 48 390 120 T710 76"
            fill="none"
            stroke="#9DF5DA"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.38"
          />
        </g>
      )}

      {/* Sun / Moon */}
      <circle
        cx={variant === 'view' ? 280 : 565}
        cy={variant === 'view' ? 172 : 148}
        r="128"
        fill={`url(#${sunGradId})`}
      />
      <circle
        cx={variant === 'view' ? 280 : 565}
        cy={variant === 'view' ? 172 : 148}
        r={variant === 'view' ? 42 : 34}
        fill={p.sun}
      />

      {/* Soft horizon cloud wisps */}
      <g fill="#FFFFFF" opacity={p.stars ? 0.08 : 0.22}>
        <ellipse cx="195" cy="128" rx="88" ry="16" />
        <ellipse cx="255" cy="120" rx="52" ry="12" />
        <ellipse cx="645" cy="212" rx="95" ry="14" />
      </g>

      {/* Distant mountain / headland silhouettes */}
      {archetype === 'patagonia_glass' || archetype === 'dolomites_chalet' || archetype === 'banff_aframe' || archetype === 'lofoten_rorbu' ? (
        <>
          <path
            d="M0 365 L120 225 L195 280 L285 165 L350 250 L435 190 L520 278 L620 150 L710 242 L800 185 L800 410 L0 410 Z"
            fill={p.far}
          />
          <path
            d="M285 165 L312 225 L268 214 Z M620 150 L650 222 L596 208 Z M435 190 L458 238 L416 232 Z"
            fill="#FFFFFF"
            opacity="0.34"
          />
          <path
            d="M0 385 L155 292 L310 342 L485 268 L655 328 L800 284 L800 435 L0 435 Z"
            fill={p.mid}
          />
        </>
      ) : archetype === 'desert_monolith' ? (
        <>
          <path
            d="M0 340 Q140 275 260 322 T540 285 T800 310 L800 430 L0 430 Z"
            fill={p.far}
          />
          <path
            d="M0 378 Q125 328 245 362 Q380 316 520 356 Q675 318 800 354 L800 450 L0 450 Z"
            fill={p.mid}
          />
          {/* Iconic desert boulders */}
          <ellipse cx="148" cy="404" rx="88" ry="44" fill={p.near} />
          <ellipse cx="672" cy="410" rx="102" ry="48" fill={p.near} />
        </>
      ) : (
        <>
          <path
            d="M0 330 Q180 250 380 305 T800 275 L800 420 L0 420 Z"
            fill={p.far}
          />
          <path
            d="M0 365 Q210 295 430 345 T800 312 L800 435 L0 435 Z"
            fill={p.mid}
          />
        </>
      )}

      {/* Water plane */}
      <rect x="0" y="370" width="800" height="170" fill={`url(#${waterGradId})`} />
      {/* Sun/moon water shimmer */}
      <g fill={p.waterLight} opacity="0.45">
        <rect x={variant === 'view' ? 235 : 515} y="388" width="96" height="4" rx="2" />
        <rect x={variant === 'view' ? 220 : 495} y="406" width="132" height="4" rx="2" opacity="0.8" />
        <rect x={variant === 'view' ? 245 : 525} y="426" width="76" height="3.5" rx="2" opacity="0.65" />
        <rect x={variant === 'view' ? 205 : 480} y="448" width="160" height="3" rx="1.5" opacity="0.42" />
      </g>

      {/* Architectural foreground variation per archetype */}
      {archetype === 'cliff_pavilion' && (
        <g>
          <path d="M0 398 L220 356 L420 374 L480 540 L0 540 Z" fill={p.near} />
          <path d="M210 356 L365 362 L402 420 L210 412 Z" fill={p.wallShade} />
          {/* Cantilevered cedar pavilion */}
          <rect x="242" y="294" width="290" height="18" rx="3" fill={p.roof} />
          <rect x="268" y="312" width="234" height="72" fill={p.wall} />
          <rect x="292" y="320" width="186" height="54" fill={p.glow} opacity="0.92" />
          <g stroke={p.roof} strokeWidth="4">
            <line x1="354" y1="320" x2="354" y2="374" />
            <line x1="418" y1="320" x2="418" y2="374" />
          </g>
          <rect x="246" y="380" width="272" height="10" rx="2" fill={p.roof} />
          {/* Coastal cypresses */}
          <path d="M98 418 L112 312 L128 418 Z" fill={p.foliageDark} />
          <path d="M132 426 L152 296 L172 426 Z" fill={p.foliage} />
        </g>
      )}

      {archetype === 'banff_aframe' && (
        <g>
          <rect x="0" y="428" width="800" height="112" fill={p.near} />
          {/* Dramatic A-frame cabin */}
          <polygon points="400,192 248,448 552,448" fill={p.roof} />
          <polygon points="400,224 282,440 518,440" fill={p.wall} />
          <polygon points="400,248 312,422 488,422" fill={p.glow} opacity="0.92" />
          <g stroke={p.roof} strokeWidth="6">
            <line x1="400" y1="244" x2="400" y2="424" />
            <line x1="342" y1="356" x2="458" y2="356" />
          </g>
          <rect x="232" y="440" width="336" height="14" rx="3" fill={p.wallShade} />
          {/* Flanking spruce silhouettes */}
          {[95, 160, 635, 705].map((x, idx) => (
            <g key={x} fill={idx % 2 === 0 ? p.foliageDark : p.foliage}>
              <polygon points={`${x},260 ${x - 42},445 ${x + 42},445`} />
              <polygon points={`${x},222 ${x - 30},368 ${x + 30},368`} />
            </g>
          ))}
        </g>
      )}

      {archetype === 'kyoto_machiya' && (
        <g>
          <rect x="0" y="426" width="800" height="114" fill="#3B3D36" />
          {/* Layered traditional eaves */}
          <rect x="176" y="294" width="448" height="142" fill={p.wallShade} />
          <polygon points="140,302 660,302 624,250 176,250" fill={p.roof} />
          <polygon points="216,250 584,250 554,208 246,208" fill={p.roof} />
          {/* Warm shoji screens */}
          <rect x="228" y="328" width="154" height="92" fill={p.glow} opacity="0.9" />
          <rect x="418" y="328" width="154" height="92" fill={p.glow} opacity="0.82" />
          <g stroke="#5D4432" strokeWidth="3">
            {[266, 304, 342, 456, 494, 532].map((lx) => (
              <line key={lx} x1={lx} y1="328" x2={lx} y2="420" />
            ))}
            <line x1="228" y1="374" x2="382" y2="374" />
            <line x1="418" y1="374" x2="572" y2="374" />
          </g>
          {/* Maple foliage accents */}
          <circle cx="156" cy="368" r="56" fill={p.accent} opacity="0.86" />
          <circle cx="118" cy="396" r="42" fill={p.foliage} />
          <circle cx="652" cy="378" r="52" fill={p.foliageDark} />
        </g>
      )}

      {archetype === 'amalfi_villa' && (
        <g>
          <path d="M0 442 Q210 388 450 426 L800 398 L800 540 L0 540 Z" fill={p.near} />
          {/* Whitewashed villa volume */}
          <rect x="226" y="254" width="332" height="162" rx="4" fill={p.wall} />
          <rect x="192" y="302" width="110" height="114" fill={p.wallShade} />
          <polygon points="212,256 574,256 552,226 234,226" fill={p.roof} />
          {/* Mediterranean arches */}
          {[268, 356, 444].map((ax) => (
            <path
              key={ax}
              d={`M${ax} 416 L${ax} 348 A30 30 0 0 1 ${ax + 60} 348 L${ax + 60} 416 Z`}
              fill={p.glow}
              opacity="0.72"
            />
          ))}
          {/* Lemon tree accents */}
          <circle cx="174" cy="400" r="46" fill={p.foliage} />
          <circle cx="606" cy="392" r="52" fill={p.foliageDark} />
          <g fill={p.accent}>
            <circle cx="162" cy="392" r="5" />
            <circle cx="186" cy="408" r="5" />
            <circle cx="592" cy="382" r="5" />
            <circle cx="622" cy="398" r="5" />
          </g>
        </g>
      )}

      {archetype === 'lofoten_rorbu' && (
        <g>
          {/* Wooden pier pilings */}
          <g fill="#2E2622">
            {[248, 310, 386, 464, 536].map((px) => (
              <rect key={px} x={px} y="392" width="12" height="68" />
            ))}
          </g>
          <rect x="218" y="388" width="356" height="14" rx="2" fill="#46372E" />
          {/* Ochre-red boathouse cabin */}
          <rect x="256" y="294" width="272" height="94" fill={p.wall} />
          <polygon points="236,298 548,298 392,218" fill={p.roof} />
          <rect x="304" y="318" width="76" height="52" rx="2" fill={p.glow} />
          <rect x="406" y="318" width="76" height="52" rx="2" fill={p.glow} />
          <rect x="366" y="256" width="52" height="32" rx="2" fill={p.glow} opacity="0.88" />
          <g stroke={p.accent} strokeWidth="3.5" fill="none">
            <rect x="304" y="318" width="76" height="52" />
            <rect x="406" y="318" width="76" height="52" />
          </g>
        </g>
      )}

      {archetype === 'patagonia_glass' && (
        <g>
          <path d="M0 402 Q200 374 420 406 T800 388 L800 540 L0 540 Z" fill={p.near} />
          {/* Sleek steel & glass refugio */}
          <rect x="208" y="302" width="384" height="14" rx="2" fill={p.roof} />
          <rect x="226" y="316" width="348" height="84" fill={p.glow} opacity="0.92" />
          <g stroke={p.wall} strokeWidth="8">
            <line x1="226" y1="316" x2="226" y2="400" />
            <line x1="342" y1="316" x2="342" y2="400" />
            <line x1="458" y1="316" x2="458" y2="400" />
            <line x1="574" y1="316" x2="574" y2="400" />
          </g>
          <rect x="196" y="398" width="408" height="12" rx="2" fill={p.wallShade} />
        </g>
      )}

      {archetype === 'desert_monolith' && (
        <g>
          <path d="M0 434 Q260 398 540 426 L800 412 L800 540 L0 540 Z" fill={p.near} />
          {/* Rammed-earth monolithic volume */}
          <rect x="218" y="310" width="364" height="114" fill={p.wall} />
          <rect x="218" y="310" width="126" height="114" fill={p.wallShade} />
          <rect x="374" y="338" width="176" height="70" fill={p.glow} opacity="0.88" />
          <rect x="256" y="338" width="52" height="86" fill={p.roof} opacity="0.7" />
          {/* Plunge pool foreground */}
          <rect x="330" y="454" width="210" height="44" rx="18" fill={p.water} stroke={p.wall} strokeWidth="5" />
          <rect x="358" y="468" width="90" height="4" rx="2" fill={p.waterLight} opacity="0.7" />
          {/* Minimalist Joshua tree silhouette */}
          <g stroke={p.foliageDark} strokeWidth="8" strokeLinecap="round">
            <line x1="126" y1="450" x2="126" y2="365" />
            <line x1="126" y1="398" x2="100" y2="372" />
            <line x1="126" y1="388" x2="152" y2="362" />
          </g>
        </g>
      )}

      {archetype === 'byron_surf' && (
        <g>
          <path d="M0 422 Q220 392 460 418 T800 404 L800 540 L0 540 Z" fill={p.near} />
          {/* Dual airy beach pavilions */}
          <polygon points="184,318 408,318 392,292 204,292" fill={p.roof} />
          <rect x="206" y="318" width="184" height="90" fill={p.wall} />
          <rect x="228" y="334" width="140" height="62" fill={p.glow} opacity="0.88" />
          <polygon points="416,328 614,328 598,304 434,304" fill={p.roof} />
          <rect x="434" y="328" width="164" height="80" fill={p.wallShade} />
          <rect x="456" y="344" width="118" height="54" fill={p.glow} opacity="0.82" />
          {/* Palm silhouettes */}
          <g>
            <path d="M124 448 Q138 356 168 294" stroke="#5A4532" strokeWidth="10" fill="none" />
            <path d="M168 294 Q112 276 86 312 M168 294 Q168 242 216 254 M168 294 Q224 288 238 324" stroke={p.foliage} strokeWidth="9" strokeLinecap="round" fill="none" />
          </g>
        </g>
      )}

      {archetype === 'dolomites_chalet' && (
        <g>
          <path d="M0 424 Q280 388 520 422 L800 404 L800 540 L0 540 Z" fill={p.near} />
          {/* Low-pitched alpine chalet */}
          <rect x="226" y="318" width="348" height="106" fill={p.wall} />
          <polygon points="184,326 616,326 400,248" fill={p.roof} />
          <rect x="266" y="340" width="118" height="62" fill={p.glow} opacity="0.92" />
          <rect x="414" y="340" width="118" height="62" fill={p.glow} opacity="0.86" />
          <rect x="218" y="368" width="364" height="8" rx="2" fill={p.wallShade} />
          {/* Dark alpine pines */}
          {[112, 162, 654, 712].map((x) => (
            <polygon key={x} points={`${x},270 ${x - 36},444 ${x + 36},444`} fill={p.foliageDark} />
          ))}
        </g>
      )}

      {archetype === 'mirror_lodge' && (
        <g>
          {/* Floating shoreline dock */}
          <rect x="176" y="408" width="448" height="12" rx="2" fill="#463D36" />
          {/* Reflective glass lodge */}
          <rect x="234" y="302" width="332" height="14" rx="2" fill={p.roof} />
          <rect x="252" y="316" width="296" height="92" fill={p.wall} />
          <rect x="268" y="328" width="152" height="68" fill={p.skyMid} opacity="0.72" />
          <rect x="434" y="328" width="98" height="68" fill={p.glow} opacity="0.88" />
          {/* Mirror reflection in lake */}
          <rect x="268" y="424" width="264" height="58" fill={p.glow} opacity="0.16" />
        </g>
      )}

      {archetype === 'marrakech_riad' && (
        <g>
          <rect x="0" y="424" width="800" height="116" fill={p.near} />
          {/* Terracotta courtyard walls */}
          <rect x="160" y="218" width="480" height="206" fill={p.wall} />
          <rect x="160" y="218" width="118" height="206" fill={p.wallShade} />
          {/* Keyhole arches */}
          {[282, 378, 474].map((ax) => (
            <path
              key={ax}
              d={`M${ax} 424 L${ax} 324 A28 28 0 0 1 ${ax + 56} 324 L${ax + 56} 424 Z`}
              fill={p.glow}
              opacity="0.78"
            />
          ))}
          {/* Emerald courtyard pool */}
          <rect x="262" y="446" width="276" height="56" rx="12" fill={p.water} stroke="#EFE6D7" strokeWidth="6" />
          <rect x="304" y="468" width="140" height="4" rx="2" fill={p.waterLight} opacity="0.65" />
          {/* Orange tree */}
          <circle cx="206" cy="368" r="40" fill={p.foliage} />
          <circle cx="606" cy="364" r="42" fill={p.foliageDark} />
          <g fill={p.accent}>
            <circle cx="192" cy="360" r="5" />
            <circle cx="218" cy="378" r="5" />
            <circle cx="596" cy="356" r="5" />
          </g>
        </g>
      )}

      {archetype === 'azores_crater' && (
        <g>
          <path d="M0 404 Q220 356 440 402 T800 374 L800 540 L0 540 Z" fill={p.near} />
          {/* Volcanic basalt barn loft */}
          <rect x="256" y="302" width="288" height="106" fill={p.wall} />
          <polygon points="236,308 564,308 400,236" fill={p.roof} />
          <rect x="314" y="328" width="84" height="62" fill={p.glow} opacity="0.9" />
          <rect x="424" y="328" width="84" height="62" fill={p.glow} opacity="0.82" />
          {/* Blue hydrangea clusters */}
          {[142, 192, 608, 656].map((hx, i) => (
            <circle key={hx} cx={hx} cy={416 + (i % 2) * 8} r="28" fill={p.accent} opacity="0.72" />
          ))}
        </g>
      )}
    </svg>
  );
}
