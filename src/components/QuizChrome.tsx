import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { getVoiceCue } from '../data/voiceover';
import { DifficultyLevel, isBonusSlotNumber, PaletteKey, TIMINGS } from '../types';
import { BrandBackground } from './BrandBackground';
import { GoldenCoinPopup } from './GoldenCoinPopup';
import { TimerBar } from './TimerBar';

export const HEADER_FONT = "'Titan One', 'Fredoka', 'Arial Black', sans-serif";
export const FOOD_HEADER_FONT =
  "'Fredoka', 'Arial Rounded MT Bold', 'Trebuchet MS', sans-serif";
export const GUESS_WORD_FONT =
  "'Luckiest Guy', 'Baloo 2', 'Arial Black', sans-serif";
export const GUESS_WORD_NUM_FONT =
  "'Baloo 2', 'Luckiest Guy', 'Arial Black', sans-serif";
export const PROJECT6_HEADER_FONT =
  "'Lilita One', 'Bungee', 'Arial Black', sans-serif";
export const PROJECT6_NUM_FONT =
  "'Bungee', 'Lilita One', 'Arial Black', sans-serif";

export function renderFoodThemedWord(
  text: string,
  variant: 'cream' | 'honey',
  fontSize: number
): React.ReactNode {
  if (!text) return null;
  const isHoney = variant === 'honey';
  const crustColor = isHoney ? '#4A1800' : '#5A1E08';

  const foodFillLayers = isHoney
    ? [
        // 1. Glossy top sugar-icing cap
        'linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.42) 26%, rgba(255,255,255,0) 33%)',
        // 2. Colorful candy donut sprinkles inside letters
        'radial-gradient(circle at 20% 62%, #FF2A7A 2.8px, transparent 3.3px)',
        'radial-gradient(circle at 56% 74%, #FFFDF5 2.5px, transparent 3.0px)',
        'radial-gradient(circle at 82% 54%, #00D8FF 2.6px, transparent 3.1px)',
        'radial-gradient(circle at 38% 46%, #4CD964 2.4px, transparent 2.9px)',
        // 3. Diagonal golden waffle-cone weave structure
        'repeating-linear-gradient(45deg, rgba(165, 62, 0, 0.16) 0px, rgba(165, 62, 0, 0.16) 4px, transparent 4px, transparent 13px)',
        'repeating-linear-gradient(-45deg, rgba(165, 62, 0, 0.16) 0px, rgba(165, 62, 0, 0.16) 4px, transparent 4px, transparent 13px)',
        // 4. Rich melted honey-mango-cheddar base
        'linear-gradient(180deg, #FFF79A 0%, #FFD000 45%, #FF8C00 84%, #E65100 100%)',
      ].join(', ')
    : [
        // 1. Glossy top vanilla-frosting sheen
        'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.58) 28%, rgba(255,255,255,0) 36%)',
        // 2. Colorful bakery confetti sprinkles inside letters
        'radial-gradient(circle at 24% 64%, #FF3B7F 2.8px, transparent 3.3px)',
        'radial-gradient(circle at 64% 52%, #FF9F00 2.7px, transparent 3.2px)',
        'radial-gradient(circle at 84% 72%, #22C55E 2.6px, transparent 3.1px)',
        'radial-gradient(circle at 44% 78%, #0EA5E9 2.6px, transparent 3.1px)',
        // 3. Soft pastry icing stripe sheen
        'repeating-linear-gradient(-35deg, rgba(255, 145, 175, 0.14) 0px, rgba(255, 145, 175, 0.14) 5px, transparent 5px, transparent 15px)',
        // 4. Creamy strawberry-vanilla frosting base
        'linear-gradient(180deg, #FFFFFF 0%, #FFF5EB 50%, #FFD4E2 100%)',
      ].join(', ');

  const bgSizes = isHoney
    ? '100% 100%, 34px 34px, 34px 34px, 34px 34px, 34px 34px, 100% 100%, 100% 100%, 100% 100%'
    : '100% 100%, 36px 36px, 36px 36px, 36px 36px, 36px 36px, 100% 100%, 100% 100%';

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        fontFamily: FOOD_HEADER_FONT,
        fontWeight: 700,
        fontSize,
        letterSpacing: 2.6,
        lineHeight: 1.06,
      }}
    >
      {/* Layer 1: Creamy White Frosting Die-Cut Sticker Halo + 3D Drop Shadow */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          color: '#FFFDF7',
          WebkitTextStroke: '23px #FFFDF7',
          paintOrder: 'stroke fill',
          filter: 'drop-shadow(0 8px 0 rgba(35, 12, 0, 0.34))',
        }}
      >
        {text}
      </span>

      {/* Layer 2: Chunky 3D Toasted Chocolate-Wafer Crust Extrusion */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          transform: 'translateY(4px)',
          color: '#361000',
          WebkitTextStroke: `13px #361000`,
          paintOrder: 'stroke fill',
        }}
      >
        {text}
      </span>

      {/* Layer 3: Inner Cocoa Outline */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          color: crustColor,
          WebkitTextStroke: `12px ${crustColor}`,
          paintOrder: 'stroke fill',
        }}
      >
        {text}
      </span>

      {/* Layer 4: Food-Glazed & Sprinkle-Textured Interior Fill */}
      <span
        style={{
          position: 'relative',
          backgroundImage: foodFillLayers,
          backgroundSize: bgSizes,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          color: 'transparent',
        }}
      >
        {text}
      </span>
    </span>
  );
}

