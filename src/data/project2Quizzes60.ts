import {
  AnyQuizItem,
  BonusQuizItem,
  DIFFICULTY_GRIDS,
  DifficultyLevel,
  isBonusSlotNumber,
  PaletteKey,
  QuizItem,
} from '../types';

interface StandardFoodEntry {
  slug: string;
  label: string;
  oddRow: number;
  oddCol: number;
}

/**
 * 45 unique saved food icon pairs from `Project 2/food icon/` curated by visual difficulty:
 * - Easy (9 standard + 3 bonus = Quizzes 01..12, 12x5 grid = 60 items)
 * - Medium (14 standard + 4 bonus = Quizzes 13..30, 14x6 grid = 84 items)
 * - Hard (13 standard + 5 bonus = Quizzes 31..48, 16x7 grid = 112 items)
 * - Impossible (9 standard + 3 bonus = Quizzes 49..60, 18x8 grid = 144 items)
 */
const EASY_FOODS: StandardFoodEntry[] = [
  { slug: 'bubble_tea', label: 'Bubble Tea', oddRow: 2, oddCol: 8 },
  { slug: 'sandwich', label: 'Sandwich', oddRow: 1, oddCol: 3 },
  { slug: 'pretzel', label: 'Pretzel', oddRow: 3, oddCol: 9 },
  { slug: 'banana', label: 'Banana', oddRow: 1, oddCol: 10 },
  { slug: 'pie', label: 'Pie', oddRow: 3, oddCol: 2 },
  { slug: 'hot_dog', label: 'Hot Dog', oddRow: 2, oddCol: 5 },
  { slug: 'plum', label: 'Plum', oddRow: 4, oddCol: 7 },
  { slug: 'kiwi', label: 'Kiwi', oddRow: 0, oddCol: 9 },
  { slug: 'cheese', label: 'Cheese', oddRow: 3, oddCol: 4 },
];

const MEDIUM_FOODS: StandardFoodEntry[] = [
  { slug: 'watermelon', label: 'Watermelon', oddRow: 2, oddCol: 10 },
  { slug: 'cookie', label: 'Cookie', oddRow: 4, oddCol: 3 },
  { slug: 'pink_donut', label: 'Pink Donut', oddRow: 1, oddCol: 11 },
  { slug: 'corn', label: 'Corn', oddRow: 3, oddCol: 4 },
  { slug: 'croissant', label: 'Croissant', oddRow: 4, oddCol: 9 },
  { slug: 'muffin', label: 'Muffin', oddRow: 1, oddCol: 6 },
  { slug: 'pancakes', label: 'Pancakes', oddRow: 4, oddCol: 11 },
  { slug: 'orange', label: 'Orange', oddRow: 2, oddCol: 2 },
  { slug: 'chicken', label: 'Chicken', oddRow: 3, oddCol: 12 },
  { slug: 'pear', label: 'Pear', oddRow: 1, oddCol: 8 },
  { slug: 'grapes', label: 'Grapes', oddRow: 4, oddCol: 5 },
  { slug: 'cheeseburger', label: 'Cheeseburger', oddRow: 2, oddCol: 9 },
  { slug: 'blueberry', label: 'Blueberry', oddRow: 4, oddCol: 2 },
  { slug: 'eggs', label: 'Easter Egg', oddRow: 1, oddCol: 10 },
];

const HARD_FOODS: StandardFoodEntry[] = [
  { slug: 'apple', label: 'Apple', oddRow: 4, oddCol: 11 },
  { slug: 'souffle_pancake', label: 'Souffle Pancake', oddRow: 2, oddCol: 4 },
  { slug: 'avocado', label: 'Avocado', oddRow: 5, oddCol: 13 },
  { slug: 'green_donut', label: 'Green Donut', oddRow: 1, oddCol: 12 },
  { slug: 'french_fries', label: 'French Fries', oddRow: 4, oddCol: 3 },
  { slug: 'butter_toast', label: 'Butter Toast', oddRow: 2, oddCol: 10 },
  { slug: 'cinnamon_roll', label: 'Cinnamon Roll', oddRow: 5, oddCol: 6 },
  { slug: 'coffee', label: 'Coffee', oddRow: 1, oddCol: 13 },
  { slug: 'strawberry', label: 'Strawberry', oddRow: 4, oddCol: 8 },
  { slug: 'waffles', label: 'Waffles', oddRow: 2, oddCol: 2 },
  { slug: 'mandarin', label: 'Mandarin', oddRow: 5, oddCol: 11 },
  { slug: 'brownie', label: 'Brownie', oddRow: 1, oddCol: 5 },
  { slug: 'apple_pie', label: 'Apple Pie', oddRow: 4, oddCol: 14 },
];

