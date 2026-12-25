import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BRAND_PALETTES, PaletteKey, WatermarkVariant } from '../types';

interface BrandBackgroundProps {
  paletteKey: PaletteKey;
  showWatermark?: boolean;
  watermarkOpacity?: number;
  watermarkVariant?: WatermarkVariant;
}

interface WatermarkTextureLayerProps {
  opacity?: number;
  variant?: WatermarkVariant;
}

const CELL_W = 210; // 2 cells (Text + Icon) = 420px seamless repeat cycle
const CELL_H = 108; // 10 rows = 1080px exact height
const REPEAT_W = CELL_W * 2; // 420px
const COLS = 12; // 12 * 210 = 2520px (covers 1920px + full 420px seamless drift)
const ROWS = 10; // 10 * 108 = 1080px

const SuperheroRoundWatermarkIcon: React.FC<{ variantIdx: number }> = ({
  variantIdx,
}) => {
  const kind = variantIdx % 4;
  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 64 64"
      fill="none"
      style={{ display: 'block' }}
    >
      {/* Crisp outer circular hero badge */}
      <circle
        cx="32"
        cy="32"
        r="27"
        stroke="#FFFFFF"
        strokeWidth="4.5"
        fill="rgba(255,255,255,0.14)"
      />
      {kind === 0 && (
        /* Round Shield + 5-Point Hero Star */
        <>
          <circle
            cx="32"
            cy="32"
            r="19"
            stroke="#FFFFFF"
            strokeWidth="3"
            fill="none"
          />
          <polygon
            points="32,16 36.2,26.2 47.2,27.1 38.8,34.3 41.4,45.1 32,39.3 22.6,45.1 25.2,34.3 16.8,27.1 27.8,26.2"
            fill="#FFFFFF"
          />
        </>
      )}
      {kind === 1 && (
        /* Round Lightning Bolt Badge */
        <polygon
          points="36,13 20,35 31,35 27,51 44,29 33,29"
          fill="#FFFFFF"
        />
      )}
      {kind === 2 && (
        /* Round Winged Hero Crest */
        <path
          d="M15 24 L25 30 L32 20 L39 30 L49 24 L43 43 L32 37 L21 43 Z"
          fill="#FFFFFF"
        />
      )}
      {kind === 3 && (
        /* Round 4-Point Cosmic Hero Star */
        <path
          d="M32 13 L36.8 27.2 L51 32 L36.8 36.8 L32 51 L27.2 36.8 L13 32 L27.2 27.2 Z"
          fill="#FFFFFF"
        />
      )}
    </svg>
  );
};

const GTW_BG_EMOJIS = [
  'gtw_ep1/clues/sun.png',
  'gtw_ep1/clues/star.png',
  'gtw_ep1/clues/025-rocket.png',
  'gtw_ep1/clues/024-unicorn.png',
  'gtw_ep1/clues/pizza.png',
];

const PROJECT6_BG_EMOJIS = [
  'project6/emojis/01_rocket.png',
  'project6/emojis/02_crown.png',
  'project6/emojis/03_diamond.png',
  'project6/emojis/05_panda.png',
  'project6/emojis/06_pizza_slice.png',
  'project6/emojis/07_arcade_chomper.png',
  'project6/emojis/10_cupcake.png',
  'project6/emojis/12_lightning_bolt.png',
  'project6/emojis/14_butterfly.png',
  'project6/emojis/17_game_controller.png',
  'project6/emojis/18_cool_star.png',
  'project6/emojis/19_trophy.png',
];

/**
 * Pure HTML + Remotion <Img>/SVG horizontal slow-drifting staggered watermark layer:
 * - 'panda': PANDAPOP QUIZ + panda head icon (Episodes 1 & 2)
 * - 'superhero': PANDAPOP QUIZ + round superhero emblem icons (Project 3)
 * - 'guess_the_word': Fresh diagonal/staggered PANDA QUIZ + 5 colorful Flaticon emoji icons
 * - 'project6': Subtle low-opacity drifting Project 5 emoji texture + PANDAPOP QUIZ
 */
