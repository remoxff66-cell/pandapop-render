import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { DIFFICULTY_GRIDS, getQuizTiming, QuizItem, resolveIconPath, TIMINGS } from '../types';
import { QuizChrome } from './QuizChrome';

interface QuizSceneProps {
  quiz: QuizItem;
  voicePromptOffsetFrames?: number;
}

const BASE_BOX_WIDTH = 1766.6;
const BASE_BOX_HEIGHT = 765;
const BASE_BOX_TOP = 148;
const BOX_BORDER = 12;

export const QuizScene: React.FC<QuizSceneProps> = ({
  quiz,
  voicePromptOffsetFrames = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isSuperhero = quiz.voiceCuePrefix === 'EP3_Q';
  const baseGrid = DIFFICULTY_GRIDS[quiz.difficulty];
  const grid = isSuperhero
    ? quiz.difficulty === 'hard'
      ? { rows: 7, cols: 15, label: 'HARD' }
      : quiz.difficulty === 'impossible'
      ? { rows: 7, cols: 16, label: 'IMPOSSIBLE' }
      : baseGrid
    : baseGrid;

  const isImpossible = quiz.difficulty === 'impossible';
  // Keep clean 24px gap below top-left shield / top-right logo (which end at y=124) while maximizing box width
  const boxWidth = isSuperhero || isImpossible ? 1804 : BASE_BOX_WIDTH;
  const boxHeight = isSuperhero ? 776 : isImpossible ? 798 : BASE_BOX_HEIGHT;
  const boxLeft = (1920 - boxWidth) / 2;
  const boxTop = isSuperhero ? 148 : isImpossible ? 134 : BASE_BOX_TOP;
  const boxPadX = isSuperhero ? 6 : isImpossible ? 8 : 14;
  const boxPadY = isSuperhero ? 4 : isImpossible ? 6 : 10;
  const iconFillRatio = isSuperhero ? 1.07 : isImpossible ? 1.0 : 0.98;

  const timing = getQuizTiming(quiz);
  const timerStart = timing.timerStartFrame; // 0.5s (30f) slide-up entrance completes before countdown starts
  const revealStart = timing.revealStartFrame;
  const isRevealed = frame >= revealStart;

  const boxEnter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 175 },
  });

  // Exact grid cell math inside puzzle box (accounting for 12px border on each side)
  const innerW = boxWidth - BOX_BORDER * 2 - boxPadX * 2;
  const innerH = boxHeight - BOX_BORDER * 2 - boxPadY * 2;
  const cellW = innerW / grid.cols;
  const cellH = innerH / grid.rows;
  const iconSize = Math.floor(Math.min(cellW, cellH) * iconFillRatio);

  // Odd animal center in global 1920x1080 coordinates
  const oddCenterX =
    boxLeft + BOX_BORDER + boxPadX + (quiz.oddCol + 0.5) * cellW;
  const oddCenterY =
    boxTop + BOX_BORDER + boxPadY + (quiz.oddRow + 0.5) * cellH;

  // Answer reveal pop-up animation
  const revealLocal = Math.max(0, frame - revealStart);
  const revealSpring = isRevealed
    ? spring({
        frame: revealLocal,
        fps,
        config: { damping: 18, stiffness: 85, mass: 1.2 },
      })
    : 0;
  const revealPulse = isRevealed ? Math.sin(revealLocal * 0.08) * 0.08 : 0;
  const boxSwayX = Math.sin(frame * 0.012) * 5;

  // MARK.png exact ring center measured at (42.87%, 47.71%), inner diameter = 47% of width
  const markWidth = Math.max(255, (iconSize * 1.48) / 0.47);
  const markHeight = markWidth / 1.5;

  const mainSrc = staticFile(
    resolveIconPath(quiz.mainImageSrc, quiz.mainEmojiCode)
  );
  const oddSrc = staticFile(
    resolveIconPath(quiz.oddImageSrc, quiz.oddEmojiCode)
  );

  return (
    <QuizChrome
      quizId={quiz.id}
      paletteKey={quiz.palette}
      difficulty={quiz.difficulty}
      promptPrefix={quiz.promptPrefix}
      promptHighlight={quiz.promptHighlight}
      promptSuffix={quiz.promptSuffix}
      leftImageSrc={quiz.mainImageSrc}
      rightImageSrc={quiz.oddImageSrc}
      leftEmojiCode={quiz.mainEmojiCode}
      rightEmojiCode={quiz.oddEmojiCode}
      timerAppearFrame={timing.timerAppearFrame}
      timerStartFrame={timerStart}
      timerDurationFrames={timing.timerFrames}
      revealStartFrame={revealStart}
      voicePromptOffsetFrames={voicePromptOffsetFrames}
      voiceCuePrefix={quiz.voiceCuePrefix}
      chromeVariant={quiz.chromeVariant}
      overlayChildren={
        isRevealed ? (
          <img
            src={staticFile('assets/answer_mark.png')}
            alt=""
            style={{
              position: 'absolute',
              left: oddCenterX + boxSwayX - 0.4287 * markWidth,
              top: oddCenterY - 0.4771 * markHeight,
              width: markWidth,
              height: markHeight,
              objectFit: 'contain',
              transformOrigin: '42.87% 47.71%',
              transform: `scale(${revealSpring})`,
              opacity: Math.min(1, revealSpring * 1.4),
              filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.4))',
              pointerEvents: 'none',
              zIndex: 20,
            }}
          />
        ) : null
      }
    >
      {/* Main Solid Opaque White Puzzle Box: 1766.6 x 765 px, 3D ash-gray border + inner & outer shadow + slow left-right sway */}
      <div
        style={{
          position: 'absolute',
          left: boxLeft,
          top: boxTop,
          width: boxWidth,
          height: boxHeight,
          backgroundColor: '#FFFFFF',
          border: `${BOX_BORDER}px solid #BFC5D0`,
          borderRadius: 34,
          boxSizing: 'border-box',
          boxShadow:
            'inset 0 8px 22px rgba(0,0,0,0.18), inset 0 -4px 10px rgba(255,255,255,0.7), 0 14px 32px rgba(0,0,0,0.28)',
          padding: `${boxPadY}px ${boxPadX}px`,
          transform: `translateX(${boxSwayX}px) scale(${0.92 + 0.08 * boxEnter})`,
          opacity: boxEnter,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${grid.cols}, 1fr)`,
            gridTemplateRows: `repeat(${grid.rows}, 1fr)`,
            width: '100%',
            height: '100%',
            alignItems: 'center',
            justifyItems: 'center',
          }}
        >
          {Array.from({ length: grid.rows * grid.cols }).map((_, idx) => {
            const r = Math.floor(idx / grid.cols);
            const c = idx % grid.cols;
            const isOdd = r === quiz.oddRow && c === quiz.oddCol;

            // Fast wave stagger entrance (0 -> 0.5s)
            const waveDelay = r * 1.8 + c * 0.5;
            const cellAlpha = interpolate(
              frame - 8 - waveDelay,
              [0, 8],
              [0, 1],
              {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }
            );

            const oddZoom =
              isOdd && isRevealed ? 1 + 0.32 * revealSpring + revealPulse : 1;
            const nonOddDim =
              !isOdd && isRevealed
                ? interpolate(revealLocal, [0, 12], [1, 0.72], {
                    extrapolateRight: 'clamp',
                  })
                : 1;

            return (
              <div
                key={idx}
                style={{
                  width: cellW,
                  height: cellH,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: cellAlpha * nonOddDim,
                  transform: `scale(${(0.75 + 0.25 * cellAlpha) * oddZoom})`,
                  zIndex: isOdd && isRevealed ? 5 : 1,
                }}
              >
                <img
                  src={isOdd ? oddSrc : mainSrc}
                  alt=""
                  style={{
                    width: iconSize,
                    height: iconSize,
                    objectFit: 'contain',
                    filter:
                      isOdd && isRevealed
                        ? 'drop-shadow(0 0 14px rgba(255, 212, 38, 0.95))'
                        : undefined,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </QuizChrome>
  );
};
