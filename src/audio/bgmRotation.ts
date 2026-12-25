import rawManifest from '../data/musicManifest.json';
import { TIMINGS } from '../types';

export interface StagedMusicTrack {
  id: string;
  title: string;
  sourceFilename: string;
  canonicalFilename?: string;
  publicPath: string;
  rawDurationSec: number;
  trimmedLeadSec: number;
  trimmedTrailSec: number;
  durationSec: number;
  durationFrames: number;
  rmsDb: number;
  peakDb: number;
}

export interface MusicLibraryManifest {
  targetRmsDb: number;
  peakLimitDb: number;
  sampleRate: number;
  fps: number;
  introTrack: StagedMusicTrack;
  bgmPool: StagedMusicTrack[];
}

export const MUSIC_MANIFEST = rawManifest as MusicLibraryManifest;

export interface ScheduledMusicSegment {
  segmentIndex: number;
  track: StagedMusicTrack;
  isIntroTrack: boolean;
  timelineStartFrame: number;
  durationInFrames: number;
  fadeInFrames: number;
  fadeOutFrames: number;
  fadeInMode: 'linear_soft' | 'equal_power';
  fadeOutMode: 'linear_soft' | 'equal_power';
}

export interface BuildMusicScheduleOptions {
  totalFrames: number;
  includeIntro?: boolean;
  introOnly?: boolean;
  /** Optional custom intro duration in frames (defaults to TIMINGS.introFrames) */
  introFramesOverride?: number;
  /** Seed controlling random post-intro track selection & order (deterministic across render workers) */
  musicSeed?: number;
  /** Optional list of BGM track IDs to strictly exclude (e.g., tracks already used in previous episodes) */
  excludeTrackIds?: string[];
  /** Optional list of BGM track IDs to strictly restrict rotation to (e.g., Project 6's newly added tracks) */
  includeOnlyTrackIds?: string[];
  /** Crossfade duration out of Intro track into first random BGM track (default 120f = 2.0s) */
  introCrossfadeFrames?: number;
  /** Crossfade duration between consecutive random BGM tracks (default 180f = 3.0s) */
  bgmCrossfadeFrames?: number;
}

/**
 * Mulberry32 deterministic PRNG so Remotion's parallel frame workers always render
 * the exact same randomly selected BGM sequence without glitches.
 */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Shuffles an array copy using Fisher-Yates with the provided seeded RNG.
 */
function seededShuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Builds the non-destructive timeline music schedule adhering strictly to:
 * 1. INTRO AUDIO RULE (ALWAYS FIRST):
 *    - Any composition with an intro (`includeIntro` or `introOnly`) ALWAYS begins at frame 0
 *      with `PandaPop First Intor Music.mp3` (`MUSIC_MANIFEST.introTrack`).
 *    - Immediately as the intro transitions out, crossfades seamlessly into a randomly selected
 *      track from the remaining `Music/` pool (`MUSIC_MANIFEST.bgmPool`).
 * 2. BACKGROUND MUSIC SELECTION & ROTATION:
 *    - Randomly selects 4 to 6 (or as many as needed to cover `totalFrames` with zero gaps)
 *      tracks from `bgmPool` (excluding `PandaPop First Intor Music.mp3`), applying smooth
 *      3.0s equal-power crossfades between consecutive tracks.
 */
export const EPISODE_1_USED_BGM_IDS: string[] = [
  'bgm_01',
  'bgm_02',
  'bgm_03',
  'bgm_04',
  'bgm_05',
  'bgm_07',
  'bgm_08',
];

export const EPISODE_2_USED_BGM_IDS: string[] = [
  'bgm_06',
  'bgm_12',
  'bgm_13',
  'bgm_15',
  'bgm_16',
  'bgm_17',
  'bgm_18',
  'bgm_19',
];

export const EPISODE_1_AND_2_USED_BGM_IDS: string[] = [
  ...EPISODE_1_USED_BGM_IDS,
  ...EPISODE_2_USED_BGM_IDS,
];

export const EPISODE_3_USED_BGM_IDS: string[] = [
  'bgm_09',
  'bgm_10',
  'bgm_11',
  'bgm_21',
  'bgm_22',
  'bgm_23',
  'bgm_24',
  'bgm_25',
  'bgm_27',
  'bgm_28',
  'bgm_29',
];

export const EPISODE_1_2_3_USED_BGM_IDS: string[] = [
  ...EPISODE_1_AND_2_USED_BGM_IDS,
  ...EPISODE_3_USED_BGM_IDS,
];

/** Project 6 uses ONLY the brand-new tracks added on Dec 25 (prioritizing unheard bgm_35..41 first, plus today's 4 refreshed tracks). */
export const PROJECT6_NEW_BGM_IDS: string[] = [
  'bgm_35',
  'bgm_36',
  'bgm_37',
  'bgm_38',
  'bgm_39',
  'bgm_40',
  'bgm_41',
  'bgm_01',
  'bgm_08',
  'bgm_20',
  'bgm_25',
];

