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
import {
  DIFFICULTY_GRIDS,
  DifficultyLevel,
  PaletteKey,
  TIMINGS,
  WatermarkVariant,
} from '../types';
import { BrandBackground } from './BrandBackground';

const LEVEL_BADGE_COLORS: Record<
  DifficultyLevel,
  { bg: string; border: string; text: string; glow: string }
> = {
  easy: {
    bg: 'rgba(10, 92, 34, 0.94)',
    border: '#4DFF4D',
    text: '#6BFF5E',
    glow: '0 0 18px rgba(77, 255, 77, 0.72)',
  },
  medium: {
    bg: 'rgba(130, 56, 0, 0.94)',
    border: '#FFC400',
    text: '#FFE14D',
    glow: '0 0 18px rgba(255, 196, 0, 0.72)',
  },
  hard: {
    bg: 'rgba(128, 12, 22, 0.94)',
    border: '#FF4747',
    text: '#FF7070',
    glow: '0 0 18px rgba(255, 71, 71, 0.72)',
  },
  impossible: {
    bg: 'rgba(98, 10, 102, 0.94)',
    border: '#FF4AE2',
    text: '#FF7DF0',
    glow: '0 0 18px rgba(255, 74, 226, 0.72)',
  },
};
interface QuizTransitionProps {
  quizNumber: number;
  paletteKey: PaletteKey;
  difficulty: DifficultyLevel;
  watermarkVariant?: WatermarkVariant;
}

/**
 * Custom Original PandaPop Quiz Transition + Quiz Number Animation (1.80s = 108 frames @ 60fps).
 * Stage 1 (0..22f): Dual angled royal-blue & gold arcade shutters slam in & part to unveil the quiz palette.
 * Stage 2 (14..84f): Orbiting 4-comet energy ring + giant 3D cartoon quiz number crest + peeking Panda mascot.
 * Stage 3 (82..108f): Golden shockwave ring expands as the crest zooms forward, seamlessly handing off to QuizScene.
 * Strictly NO "Next Challenge" text.
 */
