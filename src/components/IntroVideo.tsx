import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  getStaticFiles,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { getVoiceCue } from '../data/voiceover';
import { PandaPopAudioMixer } from '../audio/AudioMixer';
import {
  BRAND_PALETTES,
  EpisodeTheme,
  PaletteKey,
  PuzzlePiecesBonusItem,
  WatermarkVariant,
} from '../types';
import { BONUS_QUIZZES_BY_ID } from '../data/quizzes60';
import { BrandBackground, WatermarkTextureLayer } from './BrandBackground';
import { buildJigsawPath, NumberCircleBadge } from './bonus/bonusShared';
import {
  GuessWordSerialBadge,
  PROJECT6_HEADER_FONT,
  Project6NumberHighlightBox,
  Project6SerialBadge,
  renderCartoonWord,
  renderGuessWordHeaderWord,
  renderProject6HeaderWord,
  renderSuperheroThemedWord,
  SuperheroSerialBadge,
} from './QuizChrome';

export const INTRO_2D_ASSETS = {
  thinkingIcon: 'assets/intro/icon_thinking_panda.png',
  alarmClock: 'assets/intro/icon_alarm_clock.png',
  partyPopper: 'assets/intro/icon_party_popper.png',
} as const;

export type PandaPopIntroProps = {
  totalQuestions?: number;
  secondsPerQuiz?: number;
  theme?: EpisodeTheme;
  episodeVoicePrefix?: string | null;
  enableStandaloneMusic?: boolean;
  musicSeed?: number;
};

function useAvailableAssets(): Set<string> {
  return useMemo(() => {
    try {
      const files = getStaticFiles();
      return new Set(
        files.map((f) => f.name.replace(/^\/+/, '').replace(/\\/g, '/'))
      );
    } catch {
      return new Set<string>();
    }
  }, []);
}

/* -------------------------------------------------------------------------- */
/* Built-in 2D Vector Icons for Rules Board                                 */
/* -------------------------------------------------------------------------- */

const FallbackAlarmClock: React.FC<{ wiggleDeg: number }> = ({ wiggleDeg }) => (
  <svg
    width="126"
    height="126"
    viewBox="-70 -70 140 140"
    style={{
      transform: `rotate(${wiggleDeg}deg)`,
      filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.35))',
    }}
  >
    {/* Ringing sound waves */}
    <path
      d="M-54 -44 A 24 24 0 0 1 -34 -62"
      fill="none"
      stroke="#FFE135"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M54 -44 A 24 24 0 0 0 34 -62"
      fill="none"
      stroke="#FFE135"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Twin bells */}
    <path
      d="M-46 -30 A 18 18 0 0 1 -18 -48 Z"
      fill="#FFD426"
      stroke="#0E1F5C"
      strokeWidth="6"
    />
    <path
      d="M46 -30 A 18 18 0 0 0 18 -48 Z"
      fill="#FFD426"
      stroke="#0E1F5C"
      strokeWidth="6"
    />
    {/* Legs */}
    <line
      x1="-28"
      y1="38"
      x2="-40"
      y2="54"
      stroke="#0E1F5C"
      strokeWidth="9"
      strokeLinecap="round"
    />
    <line
      x1="28"
      y1="38"
      x2="40"
      y2="54"
      stroke="#0E1F5C"
      strokeWidth="9"
      strokeLinecap="round"
    />
    {/* Clock body */}
    <circle
      cx="0"
      cy="4"
      r="44"
      fill="#FF2E54"
      stroke="#0E1F5C"
      strokeWidth="7"
    />
    <circle
      cx="0"
      cy="4"
      r="33"
      fill="#FFFFFF"
      stroke="#0E1F5C"
      strokeWidth="4"
    />
    {/* Hands */}
    <line
      x1="0"
      y1="4"
      x2="0"
      y2="-18"
      stroke="#0E1F5C"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <line
      x1="0"
      y1="4"
      x2="15"
      y2="12"
      stroke="#FF2E54"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <circle cx="0" cy="4" r="5" fill="#0E1F5C" />
  </svg>
);

const FallbackPartyPopper: React.FC<{ flipped?: boolean }> = ({
  flipped = false,
}) => (
  <svg
    width="124"
    height="124"
    viewBox="0 0 120 120"
    style={{
      transform: flipped ? 'scaleX(-1)' : undefined,
      filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.35))',
    }}
  >
    {/* Golden Cone */}
    <polygon
      points="16,104 48,36 84,72"
      fill="#FFD426"
      stroke="#0E1F5C"
      strokeWidth="6"
      strokeLinejoin="round"
    />
    {/* Stripes */}
    <line
      x1="31"
      y1="74"
      x2="64"
      y2="54"
      stroke="#FF3B5C"
      strokeWidth="7"
      strokeLinecap="round"
    />
    <line
      x1="24"
      y1="90"
      x2="48"
      y2="78"
      stroke="#197BFF"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <ellipse
      cx="66"
      cy="54"
      rx="11"
      ry="24"
      transform="rotate(-45 66 54)"
      fill="#D98A00"
      stroke="#0E1F5C"
      strokeWidth="5"
    />
    {/* Confetti Streamers */}
    <path
      d="M74 36 Q 92 14, 108 22"
      fill="none"
      stroke="#38F2FF"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M84 52 Q 104 46, 112 62"
      fill="none"
      stroke="#FF4AE2"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <circle cx="94" cy="14" r="6" fill="#FFE135" />
    <circle cx="106" cy="40" r="5" fill="#5CFF54" />
  </svg>
);

/* -------------------------------------------------------------------------- */
/* White Paint / Liquid Wave Transition Overlay                               */
/* -------------------------------------------------------------------------- */

