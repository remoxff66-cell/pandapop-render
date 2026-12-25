import { getVoiceCue } from '../data/voiceover';
import {
  AnyQuizItem,
  getLevelTransitionFrames,
  getQuizTiming,
  isBonusQuiz,
  isBonusSlotNumber,
  TIMINGS,
} from '../types';

/**
 * Calibrated BGM gain targets (applied against -15.5 dBFS RMS normalized music tracks):
 * - INTRO_BED_VOLUME (0.28 -> -26.6 dBFS RMS): Energetic signature intro music bed between speech lines
 * - MAIN_BED_VOLUME  (0.22 -> -28.6 dBFS RMS): Clean low-to-moderate quiz thinking bed
 * - URGENT_BED_VOLUME(0.18 -> -30.4 dBFS RMS): Subtle focus dip during final 3s rapid clock ticks
 * - SFX_DUCK_VOLUME  (0.088 -> -36.6 dBFS RMS): -8.0 dB duck whenever pop-up / UI / transition / reveal SFX fire
 * - VOICE_DUCK_VOLUME(0.068 -> -38.8 dBFS RMS): -10.2 to -12.3 dB duck so speech sits +16..19 dB dominant
 */
export const AUDIO_MIX_LEVELS = {
  introBedVolume: 0.38,
  introSfxDuckVolume: 0.18,
  introVoiceDuckVolume: 0.135,
  mainBedVolume: 0.115,
  urgentTickBedVolume: 0.078,
  sfxDuckVolume: 0.055,
  voiceDuckVolume: 0.038,
  lookAheadFrames: 10, // 0.17s pre-duck before voice/SFX transient
  tailHoldFrames: 8, // 0.13s hold after event finishes before release begins
  bridgeGapFrames: 28, // 0.47s anti-pumping bridge across closely spaced events
  attackFrames: 10, // 0.17s smooth cosine duck down
  releaseFrames: 26, // 0.43s smooth cosine restore back to normal bed
} as const;

export type DuckEventKind = 'voice' | 'sfx' | 'urgent_tick';

export interface DuckingInterval {
  startFrame: number;
  endFrame: number;
  targetVolume: number;
  kind: DuckEventKind;
  label: string;
}

export interface EpisodeDuckingConfig {
  totalFrames: number;
  quizzes?: AnyQuizItem[];
  showLevelTransitions?: boolean;
  skipQuizTransitions?: boolean;
  includeIntro?: boolean;
  includeOutro?: boolean;
  introOnly?: boolean;
  outroOnly?: boolean;
  introFramesOverride?: number;
  /** Optional episode voice prefix ('' for Ep1; 'EP2_' for Project 2; null disables episode voice cues) */
  episodeVoicePrefix?: string | null;
}

function pushInterval(
  list: DuckingInterval[],
  totalFrames: number,
  startFrame: number,
  durationFrames: number,
  targetVolume: number,
  kind: DuckEventKind,
  label: string
): void {
  const s = Math.max(0, Math.round(startFrame));
  const e = Math.min(totalFrames, Math.round(startFrame + durationFrames));
  if (e > s) {
    list.push({ startFrame: s, endFrame: e, targetVolume, kind, label });
  }
}

/**
 * Collects all voiceovers and pop-up / UI / SFX intervals inside PandaPopIntro (1,740 frames).
 */
