import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { StickerImg } from './bonus/bonusShared';
import { GUESS_WORD_FONT } from './QuizChrome';

interface GtwThumbnailLayoutProps {
  leftClueSrc: string;
  rightClueSrc: string;
  stageStyle: 'royal_blue' | 'white_cyan_card' | 'ocean_cyan';
  badgeText?: string;
}

const GtwThumbnailLayout: React.FC<GtwThumbnailLayoutProps> = ({
  leftClueSrc,
  rightClueSrc,
  stageStyle,
  badgeText = '60 PUZZLES!',
}) => {
  const isCard = stageStyle === 'white_cyan_card';
  const stageBg =
    stageStyle === 'ocean_cyan'
      ? 'radial-gradient(circle at 50% 54%, #38BDF8 0%, #0284C7 48%, #0A2E7A 100%)'
      : 'radial-gradient(circle at 50% 54%, #103A94 0%, #07205E 52%, #03103A 100%)';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isCard ? '#00C8FF' : '#051B5E',
        overflow: 'hidden',
      }}
    >
      {/* Top Crimson-Red Viral Banner: GUESS THE (White) WORD (Yellow) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 158,
          background:
            'linear-gradient(180deg, #F01828 0%, #D40D1C 72%, #A80612 100%)',
          borderBottom: isCard ? 'none' : '8px solid #FFFFFF',
          boxShadow: '0 10px 24px rgba(0,0,0,0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 26,
          zIndex: 20,
        }}
      >
        <span
          style={{
            fontFamily: GUESS_WORD_FONT,
            fontSize: 112,
            letterSpacing: 3.5,
            lineHeight: 1,
            paddingTop: 10,
            color: '#FFFFFF',
            textShadow: '0 6px 0 #70030C, 0 10px 18px rgba(0,0,0,0.45)',
          }}
        >
          GUESS THE
        </span>
        <span
          style={{
            fontFamily: GUESS_WORD_FONT,
            fontSize: 116,
            letterSpacing: 3.5,
            lineHeight: 1,
            paddingTop: 10,
            color: '#FFE135',
            textShadow: '0 6px 0 #70030C, 0 10px 18px rgba(0,0,0,0.45)',
          }}
        >
          WORD
        </span>
      </div>

      {/* Lower Stage: Royal Blue Sunburst OR White Cyan-Bordered Pop Card */}
      {isCard ? (
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            top: 168,
            bottom: 16,
            borderRadius: 34,
            backgroundColor: '#FFFFFF',
            border: '10px solid #00E5FF',
            boxShadow: 'inset 0 0 36px rgba(0, 180, 255, 0.16), 0 10px 24px rgba(0,0,0,0.28)',
            overflow: 'hidden',
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 158,
            bottom: 0,
            background: stageBg,
            overflow: 'hidden',
          }}
        >
          {/* Subtle Sunburst Glow behind Clues */}
          <svg
            viewBox="-700 -400 1400 800"
            width="100%"
            height="100%"
            style={{ position: 'absolute', inset: 0, opacity: 0.18 }}
          >
            {Array.from({ length: 18 }).map((_, i) => (
              <polygon
                key={i}
                points="0,0 -44,-900 44,-900"
                fill="#FFFFFF"
                transform={`rotate(${i * 20})`}
              />
            ))}
          </svg>
          {/* Bright Spotlight behind each emoji */}
          <div
            style={{
              position: 'absolute',
              left: 290,
              top: 280,
              width: 380,
              height: 380,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0) 70%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: 290,
              top: 280,
              width: 380,
              height: 380,
              transform: 'translate(50%, -50%)',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0) 70%)',
            }}
          />
        </div>
      )}

      {/* Center Equation: Huge Clue A + Plus Sign + Huge Clue B */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 444,
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
          zIndex: 15,
        }}
      >
        <div style={{ transform: 'rotate(-5deg)' }}>
          <StickerImg
            src={leftClueSrc}
            size={410}
            outlinePx={isCard ? 6 : 9}
          />
        </div>

        {/* Crisp Giant + Symbol */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: -6,
          }}
        >
          <span
            style={{
              fontFamily: 'Arial Black, Impact, sans-serif',
              fontWeight: 900,
              fontSize: 196,
              lineHeight: 0.8,
              color: isCard ? '#0F172A' : '#FFFFFF',
              WebkitTextStroke: isCard ? '10px #0F172A' : '14px #0A1E5E',
              paintOrder: 'stroke fill',
              filter: isCard
                ? 'drop-shadow(0 6px 10px rgba(0,0,0,0.18))'
                : 'drop-shadow(0 8px 14px rgba(0,0,0,0.42))',
            }}
          >
            +
          </span>
        </div>

        <div style={{ transform: 'rotate(5deg)' }}>
          <StickerImg
            src={rightClueSrc}
            size={410}
            outlinePx={isCard ? 6 : 9}
          />
        </div>
      </div>

      {/* Bottom-Left PandaPop Brand Corner Pill (Leaves bottom-right clear for YouTube duration badge!) */}
      <div
        style={{
          position: 'absolute',
          left: 24,
          bottom: 22,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          backgroundColor: 'rgba(9, 20, 62, 0.90)',
          border: '3.5px solid #FFD426',
          borderRadius: 999,
          padding: '6px 20px 6px 10px',
          boxShadow: '0 6px 16px rgba(0,0,0,0.42)',
          zIndex: 25,
        }}
      >
        <img
          src={staticFile('assets/logo.png')}
          alt="PandaPop Quiz"
          style={{ width: 46, height: 46, objectFit: 'contain' }}
        />
        <span
          style={{
            fontFamily: GUESS_WORD_FONT,
            fontSize: 28,
            letterSpacing: 1.5,
            color: '#FFE135',
            paddingTop: 3,
          }}
        >
          {badgeText}
        </span>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Primary Viral Thumbnail (matches 4.5M+ reference style: Royal Blue stage + Red/Yellow Banner + Jellyfish)
 */
export const GtwEp1Thumbnail1: React.FC = () => (
  <GtwThumbnailLayout
    leftClueSrc="gtw_ep1/clues/024-eye.png"
    rightClueSrc="gtw_ep1/clues/029-smartphone.png"
    stageStyle="royal_blue"
    badgeText="60 PUZZLES!"
  />
);

/**
 * Variant 2 (matches 6M+ Top Reference: Red Banner + Bright Cyan White Card + Flame + Chocolate Bar)
 */
export const GtwEp1Thumbnail2: React.FC = () => (
  <GtwThumbnailLayout
    leftClueSrc="gtw_ep1/clues/flame.png"
    rightClueSrc="gtw_ep1/clues/001-chocolate-bar.png"
    stageStyle="white_cyan_card"
    badgeText="10 SEC QUIZ!"
  />
);

/**
 * Variant 3 (Electric Ocean Cyan + Star + Fish = Starfish)
 */
export const GtwEp1Thumbnail3: React.FC = () => (
  <GtwThumbnailLayout
    leftClueSrc="gtw_ep1/clues/star.png"
    rightClueSrc="gtw_ep1/clues/fish.png"
    stageStyle="ocean_cyan"
    badgeText="ONLY 1% WIN!"
  />
);
