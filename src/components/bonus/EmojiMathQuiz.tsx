import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { EmojiMathBonusItem, getQuizTiming, resolveIconPath } from '../../types';
import { QuizChrome, renderCartoonWord } from '../QuizChrome';
import { StickerImg, useSafeSvgId } from './bonusShared';

interface EmojiMathQuizProps {
  quiz: EmojiMathBonusItem;
}

const SCENE_THEMES: Record<
  NonNullable<EmojiMathBonusItem['resultScenePreset']>,
  {
    skyTop: string;
    skyBot: string;
    floorTop: string;
    floorBot: string;
    rayOpacity: number;
    bubbleStroke: string;
    bubbleFill: string;
  }
> = {
  ocean: {
    skyTop: '#1CB5FF',
    skyBot: '#086BD1',
    floorTop: '#FFE08A',
    floorBot: '#D9A03C',
    rayOpacity: 0.16,
    bubbleStroke: 'rgba(255,255,255,0.75)',
    bubbleFill: 'rgba(255,255,255,0.28)',
  },
  jungle: {
    skyTop: '#A8F07A',
    skyBot: '#2FB344',
    floorTop: '#D9A05B',
    floorBot: '#8C5828',
    rayOpacity: 0.22,
    bubbleStroke: 'rgba(255,255,255,0.7)',
    bubbleFill: 'rgba(255,255,255,0.22)',
  },
  sky: {
    skyTop: '#B5ECFF',
    skyBot: '#38A3FF',
    floorTop: '#FFE9A3',
    floorBot: '#E0A83B',
    rayOpacity: 0.22,
    bubbleStroke: 'rgba(255,255,255,0.75)',
    bubbleFill: 'rgba(255,255,255,0.25)',
  },
  goldfish_bowl: {
    skyTop: '#FFF5CC',
    skyBot: '#B9EEFF',
    floorTop: '#F4BC68',
    floorBot: '#C88332',
    rayOpacity: 0.25,
    bubbleStroke: 'rgba(255,255,255,0.75)',
    bubbleFill: 'rgba(255,255,255,0.28)',
  },
  coral_reef: {
    skyTop: '#1CB5FF',
    skyBot: '#086BD1',
    floorTop: '#FFE08A',
    floorBot: '#D9A03C',
    rayOpacity: 0.18,
    bubbleStroke: 'rgba(255,255,255,0.75)',
    bubbleFill: 'rgba(255,255,255,0.28)',
  },
  sunny_diner: {
    skyTop: '#FFF3B8',
    skyBot: '#FFB347',
    floorTop: '#F4A261',
    floorBot: '#B55D19',
    rayOpacity: 0.28,
    bubbleStroke: 'rgba(255,255,255,0.82)',
    bubbleFill: 'rgba(255,245,190,0.34)',
  },
  garden_harvest: {
    skyTop: '#E9FCE0',
    skyBot: '#8CE070',
    floorTop: '#E6B17E',
    floorBot: '#9E6230',
    rayOpacity: 0.28,
    bubbleStroke: 'rgba(255,255,255,0.82)',
    bubbleFill: 'rgba(255,255,255,0.32)',
  },
  berry_orchard: {
    skyTop: '#FFE6EE',
    skyBot: '#FF8FB1',
    floorTop: '#F5C484',
    floorBot: '#B87A3D',
    rayOpacity: 0.26,
    bubbleStroke: 'rgba(255,255,255,0.85)',
    bubbleFill: 'rgba(255,255,255,0.32)',
  },
  hero_cosmic: {
    skyTop: '#2563EB',
    skyBot: '#0F172A',
    floorTop: '#38BDF8',
    floorBot: '#0369A1',
    rayOpacity: 0.22,
    bubbleStroke: 'rgba(125,211,252,0.85)',
    bubbleFill: 'rgba(56,189,248,0.28)',
  },
  hero_crimson: {
    skyTop: '#EF4444',
    skyBot: '#450A0A',
    floorTop: '#FBBF24',
    floorBot: '#B45309',
    rayOpacity: 0.22,
    bubbleStroke: 'rgba(254,240,138,0.85)',
    bubbleFill: 'rgba(251,191,36,0.28)',
  },
  hero_emerald: {
    skyTop: '#10B981',
    skyBot: '#064E3B',
    floorTop: '#6EE7B7',
    floorBot: '#047857',
    rayOpacity: 0.22,
    bubbleStroke: 'rgba(167,243,208,0.85)',
    bubbleFill: 'rgba(52,211,153,0.28)',
  },
  hero_amber: {
    skyTop: '#F59E0B',
    skyBot: '#78350F',
    floorTop: '#FDE68A',
    floorBot: '#D97706',
    rayOpacity: 0.24,
    bubbleStroke: 'rgba(255,255,255,0.85)',
    bubbleFill: 'rgba(253,224,71,0.30)',
  },
  hero_violet: {
    skyTop: '#9333EA',
    skyBot: '#2E1065',
    floorTop: '#E879F9',
    floorBot: '#7E22CE',
    rayOpacity: 0.22,
    bubbleStroke: 'rgba(245,208,254,0.85)',
    bubbleFill: 'rgba(217,70,239,0.28)',
  },
  hero_midnight: {
    skyTop: '#1E40AF',
    skyBot: '#020617',
    floorTop: '#60A5FA',
    floorBot: '#1D4ED8',
    rayOpacity: 0.22,
    bubbleStroke: 'rgba(191,219,254,0.85)',
    bubbleFill: 'rgba(96,165,250,0.26)',
  },
};

