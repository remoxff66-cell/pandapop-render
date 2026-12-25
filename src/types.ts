export const FPS = 60;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const TIMINGS = {
  introFrames: 1740, // 29.00s: Intro video (10s) + 4-quiz montage (5.5s) + Rules (6.5s) + Subscribe UFO CTA (7s)
  outroFrames: 840, // 14.00s: Finishing video — Golden Panda Coin score out of 60 + Comment CTA
  levelTransitionFrames: 120, // fallback default
  quizNumberTransitionFrames: 108, // 1.80s: Custom Quiz Transition + Quiz Number Animation
  timerSlideInFrames: 30, // 0.50s: Timer bar slides up from bottom edge (translateY 120px -> 0px), synced with grid
  introBufferFrames: 30, // 0.50s delay before 13s countdown & ticking start
  timerFrames: 780, // 13.00s: active countdown (frames 30..810)
  revealFrames: 270, // 4.50s: answer highlight + +1 Golden Panda Coin (frames 810..1080)
  quizTotalFrames: 1080, // 18.00s per quiz
  transitionFrames: 108, // alias for custom quiz transition duration
  shufflePreTimerFrames: 300, // 5.00s: peek + hide + 6 smooth swaps before TimerBar slides up
};

export type PaletteKey =
  | 'pink'
  | 'orange'
  | 'green'
  | 'blue'
  | 'purple'
  | 'sky'
  | 'crimson';

export interface BrandPalette {
  name: string;
  main: string;
  darker: string;
  lighter: string;
}

export const BRAND_PALETTES: Record<PaletteKey, BrandPalette> = {
  sky: {
    name: 'Sky Mint (Easy)',
    main: '#0899E8',
    darker: '#0563C7',
    lighter: '#2CE0C8',
  },
  orange: {
    name: 'Golden Orange (Medium)',
    main: '#F57C00',
    darker: '#D94E00',
    lighter: '#FFB300',
  },
  purple: {
    name: 'Cosmic Purple (Hard)',
    main: '#6228D7',
    darker: '#30107A',
    lighter: '#9638E8',
  },
  crimson: {
    name: 'Fiery Crimson (Impossible)',
    main: '#D91B38',
    darker: '#4A0A23',
    lighter: '#FF3B4E',
  },
  pink: {
    name: 'Pink',
    main: '#F52B62',
    darker: '#E91E63',
    lighter: '#FF4F7A',
  },
  green: {
    name: 'Green',
    main: '#55C91F',
    darker: '#36A817',
    lighter: '#72D82D',
  },
  blue: {
    name: 'Blue',
    main: '#0878F0',
    darker: '#0757D9',
    lighter: '#1595FF',
  },
};

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'impossible';

export const LEVEL_TRANSITION_FRAMES: Record<DifficultyLevel, number> = {
  easy: 120,
  medium: 120,
  hard: 120,
  impossible: 120,
};

export function getLevelTransitionFrames(level: DifficultyLevel): number {
  return LEVEL_TRANSITION_FRAMES[level] ?? TIMINGS.levelTransitionFrames;
}

export interface GridSpec {
  rows: number;
  cols: number;
  label: string;
}

export const DIFFICULTY_GRIDS: Record<DifficultyLevel, GridSpec> = {
  easy: { rows: 5, cols: 12, label: 'EASY' }, // 60 animals (12 cols x 5 rows)
  medium: { rows: 6, cols: 14, label: 'MEDIUM' }, // 84 animals (14 cols x 6 rows)
  hard: { rows: 7, cols: 16, label: 'HARD' }, // 112 animals (16 cols x 7 rows)
  impossible: { rows: 8, cols: 18, label: 'IMPOSSIBLE' }, // 144 animals (18 cols x 8 rows)
};

