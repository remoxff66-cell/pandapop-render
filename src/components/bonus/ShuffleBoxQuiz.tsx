import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  BoxSlotIndex,
  getQuizTiming,
  PaletteKey,
  ShuffleBoxBonusItem,
} from '../../types';
import { QuizChrome } from '../QuizChrome';
import {
  BonusCelebrationOverlay,
  NumberCircleBadge,
  StickerImg,
  useSafeSvgId,
} from './bonusShared';

interface ShuffleBoxQuizProps {
  quiz: ShuffleBoxBonusItem;
}

const SLOT_X: Record<BoxSlotIndex, number> = {
  0: 410,
  1: 960,
  2: 1510,
};
const BASE_Y = 642;

const BOX_PALETTE_THEMES: Record<
  PaletteKey,
  {
    bodyTop: string;
    bodyMid: string;
    bodyDark: string;
    ribbonTop: string;
    ribbonMid: string;
    ribbonDark: string;
  }
> = {
  purple: {
    bodyTop: '#FFE47A',
    bodyMid: '#F5A623',
    bodyDark: '#B86200',
    ribbonTop: '#6C4BFF',
    ribbonMid: '#3C1FB5',
    ribbonDark: '#1F0C6E',
  },
  blue: {
    bodyTop: '#FFE47A',
    bodyMid: '#F5A623',
    bodyDark: '#B86200',
    ribbonTop: '#2B8CFF',
    ribbonMid: '#0E4AC7',
    ribbonDark: '#082475',
  },
  sky: {
    bodyTop: '#FFE47A',
    bodyMid: '#F5A623',
    bodyDark: '#B86200',
    ribbonTop: '#00B4D8',
    ribbonMid: '#0077B6',
    ribbonDark: '#023E8A',
  },
  pink: {
    bodyTop: '#FFE47A',
    bodyMid: '#F5A623',
    bodyDark: '#B86200',
    ribbonTop: '#FF4D8D',
    ribbonMid: '#D81B60',
    ribbonDark: '#880E4F',
  },
  orange: {
    bodyTop: '#4DA6FF',
    bodyMid: '#155EEF',
    bodyDark: '#0A2E8A',
    ribbonTop: '#FFF080',
    ribbonMid: '#FFB800',
    ribbonDark: '#C97600',
  },
  green: {
    bodyTop: '#FFE47A',
    bodyMid: '#F5A623',
    bodyDark: '#B86200',
    ribbonTop: '#34D399',
    ribbonMid: '#059669',
    ribbonDark: '#065F46',
  },
  crimson: {
    bodyTop: '#FFE47A',
    bodyMid: '#F5A623',
    bodyDark: '#B86200',
    ribbonTop: '#FF5C77',
    ribbonMid: '#C81E3A',
    ribbonDark: '#6E0A1C',
  },
};

interface ShuffleHouseOrBoxProps {
  paletteKey: PaletteKey;
  boxImageSrc?: string;
  hiddenSrc: string;
  emojiLiftPx: number;
  emojiScale: number;
  emojiZIndex?: number;
  isWinnerGlow: boolean;
  noBoxWhiteHalo?: boolean;
}

