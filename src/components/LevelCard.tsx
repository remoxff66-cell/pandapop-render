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
import { DifficultyLevel, TIMINGS, WatermarkVariant } from '../types';
import { WatermarkTextureLayer } from './BrandBackground';
import { PROJECT6_HEADER_FONT, renderProject6HeaderWord } from './QuizChrome';

interface LevelCardProps {
  level: DifficultyLevel;
  watermarkVariant?: WatermarkVariant;
}

const LEVEL_STYLES: Record<
  DifficultyLevel,
  {
    label: string;
    bgTop: string;
    bgBottom: string;
    boardBg: string;
    neon: string;
    letterTop: string;
    letterStroke: string;
    fontSize: number;
  }
> = {
  easy: {
    label: 'EASY',
    bgTop: '#064E24',
    bgBottom: '#022210',
    boardBg: '#053B1B',
    neon: '#5CFF54',
    letterTop: '#D4FF6E',
    letterStroke: '#0B4D08',
    fontSize: 168,
  },
  medium: {
    label: 'MEDIUM',
    bgTop: '#7A3800',
    bgBottom: '#2B1100',
    boardBg: '#471E00',
    neon: '#FFB81C',
    letterTop: '#FFF066',
    letterStroke: '#6E2200',
    fontSize: 148,
  },
  hard: {
    label: 'HARD',
    bgTop: '#780A14',
    bgBottom: '#260205',
    boardBg: '#42050B',
    neon: '#FF3B30',
    letterTop: '#FF9E8A',
    letterStroke: '#590008',
    fontSize: 164,
  },
  impossible: {
    label: 'IMPOSSIBLE',
    bgTop: '#5E0959',
    bgBottom: '#1D0221',
    boardBg: '#360434',
    neon: '#FF38D4',
    letterTop: '#FF9CF0',
    letterStroke: '#4D0040',
    fontSize: 112,
  },
};

const SPARKLES = [
  { x: 180, y: 820, size: 16, speed: 2.2, phase: 0.0 },
  { x: 340, y: 240, size: 20, speed: 1.8, phase: 1.1 },
  { x: 520, y: 900, size: 14, speed: 2.6, phase: 2.0 },
  { x: 760, y: 180, size: 18, speed: 2.0, phase: 0.6 },
  { x: 1180, y: 200, size: 22, speed: 1.9, phase: 1.7 },
  { x: 1420, y: 880, size: 16, speed: 2.4, phase: 2.5 },
  { x: 1620, y: 260, size: 20, speed: 2.1, phase: 0.9 },
  { x: 1760, y: 780, size: 15, speed: 2.5, phase: 1.4 },
];

/**
 * Original 2.00-second (120 frames @ 60fps) Animated Neon Level Transition:
 * - Iris wipe entrance + rotating speed rays + rising neon sparkle orbs
 * - Glowing double-rimmed neon pill board with specular light sheen sweep
 * - Letters of EASY / MEDIUM / HARD / IMPOSSIBLE drop in with spring bounce
 */
const GTW_LEVEL_THEMES: Record<
  DifficultyLevel,
  {
    roundTag: string;
    label: string;
    subTag: string;
    bgGrad: string;
    cardGrad: string;
    accent: string;
    stroke: string;
    emojiSrc: string;
    fontSize: number;
  }
> = {
  easy: {
    roundTag: 'ROUND 1 • WARM UP!',
    label: 'EASY',
    subTag: 'LET’S GO!',
    bgGrad: 'linear-gradient(135deg, #0EA5E9 0%, #10B981 55%, #047857 100%)',
    cardGrad: 'linear-gradient(180deg, #065F46 0%, #064E3B 100%)',
    accent: '#4ADE80',
    stroke: '#022C22',
    emojiSrc: 'gtw_ep1/clues/sun.png',
    fontSize: 164,
  },
  medium: {
    roundTag: 'ROUND 2 • LEVEL UP!',
    label: 'MEDIUM',
    subTag: 'THINK FAST!',
    bgGrad: 'linear-gradient(135deg, #F59E0B 0%, #EA580C 55%, #9A3412 100%)',
    cardGrad: 'linear-gradient(180deg, #7C2D12 0%, #431407 100%)',
    accent: '#FACC15',
    stroke: '#431407',
    emojiSrc: 'gtw_ep1/clues/030-flash.png',
    fontSize: 146,
  },
  hard: {
    roundTag: 'ROUND 3 • BRAIN BUSTER!',
    label: 'HARD',
    subTag: 'STAY SHARP!',
    bgGrad: 'linear-gradient(135deg, #EC4899 0%, #E11D48 55%, #881337 100%)',
    cardGrad: 'linear-gradient(180deg, #881337 0%, #4C0519 100%)',
    accent: '#FB7185',
    stroke: '#4C0519',
    emojiSrc: 'gtw_ep1/clues/flame.png',
    fontSize: 160,
  },
  impossible: {
    roundTag: 'FINAL ROUND • BOSS MODE!',
    label: 'IMPOSSIBLE',
    subTag: 'ONLY 1% SOLVE ALL!',
    bgGrad: 'linear-gradient(135deg, #7C3AED 0%, #4338CA 52%, #1E1B4B 100%)',
    cardGrad: 'linear-gradient(180deg, #312E81 0%, #0F172A 100%)',
    accent: '#E879F9',
    stroke: '#1E1B4B',
    emojiSrc: 'gtw_ep1/clues/025-rocket.png',
    fontSize: 112,
  },
};

