import React, { useId } from 'react';
import { spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { JigsawTabs } from '../../types';

export function useSafeSvgId(prefix: string): string {
  const raw = useId();
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

interface StickerImgProps {
  src: string;
  size: number;
  silhouette?: boolean;
  outlinePx?: number;
  rotationDeg?: number;
  flipX?: boolean;
  style?: React.CSSProperties;
}

/**
 * Renders any transparent PNG or Twemoji SVG with a crisp white die-cut sticker outline,
 * optional pure-black shadow silhouette mode, and clean drop shadow.
 */
export const StickerImg: React.FC<StickerImgProps> = ({
  src,
  size,
  silhouette = false,
  outlinePx = 5,
  rotationDeg = 0,
  flipX = false,
  style,
}) => {
  const filterId = useSafeSvgId(silhouette ? 'shadow-sticker' : 'sticker');
  const pad = Math.ceil(outlinePx * 4 + 18);
  const viewSize = size + pad * 2;
  const resolvedSrc = src.startsWith('http') || src.startsWith('/') ? src : staticFile(src);

  return (
    <svg
      width={viewSize}
      height={viewSize}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      style={{
        overflow: 'visible',
        transform: `rotate(${rotationDeg}deg) scaleX(${flipX ? -1 : 1})`,
        ...style,
      }}
    >
      <defs>
        <filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
          {silhouette ? (
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0.04  0 0 0 0 0.05  0 0 0 0 0.09  0 0 0 1 0"
              result="baseLayer"
            />
          ) : (
            <feOffset in="SourceGraphic" dx="0" dy="0" result="baseLayer" />
          )}
          <feMorphology
            in="SourceAlpha"
            operator="dilate"
            radius={outlinePx}
            result="dilated"
          />
          <feFlood floodColor="#FFFFFF" result="whiteFill" />
          <feComposite
            in="whiteFill"
            in2="dilated"
            operator="in"
            result="whiteOutline"
          />
          <feDropShadow
            in="whiteOutline"
            dx="0"
            dy="6"
            stdDeviation="5"
            floodColor="#000000"
            floodOpacity="0.34"
            result="shadowedOutline"
          />
          <feMerge>
            <feMergeNode in="shadowedOutline" />
            <feMergeNode in="baseLayer" />
          </feMerge>
        </filter>
      </defs>
      <image
        href={resolvedSrc}
        x={pad}
        y={pad}
        width={size}
        height={size}
        preserveAspectRatio="xMidYMid meet"
        filter={`url(#${filterId})`}
      />
    </svg>
  );
};

interface NumberCircleBadgeProps {
  num: number | string;
  size?: number;
  state?: 'default' | 'correct' | 'dim';
  style?: React.CSSProperties;
}

export const NumberCircleBadge: React.FC<NumberCircleBadgeProps> = ({
  num,
  size = 76,
  state = 'default',
  style,
}) => {
  const bg =
    state === 'correct'
      ? 'radial-gradient(circle at 35% 28%, #7BFF6E 0%, #24C93B 58%, #0E8A22 100%)'
      : 'radial-gradient(circle at 35% 28%, #FFB830 0%, #F56A00 62%, #B83800 100%)';

  const borderColor = state === 'correct' ? '#FFFFFF' : '#FFFFFF';
  const glow =
    state === 'correct'
      ? '0 0 24px rgba(77, 255, 77, 0.95), 0 6px 14px rgba(0,0,0,0.42)'
      : '0 6px 14px rgba(0,0,0,0.38)';

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: bg,
        border: `${Math.max(4, Math.round(size * 0.08))}px solid ${borderColor}`,
        boxShadow: `${glow}, inset 0 4px 8px rgba(255,255,255,0.42)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Titan One', 'Fredoka', 'Arial Black', sans-serif",
        fontSize: Math.round(size * 0.52),
        color: '#FFFFFF',
        WebkitTextStroke: `${Math.max(2, Math.round(size * 0.05))}px rgba(0,0,0,0.45)`,
        paintOrder: 'stroke fill',
        lineHeight: 1,
        opacity: state === 'dim' ? 0.38 : 1,
        flexShrink: 0,
        ...style,
      }}
    >
      {num}
    </div>
  );
};

interface SpinningDiffCircleProps {
  radius: number;
  rotationDeg: number;
  scale: number;
  opacity: number;
}

/**
 * 4-arrow segmented rotating target circle matching the Bonus Template reveal marker.
 */
export const SpinningDiffCircle: React.FC<SpinningDiffCircleProps> = ({
  radius,
  rotationDeg,
  scale,
  opacity,
}) => {
  const gradId1 = useSafeSvgId('diff-g1');
  const gradId2 = useSafeSvgId('diff-g2');
  const box = radius * 2 + 36;
  const r = radius;

  return (
    <svg
      width={box}
      height={box}
      viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`}
      style={{
        transform: `scale(${scale}) rotate(${rotationDeg}deg)`,
        opacity,
        filter: 'drop-shadow(0 0 6px #FFFFFF) drop-shadow(0 4px 10px rgba(0,0,0,0.45))',
        pointerEvents: 'none',
      }}
    >
      <defs>
        <linearGradient id={gradId1} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00F5A0" />
          <stop offset="100%" stopColor="#00B4FF" />
        </linearGradient>
        <linearGradient id={gradId2} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE135" />
          <stop offset="100%" stopColor="#FF5500" />
        </linearGradient>
      </defs>
      {[0, 90, 180, 270].map((angle, idx) => {
        const fill = idx % 2 === 0 ? `url(#${gradId1})` : `url(#${gradId2})`;
        const a0 = (-32 * Math.PI) / 180;
        const a1 = (28 * Math.PI) / 180;
        const x0 = Math.cos(a0) * r;
        const y0 = Math.sin(a0) * r;
        const x1 = Math.cos(a1) * r;
        const y1 = Math.sin(a1) * r;
        const tipX = Math.cos((38 * Math.PI) / 180) * r;
        const tipY = Math.sin((38 * Math.PI) / 180) * r;
        const nx = Math.cos(a1);
        const ny = Math.sin(a1);
        const w = 13;

        return (
          <g key={angle} transform={`rotate(${angle})`}>
            <path
              d={`M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`}
              fill="none"
              stroke={fill}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <polygon
              points={`${tipX},${tipY} ${x1 + nx * w},${y1 + ny * w} ${x1 - nx * w},${y1 - ny * w}`}
              fill={fill}
            />
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Generates an interlocking SVG jigsaw piece path for square (x, y, size) with top/right/bottom/left tabs.
 * tab value: 1 = outward bump, -1 = inward notch, 0 = flat edge.
 */
export function buildJigsawPath(
  x: number,
  y: number,
  size: number,
  tabs: JigsawTabs
): string {
  const s = size;
  const n = s * 0.22; // tab neck / depth
  const neck1 = 0.34;
  const neck2 = 0.66;
  const bulb1 = 0.24;
  const bulb2 = 0.76;

  const edgeH = (x1: number, y1: number, dir: 1 | -1, tab: -1 | 0 | 1) => {
    if (tab === 0) return `L ${x1 + dir * s} ${y1}`;
    const t = tab * dir; // outward relative to edge direction
    const p1x = x1 + dir * s * neck1;
    const p2x = x1 + dir * s * neck2;
    const b1x = x1 + dir * s * bulb1;
    const b2x = x1 + dir * s * bulb2;
    const midX = x1 + dir * s * 0.5;
    // Top edge moves left->right (dir=1): outward is -y
    // Bottom edge moves right->left (dir=-1): outward is +y, which equals -dir * tab!
    const outY = -dir * tab * n;
    const shoulderY = -dir * tab * (n * 0.22);
    void t;
    return [
      `L ${p1x} ${y1}`,
      `C ${p1x + dir * s * 0.03} ${y1 - shoulderY}, ${b1x} ${y1 + outY * 0.95}, ${midX} ${y1 + outY}`,
      `C ${b2x} ${y1 + outY * 0.95}, ${p2x - dir * s * 0.03} ${y1 - shoulderY}, ${p2x} ${y1}`,
      `L ${x1 + dir * s} ${y1}`,
    ].join(' ');
  };

  const edgeV = (x1: number, y1: number, dir: 1 | -1, tab: -1 | 0 | 1) => {
    if (tab === 0) return `L ${x1} ${y1 + dir * s}`;
    const p1y = y1 + dir * s * neck1;
    const p2y = y1 + dir * s * neck2;
    const b1y = y1 + dir * s * bulb1;
    const b2y = y1 + dir * s * bulb2;
    const midY = y1 + dir * s * 0.5;
    // Right edge moves top->bottom (dir=1): outward is +x
    // Left edge moves bottom->top (dir=-1): outward is -x
    const outX = dir * tab * n;
    const shoulderX = dir * tab * (n * 0.22);
    return [
      `L ${x1} ${p1y}`,
      `C ${x1 - shoulderX} ${p1y + dir * s * 0.03}, ${x1 + outX * 0.95} ${b1y}, ${x1 + outX} ${midY}`,
      `C ${x1 + outX * 0.95} ${b2y}, ${x1 - shoulderX} ${p2y - dir * s * 0.03}, ${x1} ${p2y}`,
      `L ${x1} ${y1 + dir * s}`,
    ].join(' ');
  };

  return [
    `M ${x} ${y}`,
    edgeH(x, y, 1, tabs.top),
    edgeV(x + s, y, 1, tabs.right),
    edgeH(x + s, y + s, -1, tabs.bottom),
    edgeV(x, y + s, -1, tabs.left),
    'Z',
  ].join(' ');
}

/**
 * Rich 900x620 Jungle Friends vector artwork used as default sample puzzle scene
 * in FindCorrectPiecesQuiz (supports both clean scene + SVG jigsaw slices).
 */
export const JunglePuzzleArtwork: React.FC<{
  tintedDecoy?: boolean;
  flipX?: boolean;
}> = ({ tintedDecoy = false, flipX = false }) => {
  const skyId = useSafeSvgId('j-sky');
  const pondId = useSafeSvgId('j-pond');
  const grassId = useSafeSvgId('j-grass');

  return (
    <g
      transform={flipX ? 'translate(900, 0) scale(-1, 1)' : undefined}
      style={
        tintedDecoy
          ? { filter: 'hue-rotate(115deg) saturate(1.25)' }
          : undefined
      }
    >
      <defs>
        <linearGradient id={skyId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#65D0FF" />
          <stop offset="100%" stopColor="#C8F2FF" />
        </linearGradient>
        <linearGradient id={grassId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#72D936" />
          <stop offset="100%" stopColor="#379E17" />
        </linearGradient>
        <radialGradient id={pondId} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#5BE2FF" />
          <stop offset="100%" stopColor="#0E88DB" />
        </radialGradient>
      </defs>

      {/* Sky & Sun */}
      <rect x="0" y="0" width="900" height="400" fill={`url(#${skyId})`} />
      <circle cx="775" cy="95" r="56" fill="#FFE14D" />
      <circle cx="775" cy="95" r="76" fill="#FFE14D" opacity="0.28" />

      {/* Clouds */}
      <g fill="#FFFFFF" opacity="0.92">
        <ellipse cx="320" cy="82" rx="68" ry="28" />
        <ellipse cx="290" cy="70" rx="42" ry="26" />
        <ellipse cx="355" cy="72" rx="40" ry="24" />
        <ellipse cx="590" cy="112" rx="58" ry="24" />
        <ellipse cx="565" cy="100" rx="34" ry="22" />
      </g>

      {/* Distant Jungle Hills */}
      <path
        d="M0 330 Q 210 250 450 310 T 900 290 L 900 440 L 0 440 Z"
        fill="#53B83A"
      />
      {/* Main Meadow Ground */}
      <path
        d="M0 375 Q 280 340 560 368 T 900 355 L 900 620 L 0 620 Z"
        fill={`url(#${grassId})`}
      />

      {/* Left Jungle Tree & Canopy */}
      <rect x="46" y="130" width="52" height="270" rx="18" fill="#8C4E27" />
      <circle cx="75" cy="128" r="88" fill="#2A8C24" />
      <circle cx="152" cy="108" r="74" fill="#3BAE2D" />
      <circle cx="24" cy="88" r="66" fill="#3BAE2D" />

      {/* Right Jungle Tree */}
      <rect x="808" y="155" width="48" height="245" rx="18" fill="#8C4E27" />
      <circle cx="826" cy="150" r="82" fill="#2A8C24" />
      <circle cx="752" cy="158" r="64" fill="#3BAE2D" />

      {/* Center Blue Pond */}
      <ellipse
        cx="465"
        cy="495"
        rx="215"
        ry="82"
        fill={`url(#${pondId})`}
        stroke="#A4F3FF"
        strokeWidth="8"
      />
      <ellipse cx="430" cy="480" rx="90" ry="18" fill="#FFFFFF" opacity="0.24" />

      {/* Stepping Stones & Mushrooms */}
      <ellipse cx="215" cy="520" rx="48" ry="22" fill="#9AA6B8" />
      <ellipse cx="725" cy="530" rx="58" ry="24" fill="#9AA6B8" />
      <g transform="translate(88, 498)">
        <rect x="14" y="20" width="16" height="26" rx="6" fill="#FFF2D6" />
        <path d="M0 24 Q 22 -8 44 24 Z" fill="#FF3B4E" />
        <circle cx="14" cy="15" r="4.5" fill="#FFFFFF" />
        <circle cx="28" cy="12" r="4" fill="#FFFFFF" />
      </g>

      {/* Distinct Characters at Exact Cutout Regions (Top-Left Giraffe, Bottom-Center Elephant, Right Lion/Owl) */}
      <image
        href={staticFile('emojis/1f992.svg')}
        x="118"
        y="92"
        width="205"
        height="205"
      />
      <image
        href={staticFile('emojis/1f418.svg')}
        x="355"
        y="340"
        width="215"
        height="215"
      />
      <image
        href={staticFile('emojis/1f981.svg')}
        x="612"
        y="175"
        width="195"
        height="195"
      />
      <image
        href={staticFile('emojis/1f422.svg')}
        x="105"
        y="412"
        width="125"
        height="125"
      />
      <image
        href={staticFile('emojis/1f98b.svg')}
        x="430"
        y="148"
        width="96"
        height="96"
      />
      <image
        href={staticFile('emojis/1f438.svg')}
        x="680"
        y="435"
        width="120"
        height="120"
      />
    </g>
  );
};

/**
 * Rich 756x640 Park Picnic vector scene with controlled 3 differences for SpotDifferencesQuiz.
 * Diff 1: Butterfly at (24%, 22%) — present on left, missing on right
 * Diff 2: Strawberry on center cake at (52%, 58%) — present on left, missing on right
 * Diff 3: Red mushroom on bottom-right bush at (80%, 79%) — present on left, missing on right
 */
export const PicnicParkArtwork: React.FC<{ variant: 'left' | 'right' }> = ({
  variant,
}) => {
  const skyGrad = useSafeSvgId('p-sky');
  const lawnGrad = useSafeSvgId('p-lawn');
  const isLeft = variant === 'left';

  return (
    <svg
      viewBox="0 0 756 640"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4BC3FF" />
          <stop offset="100%" stopColor="#C9F0FF" />
        </linearGradient>
        <linearGradient id={lawnGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7DE03B" />
          <stop offset="100%" stopColor="#359A18" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect x="0" y="0" width="756" height="340" fill={`url(#${skyGrad})`} />
      {/* Sun */}
      <circle cx="640" cy="86" r="50" fill="#FFE042" />
      <circle cx="640" cy="86" r="68" fill="#FFE042" opacity="0.25" />

      {/* Clouds */}
      <g fill="#FFFFFF" opacity="0.94">
        <ellipse cx="145" cy="82" rx="64" ry="26" />
        <ellipse cx="122" cy="70" rx="36" ry="24" />
        <ellipse cx="176" cy="72" rx="34" ry="22" />
        <ellipse cx="435" cy="96" rx="58" ry="22" />
        <ellipse cx="412" cy="86" rx="32" ry="20" />
      </g>

      {/* Rolling Park Hills */}
      <path
        d="M0 295 Q 200 225 420 275 T 756 260 L 756 380 L 0 380 Z"
        fill="#5BC23A"
      />
      <path
        d="M0 335 Q 240 310 500 335 T 756 320 L 756 640 L 0 640 Z"
        fill={`url(#${lawnGrad})`}
      />

      {/* Background Trees */}
      <rect x="58" y="175" width="36" height="165" rx="12" fill="#8A4E28" />
      <circle cx="76" cy="166" r="66" fill="#2A8C24" />
      <circle cx="125" cy="176" r="48" fill="#3BAE2D" />

      <rect x="646" y="180" width="34" height="155" rx="12" fill="#8A4E28" />
      <circle cx="664" cy="175" r="62" fill="#2A8C24" />
      <circle cx="614" cy="182" r="46" fill="#3BAE2D" />

      {/* Red-and-White Checkered Picnic Blanket */}
      <g transform="translate(155, 385)">
        <polygon points="40,0 410,0 455,180 -10,180" fill="#FFFFFF" stroke="#E03131" strokeWidth="6" />
        {[0, 1, 2, 3, 4].map((col) => (
          <rect
            key={`c-${col}`}
            x={38 + col * 78}
            y="6"
            width="38"
            height="168"
            fill="#FF4D4D"
            opacity="0.28"
          />
        ))}
        {[0, 1, 2].map((row) => (
          <rect
            key={`r-${row}`}
            x="16"
            y={12 + row * 56}
            width="414"
            height="28"
            fill="#FF4D4D"
            opacity="0.28"
          />
        ))}
      </g>

      {/* Cute Panda Friend Enjoying Picnic */}
      <image
        href={staticFile('emojis/1f43c.svg')}
        x="175"
        y="255"
        width="165"
        height="165"
      />

      {/* Picnic Treats */}
      <image
        href={staticFile('emojis/1f349.svg')}
        x="230"
        y="435"
        width="102"
        height="102"
      />
      <image
        href={staticFile('emojis/1f370.svg')}
        x="340"
        y="355"
        width="115"
        height="115"
      />
      <image
        href={staticFile('emojis/1f369.svg')}
        x="462"
        y="435"
        width="95"
        height="95"
      />
      <image
        href={staticFile('emojis/1f352.svg')}
        x="485"
        y="340"
        width="82"
        height="82"
      />

      {/* Foreground Bushes */}
      <g transform="translate(-15, 490)">
        <circle cx="52" cy="72" r="56" fill="#2A8C24" />
        <circle cx="115" cy="90" r="46" fill="#39AE2C" />
        <circle cx="70" cy="60" r="8" fill="#FFE042" />
      </g>
      <g transform="translate(540, 470)">
        <circle cx="80" cy="86" r="58" fill="#2A8C24" />
        <circle cx="145" cy="76" r="64" fill="#39AE2C" />
        <circle cx="195" cy="96" r="48" fill="#2A8C24" />
        <circle cx="115" cy="68" r="8" fill="#FF66B3" />
      </g>

      {/* DIFFERENCE #1 (24%, 22%) -> x≈181, y≈140: Butterfly */}
      {isLeft && (
        <image
          href={staticFile('emojis/1f98b.svg')}
          x="138"
          y="96"
          width="86"
          height="86"
        />
      )}

      {/* DIFFERENCE #2 (52%, 58%) -> x≈393, y≈371: Extra Strawberry on Cake */}
      {isLeft && (
        <image
          href={staticFile('emojis/1f353.svg')}
          x="362"
          y="336"
          width="62"
          height="62"
        />
      )}

      {/* DIFFERENCE #3 (80%, 79%) -> x≈605, y≈506: Red Mushroom on Bush */}
      {isLeft && (
        <g transform="translate(578, 478)">
          <rect x="18" y="24" width="18" height="28" rx="6" fill="#FFF2D6" />
          <path d="M0 28 Q 27 -8 54 28 Z" fill="#FF2D3E" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="17" cy="17" r="5" fill="#FFFFFF" />
          <circle cx="35" cy="14" r="4.5" fill="#FFFFFF" />
          <circle cx="27" cy="6" r="3.5" fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
};

/**
 * Glossy round red Cancel (✕) icon for Mystery Box traps (no skull emoji, no square border).
 */
export const RoundCancelTrapIcon: React.FC<{ size?: number }> = ({ size = 270 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    style={{ filter: 'drop-shadow(0 12px 22px rgba(0,0,0,0.45))' }}
  >
    <defs>
      <linearGradient id="trapCancelGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FF5A5F" />
        <stop offset="55%" stopColor="#DC2626" />
        <stop offset="100%" stopColor="#991B1B" />
      </linearGradient>
    </defs>
    <circle
      cx="60"
      cy="60"
      r="54"
      fill="url(#trapCancelGrad)"
      stroke="#FFFFFF"
      strokeWidth="7"
    />
    <ellipse cx="60" cy="30" rx="34" ry="14" fill="rgba(255,255,255,0.22)" />
    <path
      d="M 38 38 L 82 82 M 82 38 L 38 82"
      stroke="#FFFFFF"
      strokeWidth="15"
      strokeLinecap="round"
    />
  </svg>
);

const CELEBRATION_PARTICLES = [
  { side: 'L', x: 56, y: 245, color: '#FFD426', kind: 'star', size: 42, delay: 0, rot: -18 },
  { side: 'L', x: 118, y: 360, color: '#38BDF8', kind: 'ribbon', size: 30, delay: 2, rot: 28 },
  { side: 'L', x: 48, y: 470, color: '#F472B6', kind: 'star', size: 34, delay: 3, rot: 14 },
  { side: 'L', x: 132, y: 585, color: '#4ADE80', kind: 'ribbon', size: 32, delay: 4, rot: -32 },
  { side: 'L', x: 64, y: 710, color: '#FBBF24', kind: 'star', size: 38, delay: 1, rot: 22 },
  { side: 'L', x: 115, y: 815, color: '#A78BFA', kind: 'dot', size: 22, delay: 5, rot: 0 },
  { side: 'R', x: 1864, y: 245, color: '#FFD426', kind: 'star', size: 42, delay: 0, rot: 18 },
  { side: 'R', x: 1802, y: 360, color: '#F472B6', kind: 'ribbon', size: 30, delay: 2, rot: -28 },
  { side: 'R', x: 1872, y: 470, color: '#4ADE80', kind: 'star', size: 34, delay: 3, rot: -14 },
  { side: 'R', x: 1788, y: 585, color: '#38BDF8', kind: 'ribbon', size: 32, delay: 4, rot: 32 },
  { side: 'R', x: 1856, y: 710, color: '#FBBF24', kind: 'star', size: 38, delay: 1, rot: -22 },
  { side: 'R', x: 1805, y: 815, color: '#FB7185', kind: 'dot', size: 22, delay: 5, rot: 0 },
] as const;

/**
 * Side-bursting stars & confetti ribbons rendered on left/right edges when a bonus quiz is won.
 */
export const BonusCelebrationOverlay: React.FC<{ startFrame: number }> = ({
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 32,
      }}
    >
      {CELEBRATION_PARTICLES.map((p, idx) => {
        const pop = spring({
          frame: Math.max(0, local - p.delay),
          fps,
          config: { damping: 10, stiffness: 190 },
        });
        const floatY = Math.sin((local + idx * 9) * 0.14) * 10;
        const spin = p.rot + Math.sin((local + idx * 5) * 0.1) * 14;
        const driftX = (p.side === 'L' ? 1 : -1) * (1 - pop) * 44;

        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: p.x - p.size / 2 + driftX,
              top: p.y - p.size / 2 + floatY,
              width: p.size,
              height: p.size,
              opacity: Math.min(1, pop * 1.15),
              transform: `scale(${pop}) rotate(${spin}deg)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.32))',
            }}
          >
            {p.kind === 'star' ? (
              <svg width={p.size} height={p.size} viewBox="0 0 24 24">
                <path
                  d="M12 1.5l2.9 6.3 6.9.8-5.1 4.8 1.4 6.9L12 16.9l-6.1 3.4 1.4-6.9-5.1-4.8 6.9-.8z"
                  fill={p.color}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              </svg>
            ) : p.kind === 'ribbon' ? (
              <div
                style={{
                  width: p.size * 0.42,
                  height: p.size,
                  borderRadius: 6,
                  backgroundColor: p.color,
                  border: '2px solid #FFFFFF',
                }}
              />
            ) : (
              <div
                style={{
                  width: p.size,
                  height: p.size,
                  borderRadius: '50%',
                  backgroundColor: p.color,
                  border: '2.5px solid #FFFFFF',
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
