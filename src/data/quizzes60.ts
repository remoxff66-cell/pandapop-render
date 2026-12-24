import {
  AnyQuizItem,
  BonusQuizItem,
  DIFFICULTY_GRIDS,
  DifficultyLevel,
  isBonusSlotNumber,
  PaletteKey,
  QuizItem,
} from '../types';

interface StandardAnimalEntry {
  slug: string;
  label: string;
  palette: PaletteKey;
  oddRow: number;
  oddCol: number;
}

/**
 * 45 unique saved animal icon pairs curated by visual difficulty across the 4 tiers:
 * - Easy (9 standard + 3 bonus = Quizzes 1..12, 12x5 grid = 60 animals)
 * - Medium (14 standard + 4 bonus = Quizzes 13..30, 14x6 grid = 84 animals)
 * - Hard (13 standard + 5 bonus = Quizzes 31..48, 16x7 grid = 112 animals)
 * - Impossible (9 standard + 3 bonus = Quizzes 49..60, 18x8 grid = 144 animals)
 */
const EASY_ANIMALS: StandardAnimalEntry[] = [
  { slug: 'cheetah', label: 'Cheetah', palette: 'sky', oddRow: 2, oddCol: 8 },
  { slug: 'lion', label: 'Lion', palette: 'blue', oddRow: 1, oddCol: 3 },
  { slug: 'rabbit', label: 'Rabbit', palette: 'green', oddRow: 3, oddCol: 9 },
  { slug: 'octopus', label: 'Octopus', palette: 'sky', oddRow: 1, oddCol: 10 },
  { slug: 'horse', label: 'Horse', palette: 'pink', oddRow: 3, oddCol: 2 },
  { slug: 'panda', label: 'Panda', palette: 'green', oddRow: 2, oddCol: 5 },
  { slug: 'cat', label: 'Cat', palette: 'blue', oddRow: 4, oddCol: 7 },
  { slug: 'camel', label: 'Camel', palette: 'sky', oddRow: 0, oddCol: 9 },
  { slug: 'kangaroo', label: 'Kangaroo', palette: 'pink', oddRow: 3, oddCol: 4 },
];

const MEDIUM_ANIMALS: StandardAnimalEntry[] = [
  { slug: 'cow', label: 'Cow', palette: 'orange', oddRow: 2, oddCol: 10 },
  { slug: 'penguin', label: 'Penguin', palette: 'blue', oddRow: 4, oddCol: 3 },
  { slug: 'bear', label: 'Bear', palette: 'green', oddRow: 1, oddCol: 11 },
  { slug: 'goat', label: 'Goat', palette: 'orange', oddRow: 3, oddCol: 4 },
  { slug: 'dolphin', label: 'Dolphin', palette: 'pink', oddRow: 4, oddCol: 9 },
  { slug: 'polar_bear', label: 'Polar Bear', palette: 'blue', oddRow: 1, oddCol: 6 },
  { slug: 'beaver', label: 'Beaver', palette: 'orange', oddRow: 4, oddCol: 11 },
  { slug: 'moose', label: 'Moose', palette: 'green', oddRow: 2, oddCol: 2 },
  { slug: 'whale', label: 'Whale', palette: 'pink', oddRow: 3, oddCol: 12 },
  { slug: 'starfish', label: 'Starfish', palette: 'blue', oddRow: 1, oddCol: 8 },
  { slug: 'seahorse', label: 'Seahorse', palette: 'purple', oddRow: 4, oddCol: 5 },
  { slug: 'raccoon', label: 'Raccoon', palette: 'orange', oddRow: 2, oddCol: 9 },
  { slug: 'lobster', label: 'Lobster', palette: 'green', oddRow: 4, oddCol: 2 },
  { slug: 'crab', label: 'Crab', palette: 'blue', oddRow: 1, oddCol: 10 },
];

