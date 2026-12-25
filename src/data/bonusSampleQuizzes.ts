import {
  BonusQuizItem,
  SpotImposterBonusItem,
  ZoomInMysteryBonusItem,
} from '../types';
import { BONUS_QUIZZES_BY_ID } from './quizzes60';

/**
 * Custom Spot the Imposter (Count the Imposter) Bonus Quiz built from the user's
 * `bonus template/spot the imposter.jpeg` template (7x4 rubber ducks, 4 disguised imposters).
 */
export const SPOT_IMPOSTER_SAMPLE_QUIZ: SpotImposterBonusItem = {
  kind: 'bonus',
  bonusType: 'spot_imposter',
  id: 24,
  difficulty: 'medium',
  palette: 'crimson',
  promptPrefix: 'FIND 4',
  promptHighlight: 'IMPOSTERS',
  promptSuffix: '',
  rows: 6,
  cols: 14,
  characterImageSrc: 'bonus/imposter/mango.png',
  imposters: [
    {
      row: 1,
      col: 2,
      accessory: 'crown',
      label: 'Crown Mango',
      offsetX: -24,
      offsetY: 6,
      rotationDeg: -26,
      scale: 0.9,
    },
    {
      row: 2,
      col: 10,
      accessory: 'top_hat',
      label: 'Top Hat Mango',
      offsetX: -30,
      offsetY: -4,
      rotationDeg: -28,
      scale: 0.88,
    },
    {
      row: 4,
      col: 4,
      accessory: 'mustache',
      label: 'Mustache Mango',
      offsetX: -2,
      offsetY: 2,
      rotationDeg: 0,
      scale: 0.95,
    },
    {
      row: 3,
      col: 12,
      accessory: 'bowtie',
      label: 'Bowtie Mango',
      offsetX: -4,
      offsetY: -2,
      rotationDeg: -4,
      scale: 0.95,
    },
  ],
};

export const ZOOM_IN_MYSTERY_SAMPLE_QUIZ: ZoomInMysteryBonusItem = {
  kind: 'bonus',
  bonusType: 'zoom_in_mystery',
  id: 36,
  difficulty: 'medium',
  palette: 'purple',
  promptPrefix: 'WHAT IS',
  promptHighlight: 'ZOOMED IN?',
  promptSuffix: '',
  leftHeaderImageSrc: 'bonus/zoom_in/mag_icon.svg',
  rightHeaderImageSrc: 'bonus/zoom_in/mag_icon.svg',
  zoomImageSrc: 'bonus/zoom_in/zoom_strawberry_clue.png',
  revealImageSrc: 'gtw_ep1/clues/007-strawberry.png',
  correctOptionId: 2,
  options: [
    { id: 1, label: 'APPLE' },
    { id: 2, label: 'STRAWBERRY' },
    { id: 3, label: 'DONUT' },
    { id: 4, label: 'BURGER' },
  ],
};

/**
 * Sample Showcase containing working examples of all Bonus Quiz types using
 * the saved project folder assets (including BOTH goldfish and seahorse Emoji Math rounds,
 * Shuffle Box PNG houses + custom background, 3-Difference Spot the Difference,
 * Correct Shadow, Puzzle Pieces, Spot the Imposter, and Zoom In Mystery). Strictly NO sea lion.
 */
export const BONUS_SAMPLE_QUIZZES: BonusQuizItem[] = [
  SPOT_IMPOSTER_SAMPLE_QUIZ, // 0. Spot / Count the Imposter (Rubber Ducks)
  BONUS_QUIZZES_BY_ID[8], // 1. Find the Correct Shadow
  BONUS_QUIZZES_BY_ID[4], // 2. Shuffle Box (PNG house + custom meadow background)
  BONUS_QUIZZES_BY_ID[12], // 3A. Emoji Math: GOLD + FISH = GOLDFISH
  BONUS_QUIZZES_BY_ID[36], // 3B. Emoji Math: SEA + HORSE = SEAHORSE
  BONUS_QUIZZES_BY_ID[20], // 4. Find the Correct Pieces (Puzzle)
  BONUS_QUIZZES_BY_ID[16], // 5. Spot 3 Differences
  ZOOM_IN_MYSTERY_SAMPLE_QUIZ, // 6. Zoom In Mystery
];