const IMPOSSIBLE_FOODS: StandardFoodEntry[] = [
  { slug: 'peach', label: 'Peach', oddRow: 5, oddCol: 13 },
  { slug: 'coffee_mug', label: 'Coffee Mug', oddRow: 2, oddCol: 4 },
  { slug: 'bread', label: 'Bread', oddRow: 6, oddCol: 11 },
  { slug: 'bagel', label: 'Bagel', oddRow: 1, oddCol: 15 },
  { slug: 'cupcake', label: 'Cupcake', oddRow: 5, oddCol: 3 },
  { slug: 'cherry', label: 'Cherry', oddRow: 3, oddCol: 14 },
  { slug: 'pizza', label: 'Pizza', oddRow: 6, oddCol: 6 },
  { slug: 'pineapple', label: 'Pineapple', oddRow: 2, oddCol: 12 },
  { slug: 'mango', label: 'Mango', oddRow: 5, oddCol: 9 },
];

/**
 * Clean 7-palette rotation ensuring consecutive quizzes NEVER share a background color.
 */
const PALETTE_ROTATION: PaletteKey[] = [
  'sky',
  'blue',
  'green',
  'orange',
  'pink',
  'purple',
  'crimson',
];

function paletteForQuizId(id: number): PaletteKey {
  return PALETTE_ROTATION[(id - 1) % PALETTE_ROTATION.length];
}

/**
 * 15 Bonus Quizzes placed strictly at every multiple of 4 (Quiz #4, #8, #12, ..., #60):
 * Exactly 3 rounds of each of the 5 requested bonus formats:
 * - 3x Shuffle Box      (#04, #24, #48)
 * - 3x Correct Shadow   (#08, #28, #44) — using 27 unique food icons from Project 2's 60-quiz pool
 * - 3x Emoji Math       (#12, #36, #52) — HOT+DOG=HOT DOG, EGG+PLANT=EGGPLANT, STRAW+BERRY=STRAWBERRY
 * - 3x Spot Differences (#16, #32, #56) — Breakfast Table, Afternoon Tea Tray, Garden Picnic Blanket
 * - 3x Spot Imposter    (#20, #40, #60) — Strawberry, Pear, and Mango custom impostor sheets
 */