const HARD_ANIMALS: StandardAnimalEntry[] = [
  { slug: 'fox', label: 'Fox', palette: 'purple', oddRow: 4, oddCol: 11 },
  { slug: 'dog', label: 'Dog', palette: 'blue', oddRow: 2, oddCol: 4 },
  { slug: 'monkey', label: 'Monkey', palette: 'green', oddRow: 5, oddCol: 13 },
  { slug: 'shark', label: 'Shark', palette: 'orange', oddRow: 1, oddCol: 12 },
  { slug: 'deer', label: 'Deer', palette: 'purple', oddRow: 4, oddCol: 3 },
  { slug: 'elephant', label: 'Elephant', palette: 'pink', oddRow: 2, oddCol: 10 },
  { slug: 'otter', label: 'Otter', palette: 'orange', oddRow: 5, oddCol: 6 },
  { slug: 'armadillo', label: 'Armadillo', palette: 'blue', oddRow: 1, oddCol: 13 },
  { slug: 'giraffe', label: 'Giraffe', palette: 'purple', oddRow: 4, oddCol: 8 },
  { slug: 'gorilla', label: 'Gorilla', palette: 'green', oddRow: 2, oddCol: 2 },
  { slug: 'ladybug', label: 'Ladybug', palette: 'sky', oddRow: 5, oddCol: 11 },
  { slug: 'koala_bear', label: 'Koala Bear', palette: 'pink', oddRow: 1, oddCol: 5 },
  { slug: 'jellyfish', label: 'Jellyfish', palette: 'purple', oddRow: 4, oddCol: 14 },
];

const IMPOSSIBLE_ANIMALS: StandardAnimalEntry[] = [
  { slug: 'tiger', label: 'Tiger', palette: 'crimson', oddRow: 5, oddCol: 13 },
  { slug: 'frog', label: 'Frog', palette: 'purple', oddRow: 2, oddCol: 4 },
  { slug: 'sheep', label: 'Sheep', palette: 'blue', oddRow: 6, oddCol: 11 },
  { slug: 'skunk', label: 'Skunk', palette: 'crimson', oddRow: 1, oddCol: 15 },
  { slug: 'sloth', label: 'Sloth', palette: 'green', oddRow: 5, oddCol: 3 },
  { slug: 'koala', label: 'Koala', palette: 'purple', oddRow: 3, oddCol: 14 },
  { slug: 'seal', label: 'Seal', palette: 'crimson', oddRow: 6, oddCol: 6 },
  { slug: 'zebra', label: 'Zebra', palette: 'orange', oddRow: 2, oddCol: 12 },
  { slug: 'fish', label: 'Koi Fish', palette: 'blue', oddRow: 5, oddCol: 9 },
];

/**
 * 15 Bonus Quizzes placed at every multiple of 4 (Quiz #4, #8, #12, ..., #60).
 * Uses ONLY saved project folder assets:
 * - Shuffle Box PNG houses (`bonus/shuffle/box_1..4.png`) + `bonus/shuffle/shuffle_box_bg.jpg`
 * - Emoji Math pairs: `gold + fish = goldfish` and `sea + horse = seahorse` (NO sea lion)
 * - Spot the Difference: 3 comparison scenes with 3 differences per round
 * - Puzzle Pieces: 3 saved wildlife scenes (`bonus/puzzle/puzzle_1..3.jpg`)
 * - Correct Shadow: saved animal icons & characters from `animal icon/` and `animal emoji/`
 */
