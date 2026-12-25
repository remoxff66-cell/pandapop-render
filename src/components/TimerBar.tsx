import React from 'react';
import {
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FPS } from '../types';

interface TimerBarProps {
  startFrame: number;
  durationFrames: number;
  /** Optional frame when the 0.5s slide-up entrance starts (defaults to 0) */
  appearFrame?: number;
  /** Visual color theme ('default' for Ep1/Ep2, 'superhero' for Project 3, 'guess_the_word' for GTW, 'project6' for Ep6) */
  variant?: 'default' | 'superhero' | 'guess_the_word' | 'project6';
}

export const Project6MagnifierIcon: React.FC<{
  width?: number;
  isUrgent?: boolean;
}> = ({ width = 92, isUrgent = false }) => (
  <svg
    width={width}
    height={width}
    viewBox="0 0 120 120"
    style={{
      overflow: 'visible',
      filter: isUrgent
        ? 'drop-shadow(0 0 6px #FFFFFF) drop-shadow(0 0 16px rgba(244,63,94,0.85)) drop-shadow(0 6px 10px rgba(0,0,0,0.48))'
        : 'drop-shadow(0 0 5px #FFFFFF) drop-shadow(0 6px 12px rgba(0,0,0,0.48))',
    }}
  >
    <defs>
      <linearGradient id="p6-mag-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF699" />
        <stop offset="50%" stopColor="#FFB800" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
      <radialGradient id="p6-mag-lens" cx="35%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#E0F7FF" />
        <stop offset="48%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </radialGradient>
      <linearGradient id="p6-mag-handle" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6366F1" />
        <stop offset="55%" stopColor="#312E81" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
    </defs>
    {/* White die-cut sticker outline behind whole magnifier */}
    <g stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
      <line x1="72" y1="72" x2="104" y2="104" />
      <circle cx="48" cy="48" r="34" fill="none" />
    </g>
    {/* Golden collar */}
    <line
      x1="70"
      y1="70"
      x2="84"
      y2="84"
      stroke="#FFD426"
      strokeWidth="15"
      strokeLinecap="round"
    />
    {/* Sleek Indigo Handle */}
    <line
      x1="79"
      y1="79"
      x2="104"
      y2="104"
      stroke="#0B1120"
      strokeWidth="16"
      strokeLinecap="round"
    />
    <line
      x1="79"
      y1="79"
      x2="104"
      y2="104"
      stroke="url(#p6-mag-handle)"
      strokeWidth="11"
      strokeLinecap="round"
    />
    {/* Outer Rim & Glowing Lens */}
    <circle
      cx="48"
      cy="48"
      r="34"
      fill="url(#p6-mag-lens)"
      stroke="#0B1120"
      strokeWidth="11"
    />
    <circle
      cx="48"
      cy="48"
      r="34"
      fill="none"
      stroke="url(#p6-mag-rim)"
      strokeWidth="7"
    />
    {/* Glossy Glass Arc + 4-Point Sparkle Inside Lens */}
    <path
      d="M27 39 A 23 23 0 0 1 55 24"
      fill="none"
      stroke="rgba(255,255,255,0.86)"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      d="M54 36 L57 44 L65 47 L57 50 L54 58 L51 50 L43 47 L51 44 Z"
      fill="#FFF9A6"
      stroke="#0F172A"
      strokeWidth="1.5"
    />
  </svg>
);

const BAR_WIDTH = 1620;
const BAR_HEIGHT = 68;
const BAR_TOP = 966;