const ShuffleHouseOrBox: React.FC<ShuffleHouseOrBoxProps> = ({
  paletteKey,
  boxImageSrc,
  hiddenSrc,
  emojiLiftPx,
  emojiScale,
  emojiZIndex = 2,
  isWinnerGlow,
  noBoxWhiteHalo = false,
}) => {
  const bodyId = useSafeSvgId('box-body');
  const ribbonId = useSafeSvgId('box-ribbon');
  const theme = BOX_PALETTE_THEMES[paletteKey];

  return (
    <div style={{ position: 'relative', width: 420, height: 420 }}>
      {/* Soft Meadow Ground Shadow */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 8,
          width: 348,
          height: 54,
          borderRadius: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(12, 38, 8, 0.42)',
          filter: 'blur(10px)',
        }}
      />

      {/* Hidden Character Rising Cleanly Above the Box without overlapping Top Header */}
      {emojiScale > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 124 + emojiLiftPx,
            transform: `translate(-50%, -50%) scale(${emojiScale})`,
            zIndex: emojiZIndex,
          }}
        >
          <StickerImg src={hiddenSrc} size={252} outlinePx={2.5} />
        </div>
      )}

      {/* Provided PNG Shuffle Box House (or fallback SVG Box) */}
      {boxImageSrc ? (
        <img
          src={staticFile(boxImageSrc)}
          alt=""
          style={{
            position: 'relative',
            width: 420,
            height: 420,
            objectFit: 'contain',
            zIndex: 3,
            filter: isWinnerGlow
              ? noBoxWhiteHalo
                ? 'drop-shadow(0 0 28px rgba(255, 225, 53, 0.98)) drop-shadow(0 16px 26px rgba(0,0,0,0.42))'
                : 'drop-shadow(0 0 8px #FFFFFF) drop-shadow(0 0 28px rgba(255, 225, 53, 0.98)) drop-shadow(0 16px 26px rgba(0,0,0,0.42))'
              : noBoxWhiteHalo
              ? 'drop-shadow(0 14px 24px rgba(0,0,0,0.34))'
              : 'drop-shadow(0 0 6px #FFFFFF) drop-shadow(0 14px 24px rgba(0,0,0,0.38))',
          }}
        />
      ) : (
        <svg
          width="420"
          height="420"
          viewBox="0 0 340 340"
          style={{
            position: 'relative',
            zIndex: 3,
            overflow: 'visible',
            filter: isWinnerGlow
              ? 'drop-shadow(0 0 28px rgba(255, 225, 53, 0.95)) drop-shadow(0 14px 26px rgba(0,0,0,0.4))'
              : 'drop-shadow(0 14px 24px rgba(0,0,0,0.38))',
          }}
        >
          <defs>
            <linearGradient id={bodyId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={theme.bodyTop} />
              <stop offset="55%" stopColor={theme.bodyMid} />
              <stop offset="100%" stopColor={theme.bodyDark} />
            </linearGradient>
            <linearGradient id={ribbonId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={theme.ribbonTop} />
              <stop offset="55%" stopColor={theme.ribbonMid} />
              <stop offset="100%" stopColor={theme.ribbonDark} />
            </linearGradient>
          </defs>
          <g>
            <rect x="34" y="124" width="272" height="178" rx="28" fill="#FFFFFF" />
            <rect
              x="42"
              y="132"
              width="256"
              height="162"
              rx="22"
              fill={`url(#${bodyId})`}
            />
            <rect x="148" y="132" width="44" height="162" fill={`url(#${ribbonId})`} />
          </g>
          <g>
            <rect x="20" y="84" width="300" height="60" rx="24" fill="#FFFFFF" />
            <rect
              x="28"
              y="91"
              width="284"
              height="46"
              rx="18"
              fill={`url(#${bodyId})`}
            />
            <rect x="144" y="91" width="52" height="46" fill={`url(#${ribbonId})`} />
          </g>
        </svg>
      )}
    </div>
  );
};

