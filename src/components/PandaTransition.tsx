import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { BRAND_PALETTES, PaletteKey, TIMINGS } from '../types';
import { WatermarkTextureLayer } from './BrandBackground';

interface PandaTransitionProps {
  paletteKey: PaletteKey;
}

/**
 * 1.75s (105 frames) 2D rotating Panda mascot transition.
 * Strictly NO "Next Challenge" text — clean mascot-only 2D spin over radial brand wipe.
 */
export const PandaTransition: React.FC<PandaTransitionProps> = ({ paletteKey }) => {
  const frame = useCurrentFrame();
  const total = TIMINGS.transitionFrames;
  const pal = BRAND_PALETTES[paletteKey];

  // Radial wipe expands 0 -> 1 in first 25 frames, holds, then wipes out
  const expand = interpolate(frame, [0, 26], [0, 1.35], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const fadeOut = interpolate(frame, [total - 20, total], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Pure 2D rotation 0 -> 360 deg + scale bounce
  const rotation = interpolate(frame, [6, total - 8], [-25, 360], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const pandaScale = interpolate(
    frame,
    [0, 22, total - 22, total],
    [0.2, 1.06, 1.0, 0.25],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.back(1.2)),
    }
  );

  const ringRotation = frame * 4.5;

  return (
    <AbsoluteFill style={{ opacity: fadeOut, pointerEvents: 'none' }}>
      <Sequence from={0} durationInFrames={40}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.72} />
      </Sequence>

      {/* Expanding brand gradient wipe */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at center, ${pal.lighter} 0%, ${pal.main} 55%, ${pal.darker} 100%)`,
          clipPath: `circle(${expand * 85}% at 50% 50%)`,
        }}
      >
        <WatermarkTextureLayer opacity={0.05} />
      </AbsoluteFill>

      {/* Spinning decorative speed rays */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: 0.22 * fadeOut,
        }}
      >
        <svg
          width="900"
          height="900"
          viewBox="-450 -450 900 900"
          style={{ transform: `rotate(${ringRotation}deg)` }}
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <polygon
              key={i}
              points="0,0 -28,-430 28,-430"
              fill="#FFFFFF"
              transform={`rotate(${i * 30})`}
            />
          ))}
        </svg>
      </AbsoluteFill>

      {/* 2D Rotating Transparent Panda Mascot (NO text) */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <img
          src={staticFile('assets/transition_panda.png')}
          alt=""
          style={{
            width: 520,
            height: 520,
            objectFit: 'contain',
            transform: `scale(${pandaScale}) rotate(${rotation}deg)`,
            filter: 'drop-shadow(0 16px 32px rgba(0,0,0,0.35))',
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
