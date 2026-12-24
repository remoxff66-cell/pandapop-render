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
  ShuffleDoorBonusItem,
} from '../../types';
import { BrandBackground } from '../BrandBackground';
import { QuizChrome } from '../QuizChrome';
import { NumberCircleBadge, StickerImg } from './bonusShared';

interface ShuffleDoorQuizProps {
  quiz: ShuffleDoorBonusItem;
}

const SLOT_X: Record<BoxSlotIndex, number> = {
  0: 410,
  1: 960,
  2: 1510,
};
const BASE_Y = 558;

interface AnimatedGreenDoorProps {
  closedDoorSrc: string;
  openDoorSrc: string;
  hiddenSrc: string;
  /** 0 = fully closed, 1 = fully swung open */
  doorOpenProgress: number;
  /** 0 = hidden inside, 1 = emerged prominently in front/above doorway */
  heroEmergeProgress: number;
  isWinnerGlow: boolean;
}

const AnimatedGreenDoor: React.FC<AnimatedGreenDoorProps> = ({
  closedDoorSrc,
  openDoorSrc,
  hiddenSrc,
  doorOpenProgress,
  heroEmergeProgress,
  isWinnerGlow,
}) => {
  const isOpen = doorOpenProgress > 0.04;
  // Smooth 3D hinge swing on right edge during opening/closing transition
  const leafSwingDeg = interpolate(doorOpenProgress, [0, 1], [0, 82], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const closedOpacity = interpolate(doorOpenProgress, [0, 0.35, 0.72], [1, 0.85, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const openOpacity = interpolate(doorOpenProgress, [0, 0.25], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Hero steps forward & slightly upward out of the dark open doorway
  const heroScale = interpolate(heroEmergeProgress, [0, 1], [0.25, 1.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const heroY = interpolate(heroEmergeProgress, [0, 1], [35, -18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const heroOpacity = interpolate(heroEmergeProgress, [0, 0.18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const whiteOutline =
    'drop-shadow(3px 0 0 #FFFFFF) drop-shadow(-3px 0 0 #FFFFFF) drop-shadow(0 3px 0 #FFFFFF) drop-shadow(0 -3px 0 #FFFFFF) drop-shadow(2px 2px 0 #FFFFFF) drop-shadow(-2px -2px 0 #FFFFFF)';
  const doorGlowFilter = isWinnerGlow
    ? `${whiteOutline} drop-shadow(0 0 28px rgba(255, 225, 53, 0.98)) drop-shadow(0 18px 28px rgba(0,0,0,0.48))`
    : `${whiteOutline} drop-shadow(0 16px 24px rgba(0,0,0,0.44))`;

  return (
    <div style={{ position: 'relative', width: 390, height: 520 }}>
      {/* Ground stage shadow */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 4,
          width: 330,
          height: 44,
          borderRadius: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(5, 12, 34, 0.52)',
          filter: 'blur(10px)',
          zIndex: 0,
        }}
      />

      {/* Dark Arched Interior Doorway behind the hero when door opens */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            left: '17%',
            right: '21%',
            top: '8%',
            bottom: '3.5%',
            borderRadius: '140px 140px 4px 4px',
            background:
              'radial-gradient(ellipse at 50% 45%, #16234F 0%, #070C20 75%, #030611 100%)',
            boxShadow: 'inset 0 10px 26px rgba(0,0,0,0.85)',
            opacity: openOpacity,
            zIndex: 0,
          }}
        />
      )}

      {/* Open Green Door Frame */}
      {isOpen && (
        <img
          src={staticFile(openDoorSrc)}
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            opacity: openOpacity,
            filter: doorGlowFilter,
            zIndex: 1,
          }}
        />
      )}

      {/* Hidden Superhero Stepping Out of the Open Doorway */}
      {heroEmergeProgress > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: '47%',
            top: '54%',
            transform: `translate(-50%, -50%) translateY(${heroY}px) scale(${heroScale})`,
            opacity: heroOpacity,
            zIndex: 3,
          }}
        >
          <StickerImg src={hiddenSrc} size={285} outlinePx={8} />
        </div>
      )}

      {/* Closed Green Door (with 3D Hinge Swing Motion when opening/closing) */}
      {closedOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: '86% 52%',
            transform: `perspective(950px) rotateY(${leafSwingDeg}deg)`,
            opacity: closedOpacity,
            zIndex: 4,
          }}
        >
          <img
            src={staticFile(closedDoorSrc)}
            alt=""
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: doorGlowFilter,
            }}
          />
        </div>
      )}
    </div>
  );
};