export const PROJECT2_BONUS_QUIZZES_BY_ID: Record<number, BonusQuizItem> = {
  // Quiz #04 (Easy) — Shuffle Box Round 1/3: Waving Pineapple in Purple Gift Box
  4: {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 4,
    difficulty: 'easy',
    palette: paletteForQuizId(4),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'FIND THE HIDDEN',
    promptHighlight: 'PINEAPPLE',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/bonus/shuffle/char_pineapple_wave.png',
    rightHeaderImageSrc: 'project2/bonus/shuffle/box_1.png',
    hiddenImageSrc: 'project2/bonus/shuffle/char_pineapple_wave.png',
    boxImageSrc: 'project2/bonus/shuffle/box_1.png',
    backgroundImageSrc: 'project2/bonus/shuffle/shuffle_bg.jpg',
    hiddenLabel: 'PINEAPPLE',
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

  // Quiz #08 (Easy) — Find the Correct Shadow Round 1/3: Croissant (from 60-quiz food icons)
  8: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 8,
    difficulty: 'easy',
    palette: paletteForQuizId(8),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/food/croissant_main.png',
    rightHeaderEmojiCode: '2753',
    correctOptionId: 4,
    shadowRotationDeg: -6,
    options: [
      { id: 1, imageSrc: 'project2/food/apple_main.png', label: 'Apple' },
      { id: 2, imageSrc: 'project2/food/banana_main.png', label: 'Banana' },
      { id: 3, imageSrc: 'project2/food/bubble_tea_main.png', label: 'Bubble Tea' },
      {
        id: 4,
        imageSrc: 'project2/food/croissant_main.png',
        label: 'Croissant',
        rotationDeg: -6,
      },
      { id: 5, imageSrc: 'project2/food/pizza_main.png', label: 'Pizza' },
      { id: 6, imageSrc: 'project2/food/cupcake_main.png', label: 'Cupcake' },
      { id: 7, imageSrc: 'project2/food/watermelon_main.png', label: 'Watermelon' },
      { id: 8, imageSrc: 'project2/food/cheeseburger_main.png', label: 'Cheeseburger' },
      { id: 9, imageSrc: 'project2/food/grapes_main.png', label: 'Grapes' },
    ],
  },

  // Quiz #12 (Easy) — Emoji Math Round 1/3: HOT + DOG = HOT DOG
  12: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 12,
    difficulty: 'easy',
    palette: paletteForQuizId(12),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'FOOD',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/bonus/emoji_math/hot.png',
    rightHeaderImageSrc: 'project2/bonus/emoji_math/dog.png',
    leftImageSrc: 'project2/bonus/emoji_math/hot.png',
    rightImageSrc: 'project2/bonus/emoji_math/dog.png',
    leftHint: 'HOT',
    rightHint: 'DOG',
    showHints: false,
    answerText: 'HOT DOG',
    resultImageSrc: 'project2/bonus/emoji_math/hotdog.png',
    resultScenePreset: 'sunny_diner',
  },

  // Quiz #16 (Medium) — Spot 3 Differences Round 1/3: Breakfast Pancakes & Fruit Table
  16: {
    kind: 'bonus',
    bonusType: 'spot_differences',
    id: 16,
    difficulty: 'medium',
    palette: paletteForQuizId(16),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'SPOT',
    promptHighlight: '3',
    promptSuffix: 'DIFFERENCES',
    leftHeaderImageSrc: 'project2/food/pancakes_main.png',
    rightHeaderImageSrc: 'project2/food/coffee_mug_main.png',
    leftImageSrc: 'project2/bonus/spot_diff/spot_1_left.jpg',
    rightImageSrc: 'project2/bonus/spot_diff/spot_1_right.jpg',
    differences: [
      { xPercent: 19.8, yPercent: 49.5, radiusPx: 54, label: 'Juice Color' },
      { xPercent: 55.6, yPercent: 43.1, radiusPx: 48, label: 'Plate Blueberry' },
      { xPercent: 79.8, yPercent: 48.0, radiusPx: 54, label: 'Coffee Mug' },
    ],
  },

  // Quiz #20 (Medium) — Spot the Imposter Round 1/3: 4 Disguised Strawberries
  20: {
    kind: 'bonus',
    bonusType: 'spot_imposter',
    id: 20,
    difficulty: 'medium',
    palette: paletteForQuizId(20),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'SPOT 4',
    promptHighlight: 'IMPOSTERS',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/bonus/imposter/strawberry_main.png',
    rightHeaderImageSrc: 'project2/bonus/imposter/strawberry_imp1.png',
    rows: 5,
    cols: 12,
    characterImageSrc: 'project2/bonus/imposter/strawberry_main.png',
    imposters: [
      {
        row: 0,
        col: 9,
        imposterImageSrc: 'project2/bonus/imposter/strawberry_imp1.png',
        label: 'Sunglasses Strawberry',
      },
      {
        row: 1,
        col: 2,
        imposterImageSrc: 'project2/bonus/imposter/strawberry_imp2.png',
        label: 'Pirate Strawberry',
      },
      {
        row: 3,
        col: 7,
        imposterImageSrc: 'project2/bonus/imposter/strawberry_imp3.png',
        label: 'Top Hat Strawberry',
      },
      {
        row: 4,
        col: 4,
        imposterImageSrc: 'project2/bonus/imposter/strawberry_imp4.png',
        label: 'Bandit Strawberry',
      },
    ],
  },

  // Quiz #24 (Medium) — Shuffle Box Round 2/3: Cute Watermelon in Blue Gift Box
  24: {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 24,
    difficulty: 'medium',
    palette: paletteForQuizId(24),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'FIND THE HIDDEN',
    promptHighlight: 'WATERMELON',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/bonus/shuffle/char_watermelon.png',
    rightHeaderImageSrc: 'project2/bonus/shuffle/box_2.png',
    hiddenImageSrc: 'project2/bonus/shuffle/char_watermelon.png',
    boxImageSrc: 'project2/bonus/shuffle/box_2.png',
    backgroundImageSrc: 'project2/bonus/shuffle/shuffle_bg.jpg',
    hiddenLabel: 'WATERMELON',
    initialSlot: 0,
    swaps: [
      [0, 1],
      [1, 2],
      [0, 2],
      [0, 1],
      [1, 2],
      [0, 2],
    ],
    preTimerFrames: 300,
  },

  // Quiz #28 (Medium) — Find the Correct Shadow Round 2/3: Pineapple (from 60-quiz food icons)
  28: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 28,
    difficulty: 'medium',
    palette: paletteForQuizId(28),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/food/pineapple_main.png',
    rightHeaderEmojiCode: '2753',
    correctOptionId: 7,
    shadowRotationDeg: 7,
    options: [
      { id: 1, imageSrc: 'project2/food/avocado_main.png', label: 'Avocado' },
      { id: 2, imageSrc: 'project2/food/french_fries_main.png', label: 'French Fries' },
      { id: 3, imageSrc: 'project2/food/cherry_main.png', label: 'Cherry' },
      { id: 4, imageSrc: 'project2/food/hot_dog_main.png', label: 'Hot Dog' },
      { id: 5, imageSrc: 'project2/food/coffee_mug_main.png', label: 'Coffee Mug' },
      { id: 6, imageSrc: 'project2/food/chicken_main.png', label: 'Chicken' },
      {
        id: 7,
        imageSrc: 'project2/food/pineapple_main.png',
        label: 'Pineapple',
        rotationDeg: 7,
      },
      { id: 8, imageSrc: 'project2/food/pink_donut_main.png', label: 'Pink Donut' },
      { id: 9, imageSrc: 'project2/food/corn_main.png', label: 'Corn' },
    ],
  },

  // Quiz #32 (Hard) — Spot 3 Differences Round 2/3: Afternoon Tea Tray
  32: {
    kind: 'bonus',
    bonusType: 'spot_differences',
    id: 32,
    difficulty: 'hard',
    palette: paletteForQuizId(32),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'SPOT',
    promptHighlight: '3',
    promptSuffix: 'DIFFERENCES',
    leftHeaderImageSrc: 'project2/food/cherry_main.png',
    rightHeaderImageSrc: 'project2/food/pie_main.png',
    leftImageSrc: 'project2/bonus/spot_diff/spot_2_left.jpg',
    rightImageSrc: 'project2/bonus/spot_diff/spot_2_right.jpg',
    differences: [
      { xPercent: 37.7, yPercent: 51.0, radiusPx: 50, label: 'Macaron Color' },
      { xPercent: 50.8, yPercent: 48.2, radiusPx: 52, label: 'Teacup Color' },
      { xPercent: 83.8, yPercent: 60.0, radiusPx: 52, label: 'Daisy Petals' },
    ],
  },

  // Quiz #36 (Hard) — Emoji Math Round 2/3: EGG + PLANT = EGGPLANT
  36: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 36,
    difficulty: 'hard',
    palette: paletteForQuizId(36),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'FOOD',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/bonus/emoji_math/egg.png',
    rightHeaderImageSrc: 'project2/bonus/emoji_math/plant.png',
    leftImageSrc: 'project2/bonus/emoji_math/egg.png',
    rightImageSrc: 'project2/bonus/emoji_math/plant.png',
    leftHint: 'EGG',
    rightHint: 'PLANT',
    showHints: false,
    answerText: 'EGGPLANT',
    resultImageSrc: 'project2/bonus/emoji_math/eggplant.png',
    resultScenePreset: 'garden_harvest',
  },

  // Quiz #40 (Hard) — Spot the Imposter Round 2/3: 4 Disguised Pears
  40: {
    kind: 'bonus',
    bonusType: 'spot_imposter',
    id: 40,
    difficulty: 'hard',
    palette: paletteForQuizId(40),
    voiceCuePrefix: 'EP2_Q',
    revealFrames: 336,
    promptPrefix: 'SPOT 4',
    promptHighlight: 'IMPOSTERS',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/bonus/imposter/pear_main.png',
    rightHeaderImageSrc: 'project2/bonus/imposter/pear_imp2.png',
    rows: 6,
    cols: 14,
    characterImageSrc: 'project2/bonus/imposter/pear_main.png',
    imposters: [
      {
        row: 1,
        col: 3,
        imposterImageSrc: 'project2/bonus/imposter/pear_imp1.png',
        label: 'Professor Pear',
      },
      {
        row: 1,
        col: 11,
        imposterImageSrc: 'project2/bonus/imposter/pear_imp2.png',
        label: 'Headphones Pear',
      },
      {
        row: 4,
        col: 2,
        imposterImageSrc: 'project2/bonus/imposter/pear_imp3.png',
        label: 'Propeller Cap Pear',
      },
      {
        row: 4,
        col: 9,
        imposterImageSrc: 'project2/bonus/imposter/pear_imp4.png',
        label: 'Disguise Glasses Pear',
      },
    ],
  },

  // Quiz #44 (Hard) — Find the Correct Shadow Round 3/3: Pretzel (from 60-quiz food icons)
  44: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 44,
    difficulty: 'hard',
    palette: paletteForQuizId(44),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/food/pretzel_main.png',
    rightHeaderEmojiCode: '2753',
    correctOptionId: 5,
    shadowRotationDeg: -8,
    options: [
      { id: 1, imageSrc: 'project2/food/strawberry_main.png', label: 'Strawberry' },
      { id: 2, imageSrc: 'project2/food/butter_toast_main.png', label: 'Butter Toast' },
      { id: 3, imageSrc: 'project2/food/cookie_main.png', label: 'Cookie' },
      { id: 4, imageSrc: 'project2/food/sandwich_main.png', label: 'Sandwich' },
      {
        id: 5,
        imageSrc: 'project2/food/pretzel_main.png',
        label: 'Pretzel',
        rotationDeg: -8,
      },
      { id: 6, imageSrc: 'project2/food/pear_main.png', label: 'Pear' },
      { id: 7, imageSrc: 'project2/food/coffee_main.png', label: 'Coffee' },
      { id: 8, imageSrc: 'project2/food/pancakes_main.png', label: 'Pancakes' },
      { id: 9, imageSrc: 'project2/food/cheese_main.png', label: 'Cheese' },
    ],
  },

  // Quiz #48 (Hard) — Shuffle Box Round 3/3: Starry Pineapple in Red & Green Gift Box
  48: {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 48,
    difficulty: 'hard',
    palette: paletteForQuizId(48),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'FIND THE HIDDEN',
    promptHighlight: 'PINEAPPLE',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/bonus/shuffle/char_pineapple_star.png',
    rightHeaderImageSrc: 'project2/bonus/shuffle/box_3.png',
    hiddenImageSrc: 'project2/bonus/shuffle/char_pineapple_star.png',
    boxImageSrc: 'project2/bonus/shuffle/box_3.png',
    backgroundImageSrc: 'project2/bonus/shuffle/shuffle_bg.jpg',
    hiddenLabel: 'PINEAPPLE',
    initialSlot: 2,
    swaps: [
      [1, 2],
      [0, 2],
      [0, 1],
      [1, 2],
      [0, 2],
      [1, 2],
    ],
    preTimerFrames: 300,
  },

  // Quiz #52 (Impossible) — Emoji Math Round 3/3: STRAW + BERRY = STRAWBERRY
  52: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 52,
    difficulty: 'impossible',
    palette: paletteForQuizId(52),
    voiceCuePrefix: 'EP2_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'FOOD',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/bonus/emoji_math/straw.png',
    rightHeaderImageSrc: 'project2/bonus/emoji_math/berry.png',
    leftImageSrc: 'project2/bonus/emoji_math/straw.png',
    rightImageSrc: 'project2/bonus/emoji_math/berry.png',
    leftHint: 'STRAW',
    rightHint: 'BERRY',
    showHints: false,
    answerText: 'STRAWBERRY',
    resultImageSrc: 'project2/bonus/emoji_math/strawberry.png',
    resultScenePreset: 'berry_orchard',
  },

  // Quiz #56 (Impossible) — Spot 3 Differences Round 3/3: Garden Picnic Blanket
  56: {
    kind: 'bonus',
    bonusType: 'spot_differences',
    id: 56,
    difficulty: 'impossible',
    palette: paletteForQuizId(56),
    voiceCuePrefix: 'EP2_Q',
    revealFrames: 330,
    promptPrefix: 'SPOT',
    promptHighlight: '3',
    promptSuffix: 'DIFFERENCES',
    leftHeaderImageSrc: 'project2/food/watermelon_main.png',
    rightHeaderImageSrc: 'project2/food/cupcake_main.png',
    leftImageSrc: 'project2/bonus/spot_diff/spot_3_left.jpg',
    rightImageSrc: 'project2/bonus/spot_diff/spot_3_right.jpg',
    differences: [
      { xPercent: 16.9, yPercent: 41.3, radiusPx: 48, label: 'Bush Flower' },
      { xPercent: 55.2, yPercent: 40.3, radiusPx: 50, label: 'Basket Apple' },
      { xPercent: 67.9, yPercent: 62.6, radiusPx: 52, label: 'Cupcake Color' },
    ],
  },

  // Quiz #60 (Impossible Finale) — Spot the Imposter Round 3/3: 4 Disguised Mangoes
  60: {
    kind: 'bonus',
    bonusType: 'spot_imposter',
    id: 60,
    difficulty: 'impossible',
    palette: paletteForQuizId(60),
    voiceCuePrefix: 'EP2_Q',
    revealFrames: 396,
    promptPrefix: 'SPOT 4',
    promptHighlight: 'IMPOSTERS',
    promptSuffix: '',
    leftHeaderImageSrc: 'project2/bonus/imposter/mango_main.png',
    rightHeaderImageSrc: 'project2/bonus/imposter/mango_imp1.png',
    rows: 7,
    cols: 16,
    characterImageSrc: 'project2/bonus/imposter/mango_main.png',
    imposters: [
      {
        row: 1,
        col: 12,
        imposterImageSrc: 'project2/bonus/imposter/mango_imp1.png',
        label: 'King Crown Mango',
      },
      {
        row: 2,
        col: 3,
        imposterImageSrc: 'project2/bonus/imposter/mango_imp2.png',
        label: '3D Glasses Mango',
      },
      {
        row: 5,
        col: 13,
        imposterImageSrc: 'project2/bonus/imposter/mango_imp3.png',
        label: 'Chef Hat Mango',
      },
      {
        row: 5,
        col: 5,
        imposterImageSrc: 'project2/bonus/imposter/mango_imp4.png',
        label: 'Ninja Headband Mango',
      },
    ],
  },
};