export function renderSuperheroThemedWord(
  text: string,
  variant: 'hero' | 'power' | 'villain',
  fontSize: number
): React.ReactNode {
  if (!text) return null;
  const fillGradient =
    variant === 'villain'
      ? [
          'linear-gradient(180deg, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 34%)',
          'radial-gradient(circle at 25% 65%, rgba(255,255,255,0.28) 2px, transparent 2.6px)',
          'linear-gradient(180deg, #F5D0FE 0%, #C026D3 45%, #7E22CE 82%, #BE123C 100%)',
        ].join(', ')
      : variant === 'power'
      ? [
          'linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 34%)',
          'radial-gradient(circle at 25% 65%, rgba(255,255,255,0.34) 2.2px, transparent 2.8px)',
          'linear-gradient(180deg, #FFF78A 0%, #FFD000 42%, #FF6B00 80%, #D91B38 100%)',
        ].join(', ')
      : [
          'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0) 36%)',
          'radial-gradient(circle at 25% 65%, rgba(59,130,246,0.24) 2px, transparent 2.6px)',
          'linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 56%, #93C5FD 100%)',
        ].join(', ');

  const bgSizes = '100% 100%, 16px 16px, 100% 100%';
  const inkColor = '#0A143A';

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        fontFamily: HEADER_FONT,
        fontWeight: 400,
        fontSize,
        letterSpacing: 2.4,
        lineHeight: 1.05,
        transform: 'skewX(-6deg)',
      }}
    >
      {/* Layer 1: Crisp White Comic Die-Cut Sticker Halo + Hard Comic 3D Drop Shadow */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          color: '#FFFFFF',
          WebkitTextStroke: '21px #FFFFFF',
          paintOrder: 'stroke fill',
          filter: 'drop-shadow(0 7px 0 rgba(7, 14, 46, 0.45))',
        }}
      >
        {text}
      </span>
      {/* Layer 2: Hard Comic Ink 3D Extrusion */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          transform: 'translate(2px, 4px)',
          color: inkColor,
          WebkitTextStroke: `12px ${inkColor}`,
          paintOrder: 'stroke fill',
        }}
      >
        {text}
      </span>
      {/* Layer 3: Inner Comic Ink Outline */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          color: inkColor,
          WebkitTextStroke: `10px ${inkColor}`,
          paintOrder: 'stroke fill',
        }}
      >
        {text}
      </span>
      {/* Layer 4: Comic Halftone + Metallic Gradient Fill */}
      <span
        style={{
          position: 'relative',
          backgroundImage: fillGradient,
          backgroundSize: bgSizes,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          color: 'transparent',
        }}
      >
        {text}
      </span>
    </span>
  );
}

const SuperheroTextElements: React.FC<{
  side: 'left' | 'right';
  isVillain?: boolean;
}> = ({ side, isVillain = false }) => {
  const boltColor = isVillain ? '#E879F9' : '#FFD426';
  const accentColor = isVillain ? '#22C55E' : '#38BDF8';
  return (
    <svg
      width="48"
      height="54"
      viewBox="0 0 48 54"
      style={{
        flexShrink: 0,
        transform: side === 'right' ? 'scaleX(-1)' : undefined,
        filter: 'drop-shadow(0 3px 0 #091233)',
      }}
    >
      {/* Dynamic Comic Lightning Bolt */}
      <polygon
        points="26,3 10,27 21,27 16,50 38,22 25,22"
        fill={boltColor}
        stroke="#091233"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* 4-Point Cosmic Hero Starburst */}
      <path
        d="M39,7 L41,13 L47,15 L41,17 L39,23 L37,17 L31,15 L37,13 Z"
        fill={accentColor}
        stroke="#091233"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Comic Action Speed Lines */}
      <line
        x1="4"
        y1="14"
        x2="13"
        y2="16"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="2"
        y1="38"
        x2="11"
        y2="34"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
};