export function collectIntroDuckingIntervals(
  list: DuckingInterval[],
  totalFrames: number,
  offsetFrame = 0,
  episodeVoicePrefix: string | null = ''
): void {
  // 1. Intro Cloned Voiceovers (Project 6 20s vs GTW 21s vs Standard 29s)
  const isGtwIntro = episodeVoicePrefix === 'GTW1_';
  const isP6Intro = episodeVoicePrefix === 'EP6_';
  const introVoiceCues: Array<{ id: string; from: number }> = isP6Intro
    ? [
        { id: 'INTRO_01', from: 6 },
        { id: 'INTRO_02', from: 268 },
        { id: 'INTRO_03', from: 644 },
        { id: 'INTRO_04', from: 926 },
      ]
    : isGtwIntro
    ? [
        { id: 'INTRO_01', from: 16 },
        { id: 'INTRO_02', from: 336 },
        { id: 'INTRO_03', from: 636 },
        { id: 'INTRO_04', from: 938 },
      ]
    : [
        { id: 'INTRO_01', from: 30 },
        { id: 'INTRO_02', from: 608 },
        { id: 'INTRO_03', from: 936 },
        { id: 'INTRO_04', from: 1332 },
      ];
  if (episodeVoicePrefix !== null) {
    for (const { id, from } of introVoiceCues) {
      const fullId = `${episodeVoicePrefix}${id}`;
      const cue = getVoiceCue(fullId);
      if (cue) {
        pushInterval(
          list,
          totalFrames,
          offsetFrame + from,
          cue.durationFrames,
          AUDIO_MIX_LEVELS.introVoiceDuckVolume,
          'voice',
          fullId
        );
      }
    }
  }

  // 2. Scene 2: 4-Card Gameplay Montage Whoosh Pop-ups
  const s2Start = isP6Intro ? 264 : isGtwIntro ? 330 : 600;
  const s2Step = isP6Intro ? 94 : isGtwIntro ? 75 : 82;
  for (const idx of [0, 1, 2, 3]) {
    pushInterval(
      list,
      totalFrames,
      offsetFrame + s2Start + idx * s2Step,
      26,
      AUDIO_MIX_LEVELS.introSfxDuckVolume,
      'sfx',
      'intro_montage_whoosh'
    );
  }

  // 3. Scene 3: Rules Board 3-Row Pop-ups
  const s3Start = isP6Intro ? 640 : isGtwIntro ? 630 : 930;
  pushInterval(
    list,
    totalFrames,
    offsetFrame + s3Start + 14,
    46,
    AUDIO_MIX_LEVELS.introSfxDuckVolume,
    'sfx',
    'rules_row1_pop'
  );
  pushInterval(
    list,
    totalFrames,
    offsetFrame + s3Start + 72,
    38,
    AUDIO_MIX_LEVELS.introSfxDuckVolume,
    'sfx',
    'rules_row2_pop'
  );
  pushInterval(
    list,
    totalFrames,
    offsetFrame + s3Start + 130,
    68,
    AUDIO_MIX_LEVELS.introSfxDuckVolume,
    'sfx',
    'rules_row3_pop'
  );

  // 4. Scene 4: Space UFO Subscribe Button, Click, Golden Bell & Blast-Off SFX
  const s4Start = isP6Intro ? 920 : isGtwIntro ? 930 : 1320;
  pushInterval(
    list,
    totalFrames,
    offsetFrame + s4Start + 4,
    58,
    AUDIO_MIX_LEVELS.introSfxDuckVolume,
    'sfx',
    'ufo_rocket_in'
  );
  pushInterval(
    list,
    totalFrames,
    offsetFrame + s4Start + 148,
    24,
    AUDIO_MIX_LEVELS.introSfxDuckVolume,
    'sfx',
    'subscribe_mouse_click'
  );
  pushInterval(
    list,
    totalFrames,
    offsetFrame + s4Start + 238,
    92,
    AUDIO_MIX_LEVELS.introSfxDuckVolume,
    'sfx',
    'subscribe_golden_bell'
  );
  pushInterval(
    list,
    totalFrames,
    offsetFrame + s4Start + 330,
    66,
    AUDIO_MIX_LEVELS.introSfxDuckVolume,
    'sfx',
    'ufo_rocket_out'
  );
}

/**
 * Collects all voiceovers and pop-up / UI / SFX intervals inside PandaPopOutro (840 frames).
 */
