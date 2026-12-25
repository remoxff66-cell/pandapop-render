import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { getQuizTiming, ZoomInMysteryBonusItem } from '../../types';
import { GUESS_WORD_FONT, PROJECT6_HEADER_FONT, QuizChrome } from '../QuizChrome';
import { BonusCelebrationOverlay, NumberCircleBadge, StickerImg } from './bonusShared';

interface ZoomInMysteryQuizProps {
  quiz: ZoomInMysteryBonusItem;
}

export const ZoomInMysteryQuiz: React.FC<ZoomInMysteryQuizProps> = ({
  quiz,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = getQuizTiming(quiz);
  const isRevealed = frame >= timing.revealStartFrame;

  const clueEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  const revealLocal = Math.max(0, frame - timing.revealStartFrame);
  const revealSpring = isRevealed
    ? spring({
        frame: revealLocal,
        fps,
        config: { damping: 11, stiffness: 175, mass: 0.85 },
      })
    : 0;
  const revealPulse = isRevealed ? Math.sin(revealLocal * 0.14) * 0.035 : 0;

  const isProject6 =
    quiz.chromeVariant === 'project6' || quiz.voiceCuePrefix === 'EP6_Q';
  const leftFloat = Math.sin(frame * 0.05) * 6;
  const revealCrossfade = isRevealed
    ? interpolate(revealLocal, [0, 14], [0, 1], { extrapolateRight: 'clamp' })
    : 0;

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
      {/* Left Side: Original Magnifying Glass PNG (no border, complete handle) */}
      <div
        style={{
          position: 'absolute',
          left: 205,
          top: 170,
          width: 680,
          height: 680,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translateY(${leftFloat}px) scale(${0.82 + 0.18 * clueEnter})`,
          opacity: clueEnter,
          zIndex: 10,
        }}
      >
        <img
          src={staticFile(quiz.zoomImageSrc)}
          alt="Zoom In Mystery"
          style={{
            width: 640,
            height: 620,
            objectFit: 'contain',
            opacity: quiz.revealImageSrc ? 1 - revealCrossfade : 1,
            filter: 'drop-shadow(0 18px 28px rgba(0, 0, 0, 0.42))',
          }}
        />
        {quiz.revealImageSrc && (
          <div
            style={{
              position: 'absolute',
              opacity: revealCrossfade,
              transform: `scale(${0.85 + 0.15 * revealSpring})`,
            }}
          >
            <StickerImg
              src={quiz.revealImageSrc}
              size={isProject6 ? 540 : 500}
              outlinePx={isProject6 ? 2 : 0}
            />
          </div>
        )}
      </div>

      {/* Right Side: Uniform-Size Shorter Option Boxes */}
      <div
        style={{
          position: 'absolute',
          left: 995,
          top: 205,
          width: 690,
          height: 635,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'stretch',
          gap: 26,
          zIndex: 10,
        }}
      >
        {quiz.options.slice(0, 4).map((opt, idx) => {
          const isMatch = opt.id === quiz.correctOptionId;
          const cellEnter = spring({
            frame: Math.max(0, frame - idx * 4),
            fps,
            config: { damping: 14, stiffness: 195 },
          });

          const optionScale =
            isRevealed && isMatch
              ? 1 + 0.06 * revealSpring + revealPulse
              : isRevealed
              ? interpolate(revealLocal, [0, 12], [1, 0.95], {
                  extrapolateRight: 'clamp',
                })
              : 1;

          const optionOpacity =
            isRevealed && !isMatch
              ? interpolate(revealLocal, [0, 14], [1, 0.36], {
                  extrapolateRight: 'clamp',
                })
              : 1;

          const labelText = (opt.label ?? `OPTION ${opt.id}`).toUpperCase();

          return (
            <div
              key={opt.id}
              style={{
                width: '100%',
                height: 124,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                padding: '0 32px',
                borderRadius: 30,
                backgroundColor:
                  isRevealed && isMatch ? '#E8FFE8' : '#FFFFFF',
                border:
                  isRevealed && isMatch
                    ? '7px solid #4DFF4D'
                    : '6px solid #E4E9F2',
                boxShadow:
                  isRevealed && isMatch
                    ? '0 0 34px rgba(77, 255, 77, 0.85), 0 12px 24px rgba(0,0,0,0.28)'
                    : '0 12px 24px rgba(0,0,0,0.24)',
                transform: `scale(${cellEnter * optionScale})`,
                opacity: cellEnter * optionOpacity,
                zIndex: isRevealed && isMatch ? 12 : 1,
              }}
            >
              <NumberCircleBadge
                num={opt.id}
                size={72}
                state={isRevealed ? (isMatch ? 'correct' : 'dim') : 'default'}
              />

              <span
                style={{
                  fontFamily: isProject6 ? PROJECT6_HEADER_FONT : GUESS_WORD_FONT,
                  fontSize: labelText.length > 13 ? 42 : 50,
                  fontWeight: 900,
                  letterSpacing: 1.4,
                  color: isRevealed && isMatch ? '#065F46' : '#0E1F5C',
                  lineHeight: 1.1,
                  whiteSpace: 'nowrap',
                }}
              >
                {labelText}
              </span>
            </div>
          );
        })}
      </div>

      {isRevealed && (
        <BonusCelebrationOverlay startFrame={timing.revealStartFrame} />
      )}
    </QuizChrome>
  );
};