export function renderCartoonWord(
  text: string,
  fillColor: string,
  fontSize: number,
  strokeColor = '#9E1F00'
): React.ReactNode {
  if (!text) return null;
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        fontFamily: HEADER_FONT,
        fontWeight: 400,
        fontSize,
        letterSpacing: 2,
        lineHeight: 1.05,
      }}
    >
      {/* Outer white sticker halo + drop shadow */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          color: '#FFFFFF',
          WebkitTextStroke: '20px #FFFFFF',
          paintOrder: 'stroke fill',
          filter: 'drop-shadow(0 7px 0 rgba(0,0,0,0.30))',
        }}
      >
        {text}
      </span>
      {/* Inner deep cartoon outline + vibrant fill */}
      <span
        style={{
          position: 'relative',
          color: fillColor,
          WebkitTextStroke: `10px ${strokeColor}`,
          paintOrder: 'stroke fill',
        }}
      >
        {text}
      </span>
    </span>
  );
}

export function renderGuessWordHeaderWord(
  text: string,
  variant: 'main' | 'gold',
  fontSize: number
): React.ReactNode {
  if (!text) return null;
  const fillGrad =
    variant === 'gold'
      ? 'repeating-linear-gradient(-35deg, rgba(255,255,255,0.20) 0px, rgba(255,255,255,0.20) 7px, transparent 7px, transparent 14px), linear-gradient(180deg, #FFF9A6 0%, #FFD426 46%, #FF6B00 100%)'
      : 'repeating-linear-gradient(-35deg, rgba(255,255,255,0.24) 0px, rgba(255,255,255,0.24) 7px, transparent 7px, transparent 14px), linear-gradient(180deg, #FFFFFF 0%, #BAE6FD 55%, #38BDF8 100%)';

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        fontFamily: GUESS_WORD_FONT,
        fontWeight: 400,
        fontSize,
        letterSpacing: 4.4,
        lineHeight: 1.05,
        paddingTop: 4,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          paddingTop: 4,
          color: '#FFFFFF',
          WebkitTextStroke: '18px #FFFFFF',
          paintOrder: 'stroke fill',
          filter: 'drop-shadow(0 7px 0 rgba(8, 16, 48, 0.44))',
        }}
      >
        {text}
      </span>
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          paddingTop: 4,
          transform: 'translateY(3px)',
          color: '#0D1E54',
          WebkitTextStroke: '11px #0D1E54',
          paintOrder: 'stroke fill',
        }}
      >
        {text}
      </span>
      <span
        style={{
          position: 'relative',
          backgroundImage: fillGrad,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          color: 'transparent',
        }}
      >
        {text}
      </span>
    </span>
  );
}

/**
 * Project 6 Header Typography:
 * - Clean, ultra-readable `Lilita One` display font with smooth gradient fill
 *   (no busy internal dots/stripes so letters read effortlessly at any speed)
 */
export function renderProject6HeaderWord(
  text: string,
  variant: 'ice' | 'gold' | 'crimson',
  fontSize: number
): React.ReactNode {
  if (!text) return null;

  const fillGrad =
    variant === 'gold'
      ? 'linear-gradient(180deg, #FFF79A 0%, #FFD426 52%, #FF9500 100%)'
      : variant === 'crimson'
      ? 'linear-gradient(180deg, #FFE4E6 0%, #FB7185 52%, #E11D48 100%)'
      : 'linear-gradient(180deg, #FFFFFF 0%, #F0F9FF 55%, #DBEAFE 100%)';

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        fontFamily: PROJECT6_HEADER_FONT,
        fontWeight: 400,
        fontSize,
        letterSpacing: 3.0,
        lineHeight: 1.04,
      }}
    >
      {/* Outer Pure White Die-Cut Sticker Halo + Hard 3D Shadow */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          color: '#FFFFFF',
          WebkitTextStroke: '21px #FFFFFF',
          paintOrder: 'stroke fill',
          filter: 'drop-shadow(0 7px 0 rgba(8, 12, 42, 0.42))',
        }}
      >
        {text}
      </span>
      {/* Crisp Inner Ink Outline */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          color: '#0D1B4C',
          WebkitTextStroke: '11px #0D1B4C',
          paintOrder: 'stroke fill',
        }}
      >
        {text}
      </span>
      {/* Clean Smooth Gradient Fill */}
      <span
        style={{
          position: 'relative',
          backgroundImage: fillGrad,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          color: 'transparent',
        }}
      >
        {text}
      </span>
    </span>
  );
}

/**
 * Highlighted Box Badge for numbers in titles (e.g. the "4" in "SPOT [4] IMPOSTERS").
 */
export const Project6NumberHighlightBox: React.FC<{
  numText: string;
  fontSize?: number;
}> = ({ numText, fontSize = 68 }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: Math.round(fontSize * 1.18),
      height: Math.round(fontSize * 1.14),
      padding: '0 14px',
      borderRadius: 20,
      background: 'linear-gradient(180deg, #FF5E7E 0%, #E11D48 62%, #9F1239 100%)',
      border: '5px solid #FFFFFF',
      boxShadow:
        '0 7px 0 rgba(8, 12, 42, 0.45), 0 0 22px rgba(255, 94, 126, 0.65), inset 0 3px 6px rgba(255,255,255,0.4)',
      fontFamily: PROJECT6_HEADER_FONT,
      fontSize,
      lineHeight: 1,
      color: '#FFE135',
      WebkitTextStroke: '4px #0D1B4C',
      paintOrder: 'stroke fill',
    }}
  >
    {numText}
  </span>
);