export const BONUS_QUIZZES_BY_ID: Record<number, BonusQuizItem> = {
  // Quiz #4 (Easy) — Shuffle Box Round 1
  4: {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 4,
    difficulty: 'easy',
    palette: 'orange',
    promptPrefix: 'FIND THE HIDDEN',
    promptHighlight: 'RED PANDA',
    promptSuffix: '',
    leftHeaderImageSrc: 'animals/characters/baby_red_panda.png',
    rightHeaderImageSrc: 'bonus/shuffle/box_1.png',
    hiddenImageSrc: 'animals/characters/baby_red_panda.png',
    boxImageSrc: 'bonus/shuffle/box_1.png',
    backgroundImageSrc: 'bonus/shuffle/shuffle_box_bg.jpg',
    hiddenLabel: 'RED PANDA',
    initialSlot: 1,
    swaps: [
      [1, 2],
      [0, 1],
      [0, 2],
      [1, 2],
      [0, 1],
      [1, 2],
    ],
    preTimerFrames: 300,
  },

  // Quiz #8 (Easy) — Find the Correct Shadow Round 1
  8: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 8,
    difficulty: 'easy',
    palette: 'orange',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    leftHeaderImageSrc: 'animals/characters/baby_raccoon.png',
    rightHeaderEmojiCode: '2753',
    correctOptionId: 4,
    shadowRotationDeg: -6,
    options: [
      { id: 1, imageSrc: 'animals/characters/baby_elephant.png', label: 'Elephant' },
      { id: 2, imageSrc: 'animals/characters/baby_hedgehog.png', label: 'Hedgehog' },
      { id: 3, imageSrc: 'animals/characters/baby_duckling.png', label: 'Duckling' },
      { id: 4, imageSrc: 'animals/characters/baby_raccoon.png', label: 'Raccoon', rotationDeg: -6 },
      { id: 5, imageSrc: 'animals/characters/baby_piglet.png', label: 'Piglet' },
      { id: 6, imageSrc: 'animals/characters/highland_cow.png', label: 'Highland Cow' },
      { id: 7, imageSrc: 'animals/characters/baby_otter.png', label: 'Otter' },
      { id: 8, imageSrc: 'animals/characters/baby_chick.png', label: 'Chick' },
      { id: 9, imageSrc: 'animals/characters/baby_orangutan.png', label: 'Orangutan' },
    ],
  },

  // Quiz #12 (Easy) — Emoji Math Round 1: GOLD + FISH = GOLDFISH
  12: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 12,
    difficulty: 'easy',
    palette: 'blue',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'ANIMAL',
    promptSuffix: '',
    leftHeaderImageSrc: 'bonus/emoji_math/gold.png',
    rightHeaderImageSrc: 'bonus/emoji_math/fish.png',
    leftImageSrc: 'bonus/emoji_math/gold.png',
    rightImageSrc: 'bonus/emoji_math/fish.png',
    leftHint: 'GOLD',
    rightHint: 'FISH',
    showHints: false,
    answerText: 'GOLDFISH',
    resultImageSrc: 'bonus/emoji_math/goldfish.png',
    resultScenePreset: 'goldfish_bowl',
  },

  // Quiz #16 (Medium) — Spot 3 Differences Round 1 (Safari Giraffe, Hippo & Zebra)
  16: {
    kind: 'bonus',
    bonusType: 'spot_differences',
    id: 16,
    difficulty: 'medium',
    palette: 'purple',
    promptPrefix: 'SPOT',
    promptHighlight: '3',
    promptSuffix: 'DIFFERENCES',
    leftHeaderImageSrc: 'animals/icons/giraffe_main.png',
    rightHeaderImageSrc: 'animals/icons/zebra_main.png',
    leftImageSrc: 'bonus/spot_diff/spot_1_left.jpg',
    rightImageSrc: 'bonus/spot_diff/spot_1_right.jpg',
    differences: [
      { xPercent: 54.0, yPercent: 15.0, radiusPx: 56, label: 'Sky Sun' },
      { xPercent: 33.0, yPercent: 66.2, radiusPx: 56, label: 'Giraffe Spot' },
      { xPercent: 70.1, yPercent: 60.5, radiusPx: 52, label: 'Zebra Tail' },
    ],
  },

  // Quiz #20 (Medium) — Find the Correct Pieces Round 1 (Jungle Safari)
  20: {
    kind: 'bonus',
    bonusType: 'puzzle_pieces',
    id: 20,
    difficulty: 'medium',
    palette: 'green',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'PIECES',
    promptSuffix: '',
    leftHeaderImageSrc: 'animals/icons/elephant_main.png',
    rightHeaderImageSrc: 'animals/icons/giraffe_main.png',
    imageSrc: 'bonus/puzzle/puzzle_1.jpg',
    cutouts: [
      {
        index: 0,
        x: 205,
        y: 195,
        size: 160,
        tabs: { top: 0, right: 1, bottom: -1, left: 0 },
        correctPieceId: 2,
      },
      {
        index: 1,
        x: 455,
        y: 355,
        size: 160,
        tabs: { top: 1, right: -1, bottom: 0, left: 1 },
        correctPieceId: 4,
      },
      {
        index: 2,
        x: 685,
        y: 205,
        size: 160,
        tabs: { top: -1, right: 0, bottom: 1, left: -1 },
        correctPieceId: 5,
      },
    ],
    pieces: [
      {
        id: 1,
        cutoutIndex: 0,
        tabs: { top: 0, right: 1, bottom: -1, left: 0 },
        isCorrect: false,
        decoyVariant: 'tinted',
      },
      {
        id: 2,
        cutoutIndex: 0,
        tabs: { top: 0, right: 1, bottom: -1, left: 0 },
        isCorrect: true,
      },
      {
        id: 3,
        cutoutIndex: 1,
        tabs: { top: 1, right: -1, bottom: 0, left: 1 },
        isCorrect: false,
        decoyVariant: 'shifted',
        shiftX: 120,
        shiftY: -70,
      },
      {
        id: 4,
        cutoutIndex: 1,
        tabs: { top: 1, right: -1, bottom: 0, left: 1 },
        isCorrect: true,
      },
      {
        id: 5,
        cutoutIndex: 2,
        tabs: { top: -1, right: 0, bottom: 1, left: -1 },
        isCorrect: true,
      },
      {
        id: 6,
        cutoutIndex: 2,
        tabs: { top: -1, right: 0, bottom: 1, left: -1 },
        isCorrect: false,
        decoyVariant: 'flipped',
      },
    ],
  },

  // Quiz #24 (Medium) — Shuffle Box Round 2
  24: {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 24,
    difficulty: 'medium',
    palette: 'sky',
    promptPrefix: 'FIND THE HIDDEN',
    promptHighlight: 'HEDGEHOG',
    promptSuffix: '',
    leftHeaderImageSrc: 'animals/characters/baby_hedgehog.png',
    rightHeaderImageSrc: 'bonus/shuffle/box_2.png',
    hiddenImageSrc: 'animals/characters/baby_hedgehog.png',
    boxImageSrc: 'bonus/shuffle/box_2.png',
    backgroundImageSrc: 'bonus/shuffle/shuffle_box_bg.jpg',
    hiddenLabel: 'HEDGEHOG',
    initialSlot: 0,
    swaps: [
      [0, 1],
      [1, 2],
      [0, 2],
      [0, 1],
      [1, 2],
      [0, 1],
    ],
    preTimerFrames: 300,
  },

  // Quiz #28 (Medium) — Find the Correct Shadow Round 2
  28: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 28,
    difficulty: 'medium',
    palette: 'purple',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    leftHeaderImageSrc: 'animals/characters/baby_alpaca.png',
    rightHeaderEmojiCode: '2753',
    correctOptionId: 7,
    shadowRotationDeg: 7,
    options: [
      { id: 1, imageSrc: 'animals/icons/turtle_main.png', label: 'Turtle' },
      { id: 2, imageSrc: 'animals/icons/squirrel_main.png', label: 'Squirrel' },
      { id: 3, imageSrc: 'animals/characters/baby_turkey.png', label: 'Turkey' },
      { id: 4, imageSrc: 'animals/icons/wolf_main.png', label: 'Wolf' },
      { id: 5, imageSrc: 'animals/characters/baby_dolphin.png', label: 'Dolphin' },
      { id: 6, imageSrc: 'animals/icons/squid_main.png', label: 'Squid' },
      { id: 7, imageSrc: 'animals/characters/baby_alpaca.png', label: 'Alpaca', rotationDeg: 7 },
      { id: 8, imageSrc: 'animals/icons/mouse_main.png', label: 'Mouse' },
      { id: 9, imageSrc: 'animals/characters/baby_gorilla.png', label: 'Gorilla' },
    ],
  },

  // Quiz #32 (Hard) — Spot 3 Differences Round 2 (Bear, Beehive, Fox & Rabbit)
  32: {
    kind: 'bonus',
    bonusType: 'spot_differences',
    id: 32,
    difficulty: 'hard',
    palette: 'orange',
    promptPrefix: 'SPOT',
    promptHighlight: '3',
    promptSuffix: 'DIFFERENCES',
    leftHeaderImageSrc: 'animals/icons/bear_main.png',
    rightHeaderImageSrc: 'animals/icons/fox_main.png',
    leftImageSrc: 'bonus/spot_diff/spot_2_left.jpg',
    rightImageSrc: 'bonus/spot_diff/spot_2_right.jpg',
    differences: [
      { xPercent: 52.0, yPercent: 14.0, radiusPx: 54, label: 'Sky Sun' },
      { xPercent: 55.5, yPercent: 69.8, radiusPx: 52, label: 'Lower Bee' },
      { xPercent: 80.3, yPercent: 66.1, radiusPx: 54, label: 'Rabbit Ear' },
    ],
  },

  // Quiz #36 (Hard) — Emoji Math Round 2: SEA + HORSE = SEAHORSE
  36: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 36,
    difficulty: 'hard',
    palette: 'purple',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'ANIMAL',
    promptSuffix: '',
    leftHeaderImageSrc: 'bonus/emoji_math/sea.png',
    rightHeaderImageSrc: 'bonus/emoji_math/horse.png',
    leftImageSrc: 'bonus/emoji_math/sea.png',
    rightImageSrc: 'bonus/emoji_math/horse.png',
    leftHint: 'SEA',
    rightHint: 'HORSE',
    showHints: false,
    answerText: 'SEAHORSE',
    resultImageSrc: 'bonus/emoji_math/seahorse.png',
    resultScenePreset: 'coral_reef',
  },

  // Quiz #40 (Hard) — Find the Correct Pieces Round 2 (Bear, Tiger & Lion Cubs)
  40: {
    kind: 'bonus',
    bonusType: 'puzzle_pieces',
    id: 40,
    difficulty: 'hard',
    palette: 'crimson',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'PIECES',
    promptSuffix: '',
    leftHeaderImageSrc: 'animals/icons/tiger_main.png',
    rightHeaderImageSrc: 'animals/icons/lion_main.png',
    imageSrc: 'bonus/puzzle/puzzle_2.jpg',
    cutouts: [
      {
        index: 0,
        x: 165,
        y: 300,
        size: 162,
        tabs: { top: 1, right: 1, bottom: 0, left: -1 },
        correctPieceId: 1,
      },
      {
        index: 1,
        x: 375,
        y: 265,
        size: 162,
        tabs: { top: 0, right: -1, bottom: 1, left: 1 },
        correctPieceId: 3,
      },
      {
        index: 2,
        x: 605,
        y: 320,
        size: 162,
        tabs: { top: -1, right: 0, bottom: -1, left: 1 },
        correctPieceId: 6,
      },
    ],
    pieces: [
      {
        id: 1,
        cutoutIndex: 0,
        tabs: { top: 1, right: 1, bottom: 0, left: -1 },
        isCorrect: true,
      },
      {
        id: 2,
        cutoutIndex: 0,
        tabs: { top: 1, right: 1, bottom: 0, left: -1 },
        isCorrect: false,
        decoyVariant: 'flipped',
      },
      {
        id: 3,
        cutoutIndex: 1,
        tabs: { top: 0, right: -1, bottom: 1, left: 1 },
        isCorrect: true,
      },
      {
        id: 4,
        cutoutIndex: 1,
        tabs: { top: 0, right: -1, bottom: 1, left: 1 },
        isCorrect: false,
        decoyVariant: 'tinted',
      },
      {
        id: 5,
        cutoutIndex: 2,
        tabs: { top: -1, right: 0, bottom: -1, left: 1 },
        isCorrect: false,
        decoyVariant: 'shifted',
        shiftX: -125,
        shiftY: -65,
      },
      {
        id: 6,
        cutoutIndex: 2,
        tabs: { top: -1, right: 0, bottom: -1, left: 1 },
        isCorrect: true,
      },
    ],
  },

  // Quiz #44 (Hard) — Find the Correct Shadow Round 3
  44: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 44,
    difficulty: 'hard',
    palette: 'blue',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    leftHeaderImageSrc: 'animals/characters/baby_sloth.png',
    rightHeaderEmojiCode: '2753',
    correctOptionId: 5,
    shadowRotationDeg: -8,
    options: [
      { id: 1, imageSrc: 'animals/characters/baby_boar.png', label: 'Boar' },
      { id: 2, imageSrc: 'animals/characters/baby_black_lamb.png', label: 'Lamb' },
      { id: 3, imageSrc: 'animals/characters/baby_panther.png', label: 'Panther' },
      { id: 4, imageSrc: 'animals/characters/baby_hyena.png', label: 'Hyena' },
      { id: 5, imageSrc: 'animals/characters/baby_sloth.png', label: 'Sloth', rotationDeg: -8 },
      { id: 6, imageSrc: 'animals/characters/brown_calf.png', label: 'Calf' },
      { id: 7, imageSrc: 'animals/characters/baby_yak.png', label: 'Yak' },
      { id: 8, imageSrc: 'animals/icons/racoon_main.png', label: 'Raccoon' },
      { id: 9, imageSrc: 'animals/icons/dolphin_extra2.png', label: 'Dolphin' },
    ],
  },

  // Quiz #48 (Hard) — Shuffle Box Round 3
  48: {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 48,
    difficulty: 'hard',
    palette: 'blue',
    promptPrefix: 'FIND THE HIDDEN',
    promptHighlight: 'ELEPHANT',
    promptSuffix: '',
    leftHeaderImageSrc: 'animals/characters/baby_elephant.png',
    rightHeaderImageSrc: 'bonus/shuffle/box_4.png',
    hiddenImageSrc: 'animals/characters/baby_elephant.png',
    boxImageSrc: 'bonus/shuffle/box_4.png',
    backgroundImageSrc: 'bonus/shuffle/shuffle_box_bg.jpg',
    hiddenLabel: 'ELEPHANT',
    initialSlot: 2,
    swaps: [
      [1, 2],
      [0, 2],
      [0, 1],
      [1, 2],
      [0, 2],
      [0, 1],
    ],
    preTimerFrames: 300,
  },

  // Quiz #52 (Impossible) — Find the Correct Pieces Round 3 (Woodland Raccoon, Hedgehog & Fox)
  52: {
    kind: 'bonus',
    bonusType: 'puzzle_pieces',
    id: 52,
    difficulty: 'impossible',
    palette: 'purple',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'PIECES',
    promptSuffix: '',
    leftHeaderImageSrc: 'animals/icons/raccoon_main.png',
    rightHeaderImageSrc: 'animals/icons/fox_main.png',
    imageSrc: 'bonus/puzzle/puzzle_3.jpg',
    cutouts: [
      {
        index: 0,
        x: 72,
        y: 225,
        size: 158,
        tabs: { top: 0, right: 1, bottom: 1, left: 0 },
        correctPieceId: 2,
      },
      {
        index: 1,
        x: 292,
        y: 342,
        size: 158,
        tabs: { top: -1, right: 1, bottom: 0, left: -1 },
        correctPieceId: 5,
      },
      {
        index: 2,
        x: 642,
        y: 162,
        size: 158,
        tabs: { top: 0, right: -1, bottom: 1, left: 1 },
        correctPieceId: 6,
      },
    ],
    pieces: [
      {
        id: 1,
        cutoutIndex: 0,
        tabs: { top: 0, right: 1, bottom: 1, left: 0 },
        isCorrect: false,
        decoyVariant: 'flipped',
      },
      {
        id: 2,
        cutoutIndex: 0,
        tabs: { top: 0, right: 1, bottom: 1, left: 0 },
        isCorrect: true,
      },
      {
        id: 3,
        cutoutIndex: 1,
        tabs: { top: -1, right: 1, bottom: 0, left: -1 },
        isCorrect: false,
        decoyVariant: 'tinted',
      },
      {
        id: 4,
        cutoutIndex: 2,
        tabs: { top: 0, right: -1, bottom: 1, left: 1 },
        isCorrect: false,
        decoyVariant: 'shifted',
        shiftX: -135,
        shiftY: 70,
      },
      {
        id: 5,
        cutoutIndex: 1,
        tabs: { top: -1, right: 1, bottom: 0, left: -1 },
        isCorrect: true,
      },
      {
        id: 6,
        cutoutIndex: 2,
        tabs: { top: 0, right: -1, bottom: 1, left: 1 },
        isCorrect: true,
      },
    ],
  },

  // Quiz #56 (Impossible) — Spot 3 Differences Round 3 (Woodland Meadow Friends)
  56: {
    kind: 'bonus',
    bonusType: 'spot_differences',
    id: 56,
    difficulty: 'impossible',
    palette: 'crimson',
    promptPrefix: 'SPOT',
    promptHighlight: '3',
    promptSuffix: 'DIFFERENCES',
    leftHeaderImageSrc: 'animals/characters/baby_elephant.png',
    rightHeaderImageSrc: 'animals/characters/baby_red_panda.png',
    leftImageSrc: 'bonus/spot_diff/spot_3_left.jpg',
    rightImageSrc: 'bonus/spot_diff/spot_3_right.jpg',
    differences: [
      { xPercent: 22.0, yPercent: 16.0, radiusPx: 56, label: 'Sky Sun' },
      { xPercent: 50.0, yPercent: 84.0, radiusPx: 54, label: 'Baby Chick' },
      { xPercent: 73.5, yPercent: 64.5, radiusPx: 54, label: 'Baby Duckling' },
    ],
  },

  // Quiz #60 (Impossible Finale) — Find the Correct Shadow Round 4
  60: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 60,
    difficulty: 'impossible',
    palette: 'crimson',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    leftHeaderImageSrc: 'animals/characters/highland_cow.png',
    rightHeaderEmojiCode: '2753',
    correctOptionId: 1,
    shadowRotationDeg: -5,
    options: [
      { id: 1, imageSrc: 'animals/characters/highland_cow.png', label: 'Highland Cow', rotationDeg: -5 },
      { id: 2, imageSrc: 'animals/characters/baby_turkey.png', label: 'Turkey' },
      { id: 3, imageSrc: 'animals/characters/baby_orangutan.png', label: 'Orangutan' },
      { id: 4, imageSrc: 'animals/icons/squirrel_odd.png', label: 'Squirrel' },
      { id: 5, imageSrc: 'animals/icons/wolf_odd.png', label: 'Wolf' },
      { id: 6, imageSrc: 'animals/icons/squid_odd.png', label: 'Squid' },
      { id: 7, imageSrc: 'animals/icons/mouse_odd.png', label: 'Mouse' },
      { id: 8, imageSrc: 'animals/icons/racoon_odd.png', label: 'Raccoon' },
      { id: 9, imageSrc: 'animals/icons/turtle_main.png', label: 'Turtle' },
    ],
  },
};