export const QuizTransition: React.FC<QuizTransitionProps> = ({
  quizNumber,
  paletteKey,
  difficulty,
  watermarkVariant = 'panda',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = TIMINGS.quizNumberTransitionFrames;

  // Dual diagonal shutters slam together (0..12f) then retract outward (14..32f)
  const shutterClose = interpolate(frame, [0, 11], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const shutterOpen = interpolate(frame, [15, 34], [0, 115], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const shutterOffset = frame < 13 ? shutterClose : shutterOpen;
  const showShutters = frame < 35;

  // Background reveals underneath once shutters close at frame 11
  const bgVisible = frame >= 10;

  // Medallion spring entrance (starts at frame 12) and zoom-burst exit (frames 82..108)
  const enterSpring = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 12, stiffness: 185, mass: 0.8 },
  });

  const exitProgress = interpolate(frame, [82, total], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  const crestScale =
    interpolate(enterSpring, [0, 1], [0.15, 1.0]) *
    interpolate(exitProgress, [0, 1], [1.0, 2.15]);
  const crestOpacity =
    interpolate(frame, [11, 18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) * interpolate(exitProgress, [0, 0.85, 1], [1, 0.25, 0]);

  // Orbiting comet rotation & counter-rotating tech ring
  const cometRot = frame * 4.4;
  const outerRingRot = -frame * 1.8;
  const pandaBob = Math.sin(frame * 0.22) * 5;

  // Shockwave burst ring on exit (frames 80..106)
  const waveProgress = interpolate(frame, [80, total - 2], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const showWave = frame >= 80;

  const numStr = String(quizNumber).padStart(2, '0');
  const levelLabel = DIFFICULTY_GRIDS[difficulty].label;
  const badgeColor = LEVEL_BADGE_COLORS[difficulty];

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Sequence from={0} durationInFrames={44}>
        <Audio src={staticFile('sfx/number_shutter.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={14} durationInFrames={45}>
        <Audio src={staticFile('sfx/number_ping.wav')} volume={0.42} />
      </Sequence>

      {/* Upcoming Quiz's Exact BrandBackground so handoff at frame 108 -> QuizScene frame 0 is seamless */}
      {bgVisible && (
        <BrandBackground
          paletteKey={paletteKey}
          watermarkVariant={watermarkVariant}
        />
      )}

      {/* Subtle Radial Speed Burst Rays behind Medallion */}
      {bgVisible && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            opacity: 0.16 * crestOpacity,
            pointerEvents: 'none',
          }}
        >
          <svg
            width="1300"
            height="1300"
            viewBox="-650 -650 1300 1300"
            style={{ transform: `rotate(${frame * 1.4}deg)` }}
          >
            {Array.from({ length: 16 }).map((_, i) => (
              <polygon
                key={i}
                points="0,0 -34,-640 34,-640"
                fill="#FFFFFF"
                transform={`rotate(${i * 22.5})`}
              />
            ))}
          </svg>
        </AbsoluteFill>
      )}

      {/* Shockwave Expansion Ring */}
      {showWave && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              width: 340,
              height: 340,
              borderRadius: '50%',
              border: '14px solid #FFE135',
              boxShadow: '0 0 36px #FFFFFF, inset 0 0 24px #FFE135',
              transform: `scale(${0.7 + waveProgress * 3.1})`,
              opacity: 1 - waveProgress,
            }}
          />
        </AbsoluteFill>
      )}

      {/* Center Orbiting Comet Portal + 3D Quiz Number Medallion */}
      {frame >= 11 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            opacity: crestOpacity,
            transform: `scale(${crestScale})`,
            pointerEvents: 'none',
          }}
        >
          {/* Outer Counter-Rotating Dashed Golden Ring */}
          <svg
            width="640"
            height="640"
            viewBox="-320 -320 640 640"
            style={{
              position: 'absolute',
              transform: `rotate(${outerRingRot}deg)`,
            }}
          >
            <circle
              cx="0"
              cy="0"
              r="282"
              fill="none"
              stroke="rgba(255, 225, 53, 0.55)"
              strokeWidth="6"
              strokeDasharray="26 18"
              strokeLinecap="round"
            />
            {Array.from({ length: 8 }).map((_, i) => {
              const ang = (i * 45 * Math.PI) / 180;
              const sx = Math.cos(ang) * 282;
              const sy = Math.sin(ang) * 282;
              return (
                <circle
                  key={i}
                  cx={sx}
                  cy={sy}
                  r="8"
                  fill="#FFFFFF"
                />
              );
            })}
          </svg>

          {/* 4 Orbiting Glowing Comet Arcs */}
          <svg
            width="540"
            height="540"
            viewBox="-270 -270 540 540"
            style={{
              position: 'absolute',
              transform: `rotate(${cometRot}deg)`,
            }}
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <g key={i} transform={`rotate(${i * 90})`}>
                {/* Tapered comet arc tail */}
                <path
                  d="M 0 -224 A 224 224 0 0 1 194 -112"
                  fill="none"
                  stroke="rgba(255,255,255,0.88)"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* Glowing leading comet orb */}
                <circle cx="194" cy="-112" r="18" fill="#FFE135" />
                <circle cx="194" cy="-112" r="11" fill="#FFFFFF" />
              </g>
            ))}
          </svg>

          {/* Center Royal-Blue & Gold 3D Quiz Number Medallion */}
          <div
            style={{
              position: 'relative',
              width: 326,
              height: 326,
              borderRadius: '50%',
              background: 'linear-gradient(180deg, #FFE659 0%, #FFB300 55%, #CC7A00 100%)',
              padding: 16,
              boxSizing: 'border-box',
              boxShadow:
                '0 20px 44px rgba(0,0,0,0.42), 0 0 36px rgba(255, 225, 53, 0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Peeking Panda Mascot Accent on Top-Right Rim */}
            <img
              src={staticFile('assets/panda_head.png')}
              alt=""
              style={{
                position: 'absolute',
                right: -46,
                top: -34,
                width: 146,
                height: 'auto',
                transform: `translateY(${pandaBob}px) rotate(16deg)`,
                filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))',
                zIndex: 6,
              }}
            />

            {/* Inner Glossy Royal-Blue Sphere */}
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                background:
                  'radial-gradient(circle at 38% 28%, #2E8BFF 0%, #0C47C8 56%, #071F6B 100%)',
                border: '6px solid #091B57',
                boxSizing: 'border-box',
                boxShadow: 'inset 0 10px 20px rgba(255,255,255,0.38)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              {/* Difficulty Pill Tag (Larger & Color-Coded per Level) */}
              <div
                style={{
                  backgroundColor: badgeColor.bg,
                  border: `3.5px solid ${badgeColor.border}`,
                  boxShadow: badgeColor.glow,
                  borderRadius: 999,
                  padding: '6px 26px',
                  fontFamily: "'Titan One', 'Fredoka', 'Arial Black', sans-serif",
                  fontWeight: 400,
                  fontSize: difficulty === 'impossible' ? 25 : 30,
                  letterSpacing: 2.2,
                  color: badgeColor.text,
                  WebkitTextStroke: '2px rgba(0,0,0,0.45)',
                  paintOrder: 'stroke fill',
                  marginBottom: 4,
                }}
              >
                {levelLabel}
              </div>

              {/* Giant 3D Cartoon Quiz Number (matches top-left badge gold + navy color) */}
              <div
                style={{
                  fontFamily: "'Titan One', 'Fredoka', 'Arial Black', sans-serif",
                  fontSize: 122,
                  lineHeight: 0.98,
                  color: '#FFD426',
                  WebkitTextStroke: '10px #0E1F5C',
                  paintOrder: 'stroke fill',
                  textShadow: '0 6px 0 #0A143D, 0 12px 20px rgba(0,0,0,0.45)',
                }}
              >
                {numStr}
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Dual Angled Arcade Shutters (Slam in 0..11f, Retract 15..34f) */}
      {showShutters && (
        <>
          {/* Left Diagonal Shutter */}
          <div
            style={{
              position: 'absolute',
              top: -120,
              bottom: -120,
              left: -220,
              width: '72%',
              background: 'linear-gradient(135deg, #071A52 0%, #0E3EB8 75%, #1D6BFF 100%)',
              borderRight: '16px solid #FFE135',
              boxShadow: '16px 0 40px rgba(0,0,0,0.55)',
              transform: `skewX(-16deg) translateX(${-shutterOffset}%)`,
            }}
          />
          {/* Right Diagonal Shutter */}
          <div
            style={{
              position: 'absolute',
              top: -120,
              bottom: -120,
              right: -220,
              width: '72%',
              background: 'linear-gradient(315deg, #071A52 0%, #0E3EB8 75%, #1D6BFF 100%)',
              borderLeft: '16px solid #FFE135',
              boxShadow: '-16px 0 40px rgba(0,0,0,0.55)',
              transform: `skewX(-16deg) translateX(${shutterOffset}%)`,
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