export function collectOutroDuckingIntervals(
  list: DuckingInterval[],
  totalFrames: number,
  offsetFrame = 0,
  episodeVoicePrefix: string | null = ''
): void {
  // Celebratory victory chime, comment box pop-up, and score roll-up chime
  pushInterval(
    list,
    totalFrames,
    offsetFrame + 4,
    180,
    AUDIO_MIX_LEVELS.sfxDuckVolume,
    'sfx',
    'outro_victory'
  );
  pushInterval(
    list,
    totalFrames,
    offsetFrame + 146,
    44,
    AUDIO_MIX_LEVELS.sfxDuckVolume,
    'sfx',
    'outro_comment_pop'
  );
  pushInterval(
    list,
    totalFrames,
    offsetFrame + 156,
    120,
    AUDIO_MIX_LEVELS.sfxDuckVolume,
    'sfx',
    'outro_score_chime'
  );

  const outroCueId =
    episodeVoicePrefix === null ? '' : `${episodeVoicePrefix}OUTRO_01`;
  const outroVoice = outroCueId ? getVoiceCue(outroCueId) : undefined;
  const outroVoiceOffset =
    episodeVoicePrefix === 'EP6_' || episodeVoicePrefix === 'GTW1_' ? 14 : 24;
  if (outroVoice) {
    pushInterval(
      list,
      totalFrames,
      offsetFrame + outroVoiceOffset,
      outroVoice.durationFrames,
      AUDIO_MIX_LEVELS.voiceDuckVolume,
      'voice',
      outroCueId
    );
  }
}

/**
 * Collects all voiceovers and pop-up / UI / SFX intervals for a single QuizScene or BonusQuizScene.
 */