function getDifficultyForQuizId(id: number): DifficultyLevel {
  if (id <= 12) return 'easy';
  if (id <= 30) return 'medium';
  if (id <= 48) return 'hard';
  return 'impossible';
}

function buildFull60Quizzes(): AnyQuizItem[] {
  const buckets: Record<DifficultyLevel, StandardAnimalEntry[]> = {
    easy: [...EASY_ANIMALS],
    medium: [...MEDIUM_ANIMALS],
    hard: [...HARD_ANIMALS],
    impossible: [...IMPOSSIBLE_ANIMALS],
  };
  const cursors: Record<DifficultyLevel, number> = {
    easy: 0,
    medium: 0,
    hard: 0,
    impossible: 0,
  };

  const list: AnyQuizItem[] = [];

  for (let id = 1; id <= 60; id++) {
    if (isBonusSlotNumber(id)) {
      const bonus = BONUS_QUIZZES_BY_ID[id];
      if (!bonus) {
        throw new Error(`Missing Bonus Quiz configuration for slot #${id}`);
      }
      list.push(bonus);
      continue;
    }

    const difficulty = getDifficultyForQuizId(id);
    const entry = buckets[difficulty][cursors[difficulty]];
    cursors[difficulty] += 1;

    if (!entry) {
      throw new Error(
        `Missing standard animal entry for Quiz #${id} (${difficulty})`
      );
    }

    const grid = DIFFICULTY_GRIDS[difficulty];
    const clampedRow = Math.max(0, Math.min(grid.rows - 1, entry.oddRow));
    const clampedCol = Math.max(0, Math.min(grid.cols - 1, entry.oddCol));

    const item: QuizItem = {
      kind: 'standard',
      id,
      difficulty,
      palette: entry.palette,
      promptPrefix: 'FIND THE',
      promptHighlight: 'ODD',
      promptSuffix: 'ANIMAL',
      animalLabel: entry.label,
      mainImageSrc: `animals/icons/${entry.slug}_main.png`,
      oddImageSrc: `animals/icons/${entry.slug}_odd.png`,
      oddRow: clampedRow,
      oddCol: clampedCol,
    };
    list.push(item);
  }

  return list;
}

export const QUIZZES_60: AnyQuizItem[] = buildFull60Quizzes();

export const EASY_TIER_QUIZZES = QUIZZES_60.filter(
  (q) => q.difficulty === 'easy'
);
export const MEDIUM_TIER_QUIZZES = QUIZZES_60.filter(
  (q) => q.difficulty === 'medium'
);
export const HARD_TIER_QUIZZES = QUIZZES_60.filter(
  (q) => q.difficulty === 'hard'
);
export const IMPOSSIBLE_TIER_QUIZZES = QUIZZES_60.filter(
  (q) => q.difficulty === 'impossible'
);