const AquaticRevealBackdrop: React.FC<{
  preset?: EmojiMathBonusItem['resultScenePreset'];
}> = ({ preset = 'ocean' }) => {
  const topId = useSafeSvgId('em-top');
  const botId = useSafeSvgId('em-bot');
  const theme = SCENE_THEMES[preset] ?? SCENE_THEMES.ocean;

  return (
    <svg
      viewBox="0 0 1120 620"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={topId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={theme.skyTop} />
          <stop offset="100%" stopColor={theme.skyBot} />
        </linearGradient>
        <linearGradient id={botId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={theme.floorTop} />
          <stop offset="100%" stopColor={theme.floorBot} />
        </linearGradient>
      </defs>

      {/* Main Backdrop */}
      <rect width="1120" height="620" fill={`url(#${topId})`} />

      {/* Decorative Sunbeams / Light Rays */}
      <g opacity={theme.rayOpacity} fill="#FFFFFF">
        <polygon points="180,0 320,0 440,620 260,620" />
        <polygon points="520,0 680,0 760,620 560,620" />
        <polygon points="840,0 980,0 1040,620 880,620" />
      </g>

      {/* Floating Sparkle Orbs */}
      {[
        { cx: 185, cy: 170, r: 22 },
        { cx: 240, cy: 280, r: 14 },
        { cx: 160, cy: 390, r: 18 },
        { cx: 920, cy: 155, r: 24 },
        { cx: 875, cy: 290, r: 15 },
        { cx: 955, cy: 380, r: 20 },
      ].map((b, i) => (
        <g key={i}>
          <circle
            cx={b.cx}
            cy={b.cy}
            r={b.r}
            fill={theme.bubbleFill}
            stroke={theme.bubbleStroke}
            strokeWidth="3"
          />
          <circle
            cx={b.cx - b.r * 0.3}
            cy={b.cy - b.r * 0.3}
            r={b.r * 0.24}
            fill="#FFFFFF"
          />
        </g>
      ))}

      {/* Table / Sandy Ocean Floor */}
      <path
        d="M 0 500 Q 280 468 560 492 T 1120 488 L 1120 620 L 0 620 Z"
        fill={`url(#${botId})`}
      />
      <ellipse
        cx="560"
        cy="515"
        rx="240"
        ry="32"
        fill="rgba(0,0,0,0.16)"
      />
    </svg>
  );
};

export const EmojiMathQuiz: React.FC<EmojiMathQuizProps> = ({ quiz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = getQuizTiming(quiz);
  const isRevealed = frame >= timing.revealStartFrame;

  const enter = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 180 },
  });

  const revealLocal = Math.max(0, frame - timing.revealStartFrame);
  const revealSpring = isRevealed
    ? spring({
        frame: revealLocal,
        fps,
        config: { damping: 12, stiffness: 165, mass: 0.9 },
      })
    : 0;

  const leftFloat = Math.sin(frame * 0.065) * 10;
  const rightFloat = Math.sin(frame * 0.065 + 1.8) * 10;
  const plusPulse = 1 + Math.sin(frame * 0.1) * 0.06;
  const resultFloat = Math.sin(revealLocal * 0.08) * 6;

  const eqOpacity = isRevealed
    ? interpolate(revealLocal, [0, 10], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  const leftCluePath = resolveIconPath(quiz.leftImageSrc, quiz.leftEmojiCode);
  const rightCluePath = resolveIconPath(quiz.rightImageSrc, quiz.rightEmojiCode);
  const resultArtPath = resolveIconPath(
    quiz.resultImageSrc,
    quiz.resultEmojiCode,
    'bonus/emoji_math/goldfish.png'
  );

  return (
    <QuizChrome
      quizId={quiz.id}
      paletteKey={quiz.palette}
      promptPrefix={quiz.promptPrefix}
      promptHighlight={quiz.promptHighlight}
      promptSuffix={quiz.promptSuffix}
      leftImageSrc={quiz.leftHeaderImageSrc ?? quiz.leftImageSrc}
      rightImageSrc={quiz.rightHeaderImageSrc ?? quiz.rightImageSrc}
      leftEmojiCode={quiz.leftHeaderEmojiCode}
      rightEmojiCode={quiz.rightHeaderEmojiCode}
      timerAppearFrame={timing.timerAppearFrame}
      timerStartFrame={timing.timerStartFrame}
      timerDurationFrames={timing.timerFrames}
      revealStartFrame={timing.revealStartFrame}
      voiceCuePrefix={quiz.voiceCuePrefix}
    >
      {/* Thinking Phase: Clue 1 + Clue 2 Inside Solid Opaque Cards */}
      {eqOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 505,
            transform: `translate(-50%, -50%) scale(${enter})`,
            opacity: enter * eqOpacity,
            display: 'flex',
            alignItems: 'center',
            gap: 44,
          }}
        >
          {/* Left Clue Image (No rectangular box — just the sticker image) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
              transform: `translateY(${leftFloat}px)`,
            }}
          >
            <StickerImg src={leftCluePath} size={470} outlinePx={8} />
            {quiz.showHints && quiz.leftHint && (
              <div
                style={{
                  background: '#0B163C',
                  border: '3px solid #FFFFFF',
                  borderRadius: 999,
                  padding: '6px 28px',
                  fontFamily: "'Titan One', 'Fredoka', sans-serif",
                  fontSize: 32,
                  color: '#FFFFFF',
                }}
              >
                {quiz.leftHint.toUpperCase()}
              </div>
            )}
          </div>

          {/* Plus Sign */}
          <div style={{ transform: `scale(${plusPulse})` }}>
            {renderCartoonWord('+', '#FFE135', 142, '#0E1F5C')}
          </div>

          {/* Right Clue Image (No rectangular box — just the sticker image) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
              transform: `translateY(${rightFloat}px)`,
            }}
          >
            <StickerImg src={rightCluePath} size={470} outlinePx={8} />
            {quiz.showHints && quiz.rightHint && (
              <div
                style={{
                  background: '#0B163C',
                  border: '3px solid #FFFFFF',
                  borderRadius: 999,
                  padding: '6px 28px',
                  fontFamily: "'Titan One', 'Fredoka', sans-serif",
                  fontSize: 32,
                  color: '#FFFFFF',
                }}
              >
                {quiz.rightHint.toUpperCase()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Answer Reveal: Opaque Rounded Art Stage + Full Uncropped Result Asset + Pinned Clue Pill + Combined Word */}
      {isRevealed && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 532,
            width: 1260,
            height: 690,
            transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * revealSpring})`,
            opacity: Math.min(1, revealSpring * 1.4),
          }}
        >
          {/* Solid Opaque Rounded Answer Frame */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 36,
              border: '10px solid #FFFFFF',
              boxSizing: 'border-box',
              overflow: 'hidden',
              boxShadow:
                '0 22px 48px rgba(0,0,0,0.42), 0 0 34px rgba(255, 225, 53, 0.55)',
              backgroundColor: '#FFFFFF',
            }}
          >
            <AquaticRevealBackdrop preset={quiz.resultScenePreset} />

            {/* Uncropped Centered Result Animal Artwork (Goldfish / Seahorse) */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                paddingTop: 22,
                paddingBottom: 24,
                transform: `translateY(${resultFloat}px)`,
              }}
            >
              <img
                src={staticFile(resultArtPath)}
                alt={quiz.answerText}
                style={{
                  width: 560,
                  height: 560,
                  objectFit: 'contain',
                  filter:
                    'drop-shadow(0 0 8px #FFFFFF) drop-shadow(0 14px 26px rgba(0,0,0,0.32))',
                }}
              />
            </div>
          </div>

          {/* Clue Icons Pinned Top-Center Edge (Enlarged for Clear Visibility) */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: -64,
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              background: '#0B1A4D',
              border: '5px solid #FFFFFF',
              borderRadius: 999,
              padding: '10px 36px',
              boxShadow: '0 10px 24px rgba(0,0,0,0.42)',
            }}
          >
            <img
              src={staticFile(leftCluePath)}
              alt=""
              style={{ width: 96, height: 96, objectFit: 'contain' }}
            />
            <span
              style={{
                fontFamily: "'Titan One', sans-serif",
                fontSize: 54,
                color: '#FFE135',
              }}
            >
              +
            </span>
            <img
              src={staticFile(rightCluePath)}
              alt=""
              style={{ width: 96, height: 96, objectFit: 'contain' }}
            />
          </div>

          {/* Combined Word Reveal Text at Bottom Center */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: -44,
              transform: `translateX(-50%) scale(${revealSpring})`,
              whiteSpace: 'nowrap',
            }}
          >
            {renderCartoonWord(
              quiz.answerText.toUpperCase(),
              '#FFE135',
              86,
              '#0A2E75'
            )}
          </div>
        </div>
      )}
    </QuizChrome>
  );
};
