import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { PROJECT3_BONUS_QUIZZES_BY_ID } from '../data/project3Quizzes60';
import { PuzzlePiecesBonusItem } from '../types';
import { WatermarkTextureLayer } from './BrandBackground';
import { buildJigsawPath, NumberCircleBadge } from './bonus/bonusShared';
import { renderSuperheroThemedWord } from './QuizChrome';

/**
 * Thumbnail 1 (1280x720): Quiz #36 Template — Doctor Doom & Tony Stark Find Correct Pieces
 */
export const Project3Thumbnail1: React.FC = () => {
  const quiz = PROJECT3_BONUS_QUIZZES_BY_ID[36] as PuzzlePiecesBonusItem;
  const sceneW = 900;
  const sceneH = 620;
  const imgUrl = staticFile('project3/bonus/puzzle/puzzle_2.jpg');

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #72D82D 0%, #55C91F 52%, #1D6E0A 100%)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: 'scale(0.6667)',
          transformOrigin: 'top left',
          width: 1920,
          height: 1080,
          pointerEvents: 'none',
        }}
      >
        <WatermarkTextureLayer opacity={0.11} variant="superhero" />
      </div>

      {/* Top Headline (Centered, No Panda Logo) */}
      <div
        style={{
          position: 'absolute',
          top: 18,
          left: 28,
          right: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          zIndex: 20,
        }}
      >
        {renderSuperheroThemedWord('FIND THE', 'hero', 76)}
        {renderSuperheroThemedWord('CORRECT PIECES!', 'power', 82)}
      </div>

      {/* Left: Doctor Doom & Tony Stark Puzzle Board */}
      <div
        style={{
          position: 'absolute',
          left: 34,
          top: 132,
          width: 720,
          height: 550,
          borderRadius: 26,
          border: '8px solid #FFFFFF',
          overflow: 'hidden',
          boxShadow: '0 18px 40px rgba(0,0,0,0.48)',
        }}
      >
        <svg viewBox={`0 0 ${sceneW} ${sceneH}`} width="100%" height="100%">
          <image
            href={imgUrl}
            width={sceneW}
            height={sceneH}
            preserveAspectRatio="none"
          />
          {quiz.cutouts.map((cutout) => (
            <path
              key={cutout.index}
              d={buildJigsawPath(cutout.x, cutout.y, cutout.size, cutout.tabs)}
              fill="#090B14"
              stroke="#FFFFFF"
              strokeWidth="6"
            />
          ))}
        </svg>
      </div>

      {/* Right: 6 Jigsaw Piece Options */}
      <div
        style={{
          position: 'absolute',
          left: 778,
          top: 132,
          width: 470,
          height: 550,
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gridTemplateRows: 'repeat(3, 1fr)',
          gap: 12,
        }}
      >
        {quiz.pieces.slice(0, 6).map((piece) => {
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
          const clipId = `thumb-p36-${piece.id}`;
          return (
            <div
              key={piece.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '6px 10px',
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                border: '4px solid #E4E9F2',
                boxShadow: '0 10px 22px rgba(0,0,0,0.34)',
              }}
            >
              <NumberCircleBadge num={piece.id} size={52} state="default" />
              <svg
                width="126"
                height="126"
                viewBox={`${vbX} ${vbY} ${vbSize} ${vbSize}`}
                style={{ overflow: 'visible' }}
              >
                <defs>
                  <clipPath id={clipId}>
                    <path d={pathD} />
                  </clipPath>
                </defs>
                <g clipPath={`url(#${clipId})`}>
                  <image
                    href={imgUrl}
                    x={piece.shiftX ?? 0}
                    y={piece.shiftY ?? 0}
                    width={sceneW}
                    height={sceneH}
                    preserveAspectRatio="none"
                    style={
                      piece.decoyVariant === 'tinted'
                        ? { filter: 'hue-rotate(115deg) saturate(1.25)' }
                        : undefined
                    }
                  />
                </g>
                <path d={pathD} fill="none" stroke="#FFFFFF" strokeWidth={8} />
              </svg>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Thumbnail 2 (1280x720): Quiz #14 Dr. Doom in Easy-Mode 12x5 Grid
 */
export const Project3Thumbnail2: React.FC = () => {
  const cols = 12;
  const rows = 5;
  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #2CE0C8 0%, #0899E8 54%, #0563C7 100%)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: 'scale(0.6667)',
          transformOrigin: 'top left',
          width: 1920,
          height: 1080,
          pointerEvents: 'none',
        }}
      >
        <WatermarkTextureLayer opacity={0.11} variant="superhero" />
      </div>

      {/* Top Headline */}
      <div
        style={{
          position: 'absolute',
          top: 18,
          left: 32,
          right: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          zIndex: 20,
        }}
      >
        {renderSuperheroThemedWord('FIND THE ODD', 'hero', 78)}
        {renderSuperheroThemedWord('DR. DOOM', 'villain', 84)}
      </div>

      {/* Main White Puzzle Box (12x5 Easy Mode Grid with Quiz #14 Doctor Doom Bust) */}
      <div
        style={{
          position: 'absolute',
          left: 34,
          right: 34,
          top: 132,
          bottom: 30,
          backgroundColor: '#FFFFFF',
          border: '10px solid #BFC5D0',
          borderRadius: 30,
          boxShadow: '0 18px 42px rgba(0,0,0,0.45)',
          padding: '10px 14px',
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
          gap: 4,
          alignItems: 'center',
          justifyItems: 'center',
        }}
      >
        {Array.from({ length: cols * rows }).map((_, idx) => {
          const isOdd = idx === 31; // row 2, col 7
          return (
            <Img
              key={idx}
              src={staticFile(
                isOdd
                  ? 'project3/heroes/doctor_doom_bust_odd.png'
                  : 'project3/heroes/doctor_doom_bust_main.png'
              )}
              style={{ width: '104%', height: '104%', objectFit: 'contain' }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Thumbnail 3 (1280x720): Shuffle Green Door Hulk Challenge
 */
export const Project3Thumbnail3: React.FC = () => {
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Img
        src={staticFile('project3/bonus/shuffle_door/shuffle_door_bg.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.06) 40%, rgba(0,0,0,0.45) 100%)',
        }}
      />

      {/* Top Headline */}
      <div
        style={{
          position: 'absolute',
          top: 22,
          left: 32,
          right: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          zIndex: 20,
        }}
      >
        {renderSuperheroThemedWord('WHICH DOOR HIDES', 'hero', 68)}
        {renderSuperheroThemedWord('THE HERO?', 'power', 74)}
      </div>

      {/* 3 Green Doors */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 155,
          bottom: 45,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 64,
          zIndex: 10,
        }}
      >
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            style={{ position: 'relative', width: 310, height: 420 }}
          >
            {idx === 1 && (
              <div
                style={{
                  position: 'absolute',
                  left: '17%',
                  right: '21%',
                  top: '8%',
                  bottom: '3.5%',
                  borderRadius: '110px 110px 4px 4px',
                  background: '#060B1E',
                }}
              />
            )}
            <Img
              src={staticFile(
                idx === 1
                  ? 'project3/bonus/shuffle_door/door_open.png'
                  : 'project3/bonus/shuffle_door/door_closed.png'
              )}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                filter:
                  'drop-shadow(3px 0 0 #FFFFFF) drop-shadow(-3px 0 0 #FFFFFF) drop-shadow(0 3px 0 #FFFFFF) drop-shadow(0 -3px 0 #FFFFFF) drop-shadow(0 18px 28px rgba(0,0,0,0.55))',
              }}
            />
            {idx === 1 && (
              <Img
                src={staticFile('project3/shadows/hulk_head.png')}
                style={{
                  position: 'absolute',
                  left: '47%',
                  top: '53%',
                  width: 225,
                  height: 225,
                  objectFit: 'contain',
                  transform: 'translate(-50%, -50%)',
                  filter:
                    'drop-shadow(0 0 6px #FFFFFF) drop-shadow(0 12px 20px rgba(0,0,0,0.5))',
                }}
              />
            )}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                bottom: -36,
                transform: 'translateX(-50%)',
              }}
            >
              <NumberCircleBadge
                num={idx + 1}
                size={72}
                state={idx === 1 ? 'correct' : 'default'}
              />
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
