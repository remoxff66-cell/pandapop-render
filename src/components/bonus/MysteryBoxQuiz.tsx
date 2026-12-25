import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { getQuizTiming, MysteryBoxBonusItem } from '../../types';
import { GUESS_WORD_FONT, PROJECT6_HEADER_FONT, QuizChrome } from '../QuizChrome';
import {
  BonusCelebrationOverlay,
  NumberCircleBadge,
  RoundCancelTrapIcon,
  StickerImg,
} from './bonusShared';

interface MysteryBoxQuizProps {
  quiz: MysteryBoxBonusItem;
}

export const MysteryBoxQuiz: React.FC<MysteryBoxQuizProps> = ({ quiz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = getQuizTiming(quiz);
  const isRevealed = frame >= timing.revealStartFrame;
  const revealLocal = Math.max(0, frame - timing.revealStartFrame);

  const revealSpring = isRevealed
    ? spring({
        frame: revealLocal,
        fps,
        config: { damping: 11, stiffness: 175 },
      })
    : 0;

  const isProject6 =
    quiz.chromeVariant === 'project6' || quiz.voiceCuePrefix === 'EP6_Q';
  const isGtw = (quiz.chromeVariant ?? 'guess_the_word') === 'guess_the_word';
  const resolvedBg =
    quiz.backgroundImageSrc ??
    (isGtw || isProject6 ? 'gtw_ep1/bonus/project4_bg.png' : undefined);
  const mysteryStageBg = resolvedBg ? (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <img
        src={staticFile(resolvedBg)}
        alt=""
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(8,22,60,0.42) 0%, rgba(8,22,60,0.05) 24%, rgba(8,22,60,0.05) 78%, rgba(8,22,60,0.34) 100%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  ) : undefined;

  return (
    <QuizChrome
      quizId={quiz.id}
      paletteKey={quiz.palette}
      difficulty={quiz.difficulty}
      customBackground={mysteryStageBg}
      promptPrefix={quiz.promptPrefix}
      promptHighlight={quiz.promptHighlight}
      promptSuffix={quiz.promptSuffix}
      timerAppearFrame={timing.timerAppearFrame}
      timerStartFrame={timing.timerStartFrame}
      timerDurationFrames={timing.timerFrames}
      revealStartFrame={timing.revealStartFrame}
      voiceCuePrefix={quiz.voiceCuePrefix}
      chromeVariant={quiz.chromeVariant ?? 'guess_the_word'}
    >
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: isProject6 ? 590 : 562,
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 92,
          zIndex: 12,
        }}
      >
        {quiz.boxes.map((box, idx) => {
          const enter = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 12, stiffness: 190 },
          });
          const idleBounce = !isRevealed
            ? Math.sin(frame * 0.1 + idx * 1.7) * 12
            : 0;
          const idleTilt = !isRevealed
            ? Math.sin(frame * 0.08 + idx * 2.1) * 3.5
            : 0;

          const boxScale = isRevealed
            ? interpolate(revealLocal, [0, 14], [1, 0.25], {
                extrapolateRight: 'clamp',
              })
            : enter;
          const boxOpacity = isRevealed
            ? interpolate(revealLocal, [0, 12], [1, 0], {
                extrapolateRight: 'clamp',
              })
            : enter;

          return (
            <div
              key={box.slot}
              style={{
                position: 'relative',
                width: 450,
                height: 520,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 24,
              }}
            >
              {/* Closed Mystery Gift Box */}
              {boxOpacity > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    top: 10,
                    transform: `translateY(${idleBounce}px) rotate(${idleTilt}deg) scale(${boxScale})`,
                    opacity: boxOpacity,
                  }}
                >
                  <StickerImg
                    src={quiz.boxImageSrc}
                    size={420}
                    outlinePx={isProject6 ? 0 : 6}
                  />
                </div>
              )}

              {/* Revealed Prize (Coin) or Trap (Round Cancel Icon) Inside Square Box Container */}
              {isRevealed && (
                <div
                  style={{
                    position: 'absolute',
                    top: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                    transform: `scale(${revealSpring})`,
                  }}
                >
                  <div
                    style={{
                      width: 360,
                      height: 360,
                      borderRadius: 36,
                      backgroundColor: box.isTrap ? '#450A0A' : '#064E3B',
                      border: `8px solid ${box.isTrap ? '#FF4747' : '#4DFF4D'}`,
                      boxShadow: box.isTrap
                        ? '0 0 32px rgba(255,71,71,0.75)'
                        : '0 0 32px rgba(77,255,77,0.85)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isProject6 && box.isTrap ? (
                      <RoundCancelTrapIcon size={250} />
                    ) : (
                      <StickerImg
                        src={box.imageSrc}
                        size={isProject6 ? 280 : 270}
                        outlinePx={isProject6 ? 2 : 6}
                      />
                    )}
                  </div>
                  <div
                    style={{
                      backgroundColor: box.isTrap ? '#DC2626' : '#16A34A',
                      border: '4px solid #FFFFFF',
                      borderRadius: 999,
                      padding: '6px 32px',
                      fontFamily: isProject6 ? PROJECT6_HEADER_FONT : GUESS_WORD_FONT,
                      fontSize: 36,
                      letterSpacing: 1.5,
                      color: '#FFFFFF',
                      boxShadow: '0 8px 16px rgba(0,0,0,0.35)',
                    }}
                  >
                    {box.label}
                  </div>
                </div>
              )}

              {/* Number Badge 1, 2, 3 */}
              <div
                style={{
                  position: 'absolute',
                  bottom: -24,
                  transform: `scale(${enter})`,
                  zIndex: 20,
                }}
              >
                <NumberCircleBadge
                  num={box.slot + 1}
                  size={92}
                  state={
                    isRevealed ? (box.isTrap ? 'dim' : 'correct') : 'default'
                  }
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