export const ShuffleBoxQuiz: React.FC<ShuffleBoxQuizProps> = ({ quiz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = getQuizTiming(quiz);
  const preFrames = timing.preTimerFrames; // 300f for 6 smooth swaps
  const isRevealed = frame >= timing.revealStartFrame;

  const swaps =
    quiz.swaps.length > 0
      ? quiz.swaps
      : ([
          [1, 2],
          [0, 1],
          [0, 2],
          [1, 2],
          [0, 1],
          [0, 2],
        ] as Array<[BoxSlotIndex, BoxSlotIndex]>);

  const swapWindowStart = 96;
  const swapWindowEnd = Math.max(swapWindowStart + 60, preFrames - 6);
  const swapDuration = (swapWindowEnd - swapWindowStart) / swaps.length;

  const boxAtSlot: [number, number, number] = [0, 1, 2];
  let activeSwapIdx = -1;
  let activeSwapP = 0;
  let swapBoxA = -1;
  let swapBoxB = -1;
  let swapSlotA: BoxSlotIndex = 0;
  let swapSlotB: BoxSlotIndex = 1;

  for (let i = 0; i < swaps.length; i++) {
    const sStart = swapWindowStart + i * swapDuration;
    const sEnd = sStart + swapDuration;
    const [a, b] = swaps[i];
    if (frame >= sEnd) {
      const tmp = boxAtSlot[a];
      boxAtSlot[a] = boxAtSlot[b];
      boxAtSlot[b] = tmp;
    } else if (frame >= sStart && frame < sEnd) {
      activeSwapIdx = i;
      const rawT = (frame - sStart) / swapDuration;
      activeSwapP = Easing.inOut(Easing.cubic)(rawT);
      swapSlotA = a;
      swapSlotB = b;
      swapBoxA = boxAtSlot[a];
      swapBoxB = boxAtSlot[b];
      break;
    }
  }

  const finalSlots: [number, number, number] = [0, 1, 2];
  for (const [a, b] of swaps) {
    const tmp = finalSlots[a];
    finalSlots[a] = finalSlots[b];
    finalSlots[b] = tmp;
  }
  const targetBoxId = quiz.initialSlot;
  const winningSlot = finalSlots.indexOf(targetBoxId) as BoxSlotIndex;

  const boxEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 185 },
  });
  const badgesShow = frame >= swapWindowEnd;
  const badgePop = badgesShow
    ? spring({
        frame: Math.max(0, frame - swapWindowEnd),
        fps,
        config: { damping: 11, stiffness: 205 },
      })
    : 0;

  // Peek animation (frames 18..98) — Enlarged hidden character rises above the box (staying clear of top header)
  const peekEmojiLift = interpolate(
    frame,
    [18, 42, 74, 96],
    [142, -142, -142, 142],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const peekEmojiScale = interpolate(
    frame,
    [18, 38, 78, 96],
    [0, 1.08, 1.08, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Reveal animation (frame >= timing.revealStartFrame)
  const revealLocal = Math.max(0, frame - timing.revealStartFrame);
  const revealSpring = isRevealed
    ? spring({
        frame: revealLocal,
        fps,
        config: { damping: 10, stiffness: 165, mass: 0.85 },
      })
    : 0;

  const hiddenSrc =
    quiz.hiddenImageSrc ?? `emojis/${quiz.hiddenEmojiCode ?? '1f43c'}.svg`;
  const boxPngSrc = quiz.boxImageSrc ?? 'bonus/shuffle/box_1.png';
  const bgSrc = quiz.backgroundImageSrc ?? 'gtw_ep1/bonus/project4_bg.png';

  const dynamicPromptPrefix = badgesShow ? 'WHERE IS THE' : quiz.promptPrefix;
  const dynamicPromptHighlight = badgesShow
    ? `${quiz.hiddenLabel.toUpperCase()}?`
    : quiz.promptHighlight;

  const customShuffleBackground = (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <img
        src={staticFile(bgSrc)}
        alt=""
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
      {/* Subtle top & bottom contrast vignette so header prompt, serial badge, logo, and timer pop cleanly */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8, 22, 60, 0.42) 0%, rgba(8, 22, 60, 0.04) 24%, rgba(0, 0, 0, 0.02) 78%, rgba(8, 22, 60, 0.34) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );

  return (
    <QuizChrome
      quizId={quiz.id}
      paletteKey={quiz.palette}
      difficulty={quiz.difficulty}
      customBackground={customShuffleBackground}
      promptPrefix={dynamicPromptPrefix}
      promptHighlight={dynamicPromptHighlight}
      promptSuffix={badgesShow ? '' : quiz.promptSuffix}
      leftImageSrc={quiz.leftHeaderImageSrc ?? quiz.hiddenImageSrc}
      rightImageSrc={quiz.rightHeaderImageSrc ?? boxPngSrc}
      leftEmojiCode={quiz.leftHeaderEmojiCode}
      rightEmojiCode={quiz.rightHeaderEmojiCode}
      timerAppearFrame={timing.timerAppearFrame}
      timerStartFrame={timing.timerStartFrame}
      timerDurationFrames={timing.timerFrames}
      revealStartFrame={timing.revealStartFrame}
      voiceCuePrefix={quiz.voiceCuePrefix}
      chromeVariant={quiz.chromeVariant}
    >
      {/* Unique Peek, Swap & Badges SFX (ducked under voiceover) */}
      <Sequence from={26} durationInFrames={38}>
        <Audio src={staticFile('sfx/shuffle_peek.wav')} volume={0.32} />
      </Sequence>
      {swaps.map((_, idx) => (
        <Sequence
          key={`swap-sfx-${idx}`}
          from={Math.round(swapWindowStart + idx * swapDuration)}
          durationInFrames={32}
        >
          <Audio src={staticFile('sfx/shuffle_swap.wav')} volume={0.28} />
        </Sequence>
      ))}
      <Sequence from={swapWindowEnd} durationInFrames={36}>
        <Audio src={staticFile('sfx/shuffle_badges.wav')} volume={0.38} />
      </Sequence>

      {/* 3 Large Animated Shuffle Box PNG Houses */}
      {[0, 1, 2].map((boxId) => {
        const isTarget = boxId === targetBoxId;
        const currentSlot = boxAtSlot.indexOf(boxId) as BoxSlotIndex;

        let x = SLOT_X[currentSlot];
        let y = BASE_Y;
        let arcScale = 1;
        let zIndex = 4;

        if (activeSwapIdx >= 0 && (boxId === swapBoxA || boxId === swapBoxB)) {
          const fromSlot = boxId === swapBoxA ? swapSlotA : swapSlotB;
          const toSlot = boxId === swapBoxA ? swapSlotB : swapSlotA;
          const x0 = SLOT_X[fromSlot];
          const x1 = SLOT_X[toSlot];
          x = interpolate(activeSwapP, [0, 1], [x0, x1]);
          const arcSign = fromSlot < toSlot ? -1 : 1;
          y = BASE_Y + arcSign * 108 * Math.sin(activeSwapP * Math.PI);
          arcScale = 1 + arcSign * -0.08 * Math.sin(activeSwapP * Math.PI);
          zIndex = arcSign < 0 ? 12 : 3;
        }

        const emojiLift =
          isTarget && !badgesShow
            ? peekEmojiLift
            : isTarget && isRevealed
            ? interpolate(revealSpring, [0, 1], [142, -206])
            : 142;

        const emojiScale =
          isTarget && !badgesShow
            ? peekEmojiScale
            : isTarget && isRevealed
            ? interpolate(revealSpring, [0, 1], [0, 1.24])
            : 0;

        const boxOpacity =
          isRevealed && !isTarget
            ? interpolate(revealLocal, [0, 14], [1, 0.55], {
                extrapolateRight: 'clamp',
              })
            : 1;

        return (
          <div
            key={boxId}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              transform: `translate(-50%, -50%) scale(${boxEnter * arcScale})`,
              opacity: boxEnter * boxOpacity,
              zIndex,
            }}
          >
            <ShuffleHouseOrBox
              paletteKey={quiz.palette}
              boxImageSrc={boxPngSrc}
              hiddenSrc={hiddenSrc}
              emojiLiftPx={emojiLift}
              emojiScale={emojiScale}
              emojiZIndex={isTarget && isRevealed ? 9 : 2}
              isWinnerGlow={isRevealed && isTarget}
              noBoxWhiteHalo={
                quiz.chromeVariant === 'project6' || quiz.voiceCuePrefix === 'EP6_Q'
              }
            />
          </div>
        );
      })}

      {/* Number Badges 1, 2, 3 Appearing After Shuffle */}
      {badgesShow &&
        ([0, 1, 2] as BoxSlotIndex[]).map((slot) => {
          const isWinSlot = slot === winningSlot;
          const badgeScale =
            isRevealed && isWinSlot ? 1 + 0.24 * revealSpring : badgePop;
          return (
            <div
              key={`slot-badge-${slot}`}
              style={{
                position: 'absolute',
                left: SLOT_X[slot],
                top: BASE_Y + 188,
                transform: `translate(-50%, -50%) scale(${badgeScale})`,
                zIndex: 20,
              }}
            >
              <NumberCircleBadge
                num={slot + 1}
                size={94}
                state={isRevealed ? (isWinSlot ? 'correct' : 'dim') : 'default'}
              />
            </div>
          );
        })}

      {isRevealed && (
        <BonusCelebrationOverlay startFrame={timing.revealStartFrame} />
      )}
    </QuizChrome>
  );
};