export function collectSingleQuizSceneDuckingIntervals(
  list: DuckingInterval[],
  totalFrames: number,
  quiz: AnyQuizItem,
  quizSceneFrom: number,
  voicePromptOffsetFrames = 10
): void {
  const timing = getQuizTiming(quiz);

  // 1. Quiz UI Entrance Pop (single_pop.wav at frame 4)
  pushInterval(
    list,
    totalFrames,
    quizSceneFrom + 4,
    18,
    AUDIO_MIX_LEVELS.sfxDuckVolume,
    'sfx',
    `Q${quiz.id}_enter_pop`
  );

  // 2. Prompt Voiceover (Q01..Q60 or EP2_Q01_START..EP2_Q60_START)
  const padId = String(quiz.id).padStart(2, '0');
  const isBonusSlot = isBonusSlotNumber(quiz.id);
  const voicePrefix =
    quiz.voiceCuePrefix === undefined ? 'Q' : quiz.voiceCuePrefix;
  const startCue = voicePrefix
    ? getVoiceCue(`${voicePrefix}${padId}_START`) ??
      getVoiceCue(isBonusSlot ? `${voicePrefix}${padId}_START` : `${voicePrefix}${padId}`)
    : undefined;
  if (startCue) {
    pushInterval(
      list,
      totalFrames,
      quizSceneFrom + voicePromptOffsetFrames,
      startCue.durationFrames,
      AUDIO_MIX_LEVELS.voiceDuckVolume,
      'voice',
      `${voicePrefix}${padId}_START`
    );
  }

  // 3. Shuffle Box / Shuffle Door Pre-Timer Peek, 6 Arc Swaps & Numbered Badges Pop-up SFX
  if (
    isBonusQuiz(quiz) &&
    (quiz.bonusType === 'shuffle_box' || quiz.bonusType === 'shuffle_door')
  ) {
    const preFrames = timing.preTimerFrames;
    const swapCount = quiz.swaps.length > 0 ? quiz.swaps.length : 6;
    const swapWindowStart = 105;
    const swapWindowEnd = Math.max(swapWindowStart + 60, preFrames - 10);
    const swapDuration = (swapWindowEnd - swapWindowStart) / swapCount;

    if (quiz.bonusType === 'shuffle_door') {
      pushInterval(
        list,
        totalFrames,
        quizSceneFrom + 16,
        34,
        AUDIO_MIX_LEVELS.sfxDuckVolume,
        'sfx',
        `Q${padId}_door_open_peek`
      );
      pushInterval(
        list,
        totalFrames,
        quizSceneFrom + 76,
        28,
        AUDIO_MIX_LEVELS.sfxDuckVolume,
        'sfx',
        `Q${padId}_door_close_peek`
      );
    } else {
      pushInterval(
        list,
        totalFrames,
        quizSceneFrom + 26,
        36,
        AUDIO_MIX_LEVELS.sfxDuckVolume,
        'sfx',
        `Q${padId}_shuffle_peek`
      );
    }
    for (let sIdx = 0; sIdx < swapCount; sIdx++) {
      pushInterval(
        list,
        totalFrames,
        quizSceneFrom + Math.round(swapWindowStart + sIdx * swapDuration),
        28,
        AUDIO_MIX_LEVELS.sfxDuckVolume,
        'sfx',
        `Q${padId}_shuffle_swap_${sIdx + 1}`
      );
    }
    pushInterval(
      list,
      totalFrames,
      quizSceneFrom + swapWindowEnd,
      36,
      AUDIO_MIX_LEVELS.sfxDuckVolume,
      'sfx',
      `Q${padId}_shuffle_badges`
    );
  }

  // 4. Subtle Urgent Final 3.0s Countdown Focus Dip (keeps rapid double-time ticks crisp without pumping)
  const urgentFrames = Math.min(180, timing.timerFrames);
  const urgentStart =
    quizSceneFrom + timing.timerStartFrame + timing.timerFrames - urgentFrames;
  pushInterval(
    list,
    totalFrames,
    urgentStart,
    urgentFrames,
    AUDIO_MIX_LEVELS.urgentTickBedVolume,
    'urgent_tick',
    `Q${padId}_urgent_ticks`
  );

  // 5. Answer Reveal Chime + +1 POINT Golden Panda Coin Pop-up (answer_reveal.wav + GoldenCoinPopup)
  pushInterval(
    list,
    totalFrames,
    quizSceneFrom + timing.revealStartFrame,
    78,
    AUDIO_MIX_LEVELS.sfxDuckVolume,
    'sfx',
    `Q${padId}_answer_reveal_and_coin_popup`
  );

  // 6. Quiz Answer Reveal Voiceover (supports BOTH standard and bonus _REV cues!)
  const revCueId = voicePrefix ? `${voicePrefix}${padId}_REV` : '';
  const revCue = revCueId ? getVoiceCue(revCueId) : undefined;
  if (revCue) {
    pushInterval(
      list,
      totalFrames,
      quizSceneFrom + timing.revealStartFrame + 10,
      revCue.durationFrames,
      AUDIO_MIX_LEVELS.voiceDuckVolume,
      'voice',
      revCueId
    );
  }
}

/**
 * Collects every voiceover and pop-up / UI / SFX interval across the entire composition timeline,
 * mirroring PandaPopVideo.tsx's exact frame cursor math.
 */