const DIFFICULTY_STAR_META: Array<{
  level: DifficultyLevel;
  color: string;
  glow: string;
}> = [
  { level: 'easy', color: '#4DFF4D', glow: 'rgba(77,255,77,0.95)' },
  { level: 'medium', color: '#FFB81C', glow: 'rgba(255,184,28,0.95)' },
  { level: 'hard', color: '#FF3B5C', glow: 'rgba(255,59,92,0.95)' },
  { level: 'impossible', color: '#E879F9', glow: 'rgba(232,121,249,0.95)' },
];

const DIFFICULTY_LEVEL_INDEX: Record<DifficultyLevel, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
  impossible: 4,
};

/**
 * Project 6 Modified Quiz Number Plate:
 * - Bright Royal-Blue & Gold glossy arcade crest with crisp white sticker halo
 * - Displays 4 stars (Easy=1 Green, Medium=2 Gold, Hard=3 Red, Impossible=4 Magenta)
 *   where active stars light up in the current difficulty mode's signature color
 */
export const Project6SerialBadge: React.FC<{
  serialText: string;
  difficulty?: DifficultyLevel;
}> = ({ serialText, difficulty = 'easy' }) => {
  const activeCount = DIFFICULTY_LEVEL_INDEX[difficulty];
  const activeMeta = DIFFICULTY_STAR_META[activeCount - 1];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        viewBox="0 0 212 150"
        width="100%"
        height="100%"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <linearGradient id="p6-badge-rim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF59D" />
            <stop offset="48%" stopColor="#FFD426" />
            <stop offset="100%" stopColor="#FF8C00" />
          </linearGradient>
          <linearGradient id="p6-badge-core" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="50%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F256E" />
          </linearGradient>
        </defs>
        {/* Outer White Sticker Halo + Rounded Crest Body */}
        <path
          d="M 46 10 L 166 10 Q 196 10 196 40 L 196 96 Q 196 126 166 132 L 106 142 L 46 132 Q 16 126 16 96 L 16 40 Q 16 10 46 10 Z"
          fill="url(#p6-badge-rim)"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinejoin="round"
        />
        {/* Inner Glossy Royal-Blue Crest */}
        <path
          d="M 50 19 L 162 19 Q 186 19 186 43 L 186 93 Q 186 117 162 123 L 106 132 L 50 123 Q 26 117 26 93 L 26 43 Q 26 19 50 19 Z"
          fill="url(#p6-badge-core)"
          stroke="#0A1747"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* Top glossy arc */}
        <rect
          x="42"
          y="25"
          width="128"
          height="18"
          rx="9"
          fill="rgba(255,255,255,0.28)"
        />
        {/* 4 Difficulty Mode Stars neatly tucked along bottom of crest */}
        {DIFFICULTY_STAR_META.map((st, idx) => {
          const cx = 56 + idx * 33;
          const cy = 104;
          const isActive = idx < activeCount;
          const r = isActive ? 12 : 9;
          const pts = Array.from({ length: 10 })
            .map((_, pIdx) => {
              const ang = -Math.PI / 2 + (pIdx * Math.PI) / 5;
              const rad = pIdx % 2 === 0 ? r : r * 0.45;
              return `${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={st.level}
              points={pts}
              fill={isActive ? activeMeta.color : 'rgba(255,255,255,0.20)'}
              stroke={isActive ? '#FFFFFF' : 'rgba(255,255,255,0.42)'}
              strokeWidth={isActive ? 2.2 : 1.2}
              style={
                isActive
                  ? { filter: `drop-shadow(0 0 6px ${activeMeta.glow})` }
                  : undefined
              }
            />
          );
        })}
      </svg>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '39%',
          transform: 'translate(-50%, -50%)',
          fontFamily: PROJECT6_HEADER_FONT,
          fontWeight: 400,
          fontSize: 58,
          color: '#FFE135',
          WebkitTextStroke: '5px #0A1747',
          paintOrder: 'stroke fill',
          textShadow: '0 4px 0 #060D2B',
          lineHeight: 1,
        }}
      >
        {serialText}
      </div>
    </div>
  );
};

export const GuessWordSerialBadge: React.FC<{
  serialText: string;
  difficulty?: DifficultyLevel;
}> = ({ serialText, difficulty = 'easy' }) => (
  <div
    style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <svg
      viewBox="0 0 204 146"
      width="100%"
      height="100%"
      style={{ position: 'absolute', inset: 0 }}
    >
      <defs>
        <linearGradient id="gtw-badge-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF078" />
          <stop offset="50%" stopColor="#FF9E00" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
        <linearGradient id="gtw-badge-core" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="55%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#09143E" />
        </linearGradient>
      </defs>
      {/* Crisp Rounded Arcade Ticket / Pill Crest with White Die-Cut Sticker Halo */}
      <rect
        x="18"
        y="8"
        width="168"
        height="128"
        rx="32"
        fill="url(#gtw-badge-rim)"
        stroke="#FFFFFF"
        strokeWidth="7"
      />
      <rect
        x="28"
        y="18"
        width="148"
        height="108"
        rx="24"
        fill="url(#gtw-badge-core)"
        stroke="#0B163C"
        strokeWidth="4"
      />
      {/* Top glossy highlight */}
      <rect
        x="42"
        y="24"
        width="120"
        height="16"
        rx="8"
        fill="rgba(255,255,255,0.22)"
      />
      {/* 4 Difficulty Mode Stars BELOW the Number (1 active per mode with mode color) */}
      {DIFFICULTY_STAR_META.map((st, idx) => {
        const cx = 56 + idx * 30.5;
        const cy = 107;
        const isActive = st.level === difficulty;
        const r = isActive ? 11.5 : 8.5;
        const pts = Array.from({ length: 10 })
          .map((_, pIdx) => {
            const ang = -Math.PI / 2 + (pIdx * Math.PI) / 5;
            const rad = pIdx % 2 === 0 ? r : r * 0.45;
            return `${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={st.level}
            points={pts}
            fill={isActive ? st.color : 'rgba(255,255,255,0.22)'}
            stroke={isActive ? '#FFFFFF' : 'rgba(255,255,255,0.38)'}
            strokeWidth={isActive ? 2.2 : 1.2}
            style={
              isActive
                ? { filter: `drop-shadow(0 0 6px ${st.glow})` }
                : undefined
            }
          />
        );
      })}
    </svg>
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '41%',
        transform: 'translate(-50%, -50%)',
        fontFamily: GUESS_WORD_NUM_FONT,
        fontWeight: 800,
        fontSize: 56,
        color: '#FFE135',
        WebkitTextStroke: '5px #09143E',
        paintOrder: 'stroke fill',
        textShadow: '0 4px 0 #050B24',
        lineHeight: 1,
      }}
    >
      {serialText}
    </div>
  </div>
);

