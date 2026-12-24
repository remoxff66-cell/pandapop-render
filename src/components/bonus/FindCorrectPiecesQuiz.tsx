import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { getQuizTiming, PuzzlePiecesBonusItem } from '../../types';
import { QuizChrome } from '../QuizChrome';
import {
  buildJigsawPath,
  JunglePuzzleArtwork,
  NumberCircleBadge,
  useSafeSvgId,
} from './bonusShared';

interface FindCorrectPiecesQuizProps {
  quiz: PuzzlePiecesBonusItem;
}

const SCENE_W = 900;
const SCENE_H = 620;

export const FindCorrectPiecesQuiz: React.FC<FindCorrectPiecesQuizProps> = ({
  quiz,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = getQuizTiming(quiz);
  const isRevealed = frame >= timing.revealStartFrame;
  const uid = useSafeSvgId('puz');

  const boardEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 175 },
  });

  const revealLocal = Math.max(0, frame - timing.revealStartFrame);
  const revealSpring = isRevealed
    ? spring({
        frame: revealLocal,
        fps,
        config: { damping: 12, stiffness: 175, mass: 0.9 },
      })
    : 0;

  const resolvedImg = quiz.imageSrc ? staticFile(quiz.imageSrc) : undefined;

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
      {/* Left: Main Puzzle Image Missing 3 Jigsaw Cutouts (No White Card Fill, Larger + White Border) */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 168,
          width: 960,
          height: 660,
          borderRadius: 30,
          border: '10px solid #FFFFFF',
          boxSizing: 'border-box',
          overflow: 'hidden',
          backgroundColor: 'transparent',
          boxShadow: '0 16px 38px rgba(0,0,0,0.36)',
          transform: `scale(${0.9 + 0.1 * boardEnter})`,
          opacity: boardEnter,
        }}
      >
        <svg viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} width="100%" height="100%">
          <defs>
            {quiz.cutouts.map((cutout) => {
              const pathD = buildJigsawPath(
                cutout.x,
                cutout.y,
                cutout.size,
                cutout.tabs
              );
              return (
                <clipPath
                  key={`clip-${cutout.index}`}
                  id={`${uid}-cut-${cutout.index}`}
                >
                  <path d={pathD} />
                </clipPath>
              );
            })}
          </defs>

          {/* Base Scene Artwork */}
          {resolvedImg ? (
            <image
              href={resolvedImg}
              width={SCENE_W}
              height={SCENE_H}
              preserveAspectRatio="none"
            />
          ) : (
            <JunglePuzzleArtwork />
          )}

          {/* Missing Cutouts (Dark Hole During Countdown; Pieces Snap In on Reveal) */}
          {quiz.cutouts.map((cutout) => {
            const pathD = buildJigsawPath(
              cutout.x,
              cutout.y,
              cutout.size,
              cutout.tabs
            );
            return (
              <g key={`hole-${cutout.index}`}>
                <path
                  d={pathD}
                  fill="#090B14"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                />
                {isRevealed && (
                  <g
                    opacity={Math.min(1, revealSpring * 1.4)}
                    clipPath={`url(#${uid}-cut-${cutout.index})`}
                  >
                    {resolvedImg ? (
                      <image
                        href={resolvedImg}
                        width={SCENE_W}
                        height={SCENE_H}
                        preserveAspectRatio="none"
                      />
                    ) : (
                      <JunglePuzzleArtwork />
                    )}
                  </g>
                )}
                {isRevealed && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#4DFF4D"
                    strokeWidth="6"
                    opacity={Math.min(1, revealSpring * 1.3)}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Right: 6 Numbered Puzzle Piece Options (No white card box; white jigsaw outline + larger piece) */}
      <div
        style={{
          position: 'absolute',
          left: 1054,
          top: 162,
          width: 810,
          height: 682,
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gridTemplateRows: 'repeat(3, 1fr)',
          gap: 14,
          alignItems: 'center',
          justifyItems: 'center',
        }}
      >
        {quiz.pieces.slice(0, 6).map((piece, idx) => {
          const cutout =
            quiz.cutouts.find((c) => c.index === piece.cutoutIndex) ??
            quiz.cutouts[0];
          const pad = Math.ceil(cutout.size * 0.28);
          const vbX = cutout.x - pad;
          const vbY = cutout.y - pad;
          const vbSize = cutout.size + pad * 2;
          const pathD = buildJigsawPath(
            cutout.x,
            cutout.y,
            cutout.size,
            piece.tabs
          );
          const pieceClipId = `${uid}-opt-${piece.id}`;

          const optEnter = spring({
            frame: Math.max(0, frame - idx * 3),
            fps,
            config: { damping: 14, stiffness: 195 },
          });

          const optScale =
            isRevealed && piece.isCorrect
              ? 1 + 0.14 * revealSpring
              : isRevealed
              ? interpolate(revealLocal, [0, 12], [1, 0.92], {
                  extrapolateRight: 'clamp',
                })
              : 1;

          const optOpacity =
            isRevealed && !piece.isCorrect
              ? interpolate(revealLocal, [0, 12], [1, 0.3], {
                  extrapolateRight: 'clamp',
                })
              : 1;

          const shiftX =
            piece.shiftX ?? (piece.decoyVariant === 'shifted' ? 92 : 0);
          const shiftY =
            piece.shiftY ?? (piece.decoyVariant === 'shifted' ? -55 : 0);
          const flipTransform =
            piece.decoyVariant === 'flipped'
              ? `translate(${cutout.x * 2 + cutout.size}, 0) scale(-1, 1)`
              : undefined;

          return (
            <div
              key={piece.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '8px 16px',
                borderRadius: 26,
                backgroundColor:
                  isRevealed && piece.isCorrect ? '#E8FFE8' : '#FFFFFF',
                border:
                  isRevealed && piece.isCorrect
                    ? '5px solid #4DFF4D'
                    : '4px solid #E4E9F2',
                boxShadow:
                  isRevealed && piece.isCorrect
                    ? '0 0 28px rgba(77, 255, 77, 0.8), 0 10px 22px rgba(0,0,0,0.28)'
                    : '0 10px 20px rgba(0,0,0,0.22)',
                transform: `scale(${optEnter * optScale})`,
                opacity: optEnter * optOpacity,
              }}
            >
              <NumberCircleBadge
                num={piece.id}
                size={76}
                state={
                  isRevealed ? (piece.isCorrect ? 'correct' : 'dim') : 'default'
                }
              />

              <svg
                width="206"
                height="206"
                viewBox={`${vbX} ${vbY} ${vbSize} ${vbSize}`}
                style={{
                  overflow: 'visible',
                  filter:
                    isRevealed && piece.isCorrect
                      ? 'drop-shadow(0 0 14px rgba(77, 255, 77, 0.9)) drop-shadow(0 6px 12px rgba(0,0,0,0.4))'
                      : 'drop-shadow(0 6px 12px rgba(0,0,0,0.38))',
                }}
              >
                <defs>
                  <clipPath id={pieceClipId}>
                    <path d={pathD} />
                  </clipPath>
                </defs>
                <g clipPath={`url(#${pieceClipId})`}>
                  {resolvedImg ? (
                    <g transform={flipTransform}>
                      <image
                        href={resolvedImg}
                        x={shiftX}
                        y={shiftY}
                        width={SCENE_W}
                        height={SCENE_H}
                        preserveAspectRatio="none"
                        style={
                          piece.decoyVariant === 'tinted'
                            ? { filter: 'hue-rotate(115deg) saturate(1.25)' }
                            : undefined
                        }
                      />
                    </g>
                  ) : (
                    <g transform={`translate(${shiftX}, ${shiftY})`}>
                      <JunglePuzzleArtwork
                        tintedDecoy={piece.decoyVariant === 'tinted'}
                        flipX={piece.decoyVariant === 'flipped'}
                      />
                    </g>
                  )}
                </g>
                <path
                  d={pathD}
                  fill="none"
                  stroke={
                    isRevealed && piece.isCorrect ? '#4DFF4D' : '#FFFFFF'
                  }
                  strokeWidth={isRevealed && piece.isCorrect ? 10 : 8}
                />
              </svg>
            </div>
          );
        })}
      </div>
    </QuizChrome>
  );
};