export function collectEpisodeDuckingIntervals(
  config: EpisodeDuckingConfig
): DuckingInterval[] {
  const {
    totalFrames,
    quizzes = [],
    showLevelTransitions = true,
    skipQuizTransitions = false,
    includeIntro = false,
    includeOutro = false,
    introOnly = false,
    outroOnly = false,
    introFramesOverride,
    episodeVoicePrefix = '',
  } = config;
  const effectiveIntroFrames = introFramesOverride ?? TIMINGS.introFrames;

  const intervals: DuckingInterval[] = [];

  if (introOnly) {
    collectIntroDuckingIntervals(intervals, totalFrames, 0, episodeVoicePrefix);
    return intervals;
  }

  if (outroOnly) {
    collectOutroDuckingIntervals(intervals, totalFrames, 0, episodeVoicePrefix);
    return intervals;
  }

  let cursor = 0;
  if (includeIntro) {
    collectIntroDuckingIntervals(
      intervals,
      totalFrames,
      cursor,
      episodeVoicePrefix
    );
    cursor += effectiveIntroFrames;
  }

  quizzes.forEach((quiz, idx) => {
    const showLevelTransition =
      showLevelTransitions &&
      (idx === 0 || quiz.difficulty !== quizzes[idx - 1].difficulty);

    const levelDur = getLevelTransitionFrames(quiz.difficulty);
    const levelFrom = cursor;
    if (showLevelTransition) {
      // LevelCard swoosh + level_up chime SFX
      pushInterval(
        intervals,
        totalFrames,
        levelFrom,
        74,
        AUDIO_MIX_LEVELS.sfxDuckVolume,
        'sfx',
        `level_card_sfx_${quiz.difficulty}`
      );
      cursor += levelDur;
    }

    const levelCueId =
      episodeVoicePrefix === null
        ? ''
        : `${episodeVoicePrefix}LVL_${quiz.difficulty.toUpperCase()}`;
    const levelCue =
      showLevelTransition && levelCueId ? getVoiceCue(levelCueId) : undefined;
    if (levelCue) {
      pushInterval(
        intervals,
        totalFrames,
        levelFrom + 4,
        levelCue.durationFrames,
        AUDIO_MIX_LEVELS.voiceDuckVolume,
        'voice',
        levelCueId
      );
    }

    // QuizTransition dual arcade shutters + quiz number medallion ping SFX
    if (!skipQuizTransitions) {
      const quizTransFrom = cursor;
      pushInterval(
        intervals,
        totalFrames,
        quizTransFrom,
        62,
        AUDIO_MIX_LEVELS.sfxDuckVolume,
        'sfx',
        `Q${quiz.id}_number_transition_sfx`
      );
      cursor += TIMINGS.quizNumberTransitionFrames;
    }

    // QuizScene / BonusQuizScene
    const quizDuration = getQuizTiming(quiz).totalFrames;
    const quizSceneFrom = cursor;
    const voiceOffset =
      showLevelTransition && levelCue
        ? Math.max(
            10,
            levelCue.durationFrames +
              4 +
              14 -
              (levelDur + TIMINGS.quizNumberTransitionFrames)
          )
        : 10;

    collectSingleQuizSceneDuckingIntervals(
      intervals,
      totalFrames,
      quiz,
      quizSceneFrom,
      voiceOffset
    );
    cursor += quizDuration;
  });

  if (includeOutro) {
    collectOutroDuckingIntervals(
      intervals,
      totalFrames,
      cursor,
      episodeVoicePrefix
    );
  }

  return intervals;
}

/**
 * Builds a smooth, broadcast-grade per-frame BGM target volume envelope (`Float32Array`)
 * with look-ahead pre-ducking, anti-pumping micro-gap bridging, and smooth attack/release ramps.
 */