const P6_LEVEL_THEMES: Record<
  DifficultyLevel,
  {
    levelTag: string;
    label: string;
    subTag: string;
    bgGrad: string;
    cardGrad: string;
    neon: string;
    glow: string;
    starCount: number;
    fontSize: number;
  }
> = {
  easy: {
    levelTag: 'STAGE 01 • WARM UP',
    label: 'EASY',
    subTag: 'SPOT THE IMPOSTERS!',
    bgGrad: 'radial-gradient(circle at 50% 45%, #059669 0%, #065F46 52%, #022C22 100%)',
    cardGrad: 'linear-gradient(180deg, #064E3B 0%, #032219 100%)',
    neon: '#4DFF4D',
    glow: 'rgba(77, 255, 77, 0.85)',
    starCount: 1,
    fontSize: 162,
  },
  medium: {
    levelTag: 'STAGE 02 • LEVEL UP',
    label: 'MEDIUM',
    subTag: 'EYES ON THE GRID!',
    bgGrad: 'radial-gradient(circle at 50% 45%, #F59E0B 0%, #B45309 52%, #451A03 100%)',
    cardGrad: 'linear-gradient(180deg, #78350F 0%, #3B1604 100%)',
    neon: '#FFB81C',
    glow: 'rgba(255, 184, 28, 0.88)',
    starCount: 2,
    fontSize: 146,
  },
  hard: {
    levelTag: 'STAGE 03 • DANGER ZONE',
    label: 'HARD',
    subTag: 'SHARP DETECTIVES ONLY!',
    bgGrad: 'radial-gradient(circle at 50% 45%, #E11D48 0%, #9F1239 52%, #3B0718 100%)',
    cardGrad: 'linear-gradient(180deg, #6B0B24 0%, #2B0410 100%)',
    neon: '#FF3B5C',
    glow: 'rgba(255, 59, 92, 0.88)',
    starCount: 3,
    fontSize: 158,
  },
  impossible: {
    levelTag: 'FINAL STAGE • ULTRA MODE',
    label: 'IMPOSSIBLE',
    subTag: 'CAN YOU BEAT ALL 60?',
    bgGrad: 'radial-gradient(circle at 50% 45%, #A21CAF 0%, #581C87 52%, #17082E 100%)',
    cardGrad: 'linear-gradient(180deg, #3B0764 0%, #140529 100%)',
    neon: '#E879F9',
    glow: 'rgba(232, 121, 249, 0.92)',
    starCount: 4,
    fontSize: 118,
  },
};