function getDifficultyForQuizId(id: number): DifficultyLevel {
  if (id <= 12) return 'easy';
  if (id <= 30) return 'medium';
  if (id <= 48) return 'hard';
  return 'impossible';
}

function buildProject2Quizzes60(): AnyQuizItem[] {
  const buckets: Record<DifficultyLevel, StandardFoodEntry[]> = {
    easy: [...EASY_FOODS],
    medium: [...MEDIUM_FOODS],
    hard: [...HARD_FOODS],
    impossible: [...IMPOSSIBLE_FOODS],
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
      const bonus = PROJECT2_BONUS_QUIZZES_BY_ID[id];
      if (!bonus) {
        throw new Error(
          `Missing Project 2 Bonus Quiz configuration for slot #${id}`
        );
      }
      list.push(bonus);
      continue;
    }

    const difficulty = getDifficultyForQuizId(id);
    const entry = buckets[difficulty][cursors[difficulty]];
    cursors[difficulty] += 1;

    if (!entry) {
      throw new Error(
        `Missing standard food entry for Quiz #${id} (${difficulty})`
      );
    }

    const grid = DIFFICULTY_GRIDS[difficulty];
    const clampedRow = Math.max(0, Math.min(grid.rows - 1, entry.oddRow));
    const clampedCol = Math.max(0, Math.min(grid.cols - 1, entry.oddCol));

    const item: QuizItem = {
      kind: 'standard',
      id,
      difficulty,
      palette: paletteForQuizId(id),
      voiceCuePrefix: 'EP2_Q',
      promptPrefix: 'FIND THE',
      promptHighlight: 'ODD',
      promptSuffix: 'FOOD',
      animalLabel: entry.label,
      mainImageSrc: `project2/food/${entry.slug}_main.png`,
      oddImageSrc: `project2/food/${entry.slug}_odd.png`,
      oddRow: clampedRow,
      oddCol: clampedCol,
    };
    list.push(item);
  }

  return list;
}

export const PROJECT2_QUIZZES_60: AnyQuizItem[] = buildProject2Quizzes60();

export const PROJECT2_EASY_QUIZZES = PROJECT2_QUIZZES_60.filter(
  (q) => q.difficulty === 'easy'
);
export const PROJECT2_MEDIUM_QUIZZES = PROJECT2_QUIZZES_60.filter(
  (q) => q.difficulty === 'medium'
);
export const PROJECT2_HARD_QUIZZES = PROJECT2_QUIZZES_60.filter(
  (q) => q.difficulty === 'hard'
);
export const PROJECT2_IMPOSSIBLE_QUIZZES = PROJECT2_QUIZZES_60.filter(
  (q) => q.difficulty === 'impossible'
);