export interface QuizItem {
  kind?: 'standard';
  id: number;
  difficulty: DifficultyLevel;
  palette: PaletteKey;
  promptPrefix: string;
  promptHighlight: string;
  promptSuffix: string;
  /** Saved project image paths relative to public/ (e.g. 'animals/icons/panda_main.png') */
  mainImageSrc?: string;
  oddImageSrc?: string;
  /** Optional legacy Twemoji hex filename in public/emojis/<codepoint>.svg */
  mainEmojiCode?: string;
  oddEmojiCode?: string;
  /** Human-readable animal/food label for reference */
  animalLabel?: string;
  /** Optional voiceover cue ID prefix (defaults to 'Q'; set to 'EP2_Q' or null for new episodes) */
  voiceCuePrefix?: string | null;
  /** Optional custom timer/reveal durations (default: TIMINGS.timerFrames / TIMINGS.revealFrames) */
  timerFrames?: number;
  revealFrames?: number;
  /** Optional chrome style override */
  chromeVariant?: 'default' | 'guess_the_word' | 'project6';
  /** 0-based row and col of the odd item */
  oddRow: number;
  oddCol: number;
  /** Optional alternate-row 180deg flip (unused when upright rule applies) */
  alternateRowFlip?: boolean;
}

export type BonusQuizType =
  | 'correct_shadow'
  | 'shuffle_box'
  | 'shuffle_door'
  | 'emoji_math'
  | 'puzzle_pieces'
  | 'spot_differences'
  | 'spot_imposter'
  | 'mystery_box'
  | 'memory_check'
  | 'zoom_in_mystery';

export type WatermarkVariant = 'panda' | 'superhero' | 'guess_the_word' | 'project6';
export type EpisodeTheme = 'animals' | 'food' | 'superhero' | 'guess_the_word' | 'project6';

export interface BaseBonusQuizItem {
  kind: 'bonus';
  bonusType: BonusQuizType;
  id: number;
  difficulty: DifficultyLevel;
  palette: PaletteKey;
  promptPrefix: string;
  promptHighlight: string;
  promptSuffix: string;
  leftHeaderImageSrc?: string;
  rightHeaderImageSrc?: string;
  leftHeaderEmojiCode?: string;
  rightHeaderEmojiCode?: string;
  /** Optional custom timer/reveal durations (default: TIMINGS.timerFrames / TIMINGS.revealFrames) */
  timerFrames?: number;
  revealFrames?: number;
  /** Optional voiceover cue ID prefix (defaults to 'Q'; set to 'EP2_Q' or null for new episodes) */
  voiceCuePrefix?: string | null;
  /** Optional chrome style override */
  chromeVariant?: 'default' | 'guess_the_word' | 'project6';
}

export interface GuessTheWordClue {
  imageSrc: string;
  label?: string;
}

export interface GuessTheWordQuizItem {
  kind: 'guess_the_word';
  id: number;
  difficulty: DifficultyLevel;
  palette: PaletteKey;
  promptPrefix: string;
  promptHighlight: string;
  promptSuffix: string;
  clues: GuessTheWordClue[];
  answerText: string;
  categoryHint?: string;
  resultPhotoSrc?: string;
  sceneTheme?:
    | 'ocean'
    | 'jungle'
    | 'sky'
    | 'sunny_diner'
    | 'garden_harvest'
    | 'berry_orchard'
    | 'hero_cosmic'
    | 'hero_crimson'
    | 'hero_emerald'
    | 'hero_amber'
    | 'hero_violet'
    | 'hero_midnight';
  timerFrames?: number;
  revealFrames?: number;
  voiceCuePrefix?: string | null;
  chromeVariant?: 'default' | 'guess_the_word';
}

export interface ShadowOptionItem {
  id: number; // 1..9
  imageSrc?: string;
  emojiCode?: string;
  label?: string;
  rotationDeg?: number;
}

export interface CorrectShadowBonusItem extends BaseBonusQuizItem {
  bonusType: 'correct_shadow';
  options: ShadowOptionItem[];
  correctOptionId: number;
  shadowRotationDeg?: number;
}

export type BoxSlotIndex = 0 | 1 | 2;

export interface ShuffleBoxBonusItem extends BaseBonusQuizItem {
  bonusType: 'shuffle_box';
  hiddenEmojiCode?: string;
  hiddenImageSrc?: string;
  /** Extracted PNG box image relative to public/ (e.g. 'bonus/shuffle/box_1.png') */
  boxImageSrc?: string;
  /** Custom Shuffle Box background relative to public/ (e.g. 'bonus/shuffle/shuffle_box_bg.jpg') */
  backgroundImageSrc?: string;
  hiddenLabel: string;
  initialSlot: BoxSlotIndex;
  swaps: Array<[BoxSlotIndex, BoxSlotIndex]>;
  preTimerFrames?: number;
}