export const LevelCard: React.FC<LevelCardProps> = ({
  level,
  watermarkVariant = 'panda',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = TIMINGS.levelTransitionFrames;

  if (watermarkVariant === 'project6') {
    const p6 = P6_LEVEL_THEMES[level];
    const letters = p6.label.split('');
    const cardPop = spring({
      frame,
      fps,
      config: { damping: 12, stiffness: 185, mass: 0.85 },
    });
    const cardScale = interpolate(cardPop, [0, 1], [0.55, 1]);
    const exitFade = interpolate(frame, [total - 10, total], [1, 0.85], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const radarAngle = frame * 3.8;
    const sweepX = interpolate(frame, [20, 95], [-55, 155], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    const shakeX =
      level === 'impossible' && frame > 12 && frame < 44
        ? Math.sin(frame * 1.9) * 5
        : 0;
    const wipeR = interpolate(frame, [0, 15], [0, 120], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });

    return (
      <AbsoluteFill
        style={{
          background: p6.bgGrad,
          clipPath: frame < 15 ? `circle(${wipeR}% at 50% 50%)` : undefined,
          opacity: exitFade,
          overflow: 'hidden',
        }}
      >
        <Sequence from={0} durationInFrames={78}>
          <Audio src={staticFile('sfx/level_swoosh.wav')} volume={0.28} />
        </Sequence>
        <Sequence from={6} durationInFrames={65}>
          <Audio src={staticFile('sfx/level_up.wav')} volume={0.34} />
        </Sequence>

        {/* Low-opacity Project 6 Emoji Texture */}
        <WatermarkTextureLayer opacity={0.085} variant="project6" />

        {/* Rotating Radar Scanner + Dual Concentric Tech Rings */}
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <svg
            width="1600"
            height="1600"
            viewBox="-800 -800 1600 1600"
            style={{ transform: `rotate(${radarAngle}deg)`, opacity: 0.24 }}
          >
            <defs>
              <linearGradient id={`p6-radar-${level}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={p6.neon} stopOpacity="0.65" />
                <stop offset="100%" stopColor={p6.neon} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M 0 0 L 760 -220 A 790 790 0 0 1 760 220 Z"
              fill={`url(#p6-radar-${level})`}
            />
            <circle
              cx="0"
              cy="0"
              r="460"
              fill="none"
              stroke={p6.neon}
              strokeWidth="5"
              strokeDasharray="24 18"
            />
            <circle
              cx="0"
              cy="0"
              r="650"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeDasharray="12 24"
              opacity="0.55"
            />
          </svg>
        </AbsoluteFill>

        {/* Floating Mode-Colored Hex/Diamond Sparkles */}
        {SPARKLES.map((sp, i) => {
          const yPos = ((sp.y - frame * sp.speed * 1.4) % 1080 + 1080) % 1080;
          const pulse = 0.4 + 0.6 * Math.sin(frame * 0.18 + sp.phase);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: sp.x,
                top: yPos,
                width: sp.size + 4,
                height: sp.size + 4,
                borderRadius: 4,
                transform: `rotate(${45 + frame * 1.6}deg)`,
                backgroundColor: '#FFFFFF',
                border: `3px solid ${p6.neon}`,
                boxShadow: `0 0 16px ${p6.glow}`,
                opacity: pulse * 0.78,
                pointerEvents: 'none',
              }}
            />
          );
        })}

        {/* Center Chamfered Arcade Scanner Card */}
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            transform: `translateX(${shakeX}px) scale(${cardScale})`,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 1360,
              padding: '44px 58px 48px',
              borderRadius: 44,
              background: p6.cardGrad,
              border: `9px solid ${p6.neon}`,
              boxShadow: `0 0 46px ${p6.glow}, inset 0 0 36px ${p6.neon}44, 0 26px 56px rgba(0,0,0,0.62)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
              overflow: 'hidden',
            }}
          >
            {/* Glossy light sweep across board */}
            <div
              style={{
                position: 'absolute',
                top: -80,
                bottom: -80,
                left: `${sweepX}%`,
                width: 240,
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.20) 50%, rgba(255,255,255,0) 100%)',
                transform: 'skewX(-24deg)',
                pointerEvents: 'none',
              }}
            />

            {/* Top Row: Stage Pill + 4 Mode-Colored Stars */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                zIndex: 2,
              }}
            >
              <div
                style={{
                  backgroundColor: p6.neon,
                  color: '#090D26',
                  borderRadius: 999,
                  padding: '8px 34px',
                  border: '4px solid #FFFFFF',
                  fontFamily: PROJECT6_HEADER_FONT,
                  fontSize: 32,
                  letterSpacing: 2.2,
                  boxShadow: `0 0 18px ${p6.glow}`,
                }}
              >
                {p6.levelTag}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  backgroundColor: 'rgba(6, 10, 32, 0.78)',
                  border: '3px solid rgba(255,255,255,0.38)',
                  borderRadius: 999,
                  padding: '8px 22px',
                }}
              >
                {[0, 1, 2, 3].map((idx) => {
                  const active = idx < p6.starCount;
                  const sPop = active
                    ? spring({
                        frame: Math.max(0, frame - (8 + idx * 5)),
                        fps,
                        config: { damping: 9, stiffness: 220 },
                      })
                    : 1;
                  return (
                    <svg
                      key={idx}
                      width="36"
                      height="36"
                      viewBox="0 0 40 40"
                      style={{
                        transform: `scale(${sPop})`,
                        filter: active ? `drop-shadow(0 0 8px ${p6.glow})` : undefined,
                      }}
                    >
                      <polygon
                        points="20,3 25,14 37,15.5 28,24 30.5,36 20,30 9.5,36 12,24 3,15.5 15,14"
                        fill={active ? p6.neon : 'rgba(255,255,255,0.14)'}
                        stroke={active ? '#FFFFFF' : 'rgba(255,255,255,0.34)'}
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                  );
                })}
              </div>
            </div>

            {/* Staggered Bouncing Project 6 Textured Title */}
            <div
              style={{
                display: 'flex',
                gap: level === 'impossible' ? 6 : 12,
                padding: '6px 0',
                zIndex: 2,
              }}
            >
              {letters.map((char, idx) => {
                const delay = 10 + idx * (level === 'impossible' ? 2.5 : 3.5);
                const sp = spring({
                  frame: Math.max(0, frame - delay),
                  fps,
                  config: { damping: 10, stiffness: 215 },
                });
                const charY = interpolate(sp, [0, 1], [-140, 0]);
                return (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-block',
                      transform: `translateY(${charY}px) scale(${sp})`,
                    }}
                  >
                    {renderProject6HeaderWord(char, 'gold', p6.fontSize)}
                  </span>
                );
              })}
            </div>

            {/* Bottom Sub-Tag */}
            <div
              style={{
                fontFamily: PROJECT6_HEADER_FONT,
                fontSize: 38,
                color: '#FFFFFF',
                letterSpacing: 3,
                textShadow: '0 4px 10px rgba(0,0,0,0.55)',
                zIndex: 2,
              }}
            >
              {p6.subTag}
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (watermarkVariant === 'guess_the_word') {
    const gtw = GTW_LEVEL_THEMES[level];
    const letters = gtw.label.split('');
    const slideSpring = spring({
      frame,
      fps,
      config: { damping: 12, stiffness: 175, mass: 0.85 },
    });
    const exitFade = interpolate(frame, [total - 10, total], [1, 0.85], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const bannerX =
      level === 'medium'
        ? interpolate(slideSpring, [0, 1], [-1200, 0])
        : level === 'hard'
        ? interpolate(slideSpring, [0, 1], [1200, 0])
        : 0;
    const bannerScale =
      level === 'easy' || level === 'impossible'
        ? interpolate(slideSpring, [0, 1], [0.45, 1])
        : 1;
    const bannerRot =
      level === 'impossible' && frame > 14 && frame < 44
        ? Math.sin(frame * 1.4) * 2.2
        : 0;
    const stripeShift = (frame * 3.2) % 120;

    return (
      <AbsoluteFill
        style={{
          background: gtw.bgGrad,
          opacity: exitFade,
          overflow: 'hidden',
        }}
      >
        <Sequence from={0} durationInFrames={78}>
          <Audio src={staticFile('sfx/level_swoosh.wav')} volume={0.28} />
        </Sequence>
        <Sequence from={6} durationInFrames={65}>
          <Audio src={staticFile('sfx/level_up.wav')} volume={0.34} />
        </Sequence>

        {/* Tier-Specific Background Texture */}
        {level === 'easy' && (
          <AbsoluteFill
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, rgba(255,255,255,0.10) 0px, rgba(255,255,255,0.10) 30px, transparent 30px, transparent 60px)',
              backgroundPosition: `${stripeShift}px 0`,
            }}
          />
        )}
        {level === 'medium' && (
          <AbsoluteFill
            style={{
              backgroundImage:
                'radial-gradient(rgba(255,255,255,0.18) 4px, transparent 4px)',
              backgroundSize: '46px 46px',
              backgroundPosition: `${stripeShift}px ${stripeShift * 0.5}px`,
            }}
          />
        )}
        {level === 'hard' && (
          <AbsoluteFill
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              pointerEvents: 'none',
            }}
          >
            {[0, 1, 2, 3].map((ring) => {
              const rScale = 0.6 + ((frame * 0.015 + ring * 0.25) % 1) * 1.8;
              const rOp = 1 - ((frame * 0.015 + ring * 0.25) % 1);
              return (
                <div
                  key={ring}
                  style={{
                    position: 'absolute',
                    width: 680,
                    height: 680,
                    borderRadius: '50%',
                    border: `8px solid ${gtw.accent}`,
                    transform: `scale(${rScale})`,
                    opacity: rOp * 0.42,
                  }}
                />
              );
            })}
          </AbsoluteFill>
        )}
        {level === 'impossible' && (
          <AbsoluteFill style={{ pointerEvents: 'none' }}>
            {Array.from({ length: 24 }).map((_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: (i * 173) % 1880,
                  top: (i * 97) % 1040,
                  width: i % 3 === 0 ? 18 : 10,
                  height: i % 3 === 0 ? 18 : 10,
                  borderRadius: '50%',
                  backgroundColor: i % 2 === 0 ? '#FFE135' : '#FFFFFF',
                  opacity: 0.35 + 0.5 * Math.sin(frame * 0.16 + i),
                }}
              />
            ))}
          </AbsoluteFill>
        )}

        <WatermarkTextureLayer opacity={0.09} variant="guess_the_word" />

        {/* Center Geometric Card */}
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            transform: `translateX(${bannerX}px) scale(${bannerScale}) rotate(${bannerRot}deg)`,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 1320,
              padding: '44px 54px',
              borderRadius: 48,
              background: gtw.cardGrad,
              border: `10px solid #FFFFFF`,
              boxShadow: `0 0 46px ${gtw.accent}99, 0 24px 52px rgba(0,0,0,0.58)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
            }}
          >
            {/* Top Round Pill */}
            <div
              style={{
                backgroundColor: gtw.accent,
                color: '#09143E',
                borderRadius: 999,
                padding: '8px 36px',
                border: '4px solid #FFFFFF',
                fontFamily: "'Baloo 2', 'Fredoka', sans-serif",
                fontWeight: 800,
                fontSize: 34,
                letterSpacing: 2.5,
                boxShadow: '0 8px 18px rgba(0,0,0,0.35)',
              }}
            >
              {gtw.roundTag}
            </div>

            {/* Flanking Tier Emojis + Animated Title Letters */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 28,
              }}
            >
              <img
                src={staticFile(gtw.emojiSrc)}
                alt=""
                style={{
                  width: 126,
                  height: 126,
                  objectFit: 'contain',
                  transform: `translateY(${Math.sin(frame * 0.14) * 10}px) rotate(-10deg)`,
                  filter: 'drop-shadow(0 0 8px #FFFFFF) drop-shadow(0 8px 14px rgba(0,0,0,0.4))',
                }}
              />
              <div style={{ display: 'flex', gap: level === 'impossible' ? 4 : 10 }}>
                {letters.map((char, idx) => {
                  const delay = 10 + idx * 3;
                  const sp = spring({
                    frame: Math.max(0, frame - delay),
                    fps,
                    config: { damping: 10, stiffness: 215 },
                  });
                  const charY =
                    level === 'easy'
                      ? Math.sin(frame * 0.16 + idx * 0.6) * 8
                      : interpolate(sp, [0, 1], [-180, 0]);
                  return (
                    <span
                      key={idx}
                      style={{
                        display: 'inline-block',
                        fontFamily: "'Luckiest Guy', 'Titan One', sans-serif",
                        fontSize: gtw.fontSize,
                        lineHeight: 1.04,
                        color: '#FFE135',
                        WebkitTextStroke: `11px ${gtw.stroke}`,
                        paintOrder: 'stroke fill',
                        filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.4))',
                        transform: `translateY(${charY}px) scale(${sp})`,
                      }}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>
              <img
                src={staticFile(gtw.emojiSrc)}
                alt=""
                style={{
                  width: 126,
                  height: 126,
                  objectFit: 'contain',
                  transform: `translateY(${Math.sin(frame * 0.14 + 1.5) * 10}px) rotate(10deg)`,
                  filter: 'drop-shadow(0 0 8px #FFFFFF) drop-shadow(0 8px 14px rgba(0,0,0,0.4))',
                }}
              />
            </div>

            {/* Bottom Sub-Tag */}
            <div
              style={{
                fontFamily: "'Baloo 2', 'Fredoka', sans-serif",
                fontWeight: 800,
                fontSize: 38,
                color: '#FFFFFF',
                letterSpacing: 3,
                textShadow: '0 4px 10px rgba(0,0,0,0.5)',
              }}
            >
              {gtw.subTag}
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  const st = LEVEL_STYLES[level];
  const letters = st.label.split('');

  const wipeRadius = interpolate(frame, [0, 16], [0, 115], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const boardSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 13, stiffness: 180, mass: 0.9 },
  });
  const boardScale = interpolate(boardSpring, [0, 1], [0.78, 1.0]);

  const sheenX = interpolate(frame, [26, 94], [-65, 165], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const exitOpacity = interpolate(frame, [total - 10, total], [1, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 48%, ${st.bgTop} 0%, ${st.bgBottom} 100%)`,
        clipPath: frame < 16 ? `circle(${wipeRadius}% at 50% 50%)` : undefined,
        opacity: exitOpacity,
        overflow: 'hidden',
      }}
    >
      <Sequence from={0} durationInFrames={78}>
        <Audio src={staticFile('sfx/level_swoosh.wav')} volume={0.28} />
      </Sequence>
      <Sequence from={6} durationInFrames={65}>
        <Audio src={staticFile('sfx/level_up.wav')} volume={0.34} />
      </Sequence>

      <WatermarkTextureLayer
        opacity={watermarkVariant === 'superhero' ? 0.105 : 0.05}
        variant={watermarkVariant}
      />

      {/* Rotating Speed Rays */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: 0.14,
          pointerEvents: 'none',
        }}
      >
        <svg
          width="1800"
          height="1800"
          viewBox="-900 -900 1800 1800"
          style={{ transform: `rotate(${frame * 0.65}deg)` }}
        >
          {Array.from({ length: 18 }).map((_, i) => (
            <polygon
              key={i}
              points="0,0 -40,-900 40,-900"
              fill={st.neon}
              transform={`rotate(${i * 20})`}
            />
          ))}
        </svg>
      </AbsoluteFill>

      {/* Rising Neon Sparkle Orbs */}
      {SPARKLES.map((sp, i) => {
        const yPos = sp.y - frame * sp.speed;
        const pulse = 0.45 + 0.55 * Math.sin(frame * 0.16 + sp.phase);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: sp.x,
              top: yPos,
              width: sp.size,
              height: sp.size,
              borderRadius: '50%',
              backgroundColor: '#FFFFFF',
              boxShadow: `0 0 18px 5px ${st.neon}`,
              opacity: pulse * 0.85,
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {/* Center Stage: Glowing Neon Board + Dropping Letters */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          transform: `scale(${boardScale})`,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 1260,
            height: 410,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 205,
              backgroundColor: st.boardBg,
              border: `10px solid ${st.neon}`,
              boxShadow: `0 0 42px ${st.neon}88, inset 0 0 36px ${st.neon}55, 0 22px 48px rgba(0,0,0,0.65)`,
              padding: 16,
              boxSizing: 'border-box',
              zIndex: 3,
              overflow: 'visible',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 185,
                border: '5px solid rgba(255,255,255,0.72)',
                boxShadow: `inset 0 0 22px ${st.neon}66`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: level === 'impossible' ? 4 : 10,
                position: 'relative',
                overflow: 'visible',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 185,
                  overflow: 'hidden',
                  pointerEvents: 'none',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: -80,
                    bottom: -80,
                    left: `${sheenX}%`,
                    width: 220,
                    background:
                      'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.24) 50%, rgba(255,255,255,0) 100%)',
                    transform: 'skewX(-24deg)',
                  }}
                />
              </div>

              {letters.map((char, idx) => {
                const delay = 14 + idx * (level === 'impossible' ? 3 : 4);
                const dropSpring = spring({
                  frame: Math.max(0, frame - delay),
                  fps,
                  config: { damping: 10, stiffness: 210, mass: 0.75 },
                });
                const dropY = interpolate(dropSpring, [0, 1], [-280, 0]);
                const letterOpacity = interpolate(frame - delay, [0, 5], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                const squashY = interpolate(
                  dropSpring,
                  [0, 0.75, 1],
                  [1.15, 0.9, 1.0]
                );
                const squashX = interpolate(
                  dropSpring,
                  [0, 0.75, 1],
                  [0.88, 1.08, 1.0]
                );

                return (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-block',
                      fontFamily:
                        "'Titan One', 'Fredoka', 'Arial Black', sans-serif",
                      fontSize: st.fontSize,
                      lineHeight: 1.0,
                      color: st.letterTop,
                      WebkitTextStroke: `12px ${st.letterStroke}`,
                      paintOrder: 'stroke fill',
                      filter: `drop-shadow(0 10px 0 ${st.letterStroke}) drop-shadow(0 0 18px ${st.neon}88)`,
                      transform: `translateY(${dropY}px) scale(${squashX}, ${squashY})`,
                      opacity: letterOpacity,
                      position: 'relative',
                      zIndex: 2,
                    }}
                  >
                    {char}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          boxShadow: `inset 0 0 90px rgba(0,0,0,0.55), inset 0 0 28px ${st.neon}44`,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
