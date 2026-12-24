import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

interface GoldenCoinPopupProps {
  startFrame: number;
}

export const GoldenCoinPopup: React.FC<GoldenCoinPopupProps> = ({ startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - startFrame;
  if (localFrame < 0) return null;

  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 10, stiffness: 210, mass: 0.7 },
  });

  const coinSpinScaleX = interpolate(
    localFrame,
    [0, 12, 24, 36, 48],
    [1, 0.2, 1, 0.35, 1],
    { extrapolateRight: 'clamp' }
  );
  const floatY = Math.sin(localFrame * 0.14) * 4;

  const sparkles = [
    { angle: -140, dist: 62, delay: 4 },
    { angle: -95, dist: 70, delay: 2 },
    { angle: -45, dist: 64, delay: 6 },
    { angle: 165, dist: 58, delay: 8 },
    { angle: 25, dist: 60, delay: 5 },
  ];

  return (
    <>
      <div
        style={{
          position: 'absolute',
          right: 54,
          bottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          transform: `translateY(${(1 - pop) * 60 + floatY}px) scale(${0.45 + 0.65 * pop})`,
          opacity: Math.min(1, pop * 1.5),
          pointerEvents: 'none',
          zIndex: 45,
        }}
      >
        {/* +1 POINT text */}
        <div
          style={{
            fontFamily: 'Arial Black, Impact, sans-serif',
            fontWeight: 900,
            fontSize: 44,
            fontStyle: 'italic',
            color: '#FFD426',
            WebkitTextStroke: '4px #1B2A6B',
            paintOrder: 'stroke fill',
            textShadow: '0 4px 10px rgba(0,0,0,0.45)',
            letterSpacing: 1,
          }}
        >
          +1 POINT
        </div>

        {/* Golden Panda Coin with 2D glint spin & sparkle burst */}
        <div style={{ position: 'relative', width: 108, height: 108 }}>
          {sparkles.map((sp, i) => {
            const sf = localFrame - sp.delay;
            if (sf < 0 || sf > 36) return null;
            const p = sf / 36;
            const rad = (sp.angle * Math.PI) / 180;
            const sx = 54 + Math.cos(rad) * sp.dist * p;
            const sy = 54 + Math.sin(rad) * sp.dist * p;
            const alpha = 1 - p;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: sx - 7,
                  top: sy - 7,
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  background: '#FFF3A1',
                  boxShadow: '0 0 10px #FFD426',
                  opacity: alpha,
                  transform: `scale(${1.1 - 0.5 * p})`,
                }}
              />
            );
          })}

          <img
            src={staticFile('assets/golden_coin_hd.png')}
            alt=""
            style={{
              width: 146,
              height: 'auto',
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: `translate(-50%, -50%) scaleX(${coinSpinScaleX})`,
              filter: 'drop-shadow(0 0 14px rgba(255,212,38,0.7)) drop-shadow(0 6px 14px rgba(0,0,0,0.45))',
            }}
          />
        </div>
      </div>
    </>
  );
};