const WhiteLiquidWipe: React.FC<{ progress: number }> = ({ progress }) => {
  if (progress <= 0 || progress >= 1) return null;
  // 0 -> 0.5 covers screen; 0.5 -> 1.0 uncovers next scene
  const enterY = interpolate(progress, [0, 0.48], [115, -8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const exitY = interpolate(progress, [0.52, 1], [-8, -125], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const translatePct = progress <= 0.5 ? enterY : exitY;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 90 }}>
      <svg
        width="1920"
        height="1480"
        viewBox="0 0 1920 1480"
        style={{
          position: 'absolute',
          left: 0,
          top: -200,
          transform: `translateY(${translatePct}%)`,
        }}
      >
        <path
          d="M0,160 C240,30 420,260 680,120 C940,-20 1160,240 1440,100 C1680,-10 1820,190 1920,110 L1920,1360 C1720,1470 1500,1270 1240,1390 C980,1500 720,1280 440,1410 C220,1500 90,1330 0,1390 Z"
          fill="#FFFFFF"
        />
      </svg>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 1 (0.0s - 10.0s = 600 frames): Saved Intro Video (Watermark Removed) */
/* -------------------------------------------------------------------------- */

const Scene1SavedIntroVideo: React.FC<{
  playbackRate?: number;
  fadeStart?: number;
  totalFrames?: number;
}> = ({ playbackRate = 1, fadeStart = 584, totalFrames = 600 }) => {
  const frame = useCurrentFrame();
  // Smooth subtle push-in and clean fade transition into Scene 2
  const fadeOut = interpolate(frame, [fadeStart, totalFrames], [1, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#050816',
        opacity: fadeOut,
        overflow: 'hidden',
      }}
    >
      <OffthreadVideo
        src={staticFile('assets/intro/intro_clip.mp4')}
        playbackRate={playbackRate}
        volume={0.18}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 2 (10.0s - 15.5s = 330 frames): Fast 4-Card Gameplay Preview Montage */

const MiniPreviewChrome: React.FC<{
  serial: string;
  palette: PaletteKey;
  prefix: string;
  highlight: string;
  suffix?: string;
  progress: number;
  isSuperhero?: boolean;
  isGuessTheWord?: boolean;
  isProject6?: boolean;
  children: React.ReactNode;
}> = ({
  serial,
  palette,
  prefix,
  highlight,
  suffix = '',
  progress,
  isSuperhero = false,
  isGuessTheWord = false,
  isProject6 = false,
  children,
}) => {
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <BrandBackground
        paletteKey={palette}
        watermarkVariant={
          isProject6
            ? 'project6'
            : isGuessTheWord
            ? 'guess_the_word'
            : isSuperhero
            ? 'superhero'
            : 'panda'
        }
      />
      {/* Top Badge */}
      <div
        style={{
          position: 'absolute',
          left: 44,
          top: 8,
          width: 196,
          height: 130,
          zIndex: 20,
        }}
      >
        {isProject6 ? (
          <Project6SerialBadge serialText={serial} difficulty="easy" />
        ) : isGuessTheWord ? (
          <GuessWordSerialBadge serialText={serial} />
        ) : isSuperhero ? (
          <SuperheroSerialBadge serialText={serial} />
        ) : (
          <>
            <img
              src={staticFile('assets/serial_badge.png')}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
            <div
              style={{
                position: 'absolute',
                left: '50.4%',
                top: '47.7%',
                transform: 'translate(-50%, -50%)',
                fontFamily: 'Arial Black, Impact, sans-serif',
                fontWeight: 900,
                fontSize: 50,
                color: '#FFD426',
                WebkitTextStroke: '4px #0E1F5C',
                paintOrder: 'stroke fill',
              }}
            >
              {serial}
            </div>
          </>
        )}
      </div>

      {/* Top Prompt */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: isProject6 ? 34 : isGuessTheWord ? 52 : 38,
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: isProject6 ? 24 : isGuessTheWord ? 28 : 16,
          whiteSpace: 'nowrap',
          zIndex: 20,
        }}
      >
        {isProject6 ? (
          <>
            {prefix.trim().endsWith(' 4') ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 18 }}>
                {renderProject6HeaderWord(prefix.trim().slice(0, -2), 'ice', 72)}
                <Project6NumberHighlightBox numText="4" fontSize={72} />
              </span>
            ) : (
              renderProject6HeaderWord(prefix, 'ice', 72)
            )}
            {renderProject6HeaderWord(highlight, 'gold', 80)}
            {suffix ? renderProject6HeaderWord(suffix, 'ice', 72) : null}
          </>
        ) : isGuessTheWord ? (
          <>
            {renderGuessWordHeaderWord(prefix, 'main', 70)}
            {renderGuessWordHeaderWord(highlight, 'gold', 78)}
            {suffix ? renderGuessWordHeaderWord(suffix, 'main', 70) : null}
          </>
        ) : isSuperhero ? (
          <>
            {renderSuperheroThemedWord(prefix, 'hero', 56)}
            {renderSuperheroThemedWord(highlight, 'power', 62)}
            {suffix ? renderSuperheroThemedWord(suffix, 'hero', 56) : null}
          </>
        ) : (
          <>
            {renderCartoonWord(prefix, '#FFFFFF', 56)}
            {renderCartoonWord(highlight, '#FFE135', 62)}
            {suffix ? renderCartoonWord(suffix, '#FFFFFF', 56) : null}
          </>
        )}
      </div>

      {/* Top-Right Logo */}
      <img
        src={staticFile('assets/logo.png')}
        alt=""
        style={{
          position: 'absolute',
          right: 42,
          top: 6,
          width: 180,
          height: 132,
          objectFit: 'contain',
          zIndex: 20,
        }}
      />

      {children}

      {/* Bottom Mini Timer Bar Preview */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 966,
          width: 1620,
          height: 68,
          transform: 'translateX(-50%)',
          borderRadius: 999,
          background: isProject6
            ? 'linear-gradient(180deg, #6366F1 0%, #312E81 55%, #1E1B4B 100%)'
            : isGuessTheWord
            ? 'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 65%, #94A3B8 100%)'
            : isSuperhero
            ? 'linear-gradient(180deg, #3B82F6 0%, #1D4ED8 55%, #0A1B66 100%)'
            : 'linear-gradient(180deg, #1E78FF 0%, #0A3EC2 55%, #062580 100%)',
          padding: 6,
          boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 999,
            background: isProject6
              ? 'linear-gradient(90deg, #0D0924 0%, #1C1147 52%, #0A193A 100%)'
              : isGuessTheWord
              ? 'linear-gradient(90deg, #1E3A8A 0%, #312E81 55%, #4C1D95 100%)'
              : isSuperhero
              ? '#070E2E'
              : '#111842',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {isProject6 &&
            Array.from({ length: 16 }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: `${4 + idx * 6.1}%`,
                  top: idx % 2 === 0 ? 14 : 30,
                  width: idx % 3 === 0 ? 10 : 7,
                  height: idx % 3 === 0 ? 10 : 7,
                  borderRadius: '50%',
                  backgroundColor: idx % 2 === 0 ? '#FFE047' : '#38BDF8',
                  opacity: 0.45,
                }}
              />
            ))}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              width:
                isProject6 || isSuperhero || isGuessTheWord
                  ? `${(1 - progress) * 72}%`
                  : `${28 + progress * 46}%`,
              height: '100%',
              borderRadius: 999,
              background: isProject6
                ? 'linear-gradient(90deg, #10B981 0%, #06B6D4 35%, #8B5CF6 70%, #EC4899 100%)'
                : isGuessTheWord
                ? 'linear-gradient(90deg, #00D2FF 0%, #3A7BD5 52%, #FFD426 100%)'
                : isSuperhero
                ? 'linear-gradient(270deg, #00F5D4 0%, #00BBF9 36%, #7B2CBF 72%, #FFBE0B 100%)'
                : 'linear-gradient(90deg, #5B2EFF 0%, #9D4EDD 45%, #FF4FA3 78%, #FFB703 100%)',
            }}
          />
        </div>
        <img
          src={staticFile(
            isProject6
              ? 'project6/timer_sunflower.png'
              : isGuessTheWord
              ? 'gtw_ep1/clues/025-rocket.png'
              : isSuperhero
              ? 'project3/heroes/cap_shield_main.png'
              : 'assets/panda_head.png'
          )}
          alt=""
          style={{
            position: 'absolute',
            left:
              isProject6 || isSuperhero || isGuessTheWord
                ? `${(1 - progress) * 72}%`
                : `${28 + progress * 44}%`,
            top: '50%',
            width: isProject6 ? 88 : isGuessTheWord ? 88 : isSuperhero ? 92 : 122,
            height: isProject6 ? 88 : undefined,
            objectFit: isProject6 ? 'contain' : undefined,
            filter: isProject6 ? 'drop-shadow(0 6px 12px rgba(0,0,0,0.45))' : undefined,
            transform: isGuessTheWord
              ? 'translate(-50%, -50%) rotate(-135deg)'
              : 'translate(-50%, -50%)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const Scene2GameplayMontage: React.FC<{
  theme?: EpisodeTheme;
  cardDuration?: number;
}> = ({ theme = 'animals', cardDuration = 82 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isFood = theme === 'food';
  const isSuperhero = theme === 'superhero';
  const isGtw = theme === 'guess_the_word';
  const isP6 = theme === 'project6';

  // 4 cards across montage
  const cardIndex = Math.min(3, Math.floor(frame / cardDuration));
  const local = frame - cardIndex * cardDuration;

  const popScale = spring({
    frame: local,
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  const cardZoom = interpolate(local, [0, cardDuration], [0.95, 1.03], {
    extrapolateRight: 'clamp',
  });
  const progress = interpolate(local, [0, cardDuration], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0B132B', overflow: 'hidden' }}>
      {[0, cardDuration, cardDuration * 2, cardDuration * 3].map((f, idx) => (
        <Sequence key={idx} from={f} durationInFrames={30}>
          <Audio src={staticFile('sfx/whoosh.wav')} volume={0.28} />
        </Sequence>
      ))}

      <AbsoluteFill
        style={{
          transform: `scale(${(0.9 + 0.1 * popScale) * cardZoom})`,
        }}
      >
        {isGtw && cardIndex === 0 && (
          <MiniPreviewChrome
            serial="01"
            palette="sky"
            prefix="GUESS THE"
            highlight="WORD"
            progress={progress}
            isGuessTheWord
          >
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: 530,
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 48,
              }}
            >
              <img
                src={staticFile('gtw_ep1/clues/sun.png')}
                alt=""
                style={{
                  width: 470,
                  height: 470,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 0 5px #FFFFFF) drop-shadow(0 12px 22px rgba(0,0,0,0.35))',
                }}
              />
              {renderGuessWordHeaderWord('+', 'gold', 158)}
              <img
                src={staticFile('gtw_ep1/clues/flower.png')}
                alt=""
                style={{
                  width: 470,
                  height: 470,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 0 5px #FFFFFF) drop-shadow(0 12px 22px rgba(0,0,0,0.35))',
                }}
              />
            </div>
          </MiniPreviewChrome>
        )}

        {isGtw && cardIndex === 1 && (
          <MiniPreviewChrome
            serial="03"
            palette="orange"
            prefix="GUESS THE"
            highlight="WORD"
            progress={progress}
            isGuessTheWord
          >
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: 530,
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 48,
              }}
            >
              <img
                src={staticFile('gtw_ep1/clues/flame.png')}
                alt=""
                style={{
                  width: 470,
                  height: 470,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 0 5px #FFFFFF) drop-shadow(0 12px 22px rgba(0,0,0,0.35))',
                }}
              />
              {renderGuessWordHeaderWord('+', 'gold', 158)}
              <img
                src={staticFile('gtw_ep1/clues/dog.png')}
                alt=""
                style={{
                  width: 470,
                  height: 470,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 0 5px #FFFFFF) drop-shadow(0 12px 22px rgba(0,0,0,0.35))',
                }}
              />
            </div>
          </MiniPreviewChrome>
        )}

        {isGtw && cardIndex === 2 && (
          <MiniPreviewChrome
            serial="05"
            palette="green"
            prefix="SHUFFLE"
            highlight="THE BOX"
            progress={progress}
            isGuessTheWord
          >
            <div
              style={{
                position: 'absolute',
                left: 77,
                top: 152,
                width: 1766,
                height: 760,
                borderRadius: 34,
                border: '12px solid #FFFFFF',
                overflow: 'hidden',
                boxShadow: '0 14px 32px rgba(0,0,0,0.34)',
              }}
            >
              <img
                src={staticFile('gtw_ep1/bonus/project4_bg.png')}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <img
                src={staticFile('gtw_ep1/clues/dog.png')}
                alt=""
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 76 - Math.sin(local * 0.15) * 22,
                  width: 240,
                  transform: 'translateX(-50%)',
                  filter: 'drop-shadow(0 0 8px #FFFFFF) drop-shadow(0 10px 18px rgba(0,0,0,0.35))',
                }}
              />
              {[0, 1, 2].map((b) => (
                <img
                  key={b}
                  src={staticFile('gtw_ep1/bonus/project4_box_blue.png')}
                  alt=""
                  style={{
                    position: 'absolute',
                    left: 250 + b * 485,
                    bottom: 24,
                    width: 310,
                    height: 310,
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.35))',
                  }}
                />
              ))}
            </div>
          </MiniPreviewChrome>
        )}

        {isGtw && cardIndex === 3 && (
          <MiniPreviewChrome
            serial="20"
            palette="purple"
            prefix="MEMORY"
            highlight="CHECK!"
            progress={progress}
            isGuessTheWord
          >
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: 522,
                width: 1560,
                height: 748,
                transform: 'translate(-50%, -50%)',
                backgroundColor: '#FFFFFF',
                border: '12px solid #BFC5D0',
                borderRadius: 36,
                padding: '22px 32px',
                boxSizing: 'border-box',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gridTemplateRows: 'repeat(3, 1fr)',
                gap: 18,
              }}
            >
              {Array.from({ length: 12 }).map((_, idx) => {
                const icons = [
                  'gtw_ep1/clues/apple.png',
                  'gtw_ep1/clues/007-strawberry.png',
                  'gtw_ep1/clues/016-corn.png',
                  'gtw_ep1/clues/apple.png',
                  'gtw_ep1/clues/017-donut.png',
                  'gtw_ep1/clues/muskmelon.png',
                  'gtw_ep1/clues/apple.png',
                  'gtw_ep1/clues/007-strawberry.png',
                  'gtw_ep1/clues/017-donut.png',
                  'gtw_ep1/clues/apple.png',
                  'gtw_ep1/clues/016-corn.png',
                  'gtw_ep1/clues/muskmelon.png',
                ];
                return (
                  <div
                    key={idx}
                    style={{
                      borderRadius: 22,
                      backgroundColor: '#F8FAFC',
                      border: '4px solid #E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={staticFile(icons[idx])}
                      alt=""
                      style={{ width: 126, height: 126, objectFit: 'contain' }}
                    />
                  </div>
                );
              })}
            </div>
          </MiniPreviewChrome>
        )}

        {isP6 && cardIndex === 0 && (
          <MiniPreviewChrome
            serial="01"
            palette="sky"
            prefix="SPOT 4"
            highlight="IMPOSTERS"
            progress={progress}
            isProject6
          >
            <div
              style={{
                position: 'absolute',
                left: 76.7,
                top: 148,
                width: 1766.6,
                height: 765,
                backgroundColor: '#FFFFFF',
                border: '12px solid #BFC5D0',
                borderRadius: 34,
                padding: '18px 26px',
                boxSizing: 'border-box',
                display: 'grid',
                gridTemplateColumns: 'repeat(12, 1fr)',
                gridTemplateRows: 'repeat(5, 1fr)',
                alignItems: 'center',
                justifyItems: 'center',
              }}
            >
              {Array.from({ length: 60 }).map((_, idx) => {
                const impMap: Record<number, string> = {
                  8: 'project6/imposters/01_pufferfish_imp1.png',
                  21: 'project6/imposters/01_pufferfish_imp2.png',
                  38: 'project6/imposters/01_pufferfish_imp3.png',
                  54: 'project6/imposters/01_pufferfish_imp4.png',
                };
                const src =
                  impMap[idx] ?? 'project6/imposters/01_pufferfish_main.png';
                return (
                  <img
                    key={idx}
                    src={staticFile(src)}
                    alt=""
                    style={{ width: 118, height: 118, objectFit: 'contain' }}
                  />
                );
              })}
            </div>
          </MiniPreviewChrome>
        )}

        {isP6 && cardIndex === 1 && (
          <MiniPreviewChrome
            serial="12"
            palette="purple"
            prefix="WHAT IS"
            highlight="ZOOMED IN?"
            progress={progress}
            isProject6
          >
            <img
              src={staticFile('project6/bonus/zoom_in/zoom_01_strawberry_clue.png')}
              alt=""
              style={{
                position: 'absolute',
                left: 140,
                top: 185,
                width: 650,
                height: 625,
                objectFit: 'contain',
                filter: 'drop-shadow(0 18px 28px rgba(0,0,0,0.42))',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 1040,
                top: 205,
                width: 620,
                height: 635,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 26,
              }}
            >
              {['APPLE', 'STRAWBERRY', 'DONUT', 'BURGER'].map((lbl, idx) => (
                <div
                  key={lbl}
                  style={{
                    height: 124,
                    borderRadius: 30,
                    backgroundColor: '#FFFFFF',
                    border: '6px solid #E4E9F2',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 28,
                    padding: '0 32px',
                    boxShadow: '0 12px 24px rgba(0,0,0,0.24)',
                  }}
                >
                  <NumberCircleBadge num={idx + 1} size={72} state="default" />
                  <span
                    style={{
                      fontFamily: PROJECT6_HEADER_FONT,
                      fontSize: 48,
                      color: '#0E1F5C',
                    }}
                  >
                    {lbl}
                  </span>
                </div>
              ))}
            </div>
          </MiniPreviewChrome>
        )}

        {isP6 && cardIndex === 2 && (
          <MiniPreviewChrome
            serial="04"
            palette="green"
            prefix="SHUFFLE"
            highlight="THE BOX"
            progress={progress}
            isProject6
          >
            <div
              style={{
                position: 'absolute',
                left: 77,
                top: 152,
                width: 1766,
                height: 760,
                borderRadius: 34,
                border: '12px solid #FFFFFF',
                overflow: 'hidden',
                boxShadow: '0 14px 32px rgba(0,0,0,0.34)',
              }}
            >
              <img
                src={staticFile('project6/bonus/shuffle/shuffle_bg.jpg')}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <img
                src={staticFile('project6/bonus/shuffle/char_crown.png')}
                alt=""
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 76 - Math.sin(local * 0.15) * 22,
                  width: 240,
                  transform: 'translateX(-50%)',
                  filter: 'drop-shadow(0 0 8px #FFFFFF) drop-shadow(0 10px 18px rgba(0,0,0,0.35))',
                }}
              />
              {[0, 1, 2].map((b) => (
                <img
                  key={b}
                  src={staticFile('project6/bonus/shuffle/box_1.png')}
                  alt=""
                  style={{
                    position: 'absolute',
                    left: 250 + b * 485,
                    bottom: 24,
                    width: 310,
                    height: 310,
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.35))',
                  }}
                />
              ))}
            </div>
          </MiniPreviewChrome>
        )}

        {isP6 && cardIndex === 3 && (
          <MiniPreviewChrome
            serial="20"
            palette="orange"
            prefix="MEMORIZE"
            highlight="THE BOARD!"
            progress={progress}
            isProject6
          >
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: 522,
                width: 1560,
                height: 748,
                transform: 'translate(-50%, -50%)',
                backgroundColor: '#FFFFFF',
                border: '12px solid #BFC5D0',
                borderRadius: 36,
                padding: '22px 32px',
                boxSizing: 'border-box',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gridTemplateRows: 'repeat(3, 1fr)',
                gap: 18,
              }}
            >
              {[
                'project6/emojis/01_clownfish.png',
                'project6/emojis/02_blue_tang.png',
                'project6/emojis/09_frog.png',
                'project6/emojis/01_clownfish.png',
                'project6/emojis/10_owl.png',
                'project6/emojis/06_pig.png',
                'project6/emojis/01_clownfish.png',
                'project6/emojis/02_blue_tang.png',
                'project6/emojis/10_owl.png',
                'project6/emojis/01_clownfish.png',
                'project6/emojis/09_frog.png',
                'project6/emojis/06_pig.png',
              ].map((src, idx) => (
                <div
                  key={idx}
                  style={{
                    borderRadius: 22,
                    backgroundColor: '#F8FAFC',
                    border: '4px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={staticFile(src)}
                    alt=""
                    style={{ width: 126, height: 126, objectFit: 'contain' }}
                  />
                </div>
              ))}
            </div>
          </MiniPreviewChrome>
        )}

        {!isGtw && !isP6 && cardIndex === 0 && isSuperhero && (() => {
          const pQuiz = BONUS_QUIZZES_BY_ID[20] as PuzzlePiecesBonusItem;
          const sceneW = 900;
          const sceneH = 620;
          const resolvedImg = staticFile('project3/bonus/puzzle/puzzle_1.jpg');
          return (
            <MiniPreviewChrome
              serial="16"
              palette="crimson"
              prefix="FIND THE"
              highlight="CORRECT"
              suffix="PIECES"
              progress={progress}
              isSuperhero
            >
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
                  boxShadow: '0 16px 38px rgba(0,0,0,0.36)',
                }}
              >
                <svg viewBox={`0 0 ${sceneW} ${sceneH}`} width="100%" height="100%">
                  <image
                    href={resolvedImg}
                    width={sceneW}
                    height={sceneH}
                    preserveAspectRatio="none"
                  />
                  {pQuiz.cutouts.map((cutout) => (
                    <path
                      key={`intro-hero-hole-${cutout.index}`}
                      d={buildJigsawPath(
                        cutout.x,
                        cutout.y,
                        cutout.size,
                        cutout.tabs
                      )}
                      fill="#090B14"
                      stroke="#FFFFFF"
                      strokeWidth="5"
                    />
                  ))}
                </svg>
              </div>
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
                {pQuiz.pieces.slice(0, 6).map((piece) => {
                  const cutout =
                    pQuiz.cutouts.find((c) => c.index === piece.cutoutIndex) ??
                    pQuiz.cutouts[0];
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
                  const pieceClipId = `intro-hero-puz-${piece.id}`;
                  return (
                    <div
                      key={piece.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        padding: '8px 16px',
                        borderRadius: 26,
                        backgroundColor: '#FFFFFF',
                        border: '4px solid #E4E9F2',
                        boxShadow: '0 10px 20px rgba(0,0,0,0.22)',
                      }}
                    >
                      <NumberCircleBadge
                        num={piece.id}
                        size={76}
                        state="default"
                      />
                      <svg
                        width="206"
                        height="206"
                        viewBox={`${vbX} ${vbY} ${vbSize} ${vbSize}`}
                        style={{
                          overflow: 'visible',
                          filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.38))',
                        }}
                      >
                        <defs>
                          <clipPath id={pieceClipId}>
                            <path d={pathD} />
                          </clipPath>
                        </defs>
                        <g clipPath={`url(#${pieceClipId})`}>
                          <image
                            href={resolvedImg}
                            x={piece.shiftX ?? 0}
                            y={piece.shiftY ?? 0}
                            width={sceneW}
                            height={sceneH}
                            preserveAspectRatio="none"
                          />
                        </g>
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth={8}
                        />
                      </svg>
                    </div>
                  );
                })}
              </div>
            </MiniPreviewChrome>
          );
        })()}

        {!isGtw && !isP6 && cardIndex === 0 && !isFood && !isSuperhero && (() => {
          const pQuiz = BONUS_QUIZZES_BY_ID[20] as PuzzlePiecesBonusItem;
          const sceneW = 900;
          const sceneH = 620;
          const resolvedImg = pQuiz.imageSrc ? staticFile(pQuiz.imageSrc) : '';
          return (
            <MiniPreviewChrome
              serial="20"
              palette="crimson"
              prefix="FIND THE"
              highlight="CORRECT"
              suffix="PIECES"
              progress={progress}
            >
              {/* Real Main Puzzle Scene Missing 3 Interlocking Jigsaw Cutouts */}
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
                  boxShadow: '0 16px 38px rgba(0,0,0,0.36)',
                }}
              >
                <svg viewBox={`0 0 ${sceneW} ${sceneH}`} width="100%" height="100%">
                  {resolvedImg && (
                    <image
                      href={resolvedImg}
                      width={sceneW}
                      height={sceneH}
                      preserveAspectRatio="none"
                    />
                  )}
                  {pQuiz.cutouts.map((cutout) => (
                    <path
                      key={`intro-hole-${cutout.index}`}
                      d={buildJigsawPath(
                        cutout.x,
                        cutout.y,
                        cutout.size,
                        cutout.tabs
                      )}
                      fill="#090B14"
                      stroke="#FFFFFF"
                      strokeWidth="5"
                    />
                  ))}
                </svg>
              </div>

              {/* Real 6 Interlocking Jigsaw Piece Options (1 - 6) */}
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
                {pQuiz.pieces.slice(0, 6).map((piece) => {
                  const cutout =
                    pQuiz.cutouts.find((c) => c.index === piece.cutoutIndex) ??
                    pQuiz.cutouts[0];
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
                  const pieceClipId = `intro-puz-opt-${piece.id}`;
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
                        backgroundColor: '#FFFFFF',
                        border: '4px solid #E4E9F2',
                        boxShadow: '0 10px 20px rgba(0,0,0,0.22)',
                      }}
                    >
                      <NumberCircleBadge
                        num={piece.id}
                        size={76}
                        state="default"
                      />
                      <svg
                        width="206"
                        height="206"
                        viewBox={`${vbX} ${vbY} ${vbSize} ${vbSize}`}
                        style={{
                          overflow: 'visible',
                          filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.38))',
                        }}
                      >
                        <defs>
                          <clipPath id={pieceClipId}>
                            <path d={pathD} />
                          </clipPath>
                        </defs>
                        <g clipPath={`url(#${pieceClipId})`}>
                          {resolvedImg && (
                            <g transform={flipTransform}>
                              <image
                                href={resolvedImg}
                                x={shiftX}
                                y={shiftY}
                                width={sceneW}
                                height={sceneH}
                                preserveAspectRatio="none"
                                style={
                                  piece.decoyVariant === 'tinted'
                                    ? {
                                        filter:
                                          'hue-rotate(115deg) saturate(1.25)',
                                      }
                                    : undefined
                                }
                              />
                            </g>
                          )}
                        </g>
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth={8}
                        />
                      </svg>
                    </div>
                  );
                })}
              </div>
            </MiniPreviewChrome>
          );
        })()}

        {cardIndex === 0 && isFood && (
          <MiniPreviewChrome
            serial="20"
            palette="crimson"
            prefix="SPOT 4"
            highlight="IMPOSTERS"
            progress={progress}
          >
            <div
              style={{
                position: 'absolute',
                left: 76.7,
                top: 148,
                width: 1766.6,
                height: 765,
                backgroundColor: '#FFFFFF',
                border: '12px solid #BFC5D0',
                borderRadius: 34,
                padding: '18px 26px',
                boxSizing: 'border-box',
                display: 'grid',
                gridTemplateColumns: 'repeat(12, 1fr)',
                gridTemplateRows: 'repeat(5, 1fr)',
                alignItems: 'center',
                justifyItems: 'center',
              }}
            >
              {Array.from({ length: 60 }).map((_, idx) => {
                const impMap: Record<number, string> = {
                  9: 'project2/bonus/imposter/strawberry_imp1.png',
                  14: 'project2/bonus/imposter/strawberry_imp2.png',
                  43: 'project2/bonus/imposter/strawberry_imp3.png',
                  52: 'project2/bonus/imposter/strawberry_imp4.png',
                };
                const src =
                  impMap[idx] ?? 'project2/bonus/imposter/strawberry_main.png';
                return (
                  <img
                    key={idx}
                    src={staticFile(src)}
                    alt=""
                    style={{ width: 118, height: 118, objectFit: 'contain' }}
                  />
                );
              })}
            </div>
          </MiniPreviewChrome>
        )}

        {!isGtw && !isP6 && cardIndex === 1 && (
          <MiniPreviewChrome
            serial={isSuperhero ? '12' : '16'}
            palette="orange"
            prefix={isSuperhero ? 'GUESS THE' : 'SPOT'}
            highlight={isSuperhero ? 'SUPERHERO' : '3 DIFFERENCES'}
            progress={progress}
            isSuperhero={isSuperhero}
          >
            {isSuperhero ? (
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 505,
                  transform: 'translate(-50%, -50%)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 54,
                }}
              >
                <img
                  src={staticFile('project3/bonus/emoji_math/ant_man_1.png')}
                  alt=""
                  style={{
                    width: 440,
                    height: 440,
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 0 8px #FFFFFF) drop-shadow(0 14px 24px rgba(0,0,0,0.35))',
                  }}
                />
                {renderSuperheroThemedWord('+', 'power', 142)}
                <img
                  src={staticFile('project3/bonus/emoji_math/ant_man_2.png')}
                  alt=""
                  style={{
                    width: 440,
                    height: 440,
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 0 8px #FFFFFF) drop-shadow(0 14px 24px rgba(0,0,0,0.35))',
                  }}
                />
              </div>
            ) : (
            <div
              style={{
                position: 'absolute',
                left: 84,
                top: 158,
                width: 1752,
                height: 756,
                display: 'flex',
                gap: 28,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {(isFood
                ? [
                    'project2/bonus/spot_diff/spot_1_left.jpg',
                    'project2/bonus/spot_diff/spot_1_right.jpg',
                  ]
                : [
                    'bonus/spot_diff/spot_1_left.jpg',
                    'bonus/spot_diff/spot_1_right.jpg',
                  ]
              ).map((src, i) => (
                <div
                  key={i}
                  style={{
                    width: 850,
                    height: 720,
                    borderRadius: 30,
                    border: '10px solid #FFFFFF',
                    overflow: 'hidden',
                    boxShadow: '0 14px 32px rgba(0,0,0,0.34)',
                  }}
                >
                  <img
                    src={staticFile(src)}
                    alt=""
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </div>
              ))}
            </div>
            )}
          </MiniPreviewChrome>
        )}

        {!isGtw && !isP6 && cardIndex === 2 && (
          <MiniPreviewChrome
            serial={isSuperhero ? '48' : isFood ? '24' : '04'}
            palette="green"
            prefix={
              isSuperhero
                ? 'FIND THE HIDDEN'
                : isFood
                ? 'FIND THE HIDDEN'
                : 'FOLLOW THE'
            }
            highlight={
              isSuperhero
                ? 'HULK'
                : isFood
                ? 'WATERMELON'
                : 'RED PANDA'
            }
            progress={progress}
            isSuperhero={isSuperhero}
          >
            {isSuperhero ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 110,
                  paddingTop: 50,
                }}
              >
                {[0, 1, 2].map((b) => (
                  <div
                    key={b}
                    style={{ position: 'relative', width: 370, height: 490 }}
                  >
                    <img
                      src={staticFile(
                        b === 1
                          ? 'project3/bonus/shuffle_door/door_open.png'
                          : 'project3/bonus/shuffle_door/door_closed.png'
                      )}
                      alt=""
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        filter:
                          'drop-shadow(3px 0 0 #FFFFFF) drop-shadow(-3px 0 0 #FFFFFF) drop-shadow(0 3px 0 #FFFFFF) drop-shadow(0 -3px 0 #FFFFFF) drop-shadow(0 16px 26px rgba(0,0,0,0.45))',
                      }}
                    />
                    {b === 1 && (
                      <img
                        src={staticFile('project3/shadows/hulk_head.png')}
                        alt=""
                        style={{
                          position: 'absolute',
                          left: '47%',
                          top: '54%',
                          width: 260,
                          height: 260,
                          objectFit: 'contain',
                          transform: `translate(-50%, -50%) translateY(${-12 - Math.sin(local * 0.15) * 14}px)`,
                          filter:
                            'drop-shadow(0 0 8px #FFFFFF) drop-shadow(0 10px 18px rgba(0,0,0,0.4))',
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            ) : (
            <div
              style={{
                position: 'absolute',
                left: 77,
                top: 152,
                width: 1766,
                height: 760,
                borderRadius: 34,
                border: '12px solid #FFFFFF',
                overflow: 'hidden',
                boxShadow: '0 14px 32px rgba(0,0,0,0.34)',
              }}
            >
              <img
                src={staticFile(
                  isFood
                    ? 'project2/bonus/shuffle/shuffle_bg.jpg'
                    : 'bonus/shuffle/shuffle_box_bg.jpg'
                )}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <img
                src={staticFile(
                  isFood
                    ? 'project2/bonus/shuffle/char_watermelon.png'
                    : 'animals/characters/baby_red_panda.png'
                )}
                alt=""
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 76 - Math.sin(local * 0.15) * 22,
                  width: isFood ? 265 : 220,
                  transform: 'translateX(-50%)',
                  filter: 'drop-shadow(0 0 8px #FFFFFF) drop-shadow(0 10px 18px rgba(0,0,0,0.35))',
                }}
              />
              {[0, 1, 2].map((b) => (
                <img
                  key={b}
                  src={staticFile(
                    isFood
                      ? `project2/bonus/shuffle/box_${b + 1}.png`
                      : `bonus/shuffle/box_${b + 1}.png`
                  )}
                  alt=""
                  style={{
                    position: 'absolute',
                    left: 250 + b * 485,
                    bottom: 24,
                    width: 310,
                    height: 310,
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.35))',
                  }}
                />
              ))}
            </div>
            )}
          </MiniPreviewChrome>
        )}

        {!isGtw && !isP6 && cardIndex === 3 && (
          <MiniPreviewChrome
            serial={isSuperhero ? '01' : isFood ? '31' : '14'}
            palette="blue"
            prefix="FIND THE"
            highlight={
              isSuperhero
                ? 'ODD SUPERHERO'
                : isFood
                ? 'ODD FOOD'
                : 'ODD ANIMAL'
            }
            progress={progress}
            isSuperhero={isSuperhero}
          >
            <div
              style={{
                position: 'absolute',
                left: 76.7,
                top: 148,
                width: 1766.6,
                height: 765,
                backgroundColor: '#FFFFFF',
                border: '12px solid #BFC5D0',
                borderRadius: 34,
                padding: '22px 32px',
                boxSizing: 'border-box',
                display: 'grid',
                gridTemplateColumns: 'repeat(12, 1fr)',
                gridTemplateRows: 'repeat(5, 1fr)',
                alignItems: 'center',
                justifyItems: 'center',
              }}
            >
              {Array.from({ length: 60 }).map((_, idx) => {
                const isOdd = idx === 28;
                return (
                  <img
                    key={idx}
                    src={staticFile(
                      isSuperhero
                        ? isOdd
                          ? 'project3/heroes/cap_america_3d_odd.png'
                          : 'project3/heroes/cap_america_3d_main.png'
                        : isFood
                        ? isOdd
                          ? 'project2/food/apple_odd.png'
                          : 'project2/food/apple_main.png'
                        : isOdd
                        ? 'animals/icons/panda_odd.png'
                        : 'animals/icons/panda_main.png'
                    )}
                    alt=""
                    style={{ width: 108, height: 108, objectFit: 'contain' }}
                  />
                );
              })}
            </div>
          </MiniPreviewChrome>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 3 (11.5s - 23.0s = 690 frames): Rules & Scoring Board                */
/* -------------------------------------------------------------------------- */

const CONFETTI_SHAPES = [
  { x: 220, y: 180, kind: 'tri', color: '#FFE135', size: 26, speed: 1.4 },
  { x: 460, y: 880, kind: 'sq', color: '#38F2FF', size: 22, speed: 1.8 },
  { x: 780, y: 150, kind: 'line', color: '#FFFFFF', size: 30, speed: 1.2 },
  { x: 1180, y: 920, kind: 'tri', color: '#FFE135', size: 28, speed: 1.6 },
  { x: 1520, y: 210, kind: 'sq', color: '#38F2FF', size: 24, speed: 1.5 },
  { x: 1720, y: 840, kind: 'tri', color: '#FF7DF0', size: 24, speed: 1.7 },
  { x: 310, y: 520, kind: 'sq', color: '#FFE135', size: 20, speed: 1.3 },
  { x: 1640, y: 510, kind: 'line', color: '#FFFFFF', size: 28, speed: 1.5 },
];

const Scene3RulesBoard: React.FC<{
  assets: Set<string>;
  totalQuestions: number;
  secondsPerQuiz: number;
  watermarkVariant?: WatermarkVariant;
}> = ({ assets, totalQuestions, secondsPerQuiz, watermarkVariant = 'panda' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isP6 = watermarkVariant === 'project6';

  const row1Spring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 11, stiffness: 195 },
  });
  const row2Spring = spring({
    frame: Math.max(0, frame - 72),
    fps,
    config: { damping: 11, stiffness: 195 },
  });
  const row3Spring = spring({
    frame: Math.max(0, frame - 130),
    fps,
    config: { damping: 11, stiffness: 195 },
  });

  const thinkTilt = Math.sin(frame * 0.09) * 8;
  const clockWiggle = Math.sin(frame * 0.55) * 10;
  const popperPulse = 1 + Math.sin(frame * 0.16) * 0.06;

  // Periodic confetti burst cycle every 120 frames once row 3 appears
  const burstCycle = frame >= 134 ? (frame - 134) % 120 : -1;

  const hasThinking = assets.has(INTRO_2D_ASSETS.thinkingIcon);
  const hasClock = assets.has(INTRO_2D_ASSETS.alarmClock);
  const hasPopper = assets.has(INTRO_2D_ASSETS.partyPopper);

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 50%, #B32BFF 0%, #8C14DB 54%, #5E08A3 100%)',
        overflow: 'hidden',
      }}
    >
      <Sequence from={14} durationInFrames={54}>
        <Audio src={staticFile('sfx/rules_row1.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={72} durationInFrames={42}>
        <Audio src={staticFile('sfx/rules_row2.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={130} durationInFrames={86}>
        <Audio src={staticFile('sfx/rules_row3.wav')} volume={0.34} />
      </Sequence>

      <WatermarkTextureLayer
        opacity={watermarkVariant === 'superhero' ? 0.105 : 0.05}
        variant={watermarkVariant}
      />

      {/* Backdrop Geometry: Rotating Neon Hexagons & Light Prisms for Project 6 vs. Classic Rings */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          pointerEvents: 'none',
          opacity: isP6 ? 0.28 : 0.22,
        }}
      >
        {isP6 ? (
          <svg
            width="2200"
            height="2200"
            viewBox="-1100 -1100 2200 2200"
            style={{ transform: `rotate(${frame * 0.18}deg)` }}
          >
            {/* Diagonal Geometric Prism Beams */}
            {Array.from({ length: 8 }).map((_, i) => (
              <rect
                key={`beam-${i}`}
                x="-1100"
                y={-28}
                width="2200"
                height="56"
                fill="#4C1D95"
                opacity="0.45"
                transform={`rotate(${i * 22.5})`}
              />
            ))}
            {/* Nested Hexagonal Arcade Frames (No Circles!) */}
            {Array.from({ length: 7 }).map((_, i) => {
              const rad = 180 + i * 135;
              const pts = Array.from({ length: 6 })
                .map((__, k) => {
                  const ang = ((k * 60 + i * 15) * Math.PI) / 180;
                  return `${Math.cos(ang) * rad},${Math.sin(ang) * rad}`;
                })
                .join(' ');
              return (
                <polygon
                  key={`hex-${i}`}
                  points={pts}
                  fill="none"
                  stroke={i % 2 === 0 ? '#38BDF8' : '#F472B6'}
                  strokeWidth="16"
                  strokeLinejoin="round"
                />
              );
            })}
          </svg>
        ) : (
          <svg
            width="2200"
            height="2200"
            viewBox="-1100 -1100 2200 2200"
            style={{ transform: `rotate(${frame * 0.25}deg)` }}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <circle
                key={i}
                cx="0"
                cy="0"
                r={110 + i * 88}
                fill="none"
                stroke="#52008A"
                strokeWidth="42"
              />
            ))}
          </svg>
        )}
      </AbsoluteFill>

      {/* Floating Geometric Confetti Shapes */}
      {CONFETTI_SHAPES.map((s, idx) => {
        const y = ((s.y - frame * s.speed) % 1140 + 1140) % 1140 - 30;
        const rot = frame * (idx % 2 === 0 ? 1.8 : -1.8);
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: s.x,
              top: y,
              transform: `rotate(${rot}deg)`,
              opacity: 0.85,
              pointerEvents: 'none',
            }}
          >
            <svg width="36" height="36" viewBox="0 0 36 36">
              {s.kind === 'tri' && (
                <polygon
                  points="18,4 32,30 4,30"
                  fill="none"
                  stroke={s.color}
                  strokeWidth="4"
                />
              )}
              {s.kind === 'sq' && (
                <rect
                  x="6"
                  y="6"
                  width="22"
                  height="22"
                  fill="none"
                  stroke={s.color}
                  strokeWidth="4"
                />
              )}
              {s.kind === 'line' && (
                <line
                  x1="4"
                  y1="18"
                  x2="32"
                  y2="18"
                  stroke={s.color}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </div>
        );
      })}

      {/* Centered 3-Row Rules Stack */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          gap: 38,
        }}
      >
        {/* ROW 1: 60 QUESTIONS */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            transform: `scale(${row1Spring})`,
            opacity: Math.min(1, row1Spring * 1.5),
          }}
        >
          <img
            src={staticFile(
              hasThinking
                ? INTRO_2D_ASSETS.thinkingIcon
                : 'assets/panda_head.png'
            )}
            alt=""
            style={{
              width: 132,
              height: 112,
              objectFit: 'contain',
              transform: `rotate(${-thinkTilt}deg)`,
              filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.35))',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            {isP6 ? (
              <>
                {renderProject6HeaderWord(String(totalQuestions), 'gold', 110)}
                {renderProject6HeaderWord('QUIZZES', 'ice', 96)}
              </>
            ) : (
              <>
                {renderCartoonWord(String(totalQuestions), '#FFD426', 102, '#2B0752')}
                {renderCartoonWord('QUESTIONS', '#FFFFFF', 92, '#2B0752')}
              </>
            )}
          </div>
          <img
            src={staticFile(
              hasThinking
                ? INTRO_2D_ASSETS.thinkingIcon
                : 'assets/panda_head.png'
            )}
            alt=""
            style={{
              width: 132,
              height: 112,
              objectFit: 'contain',
              transform: `scaleX(-1) rotate(${-thinkTilt}deg)`,
              filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.35))',
            }}
          />
        </div>

        {/* ROW 2: 13 SECONDS */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            transform: `scale(${row2Spring})`,
            opacity: Math.min(1, row2Spring * 1.5),
          }}
        >
          {hasClock ? (
            <img
              src={staticFile(INTRO_2D_ASSETS.alarmClock)}
              alt=""
              style={{
                width: 122,
                height: 122,
                objectFit: 'contain',
                transform: `rotate(${clockWiggle}deg)`,
              }}
            />
          ) : (
            <FallbackAlarmClock wiggleDeg={clockWiggle} />
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            {isP6 ? (
              <>
                {renderProject6HeaderWord(String(secondsPerQuiz), 'gold', 110)}
                {renderProject6HeaderWord('SECONDS', 'ice', 96)}
              </>
            ) : (
              <>
                {renderCartoonWord(String(secondsPerQuiz), '#FFD426', 102, '#2B0752')}
                {renderCartoonWord('SECONDS', '#FFFFFF', 92, '#2B0752')}
              </>
            )}
          </div>

          {hasClock ? (
            <img
              src={staticFile(INTRO_2D_ASSETS.alarmClock)}
              alt=""
              style={{
                width: 122,
                height: 122,
                objectFit: 'contain',
                transform: `rotate(${-clockWiggle}deg)`,
              }}
            />
          ) : (
            <FallbackAlarmClock wiggleDeg={-clockWiggle} />
          )}
        </div>

        {/* ROW 3: 1 CORRECT ANSWER = 1 POINT */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            transform: `scale(${row3Spring})`,
            opacity: Math.min(1, row3Spring * 1.5),
          }}
        >
          <div style={{ transform: `scale(${popperPulse})` }}>
            {hasPopper ? (
              <img
                src={staticFile(INTRO_2D_ASSETS.partyPopper)}
                alt=""
                style={{ width: 120, height: 120, objectFit: 'contain' }}
              />
            ) : (
              <FallbackPartyPopper />
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            {isP6 ? (
              <>
                {renderProject6HeaderWord('1 CORRECT ANSWER =', 'ice', 72)}
                {renderProject6HeaderWord('1 POINT', 'gold', 84)}
              </>
            ) : (
              <>
                {renderCartoonWord('1 CORRECT ANSWER =', '#FFFFFF', 68, '#2B0752')}
                {renderCartoonWord('1 POINT', '#FFD426', 78, '#2B0752')}
              </>
            )}
            <img
              src={staticFile('assets/golden_coin.png')}
              alt=""
              style={{
                width: 96,
                height: 96,
                objectFit: 'contain',
                filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.4))',
              }}
            />
          </div>

          <div style={{ transform: `scale(${popperPulse})` }}>
            {hasPopper ? (
              <img
                src={staticFile(INTRO_2D_ASSETS.partyPopper)}
                alt=""
                style={{
                  width: 120,
                  height: 120,
                  objectFit: 'contain',
                  transform: 'scaleX(-1)',
                }}
              />
            ) : (
              <FallbackPartyPopper flipped />
            )}
          </div>

          {/* Periodic Confetti Streamer Burst from Both Ends */}
          {burstCycle >= 0 && burstCycle < 46 && (
            <>
              {[-1, 1].map((side) =>
                Array.from({ length: 7 }).map((_, pIdx) => {
                  const p = burstCycle / 46;
                  const ang =
                    side === -1
                      ? (-75 + pIdx * 18) * (Math.PI / 180)
                      : (-105 - pIdx * 18) * (Math.PI / 180);
                  const dist = 30 + p * 145;
                  const cx = side === -1 ? 70 : 1510;
                  const cy = 50;
                  const colors = ['#FFE135', '#38F2FF', '#5CFF54', '#FF4AE2'];
                  return (
                    <div
                      key={`${side}-${pIdx}`}
                      style={{
                        position: 'absolute',
                        left: cx + Math.cos(ang) * dist,
                        top: cy + Math.sin(ang) * dist + p * p * 35,
                        width: 14,
                        height: 8,
                        borderRadius: 3,
                        backgroundColor: colors[pIdx % colors.length],
                        opacity: 1 - p,
                        transform: `rotate(${burstCycle * 10 + pIdx * 40}deg)`,
                        pointerEvents: 'none',
                      }}
                    />
                  );
                })
              )}
            </>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 4 (27.0s - 34.0s = 420 frames): Space UFO Subscribe Button + Edits   */
/* -------------------------------------------------------------------------- */

export type PandaPopSubscribeClipProps = {
  showLogo?: boolean;
  use4KVideo?: boolean;
  playbackRate?: number;
  totalFrames?: number;
};

const CONFETTI_STARS: Array<{
  angleDeg: number;
  dist: number;
  size: number;
  color: string;
  rotSpeed: number;
}> = [
  { angleDeg: 12, dist: 230, size: 28, color: '#FFD426', rotSpeed: 4 },
  { angleDeg: 38, dist: 195, size: 22, color: '#38BDF8', rotSpeed: -5 },
  { angleDeg: 65, dist: 175, size: 30, color: '#FFE066', rotSpeed: 3.5 },
  { angleDeg: 95, dist: 165, size: 24, color: '#38F2FF', rotSpeed: -4 },
  { angleDeg: 125, dist: 185, size: 28, color: '#FFD426', rotSpeed: 5 },
  { angleDeg: 152, dist: 220, size: 22, color: '#38BDF8', rotSpeed: -3.5 },
  { angleDeg: 176, dist: 245, size: 26, color: '#FFD426', rotSpeed: 4.5 },
  { angleDeg: 202, dist: 225, size: 20, color: '#38F2FF', rotSpeed: -4.5 },
  { angleDeg: 228, dist: 190, size: 30, color: '#FFD426', rotSpeed: 3.8 },
  { angleDeg: 258, dist: 170, size: 24, color: '#38BDF8', rotSpeed: -5.2 },
  { angleDeg: 286, dist: 175, size: 28, color: '#FFE066', rotSpeed: 4.2 },
  { angleDeg: 315, dist: 200, size: 22, color: '#38F2FF', rotSpeed: -3.8 },
  { angleDeg: 342, dist: 225, size: 26, color: '#FFD426', rotSpeed: 5 },
  { angleDeg: 50, dist: 125, size: 18, color: '#FFFFFF', rotSpeed: -6 },
  { angleDeg: 140, dist: 130, size: 18, color: '#FFD426', rotSpeed: 6 },
  { angleDeg: 242, dist: 125, size: 18, color: '#38F2FF', rotSpeed: -6 },
  { angleDeg: 305, dist: 130, size: 18, color: '#FFD426', rotSpeed: 6 },
];

const StarConfettiBurst: React.FC<{
  progress: number;
  cx: number;
  cy: number;
  radiusScale?: number;
}> = ({ progress, cx, cy, radiusScale = 1 }) => {
  if (progress < 0 || progress >= 1) return null;
  const easeOut = 1 - Math.pow(1 - progress, 2.4);
  const fade =
    progress < 0.65
      ? 1
      : interpolate(progress, [0.65, 1], [1, 0], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: cy,
        width: 0,
        height: 0,
        pointerEvents: 'none',
        zIndex: 24,
      }}
    >
      {CONFETTI_STARS.map((st, idx) => {
        const rad = (st.angleDeg * Math.PI) / 180;
        const r = st.dist * radiusScale * (0.22 + 0.78 * easeOut);
        const x = Math.cos(rad) * r;
        const y = Math.sin(rad) * r * 0.82;
        const rot = progress * 90 * st.rotSpeed;
        const sc = (0.55 + 0.55 * Math.sin(progress * Math.PI)) * fade;
        return (
          <svg
            key={idx}
            width={st.size}
            height={st.size}
            viewBox="0 0 40 40"
            style={{
              position: 'absolute',
              left: x - st.size / 2,
              top: y - st.size / 2,
              opacity: fade,
              transform: `scale(${sc}) rotate(${rot}deg)`,
              filter: `drop-shadow(0 0 6px ${st.color})`,
            }}
          >
            <polygon
              points="20,2 25.5,13.5 38,15.3 29,24.1 31.1,36.6 20,30.7 8.9,36.6 11,24.1 2,15.3 14.5,13.5"
              fill={st.color}
              stroke="rgba(0,0,0,0.28)"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </div>
  );
};

export const PandaPopSubscribeClip: React.FC<PandaPopSubscribeClipProps> = ({
  showLogo = false,
  use4KVideo = true,
  playbackRate = 1,
  totalFrames = 420,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterFade = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitFade = interpolate(frame, [totalFrames - 12, totalFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (use4KVideo) {
    const s = 1 / playbackRate;
    return (
      <AbsoluteFill
        style={{
          backgroundColor: '#040814',
          opacity: enterFade * exitFade,
          overflow: 'hidden',
        }}
      >
        {/* Rocket/UFO Fly-In, Mouse Click, Bell & Blast-Off SFX */}
        <Sequence from={Math.round(4 * s)} durationInFrames={65}>
          <Audio src={staticFile('sfx/rocket_in.wav')} volume={0.36} />
        </Sequence>
        <Sequence from={Math.round(142 * s)} durationInFrames={24}>
          <Audio src={staticFile('sfx/mouse_click.wav')} volume={0.62} />
        </Sequence>
        <Sequence from={Math.round(232 * s)} durationInFrames={110}>
          <Audio src={staticFile('sfx/sub_bell.wav')} volume={0.52} />
        </Sequence>
        <Sequence from={Math.round(330 * s)} durationInFrames={60}>
          <Audio src={staticFile('sfx/rocket_out.wav')} volume={0.38} />
        </Sequence>

        {/* User's 4K Subscribe Button Video (No top-right channel logo overlay) */}
        <OffthreadVideo
          src={staticFile('assets/intro/subscribe_button_4k.mp4')}
          playbackRate={playbackRate}
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </AbsoluteFill>
    );
  }
  const badgePop = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 12, stiffness: 190 },
  });
  const logoFloat = Math.sin(frame * 0.08) * 4;

  // Crisp vector SUBSCRIBE -> SUBSCRIBED + Golden Bell timeline synced to UFO hover & blast-off
  const btnEnter = spring({
    frame: Math.max(0, frame - 54),
    fps,
    config: { damping: 12, stiffness: 185 },
  });

  // Smooth drop-down exit (f=312..340) matching the UFO's blast-off prep
  const btnDropY =
    frame >= 312
      ? interpolate(frame, [312, 340], [0, 560], {
          easing: Easing.in(Easing.back(1.2)),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const btnVisible = frame >= 52 && frame <= 342;

  const isSubscribed = frame >= 150;
  const isBellRinging = frame >= 240;

  // Click press bounce at f=148 (SUBSCRIBE) and f=238 (BELL)
  const subPressScale =
    frame >= 144 && frame <= 158
      ? interpolate(frame, [144, 150, 158], [1, 0.88, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const bellEnter = isSubscribed
    ? spring({
        frame: Math.max(0, frame - 152),
        fps,
        config: { damping: 11, stiffness: 205 },
      })
    : 0;

  const bellPressScale =
    frame >= 234 && frame <= 248
      ? interpolate(frame, [234, 240, 248], [1, 0.86, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const bellSwingDeg = isBellRinging
    ? Math.sin((frame - 240) * 0.58) *
      interpolate(frame, [240, 308], [22, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Animated Hand Cursor path:
  // Enters -> hovers SUBSCRIBE (100..145) -> taps (148) -> moves to BELL (182..232) -> taps (238) -> exits (272..298)
  const cursorOpacity =
    frame < 96
      ? 0
      : frame < 114
      ? interpolate(frame, [96, 114], [0, 1], { extrapolateRight: 'clamp' })
      : frame > 272
      ? interpolate(frame, [272, 296], [1, 0], { extrapolateRight: 'clamp' })
      : 1;

  const cursorX =
    frame < 178
      ? interpolate(frame, [96, 132], [860, 885], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(frame, [178, 224], [885, 1236], {
          easing: Easing.inOut(Easing.cubic),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const cursorY =
    frame < 178
      ? interpolate(frame, [96, 132], [840, 588], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame > 272
      ? interpolate(frame, [272, 296], [595, 760], {
          easing: Easing.in(Easing.quad),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 592;

  const cursorTapScale =
    (frame >= 145 && frame <= 155) || (frame >= 235 && frame <= 245)
      ? 0.84
      : 1;

  // Star-burst confetti & shockwave rings when SUBSCRIBE (f=148) and BELL (f=238) get clicked
  const subBurstP =
    frame >= 148 && frame < 204 ? (frame - 148) / 56 : -1;
  const bellBurstP =
    frame >= 238 && frame < 296 ? (frame - 238) / 58 : -1;

  const subRingP =
    frame >= 148 && frame < 184 ? (frame - 148) / 36 : -1;
  const bellRingP =
    frame >= 238 && frame < 278 ? (frame - 238) / 40 : -1;

  const sheenX = ((frame * 3.0) % 220) - 60;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#040814',
        opacity: enterFade * exitFade,
        overflow: 'hidden',
      }}
    >
      {/* Rocket/UFO Fly-In, Mouse Click, Bell & Blast-Off SFX */}
      <Sequence from={4} durationInFrames={70}>
        <Audio src={staticFile('sfx/rocket_in.wav')} volume={0.36} />
      </Sequence>
      <Sequence from={148} durationInFrames={24}>
        <Audio src={staticFile('sfx/mouse_click.wav')} volume={0.58} />
      </Sequence>
      <Sequence from={238} durationInFrames={132}>
        <Audio src={staticFile('sfx/sub_bell.wav')} volume={0.48} />
      </Sequence>
      <Sequence from={330} durationInFrames={76}>
        <Audio src={staticFile('sfx/rocket_out.wav')} volume={0.38} />
      </Sequence>

      {/* 100% Cleaned UFO & Starry Space Background Video (zero old button/bell/hand artifacts) */}
      <OffthreadVideo
        src={staticFile('assets/intro/subscribe_ufo_clean_v4.mp4')}
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />

      {/* Star Confetti Bursts */}
      <StarConfettiBurst progress={subBurstP} cx={855} cy={555} radiusScale={1.08} />
      <StarConfettiBurst progress={bellBurstP} cx={1236} cy={555} radiusScale={0.85} />

      {/* High-Quality Vector SUBSCRIBE / SUBSCRIBED Pill + 3D Golden Notification Bell */}
      {btnVisible && (
        <div
          style={{
            position: 'absolute',
            left: isSubscribed ? 935 : 885,
            top: 555 + btnDropY,
            transform: `translate(-50%, -50%) scale(${btnEnter})`,
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            zIndex: 20,
          }}
        >
          {/* SUBSCRIBE -> SUBSCRIBED Pill */}
          <div
            style={{
              position: 'relative',
              width: 560,
              height: 132,
              borderRadius: 999,
              background: isSubscribed
                ? 'linear-gradient(180deg, #3A4150 0%, #232833 65%, #1A1E27 100%)'
                : 'linear-gradient(180deg, #FF3B30 0%, #E61E14 62%, #B80D06 100%)',
              border: isSubscribed
                ? '4px solid rgba(255, 255, 255, 0.22)'
                : '4px solid rgba(255, 160, 150, 0.55)',
              boxShadow: isSubscribed
                ? '0 14px 28px rgba(0,0,0,0.6), inset 0 3px 6px rgba(255,255,255,0.16), inset 0 -6px 10px rgba(0,0,0,0.45)'
                : '0 16px 34px rgba(184, 13, 6, 0.55), 0 8px 0 #8A0602, inset 0 4px 10px rgba(255,255,255,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              transform: `scale(${subPressScale})`,
            }}
          >
            {/* Top glossy capsule highlight */}
            <div
              style={{
                position: 'absolute',
                left: 24,
                right: 24,
                top: 8,
                height: 36,
                borderRadius: 999,
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 100%)',
                pointerEvents: 'none',
              }}
            />

            {/* Animated sheen sweep while red SUBSCRIBE */}
            {!isSubscribed && (
              <div
                style={{
                  position: 'absolute',
                  top: -24,
                  bottom: -24,
                  left: `${sheenX}%`,
                  width: 84,
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.38) 50%, rgba(255,255,255,0) 100%)',
                  transform: 'skewX(-22deg)',
                  pointerEvents: 'none',
                }}
              />
            )}

            <span
              style={{
                fontFamily: "'Fredoka', 'Arial Black', sans-serif",
                fontWeight: 700,
                fontSize: 64,
                color: '#FFFFFF',
                letterSpacing: 2.5,
                textShadow: '0 4px 10px rgba(0,0,0,0.42)',
                whiteSpace: 'nowrap',
              }}
            >
              {isSubscribed ? 'SUBSCRIBED' : 'SUBSCRIBE'}
            </span>
          </div>

          {/* Ultra-Crisp 3D Golden Notification Bell (matching reference style in 4K vector quality) */}
          {isSubscribed && (
            <div
              style={{
                position: 'relative',
                width: 156,
                height: 156,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${bellEnter * bellPressScale}) rotate(${bellSwingDeg}deg)`,
                transformOrigin: '50% 24%',
                filter: isBellRinging
                  ? 'drop-shadow(0 0 22px rgba(255, 212, 38, 0.75)) drop-shadow(0 10px 18px rgba(0,0,0,0.5))'
                  : 'drop-shadow(0 10px 18px rgba(0,0,0,0.55))',
              }}
            >
              <svg
                width={156}
                height={156}
                viewBox="0 0 160 160"
                style={{ overflow: 'visible' }}
              >
                <defs>
                  <linearGradient id="hq-bell-gold" x1="20%" y1="0%" x2="85%" y2="100%">
                    <stop offset="0%" stopColor="#FFF078" />
                    <stop offset="45%" stopColor="#FFC719" />
                    <stop offset="100%" stopColor="#E08700" />
                  </linearGradient>
                  <linearGradient id="hq-bell-rim" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FFE666" />
                    <stop offset="50%" stopColor="#FFB300" />
                    <stop offset="100%" stopColor="#CC7000" />
                  </linearGradient>
                </defs>

                {/* Double Golden Ringing Waves when clicked */}
                {isBellRinging && (
                  <g
                    fill="none"
                    stroke="#FFD426"
                    strokeLinecap="round"
                    opacity={interpolate(
                      frame,
                      [240, 250, 305, 320],
                      [0, 1, 0.9, 0],
                      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                    )}
                  >
                    <path d="M18 46 C4 64, 4 92, 18 110" strokeWidth={7} />
                    <path d="M4 34 C-16 58, -16 98, 4 122" strokeWidth={5.5} opacity={0.75} />
                    <path d="M142 46 C156 64, 156 92, 142 110" strokeWidth={7} />
                    <path d="M156 34 C176 58, 176 98, 156 122" strokeWidth={5.5} opacity={0.75} />
                  </g>
                )}

                {/* Top bell loop/knob */}
                <circle
                  cx="80"
                  cy="24"
                  r="11"
                  fill="url(#hq-bell-gold)"
                  stroke="#7A3E00"
                  strokeWidth={3.5}
                />

                {/* Bottom clapper */}
                <circle
                  cx={80 + bellSwingDeg * 0.35}
                  cy="124"
                  r="15"
                  fill="#D97706"
                  stroke="#6B3200"
                  strokeWidth={3.5}
                />

                {/* Main glossy golden bell dome */}
                <path
                  d="M80 28
                     C52 28, 38 48, 36 78
                     C35 95, 27 106, 22 112
                     C20 115, 22 120, 27 120
                     L133 120
                     C138 120, 140 115, 138 112
                     C133 106, 125 95, 124 78
                     C122 48, 108 28, 80 28 Z"
                  fill="url(#hq-bell-gold)"
                  stroke="#7A3E00"
                  strokeWidth={4}
                  strokeLinejoin="round"
                />

                {/* Bottom bell lip highlight */}
                <rect
                  x="22"
                  y="108"
                  width="116"
                  height="13"
                  rx="6.5"
                  fill="url(#hq-bell-rim)"
                  stroke="#7A3E00"
                  strokeWidth={3.5}
                />

                {/* Specular white/cream shine on left curve of bell */}
                <path
                  d="M53 48 C46 58, 44 74, 43 90"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.7)"
                  strokeWidth={6.5}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          )}
        </div>
      )}

      {/* Golden & Yellow Click Shockwave Rings synced with cursor taps */}
      {subRingP >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: 885,
            top: 555,
            width: 190,
            height: 190,
            borderRadius: '50%',
            border: '7px solid #FFE135',
            boxShadow: '0 0 28px #FFE135',
            transform: `translate(-50%, -50%) scale(${0.35 + subRingP * 1.45})`,
            opacity: 1 - subRingP,
            pointerEvents: 'none',
            zIndex: 23,
          }}
        />
      )}
      {bellRingP >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: 1236,
            top: 555,
            width: 210,
            height: 210,
            borderRadius: '50%',
            border: '8px solid #FFD426',
            boxShadow: '0 0 32px #FFD426',
            transform: `translate(-50%, -50%) scale(${0.45 + bellRingP * 1.25})`,
            opacity: 1 - bellRingP,
            pointerEvents: 'none',
            zIndex: 23,
          }}
        />
      )}

      {/* Ultra-Crisp Cartoon Vector Hand Pointer Cursor */}
      {cursorOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: cursorX,
            top: cursorY,
            opacity: cursorOpacity,
            transform: `translate(-34px, -12px) scale(${cursorTapScale})`,
            filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.55))',
            pointerEvents: 'none',
            zIndex: 30,
          }}
        >
          <svg width={118} height={134} viewBox="0 0 118 134">
            <path
              d="M44 10
                 C37 10, 32 15, 32 22
                 L32 66
                 L23 58
                 C17 53, 8 54, 4 61
                 C0 67, 2 76, 8 82
                 L34 108
                 C41 115, 50 120, 62 120
                 L84 120
                 C98 120, 108 109, 108 95
                 L108 64
                 C108 57, 103 52, 96 52
                 C93 52, 90 53, 88 55
                 C87 49, 82 45, 75 45
                 C71 45, 68 47, 66 49
                 C64 44, 59 40, 53 40
                 C50 40, 47 41, 45 43
                 L45 22
                 C45 15, 45 10, 44 10 Z"
              fill="#FFCFA3"
              stroke="#1E2430"
              strokeWidth={5.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <line
              x1="45"
              y1="43"
              x2="45"
              y2="68"
              stroke="#1E2430"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <line
              x1="66"
              y1="49"
              x2="66"
              y2="70"
              stroke="#1E2430"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <line
              x1="88"
              y1="55"
              x2="88"
              y2="73"
              stroke="#1E2430"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}

      {/* Optional Top-Right PandaPop Quiz Brand Badge */}
      {showLogo && (
        <img
          src={staticFile('assets/logo.png')}
          alt="PandaPop Quiz"
          style={{
            position: 'absolute',
            right: 44,
            top: 26,
            width: 188,
            height: 138,
            objectFit: 'contain',
            transform: `scale(${badgePop}) translateY(${logoFloat}px)`,
            filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.55))',
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const Scene4SavedSubscribeVideo: React.FC<{
  playbackRate?: number;
  totalFrames?: number;
}> = ({ playbackRate = 1, totalFrames = 420 }) => (
  <PandaPopSubscribeClip
    showLogo={false}
    use4KVideo={true}
    playbackRate={playbackRate}
    totalFrames={totalFrames}
  />
);

export const GTW_INTRO_FRAMES = 1260; // 21.00s (sped-up intro/CTA + full 4-quiz preview montage)
export const P6_INTRO_FRAMES = 1200; // 20.00s exact @ 60fps (within 20s target for Project 6)

/* -------------------------------------------------------------------------- */
/* Complete PandaPop Intro Composition                                        */
/* - Standard: 29.0s (1,740 frames)                                           */
/* - Guess the Word: 21.0s (1,260 frames) — faster hook into Quiz #1!         */
/* - Project 6: 20.0s (1,200 frames) — strictly within 20 seconds!            */
/* -------------------------------------------------------------------------- */

export const PandaPopIntro: React.FC<PandaPopIntroProps> = ({
  totalQuestions = 60,
  secondsPerQuiz = 10,
  theme = 'animals',
  episodeVoicePrefix = '',
  enableStandaloneMusic = true,
  musicSeed = 20261212,
}) => {
  const frame = useCurrentFrame();
  const assets = useAvailableAssets();
  const isGtw = theme === 'guess_the_word';
  const isP6 = theme === 'project6';

  if (isP6) {
    // 20.00s (1,200 frames): 4.40s intro clip (2.27x) + 6.27s montage + 4.67s rules + 4.67s subscribe (1.50x)
    const wipe1 =
      frame >= 624 && frame <= 656 ? (frame - 624) / (656 - 624) : 0;
    const wipe2 =
      frame >= 904 && frame <= 936 ? (frame - 904) / (936 - 904) : 0;

    return (
      <AbsoluteFill style={{ backgroundColor: '#0B132B' }}>
        {enableStandaloneMusic && (
          <PandaPopAudioMixer
            introOnly
            musicSeed={musicSeed}
            episodeVoicePrefix={episodeVoicePrefix}
          />
        )}

        <Sequence from={0} durationInFrames={264}>
          <Scene1SavedIntroVideo
            playbackRate={2.27}
            fadeStart={250}
            totalFrames={264}
          />
        </Sequence>

        <Sequence from={264} durationInFrames={376}>
          <Scene2GameplayMontage theme="project6" cardDuration={94} />
        </Sequence>

        <Sequence from={640} durationInFrames={280}>
          <Scene3RulesBoard
            assets={assets}
            totalQuestions={totalQuestions}
            secondsPerQuiz={secondsPerQuiz}
            watermarkVariant="project6"
          />
        </Sequence>

        <Sequence from={920} durationInFrames={280}>
          <Scene4SavedSubscribeVideo playbackRate={1.5} totalFrames={280} />
        </Sequence>

        {episodeVoicePrefix !== null &&
          [
            { id: 'INTRO_01', from: 6 },
            { id: 'INTRO_02', from: 268 },
            { id: 'INTRO_03', from: 644 },
            { id: 'INTRO_04', from: 926 },
          ].map(({ id, from }) => {
            const cue = getVoiceCue(`${episodeVoicePrefix}${id}`);
            if (!cue) return null;
            return (
              <Sequence
                key={id}
                from={from}
                durationInFrames={cue.durationFrames}
              >
                <Audio src={staticFile(cue.file)} volume={1} />
              </Sequence>
            );
          })}

        <WhiteLiquidWipe progress={wipe1} />
        <WhiteLiquidWipe progress={wipe2} />
      </AbsoluteFill>
    );
  }

  if (isGtw) {
    // 21.00s (1,260 frames): 5.5s intro clip (1.82x) + 5.0s montage + 5.0s rules + 5.5s subscribe (1.27x)
    const wipe1 =
      frame >= 614 && frame <= 646 ? (frame - 614) / (646 - 614) : 0;
    const wipe2 =
      frame >= 914 && frame <= 946 ? (frame - 914) / (946 - 914) : 0;

    return (
      <AbsoluteFill style={{ backgroundColor: '#0B132B' }}>
        {enableStandaloneMusic && (
          <PandaPopAudioMixer
            introOnly
            musicSeed={musicSeed}
            episodeVoicePrefix={episodeVoicePrefix}
          />
        )}

        <Sequence from={0} durationInFrames={330}>
          <Scene1SavedIntroVideo
            playbackRate={1.82}
            fadeStart={316}
            totalFrames={330}
          />
        </Sequence>

        <Sequence from={330} durationInFrames={300}>
          <Scene2GameplayMontage theme="guess_the_word" cardDuration={75} />
        </Sequence>

        <Sequence from={630} durationInFrames={300}>
          <Scene3RulesBoard
            assets={assets}
            totalQuestions={totalQuestions}
            secondsPerQuiz={secondsPerQuiz}
            watermarkVariant="guess_the_word"
          />
        </Sequence>

        <Sequence from={930} durationInFrames={330}>
          <Scene4SavedSubscribeVideo playbackRate={1.27} totalFrames={330} />
        </Sequence>

        {episodeVoicePrefix !== null &&
          [
            { id: 'INTRO_01', from: 16 },
            { id: 'INTRO_02', from: 336 },
            { id: 'INTRO_03', from: 636 },
            { id: 'INTRO_04', from: 938 },
          ].map(({ id, from }) => {
            const cue = getVoiceCue(`${episodeVoicePrefix}${id}`);
            if (!cue) return null;
            return (
              <Sequence
                key={id}
                from={from}
                durationInFrames={cue.durationFrames}
              >
                <Audio src={staticFile(cue.file)} volume={1} />
              </Sequence>
            );
          })}

        <WhiteLiquidWipe progress={wipe1} />
        <WhiteLiquidWipe progress={wipe2} />
      </AbsoluteFill>
    );
  }

  // White liquid splash transition #1: between Scene 2 and Scene 3 (frames 912..948)
  const wipe1 =
    frame >= 912 && frame <= 948 ? (frame - 912) / (948 - 912) : 0;

  // White liquid splash transition #2: between Scene 3 and Scene 4 (frames 1302..1338)
  const wipe2 =
    frame >= 1302 && frame <= 1338 ? (frame - 1302) / (1338 - 1302) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0B132B' }}>
      {/* Mandatory Intro Music Bed (ALWAYS PandaPop First Intor Music.mp3, dynamically ducked) */}
      {enableStandaloneMusic && (
        <PandaPopAudioMixer
          introOnly
          musicSeed={musicSeed}
          episodeVoicePrefix={episodeVoicePrefix}
        />
      )}

      {/* Scene 1: 0.0s - 10.0s (0..600f) Saved AI Intro Video (Gemini Logo Removed) */}
      <Sequence from={0} durationInFrames={600}>
        <Scene1SavedIntroVideo />
      </Sequence>

      {/* Scene 2: 10.0s - 15.5s (600..930f) Fast Gameplay Preview Montage */}
      <Sequence from={600} durationInFrames={330}>
        <Scene2GameplayMontage theme={theme} />
      </Sequence>

      {/* Scene 3: 15.5s - 22.0s (930..1320f) Compact 6.5s Rules Board (60 Questions / 10 Seconds / 1 Point) */}
      <Sequence from={930} durationInFrames={390}>
        <Scene3RulesBoard
          assets={assets}
          totalQuestions={totalQuestions}
          secondsPerQuiz={secondsPerQuiz}
          watermarkVariant={theme === 'superhero' ? 'superhero' : 'panda'}
        />
      </Sequence>

      {/* Scene 4: 22.0s - 29.0s (1320..1740f) Saved Subscribe Button Video + SFX/Edits */}
      <Sequence from={1320} durationInFrames={420}>
        <Scene4SavedSubscribeVideo />
      </Sequence>

      {/* Cloned Voiceover Cues for Intro Scenes 1..4 */}
      {episodeVoicePrefix !== null &&
        [
          { id: 'INTRO_01', from: 30 },
          { id: 'INTRO_02', from: 608 },
          { id: 'INTRO_03', from: 936 },
          { id: 'INTRO_04', from: 1332 },
        ].map(({ id, from }) => {
          const cue = getVoiceCue(`${episodeVoicePrefix}${id}`);
          if (!cue) return null;
          return (
            <Sequence
              key={id}
              from={from}
              durationInFrames={cue.durationFrames}
            >
              <Audio src={staticFile(cue.file)} volume={1} />
            </Sequence>
          );
        })}

      {/* Organic 2D White Liquid Wave Transitions */}
      <WhiteLiquidWipe progress={wipe1} />
      <WhiteLiquidWipe progress={wipe2} />
    </AbsoluteFill>
  );
};
