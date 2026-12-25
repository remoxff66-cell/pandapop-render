import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  BRAND_PALETTES,
  getQuizTiming,
  ImposterAccessory,
  ImposterPlacement,
  SpotImposterBonusItem,
} from '../../types';
import { staticFile } from 'remotion';
import { HEADER_FONT, PROJECT6_HEADER_FONT, QuizChrome } from '../QuizChrome';
import { NumberCircleBadge, useSafeSvgId } from './bonusShared';

interface SpotImposterQuizProps {
  quiz: SpotImposterBonusItem;
}

interface RubberDuckSvgProps {
  size: number;
  accessory?: ImposterAccessory;
}

const RubberDuckSvg: React.FC<RubberDuckSvgProps> = ({ size, accessory }) => {
  const bodyGradId = useSafeSvgId('duck-body');
  const wingGradId = useSafeSvgId('duck-wing');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      style={{
        overflow: 'visible',
        filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.22))',
      }}
    >
      <defs>
        <radialGradient id={bodyGradId} cx="42%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#FFF275" />
          <stop offset="55%" stopColor="#FFD21F" />
          <stop offset="100%" stopColor="#E68A00" />
        </radialGradient>
        <linearGradient id={wingGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE853" />
          <stop offset="100%" stopColor="#E59400" />
        </linearGradient>
      </defs>

      {/* Duck body + tail */}
      <path
        d="M42 74
           C28 76, 22 89, 26 102
           C31 116, 52 122, 78 121
           C102 120, 118 106, 121 86
           C123 76, 126 68, 129 63
           C118 65, 110 70, 104 75
           C98 67, 87 65, 76 68
           C77 56, 79 44, 73 35
           C66 25, 50 23, 39 30
           C29 37, 27 52, 34 62
           C37 66, 40 70, 42 74 Z"
        fill={`url(#${bodyGradId})`}
        stroke="#8C4B00"
        strokeWidth={3.5}
        strokeLinejoin="round"
      />

      {/* Glossy highlight on head & back */}
      <ellipse
        cx="50"
        cy="34"
        rx="11"
        ry="5.5"
        transform="rotate(-18 50 34)"
        fill="rgba(255, 255, 255, 0.55)"
      />
      <path
        d="M84 96 C95 96, 106 90, 112 80"
        fill="none"
        stroke="rgba(255, 255, 255, 0.42)"
        strokeWidth={4}
        strokeLinecap="round"
      />

      {/* Cute side wing */}
      <path
        d="M54 84
           C64 78, 86 79, 95 90
           C88 104, 66 107, 52 98
           C48 94, 49 87, 54 84 Z"
        fill={`url(#${wingGradId})`}
        stroke="#8C4B00"
        strokeWidth={3}
        strokeLinejoin="round"
      />

      {/* Orange beak */}
      <path
        d="M32 45
           C20 46, 13 51, 14 55
           C15 59, 25 60, 34 57
           C36 53, 35 48, 32 45 Z"
        fill="#FF6B1A"
        stroke="#8C2F00"
        strokeWidth={3}
        strokeLinejoin="round"
      />

      {/* Expressive dark eye + white shine */}
      <circle cx="44" cy="43" r="5.5" fill="#1C1917" />
      <circle cx="42.5" cy="41.2" r="2" fill="#FFFFFF" />

      {/* Optional Imposter Accessory */}
      {accessory === 'sunglasses' && (
        <g>
          <path
            d="M27 38 L66 38 L68 42 L61 42 C60 49, 51 50, 48 44 L45 44 C42 50, 31 50, 29 42 L26 42 Z"
            fill="#111827"
            stroke="#000000"
            strokeWidth={2}
          />
          <line
            x1="32"
            y1="40"
            x2="38"
            y2="45"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <line
            x1="51"
            y1="40"
            x2="57"
            y2="45"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <line
            x1="65"
            y1="40"
            x2="75"
            y2="43"
            stroke="#111827"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
      )}

      {accessory === 'top_hat' && (
        <g transform="translate(54, 24) rotate(12)">
          <rect
            x="-14"
            y="-28"
            width="28"
            height="24"
            rx="3"
            fill="#1F2937"
            stroke="#0F172A"
            strokeWidth={2.5}
          />
          <rect x="-13" y="-11" width="26" height="5" fill="#9CA3AF" />
          <ellipse
            cx="0"
            cy="-3"
            rx="22"
            ry="5"
            fill="#111827"
            stroke="#0F172A"
            strokeWidth={2.5}
          />
        </g>
      )}

      {accessory === 'bandana' && (
        <g>
          <path
            d="M36 64 C47 71, 66 71, 76 63 L72 72 C62 81, 46 84, 38 75 Z"
            fill="#2563EB"
            stroke="#1E3A8A"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path
            d="M65 69 L81 66 L77 76 L67 74 Z"
            fill="#3B82F6"
            stroke="#1E3A8A"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <circle
            cx="65"
            cy="70"
            r="4.2"
            fill="#1D4ED8"
            stroke="#1E3A8A"
            strokeWidth={2}
          />
        </g>
      )}

      {accessory === 'bowtie' && (
        <g transform="translate(47, 73)">
          <polygon
            points="-15,-8 0,0 -15,8"
            fill="#EF4444"
            stroke="#7F1D1D"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <polygon
            points="15,-8 0,0 15,8"
            fill="#EF4444"
            stroke="#7F1D1D"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <circle
            cx="0"
            cy="0"
            r="4.5"
            fill="#DC2626"
            stroke="#7F1D1D"
            strokeWidth={2.5}
          />
        </g>
      )}

      {accessory === 'crown' && (
        <g transform="translate(52, 23) rotate(6)">
          <polygon
            points="-15,0 -18,-18 -7,-9 0,-22 7,-9 18,-18 15,0"
            fill="#FFD426"
            stroke="#92400E"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        </g>
      )}

      {accessory === 'party_hat' && (
        <g transform="translate(53, 24) rotate(10)">
          <polygon
            points="-13,0 0,-26 13,0"
            fill="#EC4899"
            stroke="#831843"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <circle
            cx="0"
            cy="-27"
            r="4.5"
            fill="#FDE047"
            stroke="#831843"
            strokeWidth={2}
          />
        </g>
      )}
    </svg>
  );
};