export function buildDynamicDuckingEnvelope(
  config: EpisodeDuckingConfig
): Float32Array {
  const {
    totalFrames,
    includeIntro = false,
    introOnly = false,
    introFramesOverride,
  } = config;
  const effectiveIntroFrames = introFramesOverride ?? TIMINGS.introFrames;
  const n = Math.max(1, totalFrames);
  const target = new Float32Array(n);

  // 1. Initialize baseline un-ducked background music bed level
  const hasIntroSection = includeIntro || introOnly;
  const introEnd = introOnly
    ? n
    : hasIntroSection
    ? Math.min(n, effectiveIntroFrames)
    : 0;

  for (let f = 0; f < n; f++) {
    if (f < introEnd) {
      // Smooth 45-frame blend from introBedVolume (0.28) to mainBedVolume (0.22) near intro exit
      if (!introOnly && f >= introEnd - 45) {
        const p = (f - (introEnd - 45)) / 45;
        const s = 0.5 - 0.5 * Math.cos(Math.PI * p);
        target[f] =
          AUDIO_MIX_LEVELS.introBedVolume * (1 - s) +
          AUDIO_MIX_LEVELS.mainBedVolume * s;
      } else {
        target[f] = AUDIO_MIX_LEVELS.introBedVolume;
      }
    } else {
      target[f] = AUDIO_MIX_LEVELS.mainBedVolume;
    }
  }

  // 2.Stamp every voiceover & pop-up/SFX interval with look-ahead & tail hold
  const intervals = collectEpisodeDuckingIntervals(config);
  const { lookAheadFrames, tailHoldFrames, bridgeGapFrames } = AUDIO_MIX_LEVELS;

  for (const ev of intervals) {
    const pre = ev.kind === 'urgent_tick' ? 4 : lookAheadFrames;
    const post = ev.kind === 'urgent_tick' ? 2 : tailHoldFrames;
    const s = Math.max(0, ev.startFrame - pre);
    const e = Math.min(n, ev.endFrame + post);
    for (let f = s; f < e; f++) {
      if (ev.targetVolume < target[f]) {
        target[f] = ev.targetVolume;
      }
    }
  }

  // 3. Anti-pumping micro-gap bridging: if two voice/SFX ducks are separated by < bridgeGapFrames,
  // hold the deeper duck smoothly across the brief gap instead of popping up and slamming back down.
  const duckThreshold = AUDIO_MIX_LEVELS.sfxDuckVolume + 0.005;
  let fCursor = 0;
  while (fCursor < n) {
    if (target[fCursor] <= duckThreshold) {
      const duckLeftVal = target[fCursor];
      let gapStart = fCursor + 1;
      while (gapStart < n && target[gapStart] <= duckThreshold) {
        gapStart++;
      }
      let gapEnd = gapStart;
      while (
        gapEnd < n &&
        gapEnd - gapStart <= bridgeGapFrames &&
        target[gapEnd] > duckThreshold
      ) {
        gapEnd++;
      }
      if (
        gapEnd < n &&
        gapEnd > gapStart &&
        gapEnd - gapStart <= bridgeGapFrames &&
        target[gapEnd] <= duckThreshold
      ) {
        const bridgeVal = Math.max(duckLeftVal, target[gapEnd]);
        for (let g = gapStart; g < gapEnd; g++) {
          if (bridgeVal < target[g]) {
            target[g] = bridgeVal;
          }
        }
        fCursor = gapEnd;
        continue;
      }
      fCursor = gapStart;
    } else {
      fCursor++;
    }
  }

  // 4. Two-pass asymmetric exponential + cosine smoothing so transitions have zero clicks or abruptness:
  // Fast smooth attack (attackFrames = 10f) when lowering volume, gentle smooth release (releaseFrames = 26f) when restoring
  const env = new Float32Array(n);
  const attackAlpha = 1 - Math.exp(-2.6 / AUDIO_MIX_LEVELS.attackFrames);
  const releaseAlpha = 1 - Math.exp(-2.6 / AUDIO_MIX_LEVELS.releaseFrames);

  let current = target[0];
  env[0] = current;
  for (let f = 1; f < n; f++) {
    const desired = target[f];
    const alpha = desired < current ? attackAlpha : releaseAlpha;
    current = current + alpha * (desired - current);
    env[f] = current;
  }

  // Gentle 5-frame centered moving-average polish to round the knees into pure S-curves
  const polished = new Float32Array(n);
  for (let f = 0; f < n; f++) {
    let sum = 0;
    let cnt = 0;
    for (let k = -2; k <= 2; k++) {
      const idx = f + k;
      if (idx >= 0 && idx < n) {
        sum += env[idx];
        cnt++;
      }
    }
    polished[f] = sum / cnt;
  }

  return polished;
}