export const ShuffleDoorQuiz: React.FC<ShuffleDoorQuizProps> = ({ quiz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = getQuizTiming(quiz);
  const preFrames = timing.preTimerFrames; // 300f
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

  const swapWindowStart = 105;
  const swapWindowEnd = Math.max(swapWindowStart + 60, preFrames - 10);
  const swapDuration = (swapWindowEnd - swapWindowStart) / swaps.length;

  const doorAtSlot: [number, number, number] = [0, 1, 2];
  let activeSwapIdx = -1;
  let activeSwapP = 0;
  let swapDoorA = -1;
  let swapDoorB = -1;
  let swapSlotA: BoxSlotIndex = 0;
  let swapSlotB: BoxSlotIndex = 1;

  for (let i = 0; i < swaps.length; i++) {
    const sStart = swapWindowStart + i * swapDuration;
    const sEnd = sStart + swapDuration;
    const [a, b] = swaps[i];
    if (frame >= sEnd) {
      const tmp = doorAtSlot[a];
      doorAtSlot[a] = doorAtSlot[b];
      doorAtSlot[b] = tmp;
    } else if (frame >= sStart && frame < sEnd) {
      activeSwapIdx = i;
      const rawT = (frame - sStart) / swapDuration;
      activeSwapP = Easing.inOut(Easing.cubic)(rawT);
      swapSlotA = a;
      swapSlotB = b;
      swapDoorA = doorAtSlot[a];
      swapDoorB = doorAtSlot[b];
      break;
    }
  }

  const finalSlots: [number, number, number] = [0, 1, 2];
  for (const [a, b] of swaps) {
    const tmp = finalSlots[a];
    finalSlots[a] = finalSlots[b];
    finalSlots[b] = tmp;
  }
  const targetDoorId = quiz.initialSlot;
  const winningSlot = finalSlots.indexOf(targetDoorId) as BoxSlotIndex;

  const doorEnter = spring({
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

  // Peek Door Open/Close Animation (frames 16..96):
  // f=16..34: door swings open (0->1)
  // f=24..74: hero steps out & poses (0->1)
  // f=72..94: hero steps back in (1->0) and door swings shut (1->0)
  const peekDoorOpen = interpolate(
    frame,
    [16, 34, 74, 92],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const peekHeroEmerge = interpolate(
    frame,
    [24, 42, 70, 84],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Reveal Door Open Animation (frame >= timing.revealStartFrame)
  const revealLocal = Math.max(0, frame - timing.revealStartFrame);
  const revealDoorOpen = isRevealed
    ? interpolate(revealLocal, [0, 20], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 0;
  const revealSpring = isRevealed
    ? spring({
        frame: Math.max(0, revealLocal - 6),
        fps,
        config: { damping: 10, stiffness: 165, mass: 0.85 },
      })
    : 0;

  const hiddenSrc =
    quiz.hiddenImageSrc ?? `emojis/${quiz.hiddenEmojiCode ?? '1f43c'}.svg`;
  const closedDoorSrc =
    quiz.closedDoorImageSrc ?? 'project3/bonus/shuffle_door/door_closed.png';
  const openDoorSrc =
    quiz.openDoorImageSrc ?? 'project3/bonus/shuffle_door/door_open.png';

  const dynamicPromptPrefix = badgesShow ? 'WHERE IS' : quiz.promptPrefix;
  const dynamicPromptHighlight = badgesShow
    ? `${quiz.hiddenLabel.toUpperCase()}?`
    : quiz.promptHighlight;

  const stageBackground = quiz.backgroundImageSrc ? (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <img
        src={staticFile(quiz.backgroundImageSrc)}
        alt=""
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </AbsoluteFill>
  ) : (
    <AbsoluteFill>
      <BrandBackground
        paletteKey={quiz.palette}
        watermarkVariant={
          quiz.voiceCuePrefix === 'EP3_Q' ? 'superhero' : 'panda'
        }
      />
      {/* Subtle architectural stage floor strip for the 3 green doors */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 730,
          bottom: 0,
          background:
            'linear-gradient(180deg, rgba(6, 14, 42, 0.28) 0%, rgba(4, 9, 28, 0.62) 100%)',
          borderTop: '4px solid rgba(255, 255, 255, 0.16)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );

  return (
    <QuizChrome
      quizId={quiz.id}
      paletteKey={quiz.palette}
      customBackground={stageBackground}
      promptPrefix={dynamicPromptPrefix}
      promptHighlight={dynamicPromptHighlight}
      promptSuffix={badgesShow ? '' : quiz.promptSuffix}
      leftImageSrc={quiz.leftHeaderImageSrc ?? quiz.hiddenImageSrc}
      rightImageSrc={quiz.rightHeaderImageSrc ?? closedDoorSrc}
      leftEmojiCode={quiz.leftHeaderEmojiCode}
      rightEmojiCode={quiz.rightHeaderEmojiCode}
      timerAppearFrame={timing.timerAppearFrame}
      timerStartFrame={timing.timerStartFrame}
      timerDurationFrames={timing.timerFrames}
      revealStartFrame={timing.revealStartFrame}
      voiceCuePrefix={quiz.voiceCuePrefix}
    >
      {/* Door Open SFX on Peek (f=16), Door Close SFX on Peek Shut (f=76), Swap SFX, Badges SFX, Door Open SFX on Reveal */}
      <Sequence from={16} durationInFrames={34}>
        <Audio src={staticFile('sfx/door_open.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={76} durationInFrames={28}>
        <Audio src={staticFile('sfx/door_close.wav')} volume={0.65} />
      </Sequence>
      {swaps.map((_, idx) => (
        <Sequence
          key={`swap-sfx-${idx}`}
          from={Math.round(swapWindowStart + idx * swapDuration)}
          durationInFrames={32}
        >
          <Audio src={staticFile('sfx/shuffle_swap.wav')} volume={0.30} />
        </Sequence>
      ))}
      <Sequence from={swapWindowEnd} durationInFrames={36}>
        <Audio src={staticFile('sfx/shuffle_badges.wav')} volume={0.40} />
      </Sequence>
      <Sequence from={timing.revealStartFrame} durationInFrames={36}>
        <Audio src={staticFile('sfx/door_open.wav')} volume={0.68} />
      </Sequence>

      {/* 3 Animated Green Doors */}
      {[0, 1, 2].map((doorId) => {
        const isTarget = doorId === targetDoorId;
        const currentSlot = doorAtSlot.indexOf(doorId) as BoxSlotIndex;

        let x = SLOT_X[currentSlot];
        let y = BASE_Y;
        let arcScale = 1;
        let zIndex = 4;

        if (activeSwapIdx >= 0 && (doorId === swapDoorA || doorId === swapDoorB)) {
          const fromSlot = doorId === swapDoorA ? swapSlotA : swapSlotB;
          const toSlot = doorId === swapDoorA ? swapSlotB : swapSlotA;
          const x0 = SLOT_X[fromSlot];
          const x1 = SLOT_X[toSlot];
          x = interpolate(activeSwapP, [0, 1], [x0, x1]);
          const arcSign = fromSlot < toSlot ? -1 : 1;
          y = BASE_Y + arcSign * 86 * Math.sin(activeSwapP * Math.PI);
          arcScale = 1 + arcSign * -0.07 * Math.sin(activeSwapP * Math.PI);
          zIndex = arcSign < 0 ? 12 : 3;
        }

        const doorOpenProgress =
          isTarget && !badgesShow
            ? peekDoorOpen
            : isTarget && isRevealed
            ? revealDoorOpen
            : 0;

        const heroEmergeProgress =
          isTarget && !badgesShow
            ? peekHeroEmerge
            : isTarget && isRevealed
            ? revealSpring
            : 0;

        const doorOpacity =
          isRevealed && !isTarget
            ? interpolate(revealLocal, [0, 14], [1, 0.52], {
                extrapolateRight: 'clamp',
              })
            : 1;

        return (
          <div
            key={doorId}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              transform: `translate(-50%, -50%) scale(${doorEnter * arcScale})`,
              opacity: doorEnter * doorOpacity,
              zIndex,
            }}
          >
            <AnimatedGreenDoor
              closedDoorSrc={closedDoorSrc}
              openDoorSrc={openDoorSrc}
              hiddenSrc={hiddenSrc}
              doorOpenProgress={doorOpenProgress}
              heroEmergeProgress={heroEmergeProgress}
              isWinnerGlow={isRevealed && isTarget}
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
                top: BASE_Y + 286,
                transform: `translate(-50%, -50%) scale(${badgeScale})`,
                zIndex: 20,
              }}
            >
              <NumberCircleBadge
                num={slot + 1}
                size={90}
                state={isRevealed ? (isWinSlot ? 'correct' : 'dim') : 'default'}
              />
            </div>
          );
        })}
    </QuizChrome>
  );
};
