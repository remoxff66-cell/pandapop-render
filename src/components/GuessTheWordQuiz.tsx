import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { getQuizTiming, GuessTheWordQuizItem, PaletteKey } from '../types';
import { StickerImg, useSafeSvgId } from './bonus/bonusShared';
import {
  GUESS_WORD_FONT,
  QuizChrome,
} from './QuizChrome';

interface GuessTheWordQuizProps {
  quiz: GuessTheWordQuizItem;
  voicePromptOffsetFrames?: number;
}

const PALETTE_STAGE_THEMES: Record<
  PaletteKey,
  { top: string; mid: string; bot: string; accent: string; pillBg: string }
> = {
  sky: { top: '#38BDF8', mid: '#0284C7', bot: '#075985', accent: '#E0F2FE', pillBg: '#0C4A6E' },
  orange: { top: '#FBBF24', mid: '#EA580C', bot: '#9A3412', accent: '#FEF3C7', pillBg: '#7C2D12' },
  purple: { top: '#C084FC', mid: '#7E22CE', bot: '#3B0764', accent: '#F3E8FF', pillBg: '#3B0764' },
  green: { top: '#4ADE80', mid: '#16A34A', bot: '#14532D', accent: '#DCFCE7', pillBg: '#064E3B' },
  pink: { top: '#F472B6', mid: '#DB2777', bot: '#831843', accent: '#FCE7F3', pillBg: '#831843' },
  blue: { top: '#60A5FA', mid: '#2563EB', bot: '#1E3A8A', accent: '#DBEAFE', pillBg: '#1E3A8A' },
  crimson: { top: '#FB7185', mid: '#E11D48', bot: '#881337', accent: '#FFE4E6', pillBg: '#881337' },
};

const CONFETTI_PARTICLES = Array.from({ length: 28 }).map((_, i) => ({
  angleDeg: -165 + (i * 150) / 27 + (i % 2 === 0 ? -15 : 15),
  side: i % 2 === 0 ? -1 : 1,
  dist: 240 + ((i * 89) % 440),
  size: 14 + (i % 4) * 5,
  rotSpeed: (i % 2 === 0 ? 1 : -1) * (4 + (i % 5)),
  color: ['#FFE135', '#FF3B5C', '#00E5FF', '#4DFF4D', '#FF7B00', '#FFFFFF'][
    i % 6
  ],
}));

const RevealStageBackdrop: React.FC<{
  paletteKey: PaletteKey;
  frame: number;
}> = ({ paletteKey, frame }) => {
  const gradId = useSafeSvgId('gtw-stage');
  const t = PALETTE_STAGE_THEMES[paletteKey] ?? PALETTE_STAGE_THEMES.sky;
  return (
    <svg
      viewBox="0 0 1280 650"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={gradId} cx="50%" cy="44%" r="65%">
          <stop offset="0%" stopColor={t.top} />
          <stop offset="56%" stopColor={t.mid} />
          <stop offset="100%" stopColor={t.bot} />
        </radialGradient>
      </defs>
      <rect width="1280" height="650" fill={`url(#${gradId})`} />
      {/* Subtle Rotating Sunburst Rays */}
      <g
        transform={`translate(640, 325) rotate(${frame * 0.4})`}
        opacity="0.16"
        fill="#FFFFFF"
      >
        {Array.from({ length: 16 }).map((_, idx) => (
          <polygon
            key={idx}
            points="0,0 -48,-760 48,-760"
            transform={`rotate(${idx * 22.5})`}
          />
        ))}
      </g>
      {/* Decorative Sparkle Orbs */}
      {[
        { cx: 140, cy: 130, r: 22 },
        { cx: 220, cy: 480, r: 16 },
        { cx: 1140, cy: 140, r: 24 },
        { cx: 1060, cy: 470, r: 18 },
      ].map((orb, i) => (
        <circle
          key={i}
          cx={orb.cx}
          cy={orb.cy}
          r={orb.r}
          fill={t.accent}
          opacity="0.28"
        />
      ))}
      <ellipse cx="640" cy="545" rx="340" ry="38" fill="rgba(0,0,0,0.22)" />
    </svg>
  );
};