// Exact same white box dimensions as standard QuizScene.tsx
const BOX_WIDTH = 1766.6;
const BOX_HEIGHT = 765;
const BOX_LEFT = (1920 - BOX_WIDTH) / 2;
const BOX_TOP = 148;
const BOX_BORDER = 12;
const BOX_PAD_X = 14;
const BOX_PAD_Y = 10;

export const SpotImposterQuiz: React.FC<SpotImposterQuizProps> = ({ quiz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = getQuizTiming(quiz);
  const isRevealed = frame >= timing.revealStartFrame;
  const revealLocal = Math.max(0, frame - timing.revealStartFrame);
  const isProject6 =
    quiz.chromeVariant === 'project6' || quiz.voiceCuePrefix === 'EP6_Q';
  const isImpossible = quiz.difficulty === 'impossible';
  const boxWidth = isImpossible ? 1804 : BOX_WIDTH;
  const boxHeight = isImpossible ? 776 : BOX_HEIGHT;
  const boxLeft = (1920 - boxWidth) / 2;
  const boxTop = isImpossible ? 142 : BOX_TOP;
  const padX = isImpossible ? 10 : BOX_PAD_X;
  const padY = isImpossible ? 8 : BOX_PAD_Y;

  const boxEnter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 175 },
  });

  const imposters = quiz.imposters.slice(0, 4);
  const imposterMap = new Map<
    string,
    { placement: ImposterPlacement; idx: number }
  >();
  imposters.forEach((imp, idx) => {
    imposterMap.set(`${imp.row}-${imp.col}`, { placement: imp, idx });
  });

  const palette = BRAND_PALETTES[quiz.palette];

  const innerW = boxWidth - BOX_BORDER * 2 - padX * 2;
  const innerH = boxHeight - BOX_BORDER * 2 - padY * 2;
  const cellW = innerW / quiz.cols;
  const cellH = innerH / quiz.rows;
  const duckSize = Math.floor(Math.min(cellW, cellH) * (isImpossible ? 0.90 : 0.88));

  const boxSwayX = Math.sin(frame * 0.012) * 5;

  const answerPop = spring({
    frame: Math.max(0, revealLocal - quiz.imposters.length * 8),
    fps,
    config: { damping: 11, stiffness: 190 },
  });

  return (
    <QuizChrome
      quizId={quiz.id}
      paletteKey={quiz.palette}
      difficulty={quiz.difficulty}
      promptPrefix={quiz.promptPrefix}
      promptHighlight={quiz.promptHighlight}
      promptSuffix={quiz.promptSuffix}
      leftImageSrc={quiz.leftHeaderImageSrc}
      rightImageSrc={quiz.rightHeaderImageSrc}
      leftEmojiCode={quiz.leftHeaderEmojiCode}
      rightEmojiCode={quiz.rightHeaderEmojiCode}
      timerAppearFrame={timing.timerAppearFrame}
      timerStartFrame={timing.timerStartFrame}
      timerDurationFrames={timing.timerFrames}
      revealStartFrame={timing.revealStartFrame}
      voiceCuePrefix={quiz.voiceCuePrefix}
      chromeVariant={quiz.chromeVariant}
    >
      {/* Standard PandaPop White Center Box (exact match to QuizScene.tsx) */}
      <div
        style={{
          position: 'absolute',
          left: boxLeft,
          top: boxTop,
          width: boxWidth,
          height: boxHeight,
          backgroundColor: '#FFFFFF',
          borderRadius: 34,
          border: `${BOX_BORDER}px solid #BFC5D0`,
          boxShadow:
            'inset 0 8px 22px rgba(0,0,0,0.18), inset 0 -4px 10px rgba(255,255,255,0.7), 0 14px 32px rgba(0,0,0,0.28)',
          padding: `${padY}px ${padX}px`,
          boxSizing: 'border-box',
          transform: `translateX(${boxSwayX}px) scale(${0.92 + 0.08 * boxEnter})`,
          opacity: boxEnter,
          overflow: 'visible',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'grid',
            gridTemplateColumns: `repeat(${quiz.cols}, 1fr)`,
            gridTemplateRows: `repeat(${quiz.rows}, 1fr)`,
            overflow: 'visible',
          }}
        >
          {Array.from({ length: quiz.rows }).map((_, r) =>
            Array.from({ length: quiz.cols }).map((__, c) => {
              const imposterEntry = imposterMap.get(`${r}-${c}`);
              const isImposter = Boolean(imposterEntry);

              const imposterDelay = imposterEntry ? imposterEntry.idx * 9 : 0;
              const imposterPop = isRevealed
                ? spring({
                    frame: Math.max(0, revealLocal - imposterDelay),
                    fps,
                    config: { damping: 10, stiffness: 195, mass: 0.78 },
                  })
                : 0;

              const waveDelay = r * 1.8 + c * 0.5;
              const enterAlpha = interpolate(
                frame - 6 - waveDelay,
                [0, 8],
                [0, 1],
                {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }
              );

              const cellOpacity =
                enterAlpha *
                (isRevealed
                  ? isImposter
                    ? 1
                    : interpolate(revealLocal, [0, 14], [1, 0.28], {
                        extrapolateRight: 'clamp',
                      })
                  : 1);

              const cellScale =
                (0.75 + 0.25 * enterAlpha) *
                (isRevealed && isImposter ? 1 + 0.14 * imposterPop : 1);

              return (
                <div
                  key={`${r}-${c}`}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: cellOpacity,
                    zIndex: isRevealed && isImposter ? 15 : 1,
                  }}
                >
                  {/* Highlight ring on reveal for each imposter */}
                  {isRevealed && isImposter && (
                    <div
                      style={{
                        position: 'absolute',
                        width: duckSize * 1.14,
                        height: duckSize * 1.14,
                        borderRadius: '50%',
                        border: '5px solid #FF3B4E',
                        background:
                          'radial-gradient(circle, rgba(255,212,38,0.3) 0%, transparent 72%)',
                        boxShadow: '0 0 18px rgba(255, 59, 78, 0.55)',
                        transform: `scale(${imposterPop})`,
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  <div
                    style={{
                      transform: `scale(${cellScale})`,
                    }}
                  >
                    {imposterEntry?.placement.imposterImageSrc ? (
                      <img
                        src={staticFile(imposterEntry.placement.imposterImageSrc)}
                        alt={imposterEntry.placement.label ?? 'Imposter'}
                        style={{
                          width: duckSize,
                          height: duckSize,
                          objectFit: 'contain',
                          display: 'block',
                        }}
                      />
                    ) : quiz.characterImageSrc ? (
                      <div
                        style={{
                          position: 'relative',
                          width: duckSize,
                          height: duckSize,
                        }}
                      >
                        <img
                          src={staticFile(quiz.characterImageSrc)}
                          alt=""
                          style={{
                            width: duckSize,
                            height: duckSize,
                            objectFit: 'contain',
                            display: 'block',
                          }}
                        />
                        {imposterEntry?.placement.accessory && (
                          <svg
                            width={duckSize}
                            height={duckSize}
                            viewBox="0 0 140 140"
                            style={{
                              position: 'absolute',
                              inset: 0,
                              overflow: 'visible',
                              pointerEvents: 'none',
                            }}
                          >
                            <g
                              transform={`translate(${imposterEntry.placement.offsetX ?? 0}, ${imposterEntry.placement.offsetY ?? 0}) rotate(${imposterEntry.placement.rotationDeg ?? 0}, 70, 70) scale(${imposterEntry.placement.scale ?? 1})`}
                            >
                              {imposterEntry.placement.accessory === 'sunglasses' && (
                                <g transform="translate(22, 24) scale(1.05)">
                                  <path
                                    d="M22 38 L74 38 L76 42 L68 42 C66 51, 55 52, 51 44 L45 44 C41 52, 29 51, 27 42 L20 42 Z"
                                    fill="#111827"
                                    stroke="#000000"
                                    strokeWidth={2.5}
                                  />
                                  <line
                                    x1="29"
                                    y1="40"
                                    x2="36"
                                    y2="46"
                                    stroke="rgba(255,255,255,0.45)"
                                    strokeWidth={2.2}
                                    strokeLinecap="round"
                                  />
                                  <line
                                    x1="54"
                                    y1="40"
                                    x2="61"
                                    y2="46"
                                    stroke="rgba(255,255,255,0.45)"
                                    strokeWidth={2.2}
                                    strokeLinecap="round"
                                  />
                                </g>
                              )}
                              {imposterEntry.placement.accessory === 'top_hat' && (
                                <g transform="translate(74, 30) scale(1.05)">
                                  <rect
                                    x="-16"
                                    y="-30"
                                    width="32"
                                    height="26"
                                    rx="3"
                                    fill="#1F2937"
                                    stroke="#0F172A"
                                    strokeWidth={2.5}
                                  />
                                  <rect x="-15" y="-12" width="30" height="5" fill="#9CA3AF" />
                                  <ellipse
                                    cx="0"
                                    cy="-3"
                                    rx="24"
                                    ry="5.5"
                                    fill="#111827"
                                    stroke="#0F172A"
                                    strokeWidth={2.5}
                                  />
                                </g>
                              )}
                              {imposterEntry.placement.accessory === 'bandana' && (
                                <g transform="translate(14, 24) scale(1.05)">
                                  <path
                                    d="M32 64 C47 72, 68 72, 80 63 L76 73 C64 83, 45 86, 35 76 Z"
                                    fill="#2563EB"
                                    stroke="#1E3A8A"
                                    strokeWidth={2.5}
                                    strokeLinejoin="round"
                                  />
                                  <circle
                                    cx="66"
                                    cy="71"
                                    r="4.5"
                                    fill="#1D4ED8"
                                    stroke="#1E3A8A"
                                    strokeWidth={2}
                                  />
                                </g>
                              )}
                              {imposterEntry.placement.accessory === 'bowtie' && (
                                <g transform="translate(70, 96) scale(1.15)">
                                  <polygon
                                    points="-16,-9 0,0 -16,9"
                                    fill="#2563EB"
                                    stroke="#1E3A8A"
                                    strokeWidth={2.5}
                                    strokeLinejoin="round"
                                  />
                                  <polygon
                                    points="16,-9 0,0 16,9"
                                    fill="#2563EB"
                                    stroke="#1E3A8A"
                                    strokeWidth={2.5}
                                    strokeLinejoin="round"
                                  />
                                  <circle
                                    cx="0"
                                    cy="0"
                                    r="4.8"
                                    fill="#1D4ED8"
                                    stroke="#1E3A8A"
                                    strokeWidth={2.5}
                                  />
                                </g>
                              )}
                              {imposterEntry.placement.accessory === 'crown' && (
                                <g transform="translate(66, 20) scale(1.15)">
                                  <polygon
                                    points="-15,0 -18,-18 -7,-9 0,-22 7,-9 18,-18 15,0"
                                    fill="#FFD426"
                                    stroke="#92400E"
                                    strokeWidth={2.5}
                                    strokeLinejoin="round"
                                  />
                                </g>
                              )}
                              {imposterEntry.placement.accessory === 'party_hat' && (
                                <g transform="translate(68, 22) scale(1.15)">
                                  <polygon
                                    points="-13,0 0,-26 13,0"
                                    fill="#EC4899"
                                    stroke="#831843"
                                    strokeWidth={2.5}
                                    strokeLinejoin="round"
                                  />
                                  <circle
                                    cx="0"
                                    cy="-27"
                                    r="4.5"
                                    fill="#FDE047"
                                    stroke="#831843"
                                    strokeWidth={2}
                                  />
                                </g>
                              )}
                              {imposterEntry.placement.accessory === 'mustache' && (
                                <g transform="translate(68, 67)">
                                  <path
                                    d="M0 0 C-6 -7, -17 -6, -21 1 C-15 5, -5 4, 0 1 C5 4, 15 5, 21 1 C17 -6, 6 -7, 0 0 Z"
                                    fill="#3E2723"
                                    stroke="#1B0F0D"
                                    strokeWidth={2}
                                    strokeLinejoin="round"
                                  />
                                </g>
                              )}
                            </g>
                          </svg>
                        )}
                      </div>
                    ) : (
                      <RubberDuckSvg
                        size={duckSize}
                        accessory={imposterEntry?.placement.accessory}
                      />
                    )}
                  </div>

                  {/* Numbered badge (1, 2, 3, 4) on reveal */}
                  {isRevealed && imposterEntry && (
                    <div
                      style={{
                        position: 'absolute',
                        right: 2,
                        top: -4,
                        transform: `scale(${imposterPop})`,
                        zIndex: 25,
                      }}
                    >
                      <NumberCircleBadge
                        num={imposterEntry.idx + 1}
                        size={Math.max(26, Math.round(duckSize * 0.36))}
                        state="correct"
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Answer Summary Banner on Reveal */}
        {isRevealed && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: -36,
              transform: `translateX(-50%) scale(${answerPop})`,
              background:
                'linear-gradient(180deg, #FFE047 0%, #F59E0B 60%, #D97706 100%)',
              border: '5px solid #FFFFFF',
              borderRadius: 999,
              padding: '6px 32px',
              boxShadow: '0 10px 26px rgba(0,0,0,0.36)',
              zIndex: 35,
              whiteSpace: 'nowrap',
            }}
          >
            <span
              style={{
                fontFamily: isProject6 ? PROJECT6_HEADER_FONT : HEADER_FONT,
                fontSize: 32,
                color: '#FFFFFF',
                WebkitTextStroke: '6px #7C2D12',
                paintOrder: 'stroke fill',
                letterSpacing: 1.5,
              }}
            >
              {quiz.imposters.length} IMPOSTERS FOUND!
            </span>
          </div>
        )}
      </div>
    </QuizChrome>
  );
};
