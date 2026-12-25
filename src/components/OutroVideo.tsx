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
import { getVoiceCue } from '../data/voiceover';
import { PandaPopAudioMixer } from '../audio/AudioMixer';
import { TIMINGS, WatermarkVariant } from '../types';
import { BrandBackground } from './BrandBackground';
import {
  GUESS_WORD_FONT,
  HEADER_FONT,
  PROJECT6_HEADER_FONT,
  renderCartoonWord,
  renderGuessWordHeaderWord,
  renderProject6HeaderWord,
} from './QuizChrome';

export const GTW_OUTRO_FRAMES = 900; // 15.00s YouTube End Screen Outro

export type PandaPopOutroProps = {
  totalQuestions?: number;
  enableStandaloneMusic?: boolean;
  musicSeed?: number;
  excludeTrackIds?: string[];
  includeOnlyTrackIds?: string[];
  episodeVoicePrefix?: string | null;
  watermarkVariant?: WatermarkVariant;
  outroVariant?: 'standard' | 'gtw_endscreen' | 'project6_endscreen';
};

const SCORE_TIERS = [
  { range: '0 – 20', title: 'WARMING UP', color: '#38E4FF', bg: 'rgba(8, 72, 118, 0.92)' },
  { range: '21 – 40', title: 'SHARP EYES', color: '#5CFF54', bg: 'rgba(10, 92, 34, 0.92)' },
  { range: '41 – 55', title: 'QUIZ MASTER', color: '#FFC400', bg: 'rgba(128, 62, 0, 0.92)' },
  { range: '56 – 60', title: 'PANDA GENIUS!', color: '#FF6BF5', bg: 'rgba(104, 12, 112, 0.92)' },
];

const FALLING_CONFETTI = Array.from({ length: 28 }).map((_, i) => ({
  x: 55 + ((i * 137) % 1810),
  speed: 2.6 + (i % 5) * 0.65,
  delay: (i * 23) % 240,
  size: 14 + (i % 4) * 4,
  swayAmp: 18 + (i % 3) * 10,
  color: ['#FFD426', '#38F2FF', '#5CFF54', '#FF4AE2', '#FFFFFF', '#FF6B4A'][
    i % 6
  ],
}));

/**
 * 14.00-second (840 frames @ 60fps) Finishing / Outro Video after all 60 Quizzes:
 * - Showcases the official Golden Panda Coin (`golden_coin_hd.png`) + celebratory Panda mascot
 * - Counts up to 60 Points and transitions to `? / 60` with 4 fun rank tiers
 * - Prompts viewers visually (zero voiceover required) to share their Golden Panda Coin score
 *   out of 60 in the YouTube comment box, plus Like & Subscribe reminder
 */
