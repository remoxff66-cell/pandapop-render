import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CorrectShadowBonusItem, getQuizTiming } from '../../types';
import { QuizChrome } from '../QuizChrome';
import { BonusCelebrationOverlay, NumberCircleBadge, StickerImg } from './bonusShared';

interface CorrectShadowQuizProps {
  quiz: CorrectShadowBonusItem;
}

export const CorrectShadowQuiz: React.FC<CorrectShadowQuizProps> = ({ quiz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = getQuizTiming(quiz);
  const isRevealed = frame >= timing.revealStartFrame;

  const shadowEnter = spring({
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
  const revealPulse = isRevealed ? Math.sin(revealLocal * 0.14) * 0.05 : 0;

  const shadowFloat = Math.sin(frame * 0.055) * 6;
  const correctOpt =
    quiz.options.find((o) => o.id === quiz.correctOptionId) ?? quiz.options[0];
  const shadowSrc = correctOpt.imageSrc ?? `emojis/${correctOpt.emojiCode}.svg`;

  return (
    <QuizChrome
      quizId={quiz.id}
      paletteKey={quiz.palette}
      difficulty={quiz.difficulty}
      promptPrefix={quiz.promptPrefix}
      promptHighlight={quiz.promptHighlight}
      promptSuffix={quiz.promptSuffix}
      leftImageSrc={undefined}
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
      {/* Left Side: Giant Black Silhouette with Thin White Sticker Outline */}
      <div
        style={{
          position: 'absolute',
          left: 68,
          top: 162,
          width: 600,
          height: 730,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translateY(${shadowFloat}px) scale(${0.78 + 0.22 * shadowEnter})`,
          opacity: shadowEnter,
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 500,
            height: 500,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 72%)',
            pointerEvents: 'none',
          }}
        />
        <StickerImg
          src={shadowSrc}
          size={500}
          silhouette={true}
          outlinePx={3}
          rotationDeg={quiz.shadowRotationDeg ?? correctOpt.rotationDeg ?? 0}
        />
      </div>

      {/* Right Side: 3x3 Grid of 9 Numbered Options (Safe header/footer clearance, larger icon inside box) */}
      <div
        style={{
          position: 'absolute',
          left: 690,
          top: 160,
          width: 1150,
          height: 745,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gridTemplateRows: 'repeat(3, 1fr)',
          gap: 10,
          alignItems: 'center',
          justifyItems: 'center',
        }}
      >
        {quiz.options.slice(0, 9).map((opt, idx) => {
          const isMatch = opt.id === quiz.correctOptionId;
          const cellEnter = spring({
            frame: Math.max(0, frame - idx * 2),
            fps,
            config: { damping: 14, stiffness: 195 },
          });

          const optionScale =
            isRevealed && isMatch
              ? 1 + 0.22 * revealSpring + revealPulse
              : isRevealed
              ? interpolate(revealLocal, [0, 12], [1, 0.92], {
                  extrapolateRight: 'clamp',
                })
              : 1;

          const optionOpacity =
            isRevealed && !isMatch
              ? interpolate(revealLocal, [0, 14], [1, 0.36], {
                  extrapolateRight: 'clamp',
                })
              : 1;

          const itemSrc = opt.imageSrc ?? `emojis/${opt.emojiCode}.svg`;

          return (
            <div
              key={opt.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                padding: '6px 14px',
                borderRadius: 28,
                backgroundColor:
                  isRevealed && isMatch ? '#E8FFE8' : '#FFFFFF',
                border:
                  isRevealed && isMatch
                    ? '5px solid #4DFF4D'
                    : '3px solid #E4E9F2',
                boxShadow:
                  isRevealed && isMatch
                    ? '0 0 32px rgba(77, 255, 77, 0.85), 0 10px 24px rgba(0,0,0,0.28)'
                    : '0 10px 22px rgba(0,0,0,0.22)',
                transform: `scale(${cellEnter * optionScale})`,
                opacity: cellEnter * optionOpacity,
                zIndex: isRevealed && isMatch ? 12 : 1,
              }}
            >
              <NumberCircleBadge
                num={opt.id}
                size={66}
                state={isRevealed ? (isMatch ? 'correct' : 'dim') : 'default'}
              />
              <div
                style={{
                  width: 214,
                  height: 204,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <StickerImg
                  src={itemSrc}
                  size={168}
                  outlinePx={2}
                  rotationDeg={opt.rotationDeg ?? 0}
                />
              </div>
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
