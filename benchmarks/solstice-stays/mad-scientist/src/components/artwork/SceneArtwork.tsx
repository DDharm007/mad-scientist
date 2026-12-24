import React, { useId } from 'react';
import type { GalleryScene, SceneVariant } from '../../types';

interface SceneArtworkProps {
  variant: SceneVariant;
  scene: GalleryScene;
  className?: string;
  aspectRatio?: string;
}

/**
 * High-craft deterministic inline SVG architectural & landscape scene generator.
 * Zero external URLs; uses React useId() so SVG <defs> IDs never collide across cards.
 */
export const SceneArtwork: React.FC<SceneArtworkProps> = ({
  variant,
  scene,
  className = '',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const p = scene.palette;

  const skyGrad = `sky-${uid}`;
  const sunGlow = `sun-${uid}`;
  const waterGrad = `water-${uid}`;
  const hazeGrad = `haze-${uid}`;
  const clipId = `clip-${uid}`;

  return (
    <svg
      viewBox="0 0 800 560"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={scene.alt}
      className={className}
      data-scene-variant={variant}
      data-scene-frame={scene.frame}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="800" height="560" />
        </clipPath>
        <linearGradient id={skyGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="56%" stopColor={p.skyMid} />
          <stop offset="100%" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id={sunGlow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF5DB" stopOpacity="0.92" />
          <stop offset="35%" stopColor={p.warmLight} stopOpacity="0.55" />
          <stop offset="100%" stopColor={p.skyBottom} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={waterGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.water ?? p.skyMid} stopOpacity="0.92" />
          <stop offset="100%" stopColor={p.structureDark} stopOpacity="0.88" />
        </linearGradient>
        <linearGradient id={hazeGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyBottom} stopOpacity="0" />
          <stop offset="100%" stopColor={p.skyBottom} stopOpacity="0.45" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {scene.frame === 'interior' && (
          <InteriorFrame p={p} skyGrad={skyGrad} sunGlow={sunGlow} waterGrad={waterGrad} variant={variant} />
        )}
        {scene.frame === 'terrace' && (
          <TerraceFrame p={p} skyGrad={skyGrad} sunGlow={sunGlow} waterGrad={waterGrad} variant={variant} />
        )}
        {scene.frame === 'detail' && (
          <DetailFrame p={p} skyGrad={skyGrad} sunGlow={sunGlow} variant={variant} />
        )}
        {scene.frame === 'exterior' && (
          <ExteriorFrame
            p={p}
            skyGrad={skyGrad}
            sunGlow={sunGlow}
            waterGrad={waterGrad}
            hazeGrad={hazeGrad}
            variant={variant}
          />
        )}

        {/* Subtle architectural vignette linework */}
        <rect
          x="0"
          y="0"
          width="800"
          height="560"
          fill="none"
          stroke="#1C1B18"
          strokeOpacity="0.06"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
};

interface PaletteProps {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  accent: string;
  structure: string;
  structureDark: string;
  warmLight: string;
  foliage: string;
  water?: string;
  ground: string;
}

const ExteriorFrame: React.FC<{
  p: PaletteProps;
  skyGrad: string;
  sunGlow: string;
  waterGrad: string;
  hazeGrad: string;
  variant: SceneVariant;
}> = ({ p, skyGrad, sunGlow, waterGrad, hazeGrad, variant }) => {
  const isCoastal = variant === 'big-sur' || variant === 'amalfi' || variant === 'azores';
  const isAlpine = variant === 'dolomites' || variant === 'patagonia' || variant === 'queenstown';
  const isDesert = variant === 'joshua-tree' || variant === 'marrakech';

  return (
    <>
      <rect width="800" height="560" fill={`url(#${skyGrad})`} />

      {/* Atmospheric sun halo */}
      <circle
        cx={variant === 'kyoto' || variant === 'banff' ? 600 : variant === 'joshua-tree' ? 235 : 560}
        cy={isDesert ? 205 : 175}
        r="190"
        fill={`url(#${sunGlow})`}
      />
      <circle
        cx={variant === 'kyoto' || variant === 'banff' ? 600 : variant === 'joshua-tree' ? 235 : 560}
        cy={isDesert ? 205 : 175}
        r="34"
        fill="#FFF6DC"
        fillOpacity="0.88"
      />

      {/* Distant mountain / headland silhouettes */}
      {isAlpine ? (
        <>
          <path
            d="M0 330 L120 185 L220 250 L360 115 L485 235 L615 140 L740 245 L800 200 L800 420 L0 420 Z"
            fill={p.skyMid}
            fillOpacity="0.5"
          />
          <path
            d="M0 355 L155 215 L265 290 L395 160 L545 280 L670 180 L800 275 L800 430 L0 430 Z"
            fill={p.structureDark}
            fillOpacity="0.34"
          />
          {/* Snow highlights on peak ridges */}
          <path d="M360 115 L395 170 L355 155 L322 175 Z" fill="#FFF7EE" fillOpacity="0.55" />
          <path d="M615 140 L650 192 L610 178 L585 198 Z" fill="#FFF7EE" fillOpacity="0.45" />
        </>
      ) : (
        <>
          <path
            d="M0 330 Q180 255 340 305 T700 265 T800 295 L800 420 L0 420 Z"
            fill={p.skyMid}
            fillOpacity="0.45"
          />
          <path
            d="M0 355 Q210 295 430 335 T800 295 L800 430 L0 430 Z"
            fill={p.foliage}
            fillOpacity="0.32"
          />
        </>
      )}

      {/* Atmospheric fog band */}
      <rect x="0" y="250" width="800" height="120" fill={`url(#${hazeGrad})`} />

      {/* Water plane for coastal/lakefront/tropical scenes */}
      {(isCoastal || p.water) && (
        <>
          <rect x="0" y="340" width="800" height="220" fill={`url(#${waterGrad})`} />
          <g stroke="#FFF6E2" strokeOpacity="0.22" strokeWidth="2">
            <line x1="80" y1="368" x2="210" y2="368" />
            <line x1="480" y1="382" x2="660" y2="382" />
            <line x1="250" y1="410" x2="430" y2="410" />
            <line x1="520" y1="438" x2="700" y2="438" />
            <line x1="120" y1="468" x2="310" y2="468" />
          </g>
        </>
      )}

      {/* Specific architectural hero per property variant */}
      <ArchitectureSilhouette variant={variant} p={p} />

      {/* Foreground grounding */}
      <path d="M0 470 Q240 442 460 475 T800 462 L800 560 L0 560 Z" fill={p.ground} />
      <path d="M0 495 Q280 468 540 500 T800 486 L800 560 L0 560 Z" fill={p.foliage} fillOpacity="0.58" />
    </>
  );
};

const ArchitectureSilhouette: React.FC<{ variant: SceneVariant; p: PaletteProps }> = ({
  variant,
  p,
}) => {
  switch (variant) {
    case 'big-sur':
      return (
        <g>
          {/* Granite coastal bluff */}
          <path d="M0 320 L310 315 L440 370 L500 505 L0 520 Z" fill={p.ground} />
          <path d="M0 355 L290 345 L395 415 L445 520 L0 520 Z" fill={p.structureDark} fillOpacity="0.55" />
          {/* Cantilevered cedar box */}
          <rect x="200" y="255" width="365" height="82" fill={p.structure} />
          <rect x="190" y="242" width="390" height="16" fill={p.structureDark} />
          <rect x="220" y="337" width="175" height="58" fill={p.structureDark} />
          {/* Warm floor-to-ceiling glazing */}
          <rect x="335" y="268" width="210" height="54" fill={p.warmLight} fillOpacity="0.88" />
          <g stroke={p.structureDark} strokeWidth="4">
            <line x1="388" y1="268" x2="388" y2="322" />
            <line x1="442" y1="268" x2="442" y2="322" />
            <line x1="495" y1="268" x2="495" y2="322" />
          </g>
          {/* Cypress silhouette */}
          <ellipse cx="148" cy="292" rx="44" ry="26" fill={p.foliage} />
          <rect x="143" y="305" width="10" height="52" fill={p.structureDark} />
        </g>
      );

    case 'kyoto':
      return (
        <g>
          {/* Stepping stones & moss pond */}
          <ellipse cx="420" cy="445" rx="230" ry="38" fill={p.water ?? '#4E6B6B'} fillOpacity="0.8" />
          <ellipse cx="320" cy="446" rx="26" ry="8" fill="#8C8B84" />
          <ellipse cx="395" cy="450" rx="22" ry="7" fill="#9A978F" />
          <ellipse cx="465" cy="446" rx="28" ry="8" fill="#85837C" />
          {/* Pavilion base & engawa */}
          <rect x="180" y="340" width="440" height="24" fill={p.structureDark} />
          <rect x="200" y="255" width="400" height="86" fill={p.structure} />
          {/* Glowing shoji screens */}
          <rect x="235" y="265" width="150" height="68" fill={p.warmLight} fillOpacity="0.92" />
          <rect x="415" y="265" width="150" height="68" fill={p.warmLight} fillOpacity="0.84" />
          <g stroke={p.structureDark} strokeWidth="2.5">
            <line x1="285" y1="265" x2="285" y2="333" />
            <line x1="335" y1="265" x2="335" y2="333" />
            <line x1="235" y1="299" x2="385" y2="299" />
            <line x1="465" y1="265" x2="465" y2="333" />
            <line x1="515" y1="265" x2="515" y2="333" />
            <line x1="415" y1="299" x2="565" y2="299" />
          </g>
          {/* Sweeping tiled eaves */}
          <path d="M135 262 Q400 205 665 262 L645 272 Q400 228 155 272 Z" fill={p.structureDark} />
          <path d="M225 224 Q400 175 575 224 L615 245 Q400 205 185 245 Z" fill="#2A2624" />
          {/* Maple foliage accent */}
          <circle cx="155" cy="295" r="52" fill={p.accent} fillOpacity="0.82" />
          <circle cx="118" cy="332" r="42" fill={p.foliage} />
          <circle cx="650" cy="310" r="54" fill={p.foliage} />
        </g>
      );

    case 'amalfi':
      return (
        <g>
          {/* Terraced hillside */}
          <path d="M0 325 L260 285 L520 345 L800 320 L800 475 L0 475 Z" fill={p.ground} />
          {/* Whitewashed villa volume */}
          <rect x="200" y="215" width="320" height="145" fill={p.structure} />
          <rect x="520" y="255" width="110" height="105" fill="#EDE5D8" />
          {/* Terracotta pitched roofs */}
          <polygon points="184,218 360,162 536,218" fill={p.accent} />
          <polygon points="512,258 575,222 642,258" fill={p.accent} />
          {/* Vaulted coastal arches */}
          <g fill={p.structureDark} fillOpacity="0.65">
            <path d="M238 345 L238 282 A28 28 0 0 1 294 282 L294 345 Z" />
            <path d="M332 345 L332 282 A28 28 0 0 1 388 282 L388 345 Z" />
            <path d="M426 345 L426 282 A28 28 0 0 1 482 282 L482 345 Z" />
          </g>
          <path d="M244 345 L244 284 A22 22 0 0 1 288 284 L288 345 Z" fill={p.warmLight} fillOpacity="0.72" />
          <path d="M338 345 L338 284 A22 22 0 0 1 382 284 L382 345 Z" fill={p.warmLight} fillOpacity="0.72" />
          {/* Plunge pool terrace */}
          <rect x="230" y="370" width="240" height="22" fill={p.water ?? '#246691'} stroke={p.structure} strokeWidth="6" />
          {/* Lemon grove accents */}
          <circle cx="155" cy="340" r="46" fill={p.foliage} />
          <circle cx="670" cy="340" r="48" fill={p.foliage} />
          <circle cx="145" cy="332" r="5" fill="#E6C24A" />
          <circle cx="168" cy="348" r="5" fill="#E6C24A" />
          <circle cx="655" cy="328" r="5" fill="#E6C24A" />
        </g>
      );

    case 'lofoten':
      return (
        <g>
          {/* Wooden pier stilts */}
          <g fill={p.structureDark}>
            <rect x="268" y="355" width="10" height="90" />
            <rect x="360" y="355" width="10" height="90" />
            <rect x="462" y="355" width="10" height="90" />
            <rect x="548" y="355" width="10" height="90" />
          </g>
          <rect x="230" y="350" width="375" height="14" fill="#4A423A" />
          {/* Blackened timber rorbu */}
          <polygon points="260,350 260,262 390,192 520,262 520,350" fill={p.structure} />
          <rect x="505" y="275" width="75" height="75" fill={p.structureDark} />
          {/* Tall warm gable glazing */}
          <polygon points="315,336 315,274 390,228 465,274 465,336" fill={p.warmLight} fillOpacity="0.92" />
          <g stroke={p.structureDark} strokeWidth="5">
            <line x1="390" y1="228" x2="390" y2="336" />
            <line x1="315" y1="292" x2="465" y2="292" />
          </g>
          {/* Water reflection glow */}
          <rect x="315" y="388" width="150" height="82" fill={p.warmLight} fillOpacity="0.18" />
        </g>
      );

    case 'patagonia':
      return (
        <g>
          {/* Wind-sheltered steel platform */}
          <rect x="170" y="378" width="460" height="22" fill={p.structureDark} />
          {/* Long glasshouse prism */}
          <rect x="195" y="292" width="410" height="86" fill={p.warmLight} fillOpacity="0.82" />
          <rect x="180" y="280" width="440" height="16" fill={p.structure} />
          <rect x="195" y="292" width="88" height="86" fill={p.accent} fillOpacity="0.9" />
          <g stroke={p.structureDark} strokeWidth="4">
            <line x1="283" y1="292" x2="283" y2="378" />
            <line x1="364" y1="292" x2="364" y2="378" />
            <line x1="444" y1="292" x2="444" y2="378" />
            <line x1="525" y1="292" x2="525" y2="378" />
          </g>
          {/* Flue chimney */}
          <rect x="492" y="220" width="12" height="62" fill={p.structureDark} />
        </g>
      );

    case 'joshua-tree':
      return (
        <g>
          {/* Desert granite boulders */}
          <ellipse cx="145" cy="415" rx="95" ry="62" fill={p.structureDark} fillOpacity="0.65" />
          <ellipse cx="660" cy="400" rx="115" ry="72" fill={p.structureDark} fillOpacity="0.58" />
          {/* Rammed earth horizontal monolith */}
          <rect x="215" y="302" width="385" height="92" fill={p.structure} />
          <rect x="215" y="328" width="385" height="10" fill={p.structureDark} fillOpacity="0.22" />
          <rect x="215" y="358" width="385" height="8" fill={p.structureDark} fillOpacity="0.18" />
          {/* Deep shaded overhang */}
          <rect x="200" y="292" width="415" height="12" fill={p.structureDark} />
          {/* Recessed warm glass */}
          <rect x="330" y="318" width="185" height="62" fill={p.warmLight} fillOpacity="0.9" />
          <line x1="422" y1="318" x2="422" y2="380" stroke={p.structureDark} strokeWidth="5" />
          {/* Joshua tree silhouettes */}
          <g stroke={p.foliage} strokeWidth="10" strokeLinecap="round" fill="none">
            <path d="M125 410 L125 325 M125 352 L98 328 M125 344 L152 318" />
            <path d="M685 415 L685 338 M685 362 L662 342 M685 358 L708 336" />
          </g>
        </g>
      );

    case 'byron-bay':
      return (
        <g>
          {/* Mineral lap pool */}
          <rect x="190" y="405" width="420" height="36" fill={p.water ?? '#2F949C'} stroke={p.structure} strokeWidth="6" />
          {/* Elevated timber pavilion */}
          <g fill={p.structureDark}>
            <rect x="225" y="365" width="12" height="40" />
            <rect x="385" y="365" width="12" height="40" />
            <rect x="555" y="365" width="12" height="40" />
          </g>
          <rect x="205" y="272" width="390" height="96" fill={p.structure} />
          <polygon points="175,274 400,224 625,274" fill={p.structureDark} />
          <rect x="245" y="290" width="310" height="62" fill={p.warmLight} fillOpacity="0.86" />
          {/* Vertical hardwood louver lines */}
          <g stroke={p.structureDark} strokeWidth="4">
            <line x1="305" y1="290" x2="305" y2="352" />
            <line x1="400" y1="290" x2="400" y2="352" />
            <line x1="495" y1="290" x2="495" y2="352" />
          </g>
          {/* Tropical palms */}
          <g stroke={p.structureDark} strokeWidth="8" fill="none">
            <path d="M135 455 Q120 350 150 260" />
            <path d="M675 455 Q690 350 650 250" />
          </g>
          <g fill={p.foliage}>
            <ellipse cx="122" cy="252" rx="48" ry="12" transform="rotate(-18 122 252)" />
            <ellipse cx="182" cy="255" rx="48" ry="12" transform="rotate(14 182 255)" />
            <ellipse cx="622" cy="242" rx="48" ry="12" transform="rotate(-16 622 242)" />
            <ellipse cx="684" cy="248" rx="48" ry="12" transform="rotate(20 684 248)" />
          </g>
        </g>
      );

    case 'dolomites':
      return (
        <g>
          {/* Alpine meadow slope */}
          <path d="M0 375 L380 340 L800 390 L800 490 L0 490 Z" fill={p.ground} />
          {/* Larch chalet */}
          <rect x="240" y="295" width="320" height="108" fill={p.structure} />
          <polygon points="195,302 400,210 605,302" fill={p.structureDark} />
          {/* Warm attic + living windows */}
          <rect x="290" y="318" width="220" height="62" fill={p.warmLight} fillOpacity="0.9" />
          <polygon points="365,286 400,248 435,286" fill={p.warmLight} fillOpacity="0.88" />
          <g stroke={p.structureDark} strokeWidth="5">
            <line x1="364" y1="318" x2="364" y2="380" />
            <line x1="436" y1="318" x2="436" y2="380" />
          </g>
          {/* Alpine larches */}
          <polygon points="130,415 162,285 194,415" fill={p.foliage} />
          <polygon points="622,425 656,295 690,425" fill={p.foliage} />
        </g>
      );

    case 'queenstown':
      return (
        <g>
          {/* Schist stone base */}
          <rect x="195" y="352" width="415" height="44" fill={p.ground} />
          {/* Dark cedar glass pavilion */}
          <rect x="220" y="270" width="370" height="82" fill={p.warmLight} fillOpacity="0.88" />
          <rect x="190" y="256" width="430" height="18" fill={p.structureDark} />
          <rect x="220" y="270" width="115" height="82" fill={p.structure} />
          <g stroke={p.structureDark} strokeWidth="5">
            <line x1="395" y1="270" x2="395" y2="352" />
            <line x1="468" y1="270" x2="468" y2="352" />
            <line x1="538" y1="270" x2="538" y2="352" />
          </g>
          {/* Mirror lake reflection */}
          <rect x="335" y="405" width="250" height="65" fill={p.warmLight} fillOpacity="0.22" />
        </g>
      );

    case 'marrakech':
      return (
        <g>
          {/* Courtyard terracotta walls */}
          <rect x="160" y="195" width="480" height="230" fill={p.structure} />
          {/* Deep courtyard colonnade shadow */}
          <rect x="195" y="245" width="410" height="165" fill={p.structureDark} fillOpacity="0.32" />
          {/* Three keyhole arches */}
          <g fill={p.structureDark}>
            <path d="M235 390 L235 295 A34 34 0 0 1 303 295 L303 390 Z" />
            <path d="M366 390 L366 280 A38 38 0 0 1 442 280 L442 390 Z" />
            <path d="M505 390 L505 295 A34 34 0 0 1 573 295 L573 390 Z" />
          </g>
          <path d="M376 390 L376 285 A28 28 0 0 1 432 285 L432 390 Z" fill={p.warmLight} fillOpacity="0.88" />
          {/* Emerald zellige pool */}
          <rect x="255" y="410" width="290" height="44" fill={p.water ?? '#24736D'} stroke="#EBDDC8" strokeWidth="6" />
          {/* Bitter orange trees */}
          <circle cx="205" cy="365" r="36" fill={p.foliage} />
          <circle cx="600" cy="365" r="36" fill={p.foliage} />
          <circle cx="195" cy="355" r="5" fill="#DF7E2E" />
          <circle cx="218" cy="370" r="5" fill="#DF7E2E" />
          <circle cx="592" cy="356" r="5" fill="#DF7E2E" />
        </g>
      );

    case 'azores':
      return (
        <g>
          {/* Green coastal cliff shelf */}
          <path d="M0 325 L260 315 L520 355 L800 335 L800 490 L0 490 Z" fill={p.ground} />
          {/* Basalt stone cottage with crisp white gable */}
          <rect x="245" y="290" width="315" height="96" fill={p.structure} />
          <polygon points="230,296 340,224 450,296" fill="#F2EDE3" />
          <polygon points="340,224 450,296 580,296 470,224" fill={p.structureDark} />
          <rect x="295" y="314" width="88" height="54" fill={p.warmLight} fillOpacity="0.92" />
          <rect x="448" y="316" width="68" height="48" fill={p.warmLight} fillOpacity="0.78" />
          {/* Low volcanic stone wall */}
          <rect x="130" y="388" width="540" height="22" fill={p.structureDark} />
        </g>
      );

    case 'banff':
    default:
      return (
        <g>
          {/* Tall evergreen pines framing the A-frame */}
          <polygon points="105,465 152,225 199,465" fill={p.foliage} />
          <polygon points="160,465 202,275 244,465" fill="#1D3D31" />
          <polygon points="562,465 608,245 654,465" fill={p.foliage} />
          <polygon points="625,465 672,215 719,465" fill="#1D3D31" />
          {/* Iconic A-frame triangle */}
          <polygon points="240,425 400,152 560,425" fill={p.structureDark} />
          <polygon points="274,405 400,192 526,405" fill={p.warmLight} fillOpacity="0.94" />
          <g stroke={p.structureDark} strokeWidth="6">
            <line x1="400" y1="192" x2="400" y2="405" />
            <line x1="336" y1="300" x2="464" y2="300" />
            <line x1="298" y1="364" x2="502" y2="364" />
          </g>
          {/* Cedar porch deck */}
          <rect x="215" y="405" width="370" height="18" fill="#6E523B" />
        </g>
      );
  }
};

const InteriorFrame: React.FC<{
  p: PaletteProps;
  skyGrad: string;
  sunGlow: string;
  waterGrad: string;
  variant: SceneVariant;
}> = ({ p, skyGrad, sunGlow, waterGrad }) => (
  <>
    {/* Warm plaster ceiling & side walls */}
    <rect width="800" height="560" fill={p.structure} />
    <polygon points="0,0 800,0 695,88 105,88" fill={p.structureDark} fillOpacity="0.18" />
    <polygon points="0,415 800,415 800,560 0,560" fill={p.ground} />

    {/* Panoramic picture window */}
    <rect x="105" y="88" width="590" height="327" fill={`url(#${skyGrad})`} />
    <circle cx="520" cy="205" r="140" fill={`url(#${sunGlow})`} />
    <path d="M105 315 Q260 225 430 285 T695 250 L695 415 L105 415 Z" fill={p.foliage} fillOpacity="0.52" />
    {p.water && <rect x="105" y="328" width="590" height="87" fill={`url(#${waterGrad})`} />}

    {/* Window mullions */}
    <g stroke={p.structureDark} strokeWidth="10">
      <rect x="105" y="88" width="590" height="327" fill="none" />
      <line x1="305" y1="88" x2="305" y2="415" />
      <line x1="498" y1="88" x2="498" y2="415" />
    </g>

    {/* Minimal low sofa & warm pendant */}
    <line x1="210" y1="0" x2="210" y2="145" stroke={p.structureDark} strokeWidth="3" />
    <path d="M180 155 Q210 120 240 155 Z" fill={p.warmLight} stroke={p.structureDark} strokeWidth="3" />
    <rect x="165" y="388" width="320" height="72" rx="12" fill="#EAE3D8" stroke={p.structureDark} strokeOpacity="0.2" strokeWidth="2" />
    <rect x="165" y="372" width="320" height="24" rx="8" fill={p.accent} fillOpacity="0.32" />
    {/* Low oak table */}
    <rect x="520" y="422" width="145" height="14" rx="4" fill={p.structureDark} />
    <rect x="536" y="436" width="12" height="44" fill={p.structureDark} />
    <rect x="636" y="436" width="12" height="44" fill={p.structureDark} />
    {/* Warm rug */}
    <rect x="115" y="472" width="570" height="62" rx="6" fill={p.structureDark} fillOpacity="0.16" />
  </>
);

const TerraceFrame: React.FC<{
  p: PaletteProps;
  skyGrad: string;
  sunGlow: string;
  waterGrad: string;
  variant: SceneVariant;
}> = ({ p, skyGrad, sunGlow, waterGrad }) => (
  <>
    <rect width="800" height="560" fill={`url(#${skyGrad})`} />
    <circle cx="560" cy="185" r="170" fill={`url(#${sunGlow})`} />
    <circle cx="560" cy="185" r="30" fill="#FFF6DC" fillOpacity="0.88" />
    <path d="M0 300 Q200 225 400 285 T800 250 L800 410 L0 410 Z" fill={p.foliage} fillOpacity="0.45" />
    {p.water && <rect x="0" y="315" width="800" height="110" fill={`url(#${waterGrad})`} />}

    {/* Overhead timber pergola */}
    <rect x="0" y="0" width="800" height="46" fill={p.structureDark} />
    <g fill={p.structureDark} fillOpacity="0.5">
      <rect x="90" y="46" width="22" height="335" />
      <rect x="690" y="46" width="22" height="335" />
    </g>
    <g stroke={p.structureDark} strokeWidth="6" strokeOpacity="0.55">
      <line x1="160" y1="46" x2="100" y2="112" />
      <line x1="300" y1="46" x2="250" y2="112" />
      <line x1="460" y1="46" x2="430" y2="112" />
      <line x1="620" y1="46" x2="640" y2="112" />
    </g>

    {/* Perspective deck planks */}
    <rect x="0" y="382" width="800" height="178" fill={p.structure} />
    <g stroke={p.structureDark} strokeOpacity="0.28" strokeWidth="2">
      <line x1="0" y1="418" x2="800" y2="418" />
      <line x1="0" y1="458" x2="800" y2="458" />
      <line x1="0" y1="504" x2="800" y2="504" />
    </g>
    {/* Minimal cedar soaking tub / dining element */}
    <ellipse cx="320" cy="452" rx="110" ry="38" fill={p.structureDark} />
    <ellipse cx="320" cy="442" rx="96" ry="30" fill={p.water ?? '#4A7B88'} />
    <ellipse cx="320" cy="442" rx="68" ry="18" fill="#FFF8EC" fillOpacity="0.25" />
    {/* Minimal balustrade */}
    <line x1="0" y1="322" x2="800" y2="322" stroke={p.structureDark} strokeWidth="4" strokeOpacity="0.65" />
  </>
);

const DetailFrame: React.FC<{
  p: PaletteProps;
  skyGrad: string;
  sunGlow: string;
  variant: SceneVariant;
}> = ({ p, skyGrad, sunGlow }) => (
  <>
    <rect width="800" height="560" fill={`url(#${skyGrad})`} />
    <circle cx="520" cy="240" r="240" fill={`url(#${sunGlow})`} />
    {/* Architectural light & shadow composition */}
    <rect x="0" y="0" width="380" height="560" fill={p.structure} />
    <path d="M120 560 L120 220 A110 110 0 0 1 340 220 L340 560 Z" fill={p.warmLight} fillOpacity="0.72" />
    <path d="M210 560 L210 250 A65 65 0 0 1 340 250 L340 560 Z" fill={p.structureDark} fillOpacity="0.2" />
    {/* Timber slat rhythm */}
    <g fill={p.structureDark} fillOpacity="0.75">
      <rect x="440" y="0" width="22" height="560" />
      <rect x="492" y="0" width="22" height="560" />
      <rect x="544" y="0" width="22" height="560" />
      <rect x="596" y="0" width="22" height="560" />
      <rect x="648" y="0" width="22" height="560" />
    </g>
    {/* Stone plinth & ceramic vessel */}
    <rect x="0" y="445" width="800" height="115" fill={p.ground} />
    <path d="M510 445 C495 390 500 355 528 338 L556 338 C584 355 589 390 574 445 Z" fill={p.accent} />
    <ellipse cx="542" cy="338" rx="14" ry="5" fill={p.structureDark} />
  </>
);
