import React from 'react';
import {
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { getQuizTiming, SpotDifferencesBonusItem } from '../../types';
import { QuizChrome } from '../QuizChrome';
import { PicnicParkArtwork, SpinningDiffCircle } from './bonusShared';

interface SpotDifferencesQuizProps {
  quiz: SpotDifferencesBonusItem;
}

const CARD_W = 830;
const CARD_H = 696;
const CARD_TOP = 168;
const GAP = 64;
const LEFT_CARD_X = (1920 - (CARD_W * 2 + GAP)) / 2; // 98
const RIGHT_CARD_X = LEFT_CARD_X + CARD_W + GAP; // 992

export const SpotDifferencesQuiz: React.FC<SpotDifferencesQuizProps> = ({
  quiz,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = getQuizTiming(quiz);
  const isRevealed = frame >= timing.revealStartFrame;

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 175 },
  });

  const revealLocal = Math.max(0, frame - timing.revealStartFrame);
  const swayY = Math.sin(frame * 0.04) * 3;

  const leftSrc = quiz.leftImageSrc ? staticFile(quiz.leftImageSrc) : undefined;
  const rightSrc = quiz.rightImageSrc
    ? staticFile(quiz.rightImageSrc)
    : undefined;

  const renderDifferenceMarkers = (rotationDir: 1 | -1) => {
    if (!isRevealed) return null;
    return quiz.differences.slice(0, 3).map((diff, idx) => {
      const localF = Math.max(0, revealLocal - idx * 8);
      const pop = spring({
        frame: localF,
        fps,
        config: { damping: 11, stiffness: 185, mass: 0.8 },
      });
      const radius = diff.radiusPx ?? 58;
      const boxSize = radius * 2 + 36;
      const rot = localF * 2.2 * rotationDir;

      return (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: `${diff.xPercent}%`,
            top: `${diff.yPercent}%`,
            width: boxSize,
            height: boxSize,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            zIndex: 20,
          }}
        >
          <SpinningDiffCircle
            radius={radius}
            rotationDeg={rot}
            scale={pop}
            opacity={Math.min(1, pop * 1.4)}
          />
        </div>
      );
    });
  };

  return (
    <QuizChrome
      quizId={quiz.id}
      paletteKey={quiz.palette}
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
    >
      {/* Left Image Card (Original + Synchronized 3 Difference Markers on Reveal) */}
      <div
        style={{
          position: 'absolute',
          left: LEFT_CARD_X,
          top: CARD_TOP + swayY,
          width: CARD_W,
          height: CARD_H,
          borderRadius: 30,
          border: '10px solid #FFFFFF',
          boxSizing: 'border-box',
          overflow: 'visible',
          boxShadow: '0 16px 38px rgba(0,0,0,0.36)',
          transform: `scale(${0.9 + 0.1 * cardEnter})`,
          opacity: cardEnter,
          backgroundColor: 'transparent',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 20,
            overflow: 'hidden',
          }}
        >
          {leftSrc ? (
            <img
              src={leftSrc}
              alt="Original"
              style={{ width: '100%', height: '100%', objectFit: 'fill' }}
            />
          ) : (
            <PicnicParkArtwork variant="left" />
          )}
        </div>
        {renderDifferenceMarkers(-1)}
      </div>

      {/* Right Image Card (3 Subtle Differences + Staggered Animated Target Circles on Reveal) */}
      <div
        style={{
          position: 'absolute',
          left: RIGHT_CARD_X,
          top: CARD_TOP + swayY,
          width: CARD_W,
          height: CARD_H,
          borderRadius: 30,
          border: '10px solid #FFFFFF',
          boxSizing: 'border-box',
          overflow: 'visible',
          boxShadow: '0 16px 38px rgba(0,0,0,0.36)',
          transform: `scale(${0.9 + 0.1 * cardEnter})`,
          opacity: cardEnter,
          backgroundColor: 'transparent',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 20,
            overflow: 'hidden',
          }}
        >
          {rightSrc ? (
            <img
              src={rightSrc}
              alt="Find Differences"
              style={{ width: '100%', height: '100%', objectFit: 'fill' }}
            />
          ) : (
            <PicnicParkArtwork variant="right" />
          )}
        </div>
        {renderDifferenceMarkers(1)}
      </div>
    </QuizChrome>
  );
};