export const PandaPopOutro: React.FC<PandaPopOutroProps> = ({
  totalQuestions = 60,
  enableStandaloneMusic = true,
  musicSeed = 20261212,
  excludeTrackIds,
  includeOnlyTrackIds,
  episodeVoicePrefix = '',
  watermarkVariant,
  outroVariant = 'standard',
}) => {
  const resolvedWatermark: WatermarkVariant =
    watermarkVariant ??
    (episodeVoicePrefix === 'EP6_'
      ? 'project6'
      : episodeVoicePrefix === 'EP3_'
      ? 'superhero'
      : episodeVoicePrefix === 'GTW1_'
      ? 'guess_the_word'
      : 'panda');
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isEndScreen =
    outroVariant === 'gtw_endscreen' || outroVariant === 'project6_endscreen';
  const isP6End = outroVariant === 'project6_endscreen';
  const total = isEndScreen ? GTW_OUTRO_FRAMES : TIMINGS.outroFrames;

  // Dual angled arcade shutters part at start (0..26f)
  const shutterOpen = interpolate(frame, [2, 26], [0, 118], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // Top Header spring
  const headerPop = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 12, stiffness: 185 },
  });

  // Main Trophy Card spring
  const cardPop = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 13, stiffness: 175 },
  });

  // Specular sheen sweeps periodically across the trophy board
  const sheenCycle = (frame % 180) / 180;
  const sheenX = interpolate(sheenCycle, [0.1, 0.75], [-40, 145], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Golden Coin Pop, Glint Spin, and Floating Motion
  const coinPop = spring({
    frame: Math.max(0, frame - 30),
    fps,
    config: { damping: 10, stiffness: 190, mass: 0.8 },
  });
  const coinFloatY = Math.sin(frame * 0.09) * 8;
  // Subtle 2D glint spin on entrance (frames 30..78) and periodic pulse
  const coinScaleX =
    frame >= 30 && frame < 78
      ? interpolate(frame - 30, [0, 12, 24, 36, 48], [1, 0.22, 1, 0.38, 1])
      : 1 + Math.sin(frame * 0.08) * 0.035;

  // Score Roll-Up: 00 -> 60 across frames 36..126, then morphs to "? / 60" at frame 156
  const rollValue = Math.round(
    interpolate(frame, [36, 126], [0, totalQuestions], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    })
  );
  const showQuestionScore = frame >= 156;
  const questionPop = showQuestionScore
    ? spring({
        frame: frame - 156,
        fps,
        config: { damping: 10, stiffness: 220 },
      })
    : 1;

  // Comment Box CTA Pop (frame 146)
  const commentPop = spring({
    frame: Math.max(0, frame - 146),
    fps,
    config: { damping: 12, stiffness: 190 },
  });

  // Simulated Comment Typing Effect inside Comment Box
  const sampleComment = `I got ___ / ${totalQuestions} Golden Panda Coins!`;
  const typedChars = Math.floor(
    interpolate(frame, [175, 295], [0, sampleComment.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const cursorBlink = Math.floor(frame / 18) % 2 === 0;

  // Subscribe & Like CTA button animation + periodic bounce pulse (starts at frame 210)
  const subBtnEnter = spring({
    frame: Math.max(0, frame - 210),
    fps,
    config: { damping: 9, stiffness: 230 },
  });
  const subBeat =
    frame >= 240 ? 1 + Math.max(0, Math.sin((frame - 240) * 0.14)) * 0.075 : 1;
  const subTilt =
    frame >= 240 && frame % 150 < 36
      ? Math.sin((frame % 150) * 0.55) * 4.5
      : 0;
  const subSheenX =
    frame >= 230
      ? interpolate((frame - 230) % 150, [0, 55], [-40, 145], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : -40;

  // Gentle fade-out on final 18 frames
  const outroFade = interpolate(frame, [total - 18, total], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const arrowBounce = Math.sin(frame * 0.22) * 8;

  if (isEndScreen) {
    // 15.00s (900 frames) YouTube End Screen:
    // Left = Previous Project 1 (Odd Animal) Video Slot | Center = PandaPop Logo + Subscribe | Right = Previous Project 2 (Odd Food) Video Slot
    const slotPop = spring({
      frame: Math.max(0, frame - 18),
      fps,
      config: { damping: 12, stiffness: 180 },
    });
    const logoPulse = 1 + Math.sin(frame * 0.08) * 0.045;
    const subPulse = 1 + Math.max(0, Math.sin(frame * 0.14)) * 0.06;

    return (
      <AbsoluteFill style={{ backgroundColor: '#071233', opacity: outroFade }}>
        {enableStandaloneMusic && (
          <PandaPopAudioMixer
            outroOnly
            musicSeed={musicSeed}
            excludeTrackIds={excludeTrackIds}
            includeOnlyTrackIds={includeOnlyTrackIds}
            episodeVoicePrefix={episodeVoicePrefix}
          />
        )}

        <Sequence from={4} durationInFrames={228}>
          <Audio src={staticFile('sfx/outro_victory.wav')} volume={0.25} />
        </Sequence>
        <Sequence from={146} durationInFrames={44}>
          <Audio src={staticFile('sfx/outro_comment_pop.wav')} volume={0.32} />
        </Sequence>
        {(() => {
          const outroCue =
            episodeVoicePrefix === null
              ? undefined
              : getVoiceCue(`${episodeVoicePrefix}OUTRO_01`);
          if (!outroCue) return null;
          return (
            <Sequence from={14} durationInFrames={outroCue.durationFrames}>
              <Audio src={staticFile(outroCue.file)} volume={1} />
            </Sequence>
          );
        })()}

        <BrandBackground
          paletteKey="blue"
          watermarkVariant={isP6End ? 'project6' : 'guess_the_word'}
        />

        {/* Rotating Sunburst Rays */}
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            opacity: 0.16,
            pointerEvents: 'none',
          }}
        >
          <svg
            width="2000"
            height="2000"
            viewBox="-1000 -1000 2000 2000"
            style={{ transform: `rotate(${frame * 0.45}deg)` }}
          >
            {Array.from({ length: 18 }).map((_, i) => (
              <polygon
                key={i}
                points="0,0 -44,-980 44,-980"
                fill="#FFE135"
                transform={`rotate(${i * 20})`}
              />
            ))}
          </svg>
        </AbsoluteFill>

        {/* Falling Confetti */}
        {FALLING_CONFETTI.map((c, i) => {
          const y = ((frame * c.speed + c.delay * 4) % 1180) - 50;
          const x = c.x + Math.sin(frame * 0.06 + i) * c.swayAmp;
          const rot = frame * (i % 2 === 0 ? 3.2 : -2.8);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: c.size,
                height: c.size * 0.56,
                borderRadius: 3,
                backgroundColor: c.color,
                transform: `rotate(${rot}deg)`,
                opacity: 0.85,
                pointerEvents: 'none',
                zIndex: 4,
              }}
            />
          );
        })}

        {/* 1. TOP CELEBRATION HEADER + SCORE BADGE */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
            transform: `scale(${headerPop})`,
            zIndex: 20,
          }}
        >
          {isP6End ? (
            <>
              {renderProject6HeaderWord('THANKS FOR', 'ice', 68)}
              {renderProject6HeaderWord('PLAYING!', 'gold', 76)}
            </>
          ) : (
            <>
              {renderGuessWordHeaderWord('THANKS FOR', 'main', 66)}
              {renderGuessWordHeaderWord('PLAYING!', 'gold', 74)}
            </>
          )}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              backgroundColor: '#050E33',
              border: '5px solid #FFD426',
              borderRadius: 999,
              padding: '8px 28px',
              boxShadow: '0 8px 20px rgba(0,0,0,0.42)',
            }}
          >
            <img
              src={staticFile('assets/golden_coin_hd.png')}
              alt=""
              style={{
                width: 62,
                height: 62,
                objectFit: 'contain',
                transform: `translateY(${Math.sin(frame * 0.12) * 4}px) scaleX(${coinScaleX})`,
                filter: 'drop-shadow(0 0 10px rgba(255,212,38,0.75))',
              }}
            />
            <span
              style={{
                fontFamily: isP6End ? PROJECT6_HEADER_FONT : GUESS_WORD_FONT,
                fontSize: 42,
                color: '#FFE135',
                letterSpacing: 1.5,
              }}
            >
              SCORE: ? / {totalQuestions}
            </span>
          </div>
        </div>

        {/* 2. MIDDLE 15s YOUTUBE END SCREEN 3-COLUMN LAYOUT:
               LEFT = PROJECT 1 VIDEO | CENTER = PANDA LOGO | RIGHT = PROJECT 2 VIDEO */}
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 72,
            top: 196,
            height: 540,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 32,
            zIndex: 18,
          }}
        >
          {/* LEFT VIDEO END SCREEN FRAME (Blank 16:9 Slot for YouTube End Screen) */}
          <div
            style={{
              width: 590,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${slotPop})`,
            }}
          >
            <div
              style={{
                width: 590,
                height: 332,
                borderRadius: 28,
                background: 'rgba(7, 18, 51, 0.58)',
                border: '8px solid #FFD426',
                boxShadow:
                  '0 18px 38px rgba(0,0,0,0.52), 0 0 28px rgba(255,212,38,0.45)',
              }}
            />
          </div>

          {/* CENTER: PANDA LOGO + SUBSCRIBE */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 20,
              transform: `scale(${slotPop})`,
            }}
          >
            <div
              style={{
                position: 'relative',
                width: 320,
                height: 320,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg
                width="320"
                height="320"
                viewBox="-160 -160 320 320"
                style={{
                  position: 'absolute',
                  transform: `rotate(${-frame * 1.1}deg)`,
                }}
              >
                <circle
                  cx="0"
                  cy="0"
                  r="146"
                  fill="none"
                  stroke="#FFD426"
                  strokeWidth="7"
                  strokeDasharray="24 14"
                  strokeLinecap="round"
                />
              </svg>
              <div
                style={{
                  width: 266,
                  height: 266,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle, rgba(255,225,53,0.45) 0%, rgba(14,31,92,0.85) 75%)',
                  border: '7px solid #FFFFFF',
                  boxShadow:
                    '0 16px 36px rgba(0,0,0,0.5), 0 0 34px rgba(255,225,53,0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${logoPulse})`,
                }}
              >
                <img
                  src={staticFile('assets/logo.png')}
                  alt="PandaPop Quiz"
                  style={{
                    width: 230,
                    height: 230,
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.45))',
                  }}
                />
              </div>
            </div>

            <div
              style={{
                background: 'linear-gradient(180deg, #FF2A22 0%, #CC100A 100%)',
                border: '5px solid #FFD426',
                borderRadius: 999,
                padding: '12px 36px',
                transform: `scale(${subPulse})`,
                boxShadow:
                  '0 10px 24px rgba(204,16,10,0.5), 0 0 22px rgba(255,212,38,0.45)',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <svg width="42" height="30" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                <path
                  fill="#FFFFFF"
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
                />
              </svg>
              <span
                style={{
                  fontFamily: isP6End ? PROJECT6_HEADER_FONT : GUESS_WORD_FONT,
                  fontSize: 38,
                  color: '#FFFFFF',
                  letterSpacing: 2.2,
                }}
              >
                SUBSCRIBE!
              </span>
            </div>
          </div>

          {/* RIGHT VIDEO END SCREEN FRAME (Blank 16:9 Slot for YouTube End Screen) */}
          <div
            style={{
              width: 590,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${slotPop})`,
            }}
          >
            <div
              style={{
                width: 590,
                height: 332,
                borderRadius: 28,
                background: 'rgba(7, 18, 51, 0.58)',
                border: '8px solid #38BDF8',
                boxShadow:
                  '0 18px 38px rgba(0,0,0,0.52), 0 0 28px rgba(56,189,248,0.45)',
              }}
            />
          </div>
        </div>

        {/* 3. BOTTOM COMMENT YOUR SCORE BAR */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 48,
            width: 1580,
            transform: `translateX(-50%) scale(${commentPop})`,
            backgroundColor: '#FFFFFF',
            border: '7px solid #FFD426',
            borderRadius: 28,
            padding: '16px 36px',
            boxShadow: '0 14px 32px rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 20,
          }}
        >
          <span
            style={{
              fontFamily: isP6End ? PROJECT6_HEADER_FONT : GUESS_WORD_FONT,
              fontSize: isP6End ? 34 : 40,
              color: '#0E1F5C',
              letterSpacing: 1.4,
              whiteSpace: 'nowrap',
            }}
          >
            {isP6End
              ? 'HOW MANY IMPOSTERS DID YOU SPOT? COMMENT BELOW!'
              : 'HOW MANY DID YOU GUESS RIGHT? COMMENT BELOW!'}
          </span>
          <span
            style={{
              fontFamily: "'Fredoka', sans-serif",
              fontWeight: 700,
              fontSize: isP6End ? 27 : 30,
              color: '#DC2626',
              backgroundColor: '#FEF2F2',
              border: '3px solid #FCA5A5',
              borderRadius: 16,
              padding: '8px 22px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {sampleComment.slice(0, typedChars)}
            <span style={{ opacity: cursorBlink ? 1 : 0 }}>|</span>
          </span>
        </div>

        {frame < 28 && (
          <>
            <div
              style={{
                position: 'absolute',
                top: -120,
                bottom: -120,
                left: -220,
                width: '72%',
                background:
                  'linear-gradient(135deg, #071A52 0%, #0E3EB8 75%, #1D6BFF 100%)',
                borderRight: '16px solid #FFE135',
                transform: `skewX(-16deg) translateX(${-shutterOpen}%)`,
                zIndex: 60,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: -120,
                bottom: -120,
                right: -220,
                width: '72%',
                background:
                  'linear-gradient(315deg, #071A52 0%, #0E3EB8 75%, #1D6BFF 100%)',
                borderLeft: '16px solid #FFE135',
                transform: `skewX(-16deg) translateX(${shutterOpen}%)`,
                zIndex: 60,
              }}
            />
          </>
        )}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#071233', opacity: outroFade }}>
      {enableStandaloneMusic && (
        <PandaPopAudioMixer
          outroOnly
          musicSeed={musicSeed}
          excludeTrackIds={excludeTrackIds}
          includeOnlyTrackIds={includeOnlyTrackIds}
          episodeVoicePrefix={episodeVoicePrefix}
        />
      )}

      {/* Celebratory Audio Cues Ducked Under Cloned Voiceover */}
      <Sequence from={4} durationInFrames={228}>
        <Audio src={staticFile('sfx/outro_victory.wav')} volume={0.25} />
      </Sequence>
      <Sequence from={146} durationInFrames={44}>
        <Audio src={staticFile('sfx/outro_comment_pop.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={156} durationInFrames={144}>
        <Audio src={staticFile('sfx/outro_score_chime.wav')} volume={0.30} />
      </Sequence>
      {(() => {
        if (episodeVoicePrefix === null) return null;
        const cue = getVoiceCue(`${episodeVoicePrefix}OUTRO_01`);
        if (!cue) return null;
        return (
          <Sequence from={24} durationInFrames={cue.durationFrames}>
            <Audio src={staticFile(cue.file)} volume={1} />
          </Sequence>
        );
      })()}

      {/* Royal-Blue Brand Background + Drifting Watermark */}
      <BrandBackground paletteKey="blue" watermarkVariant={resolvedWatermark} />

      {/* Rotating Golden Sunburst Rays */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: 0.16,
          pointerEvents: 'none',
        }}
      >
        <svg
          width="2000"
          height="2000"
          viewBox="-1000 -1000 2000 2000"
          style={{ transform: `rotate(${frame * 0.45}deg)` }}
        >
          {Array.from({ length: 18 }).map((_, i) => (
            <polygon
              key={i}
              points="0,0 -44,-980 44,-980"
              fill="#FFE135"
              transform={`rotate(${i * 20})`}
            />
          ))}
        </svg>
      </AbsoluteFill>

      {/* Falling Colorful 2D Confetti Ribbons */}
      {FALLING_CONFETTI.map((c, i) => {
        const y = ((frame * c.speed + c.delay * 4) % 1180) - 50;
        const x = c.x + Math.sin(frame * 0.06 + i) * c.swayAmp;
        const rot = frame * (i % 2 === 0 ? 3.2 : -2.8);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: c.size,
              height: c.size * 0.56,
              borderRadius: 3,
              backgroundColor: c.color,
              transform: `rotate(${rot}deg)`,
              opacity: 0.85,
              pointerEvents: 'none',
              zIndex: 4,
            }}
          />
        );
      })}

      {/* 1. TOP CELEBRATION HEADER */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          transform: `scale(${headerPop})`,
          zIndex: 20,
        }}
      >
        <img
          src={staticFile('assets/logo.png')}
          alt="PandaPop Quiz"
          style={{
            width: 158,
            height: 114,
            objectFit: 'contain',
            filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.42))',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {renderCartoonWord('ALL', '#FFFFFF', 68, '#0E1F5C')}
          {renderCartoonWord(
            `${totalQuestions} QUIZZES`,
            '#FFD426',
            76,
            '#0E1F5C'
          )}
          {renderCartoonWord('COMPLETE!', '#FFFFFF', 68, '#0E1F5C')}
        </div>
      </div>

      {/* 2. CENTER HERO SCOREBOARD & GOLDEN PANDA COIN CARD (No thumbs-up Panda; coin shifted left, larger tier text) */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 148,
          width: 1680,
          height: 556,
          transform: `translateX(-50%) scale(${cardPop})`,
          borderRadius: 42,
          background:
            'linear-gradient(180deg, #10349E 0%, #091E6A 58%, #061347 100%)',
          border: '10px solid #FFD426',
          boxShadow:
            '0 22px 50px rgba(0,0,0,0.52), 0 0 40px rgba(255, 212, 38, 0.38), inset 0 0 32px rgba(46, 139, 255, 0.35)',
          padding: '24px 44px',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          gap: 44,
          overflow: 'hidden',
          zIndex: 15,
        }}
      >
        {/* Glossy Light Sheen Sweep */}
        <div
          style={{
            position: 'absolute',
            top: -80,
            bottom: -80,
            left: `${sheenX}%`,
            width: 220,
            background:
              'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.16) 50%, rgba(255,255,255,0) 100%)',
            transform: 'skewX(-22deg)',
            pointerEvents: 'none',
          }}
        />

        {/* Left Column: Hero Golden Panda Coin Showcase (Halo strictly isolated above the pill label) */}
        <div
          style={{
            flex: '0 0 420px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 360,
              height: 360,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Counter-Rotating Dashed Golden Halo Ring (sized cleanly to the coin box only) */}
            <svg
              width="350"
              height="350"
              viewBox="-175 -175 350 350"
              style={{
                position: 'absolute',
                transform: `rotate(${-frame * 1.1}deg)`,
                pointerEvents: 'none',
              }}
            >
              <circle
                cx="0"
                cy="0"
                r="156"
                fill="none"
                stroke="rgba(255, 225, 53, 0.68)"
                strokeWidth="6"
                strokeDasharray="22 14"
                strokeLinecap="round"
              />
              {Array.from({ length: 8 }).map((_, idx) => {
                const ang = (idx * 45 * Math.PI) / 180;
                return (
                  <circle
                    key={idx}
                    cx={Math.cos(ang) * 156}
                    cy={Math.sin(ang) * 156}
                    r="7"
                    fill="#FFF6B3"
                  />
                );
              })}
            </svg>

            {/* Soft Golden Glow Aura */}
            <div
              style={{
                position: 'absolute',
                width: 280,
                height: 280,
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, rgba(255,225,53,0.52) 0%, rgba(255,180,0,0) 72%)',
              }}
            />

            {/* Official Golden Panda Coin (HD) */}
            <img
              src={staticFile('assets/golden_coin_hd.png')}
              alt="Golden Panda Coin"
              style={{
                width: 300,
                height: 300,
                objectFit: 'contain',
                transform: `translateY(${coinFloatY}px) scale(${coinPop}) scaleX(${coinScaleX})`,
                filter: 'drop-shadow(0 16px 26px rgba(0,0,0,0.55))',
                zIndex: 5,
              }}
            />
          </div>

          {/* 1 Coin = 1 Point Pill Tag (cleanly separated below the coin circle) */}
          <div
            style={{
              padding: '8px 28px',
              borderRadius: 999,
              backgroundColor: 'rgba(255, 212, 38, 0.2)',
              border: '3.5px solid #FFD426',
              fontFamily: "'Fredoka', 'Arial Black', sans-serif",
              fontWeight: 700,
              fontSize: 25,
              letterSpacing: 1.5,
              color: '#FFE66D',
              boxShadow: '0 6px 14px rgba(0,0,0,0.35)',
              zIndex: 6,
            }}
          >
            1 GOLDEN COIN = 1 POINT
          </div>
        </div>

        {/* Right Column (Shifted Left with wider room): Score Counter out of 60 + Larger Rank Badges */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 18,
            zIndex: 5,
          }}
        >
          <div
            style={{
              fontFamily: HEADER_FONT,
              fontSize: 46,
              color: '#FFFFFF',
              letterSpacing: 1.5,
              WebkitTextStroke: '7px #071442',
              paintOrder: 'stroke fill',
              textShadow: '0 4px 0 rgba(0,0,0,0.38)',
            }}
          >
            WHAT IS YOUR FINAL SCORE?
          </div>

          {/* Big Glowing ? / 60 Golden Points Counter */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#050E33',
              border: '6px solid #FFD426',
              borderRadius: 28,
              padding: '12px 36px',
              boxShadow:
                'inset 0 6px 16px rgba(0,0,0,0.65), 0 8px 20px rgba(0,0,0,0.35)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 16,
                transform: `scale(${0.92 + 0.08 * questionPop})`,
              }}
            >
              <span
                style={{
                  fontFamily: HEADER_FONT,
                  fontSize: 108,
                  lineHeight: 1,
                  color: '#FFD426',
                  WebkitTextStroke: '8px #0E1F5C',
                  paintOrder: 'stroke fill',
                  textShadow: '0 0 24px rgba(255, 212, 38, 0.55)',
                }}
              >
                {showQuestionScore
                  ? '?'
                  : String(rollValue).padStart(2, '0')}
              </span>
              <span
                style={{
                  fontFamily: HEADER_FONT,
                  fontSize: 74,
                  lineHeight: 1,
                  color: '#FFFFFF',
                  WebkitTextStroke: '6px #0E1F5C',
                  paintOrder: 'stroke fill',
                }}
              >
                / {totalQuestions}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                backgroundColor: 'rgba(255, 212, 38, 0.16)',
                border: '3px solid rgba(255, 212, 38, 0.65)',
                borderRadius: 20,
                padding: '10px 24px',
              }}
            >
              <img
                src={staticFile('assets/golden_coin.png')}
                alt=""
                style={{ width: 68, height: 68, objectFit: 'contain' }}
              />
              <div
                style={{
                  fontFamily: HEADER_FONT,
                  fontSize: 36,
                  color: '#FFE135',
                  letterSpacing: 1.2,
                }}
              >
                POINTS
              </div>
            </div>
          </div>

          {/* 4 Fun Score Rank Tiers (2x2 Grid, enlarged text) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 16,
              marginTop: 4,
            }}
          >
            {SCORE_TIERS.map((tier, idx) => {
              const tierSpring = spring({
                frame: Math.max(0, frame - (70 + idx * 12)),
                fps,
                config: { damping: 12, stiffness: 195 },
              });
              return (
                <div
                  key={tier.range}
                  style={{
                    backgroundColor: tier.bg,
                    border: `4px solid ${tier.color}`,
                    borderRadius: 20,
                    padding: '14px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transform: `scale(${tierSpring})`,
                    boxShadow: '0 6px 14px rgba(0,0,0,0.32)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Fredoka', 'Arial Black', sans-serif",
                      fontWeight: 700,
                      fontSize: 31,
                      color: '#FFFFFF',
                    }}
                  >
                    {tier.range}
                  </span>
                  <span
                    style={{
                      fontFamily: HEADER_FONT,
                      fontSize: 32,
                      color: tier.color,
                      letterSpacing: 1.2,
                      WebkitTextStroke: '3px rgba(0,0,0,0.45)',
                      paintOrder: 'stroke fill',
                    }}
                  >
                    {tier.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. BOTTOM COMMENT BOX CALL-TO-ACTION + ANIMATED SUBSCRIBE PILL (Lowered cleanly) */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 786,
          width: 1680,
          height: 266,
          transform: `translateX(-50%) translateY(${(1 - commentPop) * 90}px) scale(${0.85 + 0.15 * commentPop})`,
          opacity: Math.min(1, commentPop * 1.4),
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          zIndex: 20,
        }}
      >
        {/* Solid White & Gold YouTube Comment Box Prompt Card */}
        <div
          style={{
            width: '100%',
            backgroundColor: '#FFFFFF',
            border: '8px solid #FFD426',
            borderRadius: 32,
            padding: '18px 34px',
            boxSizing: 'border-box',
            boxShadow: '0 16px 36px rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 26,
          }}
        >
          {/* Left Animated Speech Bubble + Golden Coin Icon */}
          <div
            style={{
              position: 'relative',
              width: 108,
              height: 96,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `translateY(${arrowBounce * 0.5}px)`,
            }}
          >
            <svg width="92" height="86" viewBox="0 0 92 86">
              <path
                d="M12 10 H80 A10 10 0 0 1 90 20 V54 A10 10 0 0 1 80 64 H36 L16 80 V64 H12 A10 10 0 0 1 2 54 V20 A10 10 0 0 1 12 10 Z"
                fill="#0E47D8"
                stroke="#091B57"
                strokeWidth="5"
                strokeLinejoin="round"
              />
              <circle cx="29" cy="37" r="6" fill="#FFD426" />
              <circle cx="46" cy="37" r="6" fill="#FFD426" />
              <circle cx="63" cy="37" r="6" fill="#FFD426" />
            </svg>
            <img
              src={staticFile('assets/golden_coin.png')}
              alt=""
              style={{
                position: 'absolute',
                right: -6,
                bottom: -4,
                width: 52,
                height: 52,
                objectFit: 'contain',
              }}
            />
          </div>

          {/* Center Comment Prompt + Live Typing Input Bar */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontFamily: HEADER_FONT,
                fontSize: 38,
                color: '#0E1F5C',
                letterSpacing: 1.2,
              }}
            >
              <span>TELL US YOUR GOLDEN COIN SCORE IN THE COMMENTS!</span>
              <span
                style={{
                  display: 'inline-block',
                  transform: `translateY(${arrowBounce}px)`,
                  color: '#E62117',
                }}
              >
                ▼
              </span>
            </div>

            {/* Simulated Comment Input Box */}
            <div
              style={{
                backgroundColor: '#EEF3FF',
                border: '3px solid #B7C8F5',
                borderRadius: 18,
                padding: '10px 22px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <img
                src={staticFile('assets/panda_head.png')}
                alt=""
                style={{ width: 46, height: 34, objectFit: 'contain' }}
              />
              <span
                style={{
                  fontFamily: "'Fredoka', 'Arial Black', sans-serif",
                  fontWeight: 700,
                  fontSize: 28,
                  color: '#1A2D6D',
                }}
              >
                {sampleComment.slice(0, typedChars)}
                <span
                  style={{
                    opacity: cursorBlink ? 1 : 0,
                    color: '#0E47D8',
                    marginLeft: 2,
                  }}
                >
                  |
                </span>
              </span>
            </div>
          </div>

          {/* Right Animated Like & Subscribe Reminder Pill */}
          <div
            style={{
              position: 'relative',
              flexShrink: 0,
              background:
                'linear-gradient(180deg, #FF2A22 0%, #CC100A 100%)',
              border: '5px solid #FFD426',
              borderRadius: 24,
              padding: '18px 30px',
              boxShadow:
                '0 10px 24px rgba(204,16,10,0.45), 0 0 22px rgba(255,212,38,0.45)',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              overflow: 'hidden',
              transform: `scale(${subBtnEnter * subBeat}) rotate(${subTilt}deg)`,
            }}
          >
            {/* Specular Light Sheen Sweep */}
            <div
              style={{
                position: 'absolute',
                top: -20,
                bottom: -20,
                left: `${subSheenX}%`,
                width: 65,
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.42) 50%, rgba(255,255,255,0) 100%)',
                transform: 'skewX(-22deg)',
                pointerEvents: 'none',
              }}
            />

            {/* Animated Play Icon */}
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                backgroundColor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(0,0,0,0.28)',
              }}
            >
              <svg width="26" height="26" viewBox="0 0 26 26">
                <polygon points="7,4 22,13 7,22" fill="#E61E19" />
              </svg>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 2,
              }}
            >
              <span
                style={{
                  fontFamily: HEADER_FONT,
                  fontSize: 32,
                  color: '#FFFFFF',
                  letterSpacing: 1.5,
                }}
              >
                SUBSCRIBE
              </span>
              <span
                style={{
                  fontFamily: "'Fredoka', 'Arial Black', sans-serif",
                  fontWeight: 700,
                  fontSize: 20,
                  color: '#FFE66D',
                  letterSpacing: 1,
                }}
              >
                & LIKE FOR MORE!
              </span>
            </div>
          </div>
        </div>

        {/* Tagline Footer */}
        <div
          style={{
            fontFamily: "'Fredoka', 'Arial Black', sans-serif",
            fontWeight: 700,
            fontSize: 24,
            letterSpacing: 2.5,
            color: '#FFE66D',
            textShadow: '0 3px 8px rgba(0,0,0,0.55)',
          }}
        >
          PANDAPOP QUIZ • THINK FAST. PLAY SMART.
        </div>
      </div>

      {/* Dual Angled Royal-Blue & Gold Arcade Shutters Opening (frames 0..27) */}
      {frame < 28 && (
        <>
          <div
            style={{
              position: 'absolute',
              top: -120,
              bottom: -120,
              left: -220,
              width: '72%',
              background:
                'linear-gradient(135deg, #071A52 0%, #0E3EB8 75%, #1D6BFF 100%)',
              borderRight: '16px solid #FFE135',
              boxShadow: '16px 0 40px rgba(0,0,0,0.55)',
              transform: `skewX(-16deg) translateX(${-shutterOpen}%)`,
              zIndex: 60,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: -120,
              bottom: -120,
              right: -220,
              width: '72%',
              background:
                'linear-gradient(315deg, #071A52 0%, #0E3EB8 75%, #1D6BFF 100%)',
              borderLeft: '16px solid #FFE135',
              boxShadow: '-16px 0 40px rgba(0,0,0,0.55)',
              transform: `skewX(-16deg) translateX(${shutterOpen}%)`,
              zIndex: 60,
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