export interface ShuffleDoorBonusItem extends BaseBonusQuizItem {
  bonusType: 'shuffle_door';
  hiddenEmojiCode?: string;
  hiddenImageSrc?: string;
  closedDoorImageSrc?: string;
  openDoorImageSrc?: string;
  backgroundImageSrc?: string;
  hiddenLabel: string;
  initialSlot: BoxSlotIndex;
  swaps: Array<[BoxSlotIndex, BoxSlotIndex]>;
  preTimerFrames?: number;
}

export interface EmojiMathBonusItem extends BaseBonusQuizItem {
  bonusType: 'emoji_math';
  leftImageSrc?: string;
  rightImageSrc?: string;
  leftEmojiCode?: string;
  rightEmojiCode?: string;
  leftHint?: string;
  rightHint?: string;
  showHints?: boolean;
  answerText: string;
  resultEmojiCode?: string;
  resultImageSrc?: string;
  resultScenePreset?:
    | 'ocean'
    | 'jungle'
    | 'sky'
    | 'goldfish_bowl'
    | 'coral_reef'
    | 'sunny_diner'
    | 'garden_harvest'
    | 'berry_orchard'
    | 'hero_cosmic'
    | 'hero_crimson'
    | 'hero_emerald'
    | 'hero_amber'
    | 'hero_violet'
    | 'hero_midnight';
}

export interface JigsawTabs {
  top: -1 | 0 | 1;
  right: -1 | 0 | 1;
  bottom: -1 | 0 | 1;
  left: -1 | 0 | 1;
}

export interface PuzzleCutoutSpec {
  index: number;
  /** Coordinates in 900x620 puzzle scene space */
  x: number;
  y: number;
  size: number;
  tabs: JigsawTabs;
  correctPieceId: number;
}

export interface PuzzleOptionPiece {
  id: number; // 1..6
  /** Source cutout index for correct pieces (or decoy base) */
  cutoutIndex: number;
  tabs: JigsawTabs;
  isCorrect: boolean;
  decoyVariant?: 'flipped' | 'shifted' | 'tinted';
  shiftX?: number;
  shiftY?: number;
}

export interface PuzzlePiecesBonusItem extends BaseBonusQuizItem {
  bonusType: 'puzzle_pieces';
  /** External artwork path relative to public/ (e.g. 'bonus/puzzle/puzzle_1.jpg') */
  imageSrc?: string;
  cutouts: PuzzleCutoutSpec[];
  pieces: PuzzleOptionPiece[];
}

export interface DifferenceSpot {
  /** Coordinates in percentage (0..100) inside each 756x640 image card */
  xPercent: number;
  yPercent: number;
  radiusPx?: number;
  label?: string;
}

export interface SpotDifferencesBonusItem extends BaseBonusQuizItem {
  bonusType: 'spot_differences';
  leftImageSrc?: string;
  rightImageSrc?: string;
  scenePreset?: 'picnic_park' | 'sunny_farm';
  differences: DifferenceSpot[];
}

export type ImposterAccessory =
  | 'sunglasses'
  | 'top_hat'
  | 'bandana'
  | 'bowtie'
  | 'crown'
  | 'party_hat'
  | 'mustache';

export interface ImposterPlacement {
  /** 0-based row and col inside the grid */
  row: number;
  col: number;
  /** Custom extracted impostor sprite path relative to public/ (e.g. 'project2/bonus/imposter/strawberry_imp1.png') */
  imposterImageSrc?: string;
  accessory?: ImposterAccessory;
  label?: string;
  /** Optional fine-tuning in 140x140 SVG space to match custom character anatomy */
  offsetX?: number;
  offsetY?: number;
  rotationDeg?: number;
  scale?: number;
}