export const SuperheroSerialBadge: React.FC<{ serialText: string }> = ({
  serialText,
}) => (
  <div
    style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {/* Superhero Comic Shield Crest SVG */}
    <svg
      viewBox="0 0 204 136"
      width="100%"
      height="100%"
      style={{ position: 'absolute', inset: 0 }}
    >
      <defs>
        <linearGradient id="hero-badge-rim" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF59D" />
          <stop offset="48%" stopColor="#FFD426" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <radialGradient id="hero-badge-core" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="65%" stopColor="#0F2A84" />
          <stop offset="100%" stopColor="#061242" />
        </radialGradient>
      </defs>
      {/* Left & right mini hero wings */}
      <polygon
        points="24,44 4,34 14,56 4,68 24,72"
        fill="#FFD426"
        stroke="#091233"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <polygon
        points="180,44 200,34 190,56 200,68 180,72"
        fill="#FFD426"
        stroke="#091233"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Outer white sticker border + heroic shield body */}
      <path
        d="M102,8 L166,24 L158,86 C154,108 130,124 102,131 C74,124 50,108 46,86 L38,24 Z"
        fill="url(#hero-badge-rim)"
        stroke="#FFFFFF"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      {/* Crimson inner accent ring */}
      <path
        d="M102,16 L156,30 L149,83 C146,101 125,115 102,121 C79,115 58,101 55,83 L48,30 Z"
        fill="#DC2626"
        stroke="#091233"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Deep vibranium blue core */}
      <path
        d="M102,25 L146,37 L140,80 C137,94 121,106 102,111 C83,106 67,94 64,80 L58,37 Z"
        fill="url(#hero-badge-core)"
        stroke="#FFD426"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Top golden star */}
      <polygon
        points="102,15 105,22 112,23 107,27 108,34 102,30 96,34 97,27 92,23 99,22"
        fill="#FFF59D"
        stroke="#091233"
        strokeWidth="1.8"
      />
    </svg>
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '48%',
        transform: 'translate(-50%, -50%)',
        fontFamily: HEADER_FONT,
        fontWeight: 400,
        fontSize: 44,
        color: '#FFD426',
        WebkitTextStroke: '4px #091233',
        paintOrder: 'stroke fill',
        textShadow: '0 3px 0 #060D28',
        lineHeight: 1,
      }}
    >
      {serialText}
    </div>
  </div>
);