export const TimerBar: React.FC<TimerBarProps> = ({
  startFrame,
  durationFrames,
  appearFrame = 0,
  variant = 'default',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appearLocal = frame - appearFrame;
  const localFrame = frame - startFrame;
  // Hidden before appearFrame and fades cleanly on reveal (no shrinking)
  if (appearLocal < 0 || localFrame > durationFrames + 14) {
    return null;
  }

  // Slide-Up Entrance (0.0s – 0.5s = appearFrame..startFrame): translateY(120px) -> translateY(0px) + fade-in
  const enterDuration = Math.max(12, startFrame - appearFrame);
  const enterSpring = spring({
    frame: appearLocal,
    fps,
    config: { damping: 16, stiffness: 190, mass: 0.9 },
  });
  const slideY = interpolate(enterSpring, [0, 1], [120, 0]);
  const enterOpacity = interpolate(
    appearLocal,
    [0, Math.max(12, Math.round(enterDuration * 0.6))],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  const exitOpacity =
    localFrame > durationFrames
      ? interpolate(localFrame, [durationFrames, durationFrames + 14], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  // Hold progress steady during the 0.5s slide-up entrance; start 13s countdown right after settle
  const progress =
    localFrame < 0
      ? 0
      : interpolate(localFrame, [0, durationFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const remainingSec = Math.max(0, (durationFrames - Math.max(0, localFrame)) / FPS);
  const isCounting = localFrame >= 0 && localFrame <= durationFrames;
  const isUrgent = isCounting && remainingSec <= 3.0;

  const shimmerOffset = isCounting ? (localFrame * 3.5) % 80 : 0;
  const headBob = isCounting ? Math.sin(localFrame * 0.32) * 3.0 : 0;
  const headTilt = isCounting ? Math.sin(localFrame * 0.22) * (isUrgent ? 7 : 4) : 0;

  // Rhythmic tick-tock schedule starting strictly AFTER slide-up settles (startFrame):
  // every 0.5s (30 frames) normal, every 0.25s (15 frames) urgent in final 3s
  const tickEvents: Array<{ frame: number; file: string; volume: number }> = [];
  const urgentStartFrame = Math.max(0, durationFrames - 3 * FPS);
  for (let f = 0; f < urgentStartFrame; f += 30) {
    const isEvenBeat = (f / 30) % 2 === 0;
    tickEvents.push({
      frame: startFrame + f,
      file: isEvenBeat ? 'sfx/tick.wav' : 'sfx/tock.wav',
      volume: isEvenBeat ? 0.94 : 0.88,
    });
  }
  for (let f = urgentStartFrame; f < durationFrames; f += 15) {
    tickEvents.push({
      frame: startFrame + f,
      file: 'sfx/tick_urgent.wav',
      volume: 1.0,
    });
  }

  const isHero = variant === 'superhero';
  const isGtw = variant === 'guess_the_word';
  const isP6 = variant === 'project6';
  const drains = isHero || isGtw || isP6;
  const fillGradient = isP6
    ? isUrgent
      ? 'linear-gradient(90deg, #FDE047 0%, #F97316 48%, #E11D48 100%)'
      : 'linear-gradient(90deg, #10B981 0%, #06B6D4 35%, #8B5CF6 70%, #EC4899 100%)'
    : isGtw
    ? isUrgent
      ? 'linear-gradient(90deg, #FF2E54 0%, #FF6B00 55%, #FFD426 100%)'
      : 'linear-gradient(90deg, #00D2FF 0%, #3A7BD5 52%, #FFD426 100%)'
    : isHero
    ? isUrgent
      ? 'linear-gradient(270deg, #FFE600 0%, #FF4800 48%, #E60039 100%)'
      : 'linear-gradient(270deg, #00F5D4 0%, #00BBF9 36%, #7B2CBF 72%, #FFBE0B 100%)'
    : isUrgent
    ? 'linear-gradient(90deg, #FFE600 0%, #FF5E00 48%, #FF004C 100%)'
    : 'linear-gradient(90deg, #00E676 0%, #9EF01A 36%, #FFD600 72%, #FF7B00 100%)';

  const outerFrameGradient = isP6
    ? 'linear-gradient(180deg, #6366F1 0%, #312E81 55%, #1E1B4B 100%)'
    : isGtw
    ? 'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 65%, #94A3B8 100%)'
    : isHero
    ? 'linear-gradient(180deg, #3B82F6 0%, #1D4ED8 55%, #0A1B66 100%)'
    : 'linear-gradient(180deg, #16E0BD 0%, #05968A 55%, #034B4E 100%)';
  const innerBezelGradient = isP6
    ? 'linear-gradient(180deg, #FEF08A 0%, #FACC15 55%, #EA580C 100%)'
    : isGtw
    ? 'linear-gradient(180deg, #FF5E7E 0%, #E11D48 55%, #9F1239 100%)'
    : isHero
    ? 'linear-gradient(180deg, #E0FCFF 0%, #22D3EE 60%, #0284C7 100%)'
    : 'linear-gradient(180deg, #FFF066 0%, #FFB703 60%, #CC7000 100%)';
  const trackBg = isP6
    ? 'linear-gradient(90deg, #0D0924 0%, #1C1147 52%, #0A193A 100%)'
    : isGtw
    ? 'linear-gradient(90deg, #1E3A8A 0%, #312E81 55%, #4C1D95 100%)'
    : isHero
    ? '#070E2E'
    : '#092228';
  const glowColor = isP6
    ? isUrgent
      ? '0 0 22px rgba(244, 63, 94, 0.92)'
      : '0 0 20px rgba(6, 182, 212, 0.85)'
    : isGtw
    ? isUrgent
      ? '0 0 20px rgba(255,46,84,0.9)'
      : '0 0 18px rgba(58, 123, 213, 0.85)'
    : isHero
    ? isUrgent
      ? '0 0 18px rgba(255,0,60,0.88)'
      : '0 0 18px rgba(0, 187, 249, 0.80)'
    : isUrgent
    ? '0 0 18px rgba(255,30,68,0.88)'
    : '0 0 16px rgba(0,230,118,0.72)';

  return (
    <>
      {/* Crisp rhythmic tick-tick-tick clock SFX synchronized with countdown */}
      {tickEvents.map((ev, idx) => (
        <Sequence key={idx} from={ev.frame} durationInFrames={12}>
          <Audio src={staticFile(ev.file)} volume={ev.volume} />
        </Sequence>
      ))}

      {/* Fixed-size timer bar container (NO scale/shrinkage animation; slides up 120px -> 0px over 0.5s) */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: BAR_TOP,
          width: BAR_WIDTH,
          height: BAR_HEIGHT,
          transform: `translateX(-50%) translateY(${slideY}px)`,
          opacity: enterOpacity * exitOpacity,
          pointerEvents: 'none',
        }}
      >
        {/* Outer metallic frame + inner bezel */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 999,
            background: outerFrameGradient,
            padding: 5,
            boxShadow:
              '0 8px 20px rgba(0,0,0,0.38), inset 0 2px 4px rgba(255,255,255,0.45)',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 999,
              background: innerBezelGradient,
              padding: 4,
              boxSizing: 'border-box',
            }}
          >
            {/* Deep inner track */}
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 999,
                background: trackBg,
                overflow: 'hidden',
                position: 'relative',
                boxShadow: 'inset 0 3px 8px rgba(0,0,0,0.45)',
              }}
            >
              {/* Twinkling mini icons & stars across Project 6 drained track space */}
              {isP6 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                  }}
                >
                  {Array.from({ length: 24 }).map((_, idx) => {
                    const sx = 4 + ((idx * 4.1) % 94);
                    const sy = 24 + ((idx * 31) % 52);
                    const twinkle =
                      0.45 + 0.55 * Math.sin(frame * 0.16 + idx * 1.4);
                    const iconSize = idx % 3 === 0 ? 20 : idx % 2 === 0 ? 16 : 13;
                    const kind = idx % 3;
                    return (
                      <div
                        key={idx}
                        style={{
                          position: 'absolute',
                          left: `${sx}%`,
                          top: `${sy}%`,
                          width: iconSize,
                          height: iconSize,
                          transform: `translate(-50%, -50%) scale(${0.75 + twinkle * 0.4}) rotate(${frame * 1.2 + idx * 24}deg)`,
                          opacity: twinkle * 0.85,
                        }}
                      >
                        <svg viewBox="0 0 24 24" width="100%" height="100%">
                          {kind === 0 && (
                            <path
                              d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
                              fill="#FFE135"
                            />
                          )}
                          {kind === 1 && (
                            <polygon
                              points="12,2 22,12 12,22 2,12"
                              fill="#38BDF8"
                            />
                          )}
                          {kind === 2 && (
                            <circle cx="12" cy="12" r="7" fill="#F472B6" />
                          )}
                        </svg>
                      </div>
                    );
                  })}
                </div>
              )}
              {/* Animated Space Stars & Sparkles across GTW track so drained area is lively cosmic space */}
              {isGtw && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                  }}
                >
                  {Array.from({ length: 22 }).map((_, idx) => {
                    const sx = 4 + ((idx * 4.45) % 94);
                    const sy = 18 + ((idx * 29) % 64);
                    const twinkle =
                      0.45 + 0.55 * Math.sin(frame * 0.18 + idx * 1.3);
                    const starSize = idx % 3 === 0 ? 14 : idx % 2 === 0 ? 10 : 7;
                    return (
                      <div
                        key={idx}
                        style={{
                          position: 'absolute',
                          left: `${sx}%`,
                          top: `${sy}%`,
                          width: starSize,
                          height: starSize,
                          transform: `translate(-50%, -50%) scale(${0.7 + twinkle * 0.45}) rotate(${frame * 1.5 + idx * 25}deg)`,
                          opacity: twinkle,
                        }}
                      >
                        <svg viewBox="0 0 24 24" width="100%" height="100%">
                          <path
                            d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
                            fill={idx % 3 === 0 ? '#FFE135' : '#BAE6FD'}
                          />
                        </svg>
                      </div>
                    );
                  })}
                </div>
              )}
              {/* Default: grows left-to-right; Superhero/GTW: starts full and drains right-to-left */}
              {(drains ? progress < 1 : progress > 0) && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: drains ? `${(1 - progress) * 100}%` : `${progress * 100}%`,
                    height: '100%',
                    background: fillGradient,
                    borderRadius: 999,
                    overflow: 'hidden',
                    boxShadow: glowColor,
                  }}
                >
                  {/* Moving diagonal glossy stripes */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundImage:
                        'repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 14px, transparent 14px, transparent 28px)',
                      backgroundPosition: `${shimmerOffset}px 0`,
                    }}
                  />
                  {/* Top specular gloss */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: 0,
                      height: '38%',
                      background:
                        'linear-gradient(180deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0) 100%)',
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Moving Sunflower / Shield / Panda icon gliding across timer bar */}
        <img
          src={staticFile(
            isP6
              ? 'project6/timer_sunflower.png'
              : isGtw
              ? 'gtw_ep1/clues/025-rocket.png'
              : isHero
              ? 'project3/heroes/cap_shield_main.png'
              : 'assets/panda_head.png'
          )}
          alt=""
          style={{
            position: 'absolute',
            left: drains
              ? `${97.2 - progress * 94.4}%`
              : `${2.8 + progress * 94.4}%`,
            top: '50%',
            width: isP6 ? 94 : isGtw ? 92 : isHero ? 94 : 128,
            height: 'auto',
            transform: isP6
              ? `translate(-50%, -50%) translateY(${headBob}px) rotate(${headTilt * 1.15}deg)`
              : isGtw
              ? `translate(-50%, -50%) translateY(${headBob}px) rotate(${-135 + headTilt * 1.3}deg)`
              : isHero
              ? `translate(-50%, -50%) translateY(${headBob}px) rotate(${isCounting ? -progress * 720 : 0}deg)`
              : `translate(-50%, -50%) translateY(${headBob}px) rotate(${headTilt}deg)`,
            filter:
              isP6 || isGtw
                ? 'drop-shadow(0 0 4px #FFFFFF) drop-shadow(0 5px 10px rgba(0,0,0,0.48))'
                : 'drop-shadow(0 5px 10px rgba(0,0,0,0.48))',
            zIndex: 5,
          }}
        />
      </div>
    </>
  );
};
