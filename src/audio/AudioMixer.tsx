import React, { useMemo } from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { AnyQuizItem } from '../types';
import {
  buildMusicTimelineSchedule,
  evaluateSegmentFadeGain,
} from './bgmRotation';
import { buildDynamicDuckingEnvelope } from './duckingTimeline';

export interface PandaPopAudioMixerProps {
  quizzes?: AnyQuizItem[];
  showLevelTransitions?: boolean;
  skipQuizTransitions?: boolean;
  includeIntro?: boolean;
  includeOutro?: boolean;
  introOnly?: boolean;
  outroOnly?: boolean;
  introFramesOverride?: number;
  /** Seed for random BGM track rotation after PandaPop First Intor Music.mp3 */
  musicSeed?: number;
  /** Optional track IDs to exclude from BGM rotation (e.g., Episode 1 used tracks) */
  excludeTrackIds?: string[];
  /** Optional allow-list restricting BGM rotation strictly to specific track IDs */
  includeOnlyTrackIds?: string[];
  /** Optional episode-level voice cue prefix (defaults to '' for Episode 1; 'EP2_' for Episode 2) */
  episodeVoicePrefix?: string | null;
  /** Master non-destructive BGM bus multiplier (default 1.0) */
  masterMusicGain?: number;
}

/**
 * Automated Non-Destructive Audio-Mixing & Sound-Design Engine:
 * 1. Always starts every Intro with `PandaPop First Intor Music.mp3`.
 * 2. Immediately crossfades out of the Intro into a randomly selected track from `Music/`,
 *    rotating across 4-6+ non-repeating normalized tracks with smooth 3.0s equal-power crossfades.
 * 3. Dynamically ducks background music ahead of every voiceover/speech cue and every pop-up/UI/SFX
 *    trigger, smoothly restoring to the normal low-to-moderate bed level once finished.
 */
export const PandaPopAudioMixer: React.FC<PandaPopAudioMixerProps> = ({
  quizzes = [],
  showLevelTransitions = true,
  skipQuizTransitions = false,
  includeIntro = false,
  includeOutro = false,
  introOnly = false,
  outroOnly = false,
  introFramesOverride,
  musicSeed = 20261212,
  excludeTrackIds,
  includeOnlyTrackIds,
  episodeVoicePrefix,
  masterMusicGain = 1.0,
}) => {
  const { durationInFrames } = useVideoConfig();

  const segments = useMemo(
    () =>
      buildMusicTimelineSchedule({
        totalFrames: durationInFrames,
        includeIntro,
        introOnly,
        introFramesOverride,
        musicSeed,
        excludeTrackIds,
        includeOnlyTrackIds,
      }),
    [durationInFrames, includeIntro, introOnly, introFramesOverride, musicSeed, excludeTrackIds, includeOnlyTrackIds]
  );

  const duckEnvelope = useMemo(
    () =>
      buildDynamicDuckingEnvelope({
        totalFrames: durationInFrames,
        quizzes,
        showLevelTransitions,
        skipQuizTransitions,
        includeIntro,
        includeOutro,
        introOnly,
        outroOnly,
        introFramesOverride,
        episodeVoicePrefix,
      }),
    [
      durationInFrames,
      quizzes,
      showLevelTransitions,
      skipQuizTransitions,
      includeIntro,
      includeOutro,
      introOnly,
      outroOnly,
      introFramesOverride,
      episodeVoicePrefix,
    ]
  );

  return (
    <>
      {segments.map((seg) => (
        <Sequence
          key={`bgm-seg-${seg.segmentIndex}-${seg.track.id}`}
          from={seg.timelineStartFrame}
          durationInFrames={seg.durationInFrames}
          name={
            seg.isIntroTrack
              ? `Intro Music: ${seg.track.canonicalFilename ?? seg.track.title}`
              : `BGM #${seg.segmentIndex}: ${seg.track.title}`
          }
        >
          <Audio
            src={staticFile(seg.track.publicPath)}
            volume={(localFrame) => {
              const globalFrame = Math.min(
                duckEnvelope.length - 1,
                Math.max(0, Math.round(seg.timelineStartFrame + localFrame))
              );
              const duckedBed = duckEnvelope[globalFrame];
              const crossfadeGain = evaluateSegmentFadeGain(seg, localFrame);
              return Math.max(
                0,
                Math.min(1, duckedBed * crossfadeGain * masterMusicGain)
              );
            }}
          />
        </Sequence>
      ))}
    </>
  );
};