interface QuizChromeProps {
  quizId: number;
  paletteKey: PaletteKey;
  promptPrefix: string;
  promptHighlight: string;
  promptSuffix: string;
  leftImageSrc?: string;
  rightImageSrc?: string;
  leftEmojiCode?: string;
  rightEmojiCode?: string;
  customBackground?: React.ReactNode;
  showWatermark?: boolean;
  timerAppearFrame?: number;
  timerStartFrame?: number;
  timerDurationFrames?: number;
  revealStartFrame?: number;
  /** Frame offset inside QuizScene before the prompt voiceover plays (default 10) */
  voicePromptOffsetFrames?: number;
  /** Optional custom voiceover paths relative to public/ (overrides Q{id} lookup) */
  customStartVoiceSrc?: string;
  customRevealVoiceSrc?: string;
  /** Optional voiceover cue ID prefix (defaults to 'Q'; null disables auto cue lookup) */
  voiceCuePrefix?: string | null;
  /** Optional chrome visual variant ('default' | 'guess_the_word' | 'project6') */
  chromeVariant?: 'default' | 'guess_the_word' | 'project6';
  /** Optional difficulty level for mode-colored star indicator */
  difficulty?: DifficultyLevel;
  children: React.ReactNode;
  overlayChildren?: React.ReactNode;
}

/**
 * Shared PandaPop Quiz UI Shell:
 * - BrandBackground (or custom stage background like Shuffle Box meadow) + subtle watermarks
 * - Entrance pop.wav + Answer reveal bell.wav
 * - Top-left serial badge (SL NO C.png)
 * - Top-center Titan One sticker prompt with optional flanking animal/emoji icons
 * - Top-right PandaPop logo
 * - Fixed-size bottom TimerBar + GoldenCoinPopup (+1 POINT) on reveal
 */