export const WatermarkTextureLayer: React.FC<WatermarkTextureLayerProps> = ({
  opacity = 0.05,
  variant = 'panda',
}) => {
  const frame = useCurrentFrame();
  const driftX = (frame * 0.48) % REPEAT_W;
  const pandaHeadUrl = staticFile('assets/watermark_panda_head.png');

  if (variant === 'project6') {
    const p6Cols = 14;
    const p6Rows = 12;
    const p6CellW = 216;
    const p6CellH = 116;
    const p6RepeatX = p6CellW * 3;
    const p6RepeatY = p6CellH * 2;
    const p6DriftX = (frame * 0.45) % p6RepeatX;
    const p6DriftY = (frame * 0.22) % p6RepeatY;

    return (
      <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            left: -240,
            top: -130,
            width: p6Cols * p6CellW,
            height: p6Rows * p6CellH,
            display: 'grid',
            gridTemplateColumns: `repeat(${p6Cols}, ${p6CellW}px)`,
            gridTemplateRows: `repeat(${p6Rows}, ${p6CellH}px)`,
            opacity,
            transform: `translate(${-p6DriftX}px, ${-p6DriftY}px) rotate(-12deg)`,
            willChange: 'transform',
          }}
        >
          {Array.from({ length: p6Rows * p6Cols }).map((_, idx) => {
            const r = Math.floor(idx / p6Cols);
            const c = idx % p6Cols;
            const showBrand = (r + c) % 3 === 0;
            const emojiSrc =
              PROJECT6_BG_EMOJIS[(r * 5 + c * 3) % PROJECT6_BG_EMOJIS.length];
            const tilt = ((r * 7 + c * 11) % 34) - 17;

            return (
              <div
                key={idx}
                style={{
                  width: p6CellW,
                  height: p6CellH,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {showBrand ? (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      lineHeight: 0.96,
                      color: '#FFFFFF',
                      fontFamily: "'Lilita One', 'Baloo 2', sans-serif",
                      fontWeight: 400,
                      textAlign: 'center',
                      userSelect: 'none',
                    }}
                  >
                    <span style={{ fontSize: 26, letterSpacing: 1.6 }}>
                      PANDAPOP
                    </span>
                    <span style={{ fontSize: 19, letterSpacing: 3.2 }}>
                      QUIZ
                    </span>
                  </div>
                ) : (
                  <Img
                    src={staticFile(emojiSrc)}
                    alt=""
                    style={{
                      width: 68,
                      height: 68,
                      objectFit: 'contain',
                      transform: `rotate(${tilt}deg)`,
                      filter: 'brightness(0) invert(1)',
                      opacity: 0.92,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  if (variant === 'guess_the_word') {
    const gtwCols = 14;
    const gtwRows = 12;
    const gtwCellW = 220;
    const gtwCellH = 114;
    const gtwRepeat = gtwCellW * 2;
    const gtwDriftX = (frame * 0.52) % gtwRepeat;
    const gtwDriftY = (frame * 0.24) % (gtwCellH * 2);

    return (
      <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            left: -220,
            top: -120,
            width: gtwCols * gtwCellW,
            height: gtwRows * gtwCellH,
            display: 'grid',
            gridTemplateColumns: `repeat(${gtwCols}, ${gtwCellW}px)`,
            gridTemplateRows: `repeat(${gtwRows}, ${gtwCellH}px)`,
            opacity,
            transform: `translate(${-gtwDriftX}px, ${-gtwDriftY}px) rotate(-10deg)`,
            willChange: 'transform',
          }}
        >
          {Array.from({ length: gtwRows * gtwCols }).map((_, idx) => {
            const r = Math.floor(idx / gtwCols);
            const c = idx % gtwCols;
            const isText = (r + c) % 2 === 0;
            const emojiSrc =
              GTW_BG_EMOJIS[(r * 3 + c) % GTW_BG_EMOJIS.length];

            return (
              <div
                key={idx}
                style={{
                  width: gtwCellW,
                  height: gtwCellH,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {isText ? (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      lineHeight: 0.96,
                      color: '#FFFFFF',
                      fontFamily: "'Baloo 2', 'Fredoka', sans-serif",
                      fontWeight: 800,
                      textAlign: 'center',
                      userSelect: 'none',
                    }}
                  >
                    <span style={{ fontSize: 27, letterSpacing: 1.5 }}>
                      PANDA
                    </span>
                    <span style={{ fontSize: 21, letterSpacing: 3.0 }}>
                      QUIZ
                    </span>
                  </div>
                ) : (
                  <Img
                    src={staticFile(emojiSrc)}
                    alt=""
                    style={{
                      width: 68,
                      height: 68,
                      objectFit: 'contain',
                      filter: 'brightness(0) invert(1)',
                      opacity: 0.92,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: COLS * CELL_W,
          height: ROWS * CELL_H,
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, ${CELL_W}px)`,
          gridTemplateRows: `repeat(${ROWS}, ${CELL_H}px)`,
          opacity,
          transform: `translateX(${-driftX}px)`,
          willChange: 'transform',
        }}
      >
        {Array.from({ length: ROWS * COLS }).map((_, idx) => {
          const r = Math.floor(idx / COLS);
          const c = idx % COLS;
          const isText = (r + c) % 2 === 0;

          return (
            <div
              key={idx}
              style={{
                width: CELL_W,
                height: CELL_H,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isText ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    lineHeight: 1.02,
                    color: '#FFFFFF',
                    fontFamily: "'Fredoka', 'Arial Black', sans-serif",
                    fontWeight: 900,
                    textAlign: 'center',
                    userSelect: 'none',
                  }}
                >
                  <span style={{ fontSize: 28, letterSpacing: 1.2 }}>
                    PANDAPOP
                  </span>
                  <span style={{ fontSize: 22, letterSpacing: 2.2 }}>QUIZ</span>
                </div>
              ) : variant === 'superhero' ? (
                <SuperheroRoundWatermarkIcon variantIdx={r * 3 + c} />
              ) : (
                <Img
                  src={pandaHeadUrl}
                  alt=""
                  style={{
                    width: 102,
                    height: 66,
                    objectFit: 'contain',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Rotating 7-color BrandBackground with horizontal slow-drifting staggered
 * PANDAPOP QUIZ + mascot/hero round watermark texture.
 */
export const BrandBackground: React.FC<BrandBackgroundProps> = ({
  paletteKey,
  showWatermark = true,
  watermarkOpacity,
  watermarkVariant = 'panda',
}) => {
  const pal = BRAND_PALETTES[paletteKey];
  const effectiveOpacity =
    watermarkOpacity ??
    (watermarkVariant === 'superhero'
      ? 0.105
      : watermarkVariant === 'project6'
      ? 0.06
      : watermarkVariant === 'guess_the_word'
      ? 0.045
      : 0.05);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 42%, ${pal.lighter} 0%, ${pal.main} 52%, ${pal.darker} 100%)`,
        overflow: 'hidden',
      }}
    >
      {showWatermark && (
        <WatermarkTextureLayer
          opacity={effectiveOpacity}
          variant={watermarkVariant}
        />
      )}

      {/* Soft top & edge vignette for contrast */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0.06) 35%, rgba(0,0,0,0.20) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
