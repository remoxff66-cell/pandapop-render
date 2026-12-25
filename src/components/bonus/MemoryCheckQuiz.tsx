import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { getQuizTiming, MemoryCheckBonusItem } from '../../types';
import { GUESS_WORD_FONT, PROJECT6_HEADER_FONT, QuizChrome } from '../QuizChrome';
import { BonusCelebrationOverlay, NumberCircleBadge, StickerImg } from './bonusShared';

interface MemoryCheckQuizProps {
  quiz: MemoryCheckBonusItem;
}

export const MemoryCheckQuiz: React.FC<MemoryCheckQuizProps> = ({ quiz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = getQuizTiming(quiz);
  const preFrames = timing.preTimerFrames; // e.g. 300f (5.0s) memorize window
  const isMemorizePhase = frame < preFrames;
  const isRevealed = frame >= timing.revealStartFrame;
  const revealLocal = Math.max(0, frame - timing.revealStartFrame);

  const revealSpring = isRevealed
    ? spring({
        frame: revealLocal,
        fps,
        config: { damping: 11, stiffness: 185 },
      })
    : 0;

  // Deterministic placement of targetCount icons across 12 cards (4x3 grid)
  const totalCards = 12;
  const targetSlots = new Set<number>();
  for (let k = 0; k < quiz.targetCount; k++) {
    targetSlots.add((quiz.id * 3 + k * 5) % totalCards);
  }
  while (targetSlots.size < quiz.targetCount) {
    targetSlots.add((targetSlots.size * 7 + 1) % totalCards);
  }

  const isProject6 =
    quiz.chromeVariant === 'project6' || quiz.voiceCuePrefix === 'EP6_Q';
  const labelFont = isProject6 ? PROJECT6_HEADER_FONT : GUESS_WORD_FONT;
  const promptPrefix = isMemorizePhase ? 'MEMORIZE' : quiz.promptPrefix;
  const promptHighlight = isMemorizePhase ? 'THE BOARD!' : quiz.promptHighlight;

  return (
    <QuizChrome
      quizId={quiz.id}
      paletteKey={quiz.palette}
      difficulty={quiz.difficulty}
      promptPrefix={promptPrefix}
      promptHighlight={promptHighlight}
      promptSuffix={isMemorizePhase ? '' : quiz.promptSuffix}
      rightImageSrc={isMemorizePhase ? undefined : quiz.targetImageSrc}
      timerAppearFrame={timing.timerAppearFrame}
      timerStartFrame={timing.timerStartFrame}
      timerDurationFrames={timing.timerFrames}
      revealStartFrame={timing.revealStartFrame}
      voiceCuePrefix={quiz.voiceCuePrefix}
      chromeVariant={quiz.chromeVariant ?? 'guess_the_word'}
    >
      {/* Solid Opaque White 4x3 Grid Board */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 528,
          width: 1560,
          height: 740,
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#FFFFFF',
          border: '10px solid #BFC5D0',
          borderRadius: 34,
          padding: '18px 26px',
          boxSizing: 'border-box',
          boxShadow: '0 18px 38px rgba(0,0,0,0.32)',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gridTemplateRows: 'repeat(3, 1fr)',
          gap: 16,
          zIndex: 10,
        }}
      >
        {Array.from({ length: totalCards }).map((_, idx) => {
          const isTarget = targetSlots.has(idx);
          const src = isTarget
            ? quiz.targetImageSrc
            : quiz.decoyImageSrcs[idx % quiz.decoyImageSrcs.length];
          const cardEnter = spring({
            frame: Math.max(0, frame - idx * 2),
            fps,
            config: { damping: 14, stiffness: 195 },
          });
          const showIcon = isMemorizePhase || isRevealed;

          return (
            <div
              key={idx}
              style={{
                position: 'relative',
                borderRadius: 24,
                backgroundColor: showIcon
                  ? isRevealed && isTarget
                    ? '#DCFCE7'
                    : '#F8FAFC'
                  : '#1E3A8A',
                border:
                  isRevealed && isTarget
                    ? '5px solid #22C55E'
                    : showIcon
                    ? '3px solid #E2E8F0'
                    : '4px solid #FFD426',
                boxShadow:
                  isRevealed && isTarget
                    ? '0 0 24px rgba(34,197,94,0.65)'
                    : '0 6px 14px rgba(0,0,0,0.14)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                transform: `scale(${cardEnter})`,
                opacity:
                  isRevealed && !isTarget
                    ? interpolate(revealLocal, [0, 12], [1, 0.35], {
                        extrapolateRight: 'clamp',
                      })
                    : 1,
              }}
            >
              {showIcon ? (
                <StickerImg src={src} size={158} outlinePx={2} />
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <NumberCircleBadge num={idx + 1} size={74} state="default" />
                  <span
                    style={{
                      fontFamily: labelFont,
                      fontSize: 64,
                      color: '#FFE135',
                    }}
                  >
                    ?
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {/* Floating Answer Count Pill on Reveal */}
        {isRevealed && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: -44,
              transform: `translateX(-50%) scale(${revealSpring})`,
              background: 'linear-gradient(180deg, #16A34A 0%, #15803D 100%)',
              border: '6px solid #FFFFFF',
              borderRadius: 999,
              padding: '10px 48px',
              boxShadow: '0 14px 30px rgba(0,0,0,0.45)',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              zIndex: 25,
            }}
          >
            <img
              src={staticFile(quiz.targetImageSrc)}
              alt=""
              style={{ width: 62, height: 62, objectFit: 'contain' }}
            />
            <span
              style={{
                fontFamily: GUESS_WORD_FONT,
                fontSize: 58,
                color: '#FFE135',
                WebkitTextStroke: '5px #052E16',
                paintOrder: 'stroke fill',
              }}
            >
              {quiz.targetCount} {quiz.targetLabel.toUpperCase()}S!
            </span>
          </div>
        )}
      </div>

      {isRevealed && (
        <BonusCelebrationOverlay startFrame={timing.revealStartFrame} />
      )}
    </QuizChrome>
  );
};