export const GuessTheWordQuiz: React.FC<GuessTheWordQuizProps> = ({
  quiz,
  voicePromptOffsetFrames = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = getQuizTiming(quiz);
  const isRevealed = frame >= timing.revealStartFrame;
  const isThreeClues = quiz.clues.length >= 3;

  const revealLocal = Math.max(0, frame - timing.revealStartFrame);
  const revealSpring = isRevealed
    ? spring({
        frame: revealLocal,
        fps,
        config: { damping: 11, stiffness: 175, mass: 0.9 },
      })
    : 0;

  const eqOpacity = isRevealed
    ? interpolate(revealLocal, [0, 10], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  // Slightly faster pulse in final 3s urgent zone
  const remainingSec = Math.max(
    0,
    (timing.timerFrames - Math.max(0, frame - timing.timerStartFrame)) / fps
  );
  const isUrgent =
    frame >= timing.timerStartFrame &&
    frame <= timing.revealStartFrame &&
    remainingSec <= 3.0;
  const plusPulse =
    1 + Math.sin(frame * (isUrgent ? 0.22 : 0.1)) * (isUrgent ? 0.1 : 0.06);

  // Large Clue Emojis with Crisp White Die-Cut Borders (NO center box, clean soft background aura)
  const clueSize = isThreeClues ? 370 : 510;
  const plusSize = isThreeClues ? 124 : 176;
  const stageGap = isThreeClues ? 28 : 48;
  const stageTheme = PALETTE_STAGE_THEMES[quiz.palette] ?? PALETTE_STAGE_THEMES.sky;

  return (
    <QuizChrome
      quizId={quiz.id}
      paletteKey={quiz.palette}
      difficulty={quiz.difficulty}
      promptPrefix={quiz.promptPrefix}
      promptHighlight={quiz.promptHighlight}
      promptSuffix={quiz.promptSuffix}
      timerAppearFrame={timing.timerAppearFrame}
      timerStartFrame={timing.timerStartFrame}
      timerDurationFrames={timing.timerFrames}
      revealStartFrame={timing.revealStartFrame}
      voicePromptOffsetFrames={voicePromptOffsetFrames}
      voiceCuePrefix={quiz.voiceCuePrefix}
      chromeVariant={quiz.chromeVariant ?? 'guess_the_word'}
    >
      {/* Thinking Window: Soft Diffused Backdrop Blur/Aura (NO center box) + Large Clue A + Clue B (+ Clue C) */}
      {eqOpacity > 0.01 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 530,
              width: 1580,
              height: 660,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              background:
                'radial-gradient(ellipse at center, rgba(10, 18, 52, 0.24) 0%, rgba(10, 18, 52, 0.10) 58%, rgba(10, 18, 52, 0) 100%)',
              backdropFilter: 'blur(3px)',
              opacity: eqOpacity,
              pointerEvents: 'none',
              zIndex: 6,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 530,
              transform: 'translate(-50%, -50%)',
              opacity: eqOpacity,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: stageGap,
              zIndex: 10,
            }}
          >
          {quiz.clues.map((clue, idx) => {
            const pop = spring({
              frame: Math.max(0, frame - idx * 8),
              fps,
              config: { damping: 12, stiffness: 190 },
            });
            const floatY = Math.sin(frame * 0.06) * 6;
            const tiltDeg = Math.sin(frame * 0.045) * 1.5;

            return (
              <React.Fragment key={`${quiz.id}-clue-${idx}`}>
                {idx > 0 && (
                  <div
                    style={{
                      transform: `scale(${pop * plusPulse})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <span
                      style={{
                        position: 'relative',
                        display: 'inline-block',
                        fontFamily: GUESS_WORD_FONT,
                        fontSize: plusSize,
                        lineHeight: 0.9,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          inset: 0,
                          color: '#FFFFFF',
                          WebkitTextStroke: '12px #FFFFFF',
                          paintOrder: 'stroke fill',
                          filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.34))',
                        }}
                      >
                        +
                      </span>
                      <span
                        style={{
                          position: 'relative',
                          color: '#FFE135',
                          WebkitTextStroke: '8px #0E1F5C',
                          paintOrder: 'stroke fill',
                        }}
                      >
                        +
                      </span>
                    </span>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    transform: `translateY(${floatY}px) rotate(${tiltDeg}deg) scale(${pop})`,
                  }}
                >
                  <StickerImg
                    src={clue.imageSrc}
                    size={clueSize}
                    outlinePx={isThreeClues ? 4 : 5}
                  />
                </div>
              </React.Fragment>
            );
          })}
          </div>
        </>
      )}

      {/* Answer Reveal Stage: Enlarged Opaque Bordered Card Positioned Cleanly Below Top Header */}
      {isRevealed && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 564,
            width: 1500,
            height: 630,
            transform: `translate(-50%, -50%) scale(${0.72 + 0.28 * revealSpring})`,
            opacity: Math.min(1, revealSpring * 1.4),
            zIndex: 15,
          }}
        >
          {/* Confetti Burst Behind & Around Card Edges */}
          {revealLocal < 120 &&
            CONFETTI_PARTICLES.map((p, idx) => {
              const prog = Math.min(1, revealLocal / 95);
              const easeOut = 1 - Math.pow(1 - prog, 2.5);
              const cx = 640 + p.side * (420 + p.dist * 0.55 * easeOut);
              const cy =
                325 +
                Math.sin((p.angleDeg * Math.PI) / 180) * p.dist * easeOut +
                prog * prog * 180;
              const op = prog < 0.7 ? 1 : interpolate(prog, [0.7, 1], [1, 0]);
              return (
                <div
                  key={idx}
                  style={{
                    position: 'absolute',
                    left: cx,
                    top: cy,
                    width: p.size,
                    height: p.size * 0.55,
                    borderRadius: 4,
                    backgroundColor: p.color,
                    opacity: op,
                    transform: `rotate(${revealLocal * p.rotSpeed}deg)`,
                    pointerEvents: 'none',
                    zIndex: 25,
                  }}
                />
              );
            })}

          {/* Solid Opaque White-Bordered Reveal Frame */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 36,
              border: '8px solid #FFFFFF',
              boxSizing: 'border-box',
              overflow: 'hidden',
              backgroundColor: '#FFFFFF',
              boxShadow:
                '0 22px 48px rgba(0,0,0,0.45), 0 0 38px rgba(255, 225, 53, 0.58)',
            }}
          >
            <RevealStageBackdrop paletteKey={quiz.palette} frame={frame} />
            {quiz.resultPhotoSrc &&
              (quiz.resultPhotoSrc.endsWith('.png') ? (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingBottom: 14,
                    transform: `translateY(${Math.sin(revealLocal * 0.09) * 8}px) scale(${0.86 + 0.14 * revealSpring})`,
                  }}
                >
                  <StickerImg
                    src={quiz.resultPhotoSrc}
                    size={480}
                    outlinePx={5}
                  />
                </div>
              ) : (
                <div
                  style={{
                    position: 'absolute',
                    inset: 22,
                    borderRadius: 24,
                    backgroundColor: '#FFFFFF',
                    border: '5px solid rgba(255,255,255,0.95)',
                    boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    padding: 20,
                    boxSizing: 'border-box',
                  }}
                >
                  <img
                    src={staticFile(quiz.resultPhotoSrc)}
                    alt={quiz.answerText}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain',
                      transform: `scale(${0.88 + 0.12 * revealSpring})`,
                    }}
                  />
                </div>
              ))}
          </div>

          {/* Top-Center Pinned Formula Pill */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: -46,
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              background: stageTheme.pillBg,
              border: '5px solid #FFFFFF',
              borderRadius: 999,
              padding: '6px 28px',
              boxShadow: '0 10px 24px rgba(0,0,0,0.44)',
              zIndex: 20,
            }}
          >
            {quiz.clues.map((clue, i) => (
              <React.Fragment key={`pin-${i}`}>
                {i > 0 && (
                  <span
                    style={{
                      fontFamily: GUESS_WORD_FONT,
                      fontSize: 38,
                      color: '#FFE135',
                    }}
                  >
                    +
                  </span>
                )}
                <img
                  src={staticFile(clue.imageSrc)}
                  alt=""
                  style={{ width: 64, height: 64, objectFit: 'contain' }}
                />
              </React.Fragment>
            ))}
          </div>

          {/* Bottom-Center Giant Answer Word Pill/Text */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: -46,
              transform: `translateX(-50%) scale(${revealSpring})`,
              whiteSpace: 'nowrap',
              zIndex: 20,
            }}
          >
            <div
              style={{
                background: 'linear-gradient(180deg, #DC2626 0%, #991B1B 100%)',
                border: '6px solid #FFFFFF',
                borderRadius: 999,
                padding: '10px 54px',
                boxShadow: '0 14px 30px rgba(0,0,0,0.48)',
              }}
            >
              <span
                style={{
                  fontFamily: GUESS_WORD_FONT,
                  fontSize: quiz.answerText.length > 15 ? 64 : 80,
                  letterSpacing: 3,
                  color: '#FFE135',
                  WebkitTextStroke: '7px #0A143D',
                  paintOrder: 'stroke fill',
                  textShadow: '0 4px 0 rgba(0,0,0,0.35)',
                }}
              >
                {quiz.answerText.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      )}
    </QuizChrome>
  );
};