export const QuizChrome: React.FC<QuizChromeProps> = ({
  quizId,
  paletteKey,
  promptPrefix,
  promptHighlight,
  promptSuffix,
  leftImageSrc,
  rightImageSrc,
  leftEmojiCode,
  rightEmojiCode,
  customBackground,
  showWatermark = true,
  timerAppearFrame = 0,
  timerStartFrame = TIMINGS.timerSlideInFrames,
  timerDurationFrames = TIMINGS.timerFrames,
  revealStartFrame = TIMINGS.timerSlideInFrames + TIMINGS.timerFrames,
  voicePromptOffsetFrames = 10,
  customStartVoiceSrc,
  customRevealVoiceSrc,
  voiceCuePrefix,
  chromeVariant,
  difficulty,
  children,
  overlayChildren,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isRevealed = frame >= revealStartFrame;

  const uiPop = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 190 },
  });

  const badgeTilt = Math.sin(frame * 0.05) * 1.8;
  const logoFloat = Math.sin(frame * 0.06 + 1.2) * 3.5;
  const promptScale = 1 + Math.sin(frame * 0.055) * 0.012;
  const headerEmojiWiggle = Math.sin(frame * 0.08) * 5;
  const serialText = String(quizId).padStart(2, '0');

  const fullTitleLength = [promptPrefix, promptHighlight, promptSuffix]
    .filter(Boolean)
    .join(' ').length;
  const isFoodEpisode = voiceCuePrefix === 'EP2_Q';
  const isSuperheroEpisode = voiceCuePrefix === 'EP3_Q';
  const isProject6 =
    chromeVariant === 'project6' || voiceCuePrefix === 'EP6_Q';
  const isGuessTheWord =
    !isProject6 &&
    (chromeVariant === 'guess_the_word' || voiceCuePrefix === 'GTW1_Q');
  const isVillainPrompt = promptHighlight.toUpperCase().includes('VILLAIN');
  const baseFontSize = isProject6
    ? fullTitleLength > 24
      ? 66
      : 78
    : isGuessTheWord
    ? fullTitleLength > 24
      ? 62
      : 74
    : isFoodEpisode || isSuperheroEpisode
    ? fullTitleLength > 24
      ? 56
      : fullTitleLength > 19
      ? 62
      : 68
    : fullTitleLength > 24
    ? 54
    : 62;
  const highlightFontSize = isProject6
    ? fullTitleLength > 24
      ? 72
      : 84
    : isGuessTheWord
    ? fullTitleLength > 24
      ? 68
      : 82
    : isFoodEpisode || isSuperheroEpisode
    ? fullTitleLength > 24
      ? 62
      : fullTitleLength > 19
      ? 69
      : 76
    : fullTitleLength > 24
    ? 60
    : 68;

  const resolvedLeftIcon = leftImageSrc
    ? staticFile(leftImageSrc)
    : leftEmojiCode
    ? staticFile(`emojis/${leftEmojiCode}.svg`)
    : undefined;

  const resolvedRightIcon = rightImageSrc
    ? staticFile(rightImageSrc)
    : rightEmojiCode
    ? staticFile(`emojis/${rightEmojiCode}.svg`)
    : undefined;

  return (
    <AbsoluteFill>
      {customBackground ?? (
        <BrandBackground
          paletteKey={paletteKey}
          showWatermark={showWatermark}
          watermarkVariant={
            isProject6
              ? 'project6'
              : isGuessTheWord
              ? 'guess_the_word'
              : isSuperheroEpisode
              ? 'superhero'
              : 'panda'
          }
        />
      )}

      {/* Single entrance pop & Answer reveal unique SFX (same as Project 1 & 2) */}
      <Sequence from={4} durationInFrames={20}>
        <Audio src={staticFile('sfx/single_pop.wav')} volume={0.30} />
      </Sequence>
      <Sequence from={revealStartFrame} durationInFrames={80}>
        <Audio src={staticFile('sfx/answer_reveal.wav')} volume={0.60} />
      </Sequence>

      {/* Cloned Voiceover Prompt & Bonus Answer Reveal */}
      {(() => {
        if (customStartVoiceSrc || customRevealVoiceSrc) {
          return (
            <>
              {customStartVoiceSrc && (
                <Sequence from={voicePromptOffsetFrames} durationInFrames={150}>
                  <Audio src={staticFile(customStartVoiceSrc)} volume={1} />
                </Sequence>
              )}
              {customRevealVoiceSrc && (
                <Sequence from={revealStartFrame + 16} durationInFrames={150}>
                  <Audio src={staticFile(customRevealVoiceSrc)} volume={1} />
                </Sequence>
              )}
            </>
          );
        }
        const padId = String(quizId).padStart(2, '0');
        const isBonus = isBonusSlotNumber(quizId);
        const prefix = voiceCuePrefix === undefined ? 'Q' : voiceCuePrefix;
        const startCue = prefix
          ? getVoiceCue(`${prefix}${padId}_START`) ??
            getVoiceCue(isBonus ? `${prefix}${padId}_START` : `${prefix}${padId}`)
          : undefined;
        const revCue = prefix ? getVoiceCue(`${prefix}${padId}_REV`) : undefined;
        return (
          <>
            {startCue && (
              <Sequence
                from={voicePromptOffsetFrames}
                durationInFrames={startCue.durationFrames}
              >
                <Audio src={staticFile(startCue.file)} volume={1} />
              </Sequence>
            )}
            {revCue && (
              <Sequence
                from={revealStartFrame + 10}
                durationInFrames={revCue.durationFrames}
              >
                <Audio src={staticFile(revCue.file)} volume={1} />
              </Sequence>
            )}
          </>
        );
      })()}

      {/* Main Quiz Content Stage */}
      {children}

      {/* Top-Left Quiz Number Badge (Superhero Shield Crest for Project 3; SL NO C.png for Ep1/2) */}
      <div
        style={{
          position: 'absolute',
          left: 44,
          top: isSuperheroEpisode ? 6 : 4,
          width: isSuperheroEpisode ? 174 : 204,
          height: isSuperheroEpisode ? 116 : 136,
          transform: `scale(${uiPop}) rotate(${badgeTilt}deg)`,
          filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.35))',
          zIndex: 30,
        }}
      >
        {isProject6 ? (
          <Project6SerialBadge serialText={serialText} difficulty={difficulty} />
        ) : isGuessTheWord ? (
          <GuessWordSerialBadge serialText={serialText} difficulty={difficulty} />
        ) : isSuperheroEpisode ? (
          <SuperheroSerialBadge serialText={serialText} />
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
                left: '50.42%',
                top: '47.75%',
                transform: 'translate(-50%, -50%)',
                fontFamily: 'Arial Black, Impact, sans-serif',
                fontWeight: 900,
                fontSize: 54,
                color: '#FFD426',
                WebkitTextStroke: '4px #0E1F5C',
                paintOrder: 'stroke fill',
                textShadow: '0 3px 0 #0A143D',
                lineHeight: 1,
              }}
            >
              {serialText}
            </div>
          </>
        )}
      </div>

      {/* Top-Center Prompt Text */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: isProject6 ? 34 : isGuessTheWord ? 52 : isFoodEpisode ? 32 : 38,
          transform: `translateX(-50%) scale(${uiPop * promptScale})`,
          display: 'flex',
          alignItems: 'center',
          gap: isProject6 ? 24 : isGuessTheWord ? 28 : isFoodEpisode ? 20 : 18,
          whiteSpace: 'nowrap',
          zIndex: 30,
        }}
      >
        {!isProject6 && resolvedLeftIcon && (
          <img
            src={resolvedLeftIcon}
            alt=""
            style={{
              width: isFoodEpisode ? 84 : 76,
              height: isFoodEpisode ? 84 : 76,
              objectFit: 'contain',
              transform: `rotate(${-12 + headerEmojiWiggle}deg)`,
              filter:
                'drop-shadow(0 0 4px #FFFFFF) drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 5px 8px rgba(0,0,0,0.35))',
            }}
          />
        )}
        {isProject6 ? (
          <>
            {promptPrefix.trim().endsWith(' 4') ? (
              <>
                {renderProject6HeaderWord(
                  promptPrefix.replace(/\s+4$/, ''),
                  'ice',
                  baseFontSize
                )}
                <Project6NumberHighlightBox numText="4" fontSize={baseFontSize - 4} />
              </>
            ) : (
              renderProject6HeaderWord(promptPrefix, 'ice', baseFontSize)
            )}
            {renderProject6HeaderWord(
              promptHighlight,
              promptHighlight.toUpperCase().includes('TRAP') ? 'crimson' : 'gold',
              highlightFontSize
            )}
            {renderProject6HeaderWord(promptSuffix, 'ice', baseFontSize)}
          </>
        ) : isGuessTheWord ? (
          <>
            {renderGuessWordHeaderWord(promptPrefix, 'main', baseFontSize)}
            {renderGuessWordHeaderWord(
              promptHighlight,
              'gold',
              highlightFontSize
            )}
            {renderGuessWordHeaderWord(promptSuffix, 'main', baseFontSize)}
          </>
        ) : isFoodEpisode ? (
          <>
            {renderFoodThemedWord(promptPrefix, 'cream', baseFontSize)}
            {renderFoodThemedWord(promptHighlight, 'honey', highlightFontSize)}
            {renderFoodThemedWord(promptSuffix, 'cream', baseFontSize)}
          </>
        ) : isSuperheroEpisode ? (
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <SuperheroTextElements side="left" isVillain={isVillainPrompt} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {renderSuperheroThemedWord(promptPrefix, 'hero', baseFontSize)}
              {renderSuperheroThemedWord(
                promptHighlight,
                isVillainPrompt ? 'villain' : 'power',
                highlightFontSize
              )}
              {renderSuperheroThemedWord(promptSuffix, 'hero', baseFontSize)}
            </div>
            <SuperheroTextElements side="right" isVillain={isVillainPrompt} />
          </div>
        ) : (
          <>
            {renderCartoonWord(promptPrefix, '#FFFFFF', baseFontSize)}
            {renderCartoonWord(promptHighlight, '#FFE135', highlightFontSize)}
            {renderCartoonWord(promptSuffix, '#FFFFFF', baseFontSize)}
          </>
        )}
        {!isProject6 && resolvedRightIcon && (
          <img
            src={resolvedRightIcon}
            alt=""
            style={{
              width: isFoodEpisode ? 84 : 76,
              height: isFoodEpisode ? 84 : 76,
              objectFit: 'contain',
              transform: `rotate(${12 - headerEmojiWiggle}deg)`,
              filter:
                'drop-shadow(0 0 4px #FFFFFF) drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 5px 8px rgba(0,0,0,0.35))',
            }}
          />
        )}
      </div>

      {/* Top-Right PandaPop Logo */}
      <div
        style={{
          position: 'absolute',
          right: 42,
          top: isSuperheroEpisode ? 6 : 4,
          width: isSuperheroEpisode ? 162 : 186,
          height: isSuperheroEpisode ? 118 : 138,
          transform: `scale(${uiPop}) translateY(${logoFloat}px)`,
          filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.35))',
          zIndex: 30,
        }}
      >
        <img
          src={staticFile('assets/logo.png')}
          alt="PandaPop Quiz"
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </div>

      {/* Side Vertical Watermarks with White YouTube Logo */}
      {(['left', 'right'] as const).map((side) => (
        <div
          key={side}
          style={{
            position: 'absolute',
            [side]: 26,
            top: 148 + 765 / 2,
            transform:
              side === 'left'
                ? 'translate(-50%, -50%) rotate(-90deg)'
                : 'translate(50%, -50%) rotate(-90deg)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: 'Arial Black, sans-serif',
            fontSize: 18,
            letterSpacing: 3,
            color: '#FFFFFF',
            opacity: 0.35,
            textShadow: '0 2px 5px rgba(0,0,0,0.22)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 25,
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            style={{
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.20))',
              flexShrink: 0,
            }}
          >
            <path
              fill="#FFFFFF"
              fillRule="evenodd"
              clipRule="evenodd"
              d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
            />
          </svg>
          <span>PANDAPOP QUIZ</span>
        </div>
      ))}

      {/* Optional top-layer overlays (e.g., answer marks above box) */}
      {overlayChildren}

      {/* Bottom Timer Bar + Sliding Icon Marker */}
      <TimerBar
        appearFrame={timerAppearFrame}
        startFrame={timerStartFrame}
        durationFrames={timerDurationFrames}
        variant={
          isProject6
            ? 'project6'
            : isGuessTheWord
            ? 'guess_the_word'
            : isSuperheroEpisode
            ? 'superhero'
            : 'default'
        }
      />

      {/* Bottom-Right +1 Golden Panda Coin Popup on Reveal */}
      {isRevealed && <GoldenCoinPopup startFrame={revealStartFrame + 8} />}
    </AbsoluteFill>
  );
};