export function buildMusicTimelineSchedule(
  options: BuildMusicScheduleOptions
): ScheduledMusicSegment[] {
  const {
    totalFrames,
    includeIntro = false,
    introOnly = false,
    introFramesOverride,
    musicSeed = 20261212,
    excludeTrackIds = [],
    includeOnlyTrackIds,
    introCrossfadeFrames = 120, // 2.00s smooth crossfade across intro exit
    bgmCrossfadeFrames = 180, // 3.00s smooth crossfade between BGM tracks
  } = options;
  const effectiveIntroFrames = introFramesOverride ?? TIMINGS.introFrames;

  if (totalFrames <= 0) {
    return [];
  }

  const segments: ScheduledMusicSegment[] = [];
  const introTrack = MUSIC_MANIFEST.introTrack;

  // Case A: Standalone Intro Video
  if (introOnly || (includeIntro && totalFrames <= effectiveIntroFrames + 30)) {
    const playDur = Math.min(totalFrames, introTrack.durationFrames);
    segments.push({
      segmentIndex: 0,
      track: introTrack,
      isIntroTrack: true,
      timelineStartFrame: 0,
      durationInFrames: playDur,
      fadeInFrames: Math.min(15, Math.floor(playDur / 4)),
      fadeOutFrames: Math.min(45, Math.floor(playDur / 4)),
      fadeInMode: 'linear_soft',
      fadeOutMode: 'linear_soft',
    });
    return segments;
  }

  let nextStartFrame = 0;
  let incomingCrossfadeFrames = 15;
  let incomingFadeMode: 'linear_soft' | 'equal_power' = 'linear_soft';

  // Case B: Full Episode (or any Intro + Quizzes variation) — ALWAYS start with PandaPop First Intor Music.mp3
  if (includeIntro) {
    // Center the 2.0s crossfade right across the 29.00s (1,740f) Intro -> LevelCard handoff:
    // Intro track plays frames 0..1800 (30.0s, safely inside its 34.99s file length),
    // fading out across frames 1680..1800 while Random Track #1 fades in across 1680..1800.
    const introEndWithTail = Math.min(
      totalFrames,
      introTrack.durationFrames,
      effectiveIntroFrames + Math.floor(introCrossfadeFrames / 2)
    );
    const actualXf = Math.min(
      introCrossfadeFrames,
      Math.max(30, Math.floor(introEndWithTail / 3))
    );

    segments.push({
      segmentIndex: 0,
      track: introTrack,
      isIntroTrack: true,
      timelineStartFrame: 0,
      durationInFrames: introEndWithTail,
      fadeInFrames: 15,
      fadeOutFrames: actualXf,
      fadeInMode: 'linear_soft',
      fadeOutMode: 'equal_power',
    });

    nextStartFrame = introEndWithTail - actualXf;
    incomingCrossfadeFrames = actualXf;
    incomingFadeMode = 'equal_power';
  }

  // Strictly exclude intro track (and apply includeOnlyTrackIds or excludeTrackIds)
  const excludedSet = new Set(excludeTrackIds);
  const includedSet =
    includeOnlyTrackIds && includeOnlyTrackIds.length > 0
      ? new Set(includeOnlyTrackIds)
      : null;
  const filteredPool = MUSIC_MANIFEST.bgmPool.filter(
    (t) =>
      t.id !== introTrack.id &&
      !t.sourceFilename.toLowerCase().includes('pandapop first') &&
      (includedSet ? includedSet.has(t.id) : !excludedSet.has(t.id))
  );
  const cleanPool =
    filteredPool.length > 0
      ? filteredPool
      : MUSIC_MANIFEST.bgmPool.filter(
          (t) =>
            t.id !== introTrack.id &&
            !t.sourceFilename.toLowerCase().includes('pandapop first')
        );

  if (cleanPool.length === 0) {
    return segments;
  }

  const rng = createSeededRng(musicSeed);

  // If includeOnlyTrackIds starts with brand-new tracks (e.g. bgm_35..41), play them shuffled FIRST
  // before any fallback/overflow tracks from that allow-list.
  const brandNewIds = new Set(['bgm_35', 'bgm_36', 'bgm_37', 'bgm_38', 'bgm_39', 'bgm_40', 'bgm_41']);
  const primaryNew = includedSet ? cleanPool.filter((t) => brandNewIds.has(t.id)) : [];
  const secondaryNew = includedSet ? cleanPool.filter((t) => !brandNewIds.has(t.id)) : [];

  const allShuffled =
    primaryNew.length > 0
      ? [...seededShuffle(primaryNew, rng), ...seededShuffle(secondaryNew, rng)]
      : seededShuffle(cleanPool, rng);
  const firstRandomTrack = allShuffled[0];
  const restPool = allShuffled.slice(1);

  const remainingFramesNeeded = totalFrames - nextStartFrame;
  let orderedRotation: StagedMusicTrack[];
  if (!includedSet && remainingFramesNeeded > 45000) {
    // Full 60-quiz episode (~20-21 min): keep Track #1 100% uniformly random across Music/,
    // then prioritize shuffled full-length tracks so 6 unique tracks cleanly cover the episode.
    const tierLong = restPool.filter((t) => t.durationSec >= 185);
    const tierMid = restPool.filter(
      (t) => t.durationSec >= 160 && t.durationSec < 185
    );
    const tierShort = restPool.filter((t) => t.durationSec < 160);
    orderedRotation = [
      firstRandomTrack,
      ...tierLong,
      ...tierMid,
      ...tierShort,
    ];
  } else {
    orderedRotation = [firstRandomTrack, ...restPool];
  }

  let poolCursor = 0;
  let lastTrackId = '';

  while (nextStartFrame < totalFrames) {
    // Draw next track without repeating back-to-back (reshuffling only if video exceeds entire 43-min library)
    if (poolCursor >= orderedRotation.length) {
      orderedRotation = seededShuffle(cleanPool, rng);
      if (
        orderedRotation.length > 1 &&
        orderedRotation[0].id === lastTrackId
      ) {
        const swapTmp = orderedRotation[0];
        orderedRotation[0] = orderedRotation[1];
        orderedRotation[1] = swapTmp;
      }
      poolCursor = 0;
    }

    const track = orderedRotation[poolCursor++];
    lastTrackId = track.id;

    // Leave a 6-frame safety margin inside source file duration so decoding never hits EOF early
    const maxPlayableFrames = Math.max(60, track.durationFrames - 6);
    const framesToEnd = totalFrames - nextStartFrame;
    const isFinalSegment = framesToEnd <= maxPlayableFrames;

    // Prevent tiny <5s orphan sliver at the very end of the episode: if the remaining gap after
    // this track would be < 300 frames (5.0s), trim this track slightly earlier so the final track
    // gets a rich, musical >= 18-second closing run into the Outro.
    let segDur = isFinalSegment ? framesToEnd : maxPlayableFrames;
    if (!isFinalSegment) {
      const projectedNextStart = nextStartFrame + segDur - bgmCrossfadeFrames;
      const leftoverAfterThis = totalFrames - projectedNextStart;
      if (leftoverAfterThis < 1080 && segDur > 2400) {
        const trimBack = Math.min(1200, 1080 - leftoverAfterThis + 180);
        segDur -= trimBack;
      }
    }

    const fadeOutFrames = isFinalSegment
      ? Math.min(66, Math.max(24, Math.floor(segDur * 0.2)))
      : Math.min(bgmCrossfadeFrames, Math.floor(segDur / 3));

    segments.push({
      segmentIndex: segments.length,
      track,
      isIntroTrack: false,
      timelineStartFrame: nextStartFrame,
      durationInFrames: segDur,
      fadeInFrames: Math.min(incomingCrossfadeFrames, Math.floor(segDur / 3)),
      fadeOutFrames,
      fadeInMode: incomingFadeMode,
      fadeOutMode: isFinalSegment ? 'linear_soft' : 'equal_power',
    });

    if (isFinalSegment) {
      break;
    }

    nextStartFrame = nextStartFrame + segDur - fadeOutFrames;
    incomingCrossfadeFrames = fadeOutFrames;
    incomingFadeMode = 'equal_power';
  }

  return segments;
}

/**
 * Evaluates a segment's fade-in / crossfade / fade-out multiplier (`0..1`) at `localFrame`.
 */
export function evaluateSegmentFadeGain(
  seg: ScheduledMusicSegment,
  localFrame: number
): number {
  let gain = 1;

  if (seg.fadeInFrames > 0 && localFrame < seg.fadeInFrames) {
    const p = Math.max(0, Math.min(1, localFrame / seg.fadeInFrames));
    gain *=
      seg.fadeInMode === 'equal_power'
        ? Math.sin(p * Math.PI * 0.5)
        : 0.5 - 0.5 * Math.cos(p * Math.PI);
  }

  const fadeOutStart = seg.durationInFrames - seg.fadeOutFrames;
  if (seg.fadeOutFrames > 0 && localFrame >= fadeOutStart) {
    const p = Math.max(
      0,
      Math.min(1, (localFrame - fadeOutStart) / seg.fadeOutFrames)
    );
    gain *=
      seg.fadeOutMode === 'equal_power'
        ? Math.cos(p * Math.PI * 0.5)
        : 0.5 + 0.5 * Math.cos(p * Math.PI);
  }

  return gain;
}
