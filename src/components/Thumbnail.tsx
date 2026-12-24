import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { WatermarkTextureLayer } from './BrandBackground';
import { HEADER_FONT } from './QuizChrome';

export type PandaPopThumbnailProps = {
  prefixText?: string;
  highlightText?: string;
  mainImageSrc?: string;
  oddSlots?: Array<{
    row: number;
    col: number;
    imageSrc: string;
    scale?: number;
  }>;
  cols?: number;
  rows?: number;
};

const DEFAULT_ODD_SLOTS: PandaPopThumbnailProps['oddSlots'] = [
  {
    row: 1,
    col: 4,
    imageSrc: 'animals/characters/baby_red_panda.png',
    scale: 1.0,
  },
  {
    row: 4,
    col: 11,
    imageSrc: 'animals/icons/panda_odd.png',
    scale: 1.02,
  },
];

function renderThumbnailWord(
  text: string,
  fillColor: string,
  fontSize: number
): React.ReactNode {
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        fontFamily: HEADER_FONT,
        fontWeight: 400,
        fontSize,
        letterSpacing: 2,
        lineHeight: 1,
        color: fillColor,
        WebkitTextStroke: '18px #070C24',
        paintOrder: 'stroke fill',
        filter: 'drop-shadow(0 7px 0 rgba(3, 7, 26, 0.58))',
      }}
    >
      {text}
    </span>
  );
}

/**
 * High-CTR YouTube Thumbnail (1280x720) modeled on top-performing odd-one-out
 * thumbnails while preserving PandaPop Quiz's royal blue & gold brand identity.
 */
export const PandaPopThumbnail: React.FC<PandaPopThumbnailProps> = ({
  prefixText = 'FIND THE ODD',
  highlightText = 'PANDA',
  mainImageSrc = 'animals/icons/panda_main.png',
  oddSlots = DEFAULT_ODD_SLOTS,
  cols = 16,
  rows = 7,
}) => {
  const oddMap = new Map<string, { imageSrc: string; scale?: number }>();
  for (const slot of oddSlots) {
    oddMap.set(`${slot.row}-${slot.col}`, {
      imageSrc: slot.imageSrc,
      scale: slot.scale,
    });
  }

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 44%, #2B88FF 0%, #1954F2 54%, #0C2896 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle brand watermark texture scaled cleanly for 1280x720 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: 'scale(0.6667)',
          transformOrigin: 'top left',
          width: 1920,
          height: 1080,
          pointerEvents: 'none',
        }}
      >
        <WatermarkTextureLayer opacity={0.045} />
      </div>

      {/* Top Headline */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: 32,
          right: 32,
          height: 110,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
        }}
      >
        {renderThumbnailWord(prefixText, '#FFFFFF', 96)}
        {renderThumbnailWord(highlightText, '#FFE600', 96)}
      </div>

      {/* Main White Rounded Puzzle Card */}
      <div
        style={{
          position: 'absolute',
          top: 132,
          left: 34,
          right: 34,
          bottom: 28,
          backgroundColor: '#FFFFFF',
          borderRadius: 28,
          border: '5px solid #DCE4F8',
          boxShadow: '0 14px 36px rgba(4, 10, 44, 0.48)',
          padding: '10px 14px',
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
          gap: '3px 4px',
          alignItems: 'center',
          justifyItems: 'center',
        }}
      >
        {Array.from({ length: rows * cols }).map((_, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const odd = oddMap.get(`${r}-${c}`);
          const src = odd ? odd.imageSrc : mainImageSrc;
          const scale = odd?.scale ?? 1.02;

          return (
            <div
              key={`${r}-${c}`}
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'visible',
              }}
            >
              <Img
                src={staticFile(src)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  transform: scale !== 1 ? `scale(${scale})` : undefined,
                  filter: 'drop-shadow(0 2px 3px rgba(15, 23, 42, 0.08))',
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