export interface SpotImposterBonusItem extends BaseBonusQuizItem {
  bonusType: 'spot_imposter';
  rows: number;
  cols: number;
  characterPreset?: 'rubber_duck';
  /** Optional custom character image relative to public/ (e.g. 'animals/characters/baby_duckling.png') */
  characterImageSrc?: string;
  imposters: ImposterPlacement[];
}

export interface MysteryBoxItemOption {
  slot: BoxSlotIndex;
  isTrap: boolean;
  label: string;
  imageSrc: string;
}

export interface MysteryBoxBonusItem extends BaseBonusQuizItem {
  bonusType: 'mystery_box';
  boxImageSrc: string;
  backgroundImageSrc?: string;
  boxes: MysteryBoxItemOption[];
}

export interface MemoryCheckBonusItem extends BaseBonusQuizItem {
  bonusType: 'memory_check';
  targetImageSrc: string;
  targetLabel: string;
  targetCount: number;
  decoyImageSrcs: string[];
  preTimerFrames?: number;
}

export interface ZoomInOptionItem {
  id: number; // 1..4
  imageSrc?: string;
  emojiCode?: string;
  label?: string;
  rotationDeg?: number;
}

export interface ZoomInMysteryBonusItem extends BaseBonusQuizItem {
  bonusType: 'zoom_in_mystery';
  zoomImageSrc: string;
  revealImageSrc?: string;
  options: ZoomInOptionItem[];
  correctOptionId: number;
}

export type BonusQuizItem =
  | CorrectShadowBonusItem
  | ShuffleBoxBonusItem
  | ShuffleDoorBonusItem
  | EmojiMathBonusItem
  | PuzzlePiecesBonusItem
  | SpotDifferencesBonusItem
  | SpotImposterBonusItem
  | MysteryBoxBonusItem
  | MemoryCheckBonusItem
  | ZoomInMysteryBonusItem;

export type AnyQuizItem = QuizItem | GuessTheWordQuizItem | BonusQuizItem;

export function isBonusQuiz(quiz: AnyQuizItem): quiz is BonusQuizItem {
  return quiz.kind === 'bonus';
}

export function isGuessTheWordQuiz(
  quiz: AnyQuizItem
): quiz is GuessTheWordQuizItem {
  return quiz.kind === 'guess_the_word';
}

export function resolveIconPath(
  imageSrc?: string,
  emojiCode?: string,
  fallback = 'emojis/1f43c.svg'
): string {
  if (imageSrc) return imageSrc;
  if (emojiCode) return `emojis/${emojiCode}.svg`;
  return fallback;
}

export function getQuizTiming(quiz: AnyQuizItem): {
  preTimerFrames: number;
  timerAppearFrame: number;
  timerStartFrame: number;
  timerFrames: number;
  revealStartFrame: number;
  revealFrames: number;
  totalFrames: number;
} {
  const preTimerFrames =
    isBonusQuiz(quiz) &&
    (quiz.bonusType === 'shuffle_box' ||
      quiz.bonusType === 'shuffle_door' ||
      quiz.bonusType === 'memory_check')
      ? (quiz.preTimerFrames ?? TIMINGS.shufflePreTimerFrames)
      : 0;
  const timerFrames =
    quiz.timerFrames !== undefined ? quiz.timerFrames : TIMINGS.timerFrames;
  const revealFrames =
    quiz.revealFrames !== undefined ? quiz.revealFrames : TIMINGS.revealFrames;
  const timerAppearFrame = preTimerFrames;
  const timerStartFrame = preTimerFrames + TIMINGS.timerSlideInFrames;
  const revealStartFrame = timerStartFrame + timerFrames;
  const totalFrames = revealStartFrame + revealFrames;

  return {
    preTimerFrames,
    timerAppearFrame,
    timerStartFrame,
    timerFrames,
    revealStartFrame,
    revealFrames,
    totalFrames,
  };
}

/**
 * Strict every-4th-quiz rule across the 60-quiz sequence:
 * Quiz #4, #8, #12, #16, #20, #24, #28, #32, #36, #40, #44, #48, #52, #56, #60 are Bonus Quizzes.
 */
export function isBonusSlotNumber(quizNumber: number): boolean {
  return quizNumber > 0 && quizNumber % 4 === 0;
}
