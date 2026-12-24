import {
  AnyQuizItem,
  BonusQuizItem,
  DIFFICULTY_GRIDS,
  DifficultyLevel,
  PaletteKey,
  QuizItem,
} from '../types';

interface StandardHeroEntry {
  slug: string;
  label: string;
  isVillain?: boolean;
  isLogo?: boolean;
  oddRow: number;
  oddCol: number;
}

/**
 * 39 unique saved Superhero, Villain (Doctor Doom), and Logo pairs from `project 3/icon/`
 * curated across the 4 tiers (paired with 21 Bonus Quizzes = 60 total):
 * - Easy (9 standard + 3 bonus = Quizzes 01..12, 12x5 grid = 60 items)
 * - Medium (13 standard + 5 bonus = Quizzes 13..30, 14x6 grid = 84 items)
 * - Hard (10 standard + 8 bonus = Quizzes 31..48, 15x7 grid = 105 items)
 * - Impossible (7 standard + 5 bonus = Quizzes 49..60, 16x7 grid = 112 items)
 */
const EASY_HEROES: StandardHeroEntry[] = [
  { slug: 'cap_america_3d', label: 'Captain America', oddRow: 2, oddCol: 8 },
  {
    slug: 'doctor_doom_chibi',
    label: 'Doctor Doom',
    isVillain: true,
    oddRow: 1,
    oddCol: 3,
  },
  {
    slug: 'black_widow_emblem',
    label: 'Black Widow Logo',
    isLogo: true,
    oddRow: 3,
    oddCol: 9,
  },
  { slug: 'ant_man_2', label: 'Ant-Man Helmet', oddRow: 1, oddCol: 10 },
  {
    slug: 'deadpool_emblem',
    label: 'Deadpool Logo',
    isLogo: true,
    oddRow: 3,
    oddCol: 2,
  },
  {
    slug: 'loki_emblem',
    label: 'Loki Logo',
    isLogo: true,
    oddRow: 2,
    oddCol: 5,
  },
  {
    slug: 'fantastic_four',
    label: 'Fantastic Four Logo',
    isLogo: true,
    oddRow: 4,
    oddCol: 7,
  },
  { slug: 'hulk_smash', label: 'Hulk Smash', oddRow: 0, oddCol: 9 },
  { slug: 'shang_chi_2', label: 'Shang-Chi', oddRow: 3, oddCol: 4 },
];

const MEDIUM_HEROES: StandardHeroEntry[] = [
  { slug: 'spiderman_mask', label: 'Spider-Man', oddRow: 2, oddCol: 10 },
  {
    slug: 'doctor_doom_bust',
    label: 'Doctor Doom',
    isVillain: true,
    oddRow: 4,
    oddCol: 3,
  },
  { slug: 'thor_3d', label: 'Thor', oddRow: 1, oddCol: 11 },
  {
    slug: 'cap_shield',
    label: 'Captain America Shield',
    isLogo: true,
    oddRow: 3,
    oddCol: 4,
  },
  { slug: 'cyclops_chibi', label: 'Cyclops', oddRow: 4, oddCol: 9 },
  { slug: 'falcon', label: 'Falcon', oddRow: 1, oddCol: 6 },
  { slug: 'mjolnir', label: 'Mjolnir', oddRow: 2, oddCol: 2 },
  {
    slug: 'xmen_emblem',
    label: 'X-Men Logo',
    isLogo: true,
    oddRow: 3,
    oddCol: 12,
  },
  { slug: 'beast', label: 'Beast', oddRow: 1, oddCol: 8 },
  { slug: 'doctor_strange', label: 'Doctor Strange', oddRow: 4, oddCol: 5 },
  {
    slug: 'broken_cap_shield',
    label: 'Captain America Shield',
    isLogo: true,
    oddRow: 2,
    oddCol: 9,
  },
  { slug: 'winter_soldier', label: 'Winter Soldier', oddRow: 4, oddCol: 2 },
  {
    slug: 'doctor_doom_mask',
    label: 'Doctor Doom',
    isVillain: true,
    oddRow: 1,
    oddCol: 10,
  },
];

const HARD_HEROES: StandardHeroEntry[] = [
  {
    slug: 'strange_mandala',
    label: 'Doctor Strange Logo',
    isLogo: true,
    oddRow: 2,
    oddCol: 4,
  },
  { slug: 'magneto_chibi', label: 'Magneto', oddRow: 5, oddCol: 12 },
  { slug: 'ant_man', label: 'Ant-Man', oddRow: 1, oddCol: 11 },
  { slug: 'strange_flying', label: 'Doctor Strange', oddRow: 4, oddCol: 3 },
  { slug: 'namor', label: 'Namor', oddRow: 2, oddCol: 10 },
  { slug: 'falcon_chibi', label: 'Falcon', oddRow: 4, oddCol: 8 },
  { slug: 'mbaku', label: "M'Baku", oddRow: 2, oddCol: 2 },
  { slug: 'sentry', label: 'Sentry', oddRow: 5, oddCol: 11 },
  { slug: 'antman_chibi', label: 'Ant-Man', oddRow: 1, oddCol: 5 },
  { slug: 'mystique_chibi', label: 'Mystique', oddRow: 4, oddCol: 13 },
];

const IMPOSSIBLE_HEROES: StandardHeroEntry[] = [
  { slug: 'thor_2', label: 'Thor', oddRow: 5, oddCol: 11 },
  {
    slug: 'deadpool_wolverine',
    label: 'Deadpool and Wolverine',
    oddRow: 1,
    oddCol: 13,
  },
  { slug: 'magneto_2', label: 'Magneto', oddRow: 5, oddCol: 3 },
  { slug: 'gambit_chibi', label: 'Gambit', oddRow: 3, oddCol: 14 },
  { slug: 'nightcrawler', label: 'Nightcrawler', oddRow: 5, oddCol: 6 },
  { slug: 'shang_chi', label: 'Shang-Chi', oddRow: 2, oddCol: 12 },
  { slug: 'human_torch', label: 'Human Torch', oddRow: 4, oddCol: 9 },
];

/**
 * Verified 60-palette schedule where for EVERY quiz #1..#60:
 * - Palette NEVER equals Project 1's palette for that quiz number
 * - Palette NEVER equals Project 2's palette for that quiz number
 * - Consecutive quizzes NEVER share the same background color
 */
const P3_NON_COLLIDING_PALETTES: PaletteKey[] = [
  'green', 'purple', 'blue', 'pink', 'blue', 'orange', 'sky', 'green', 'purple', 'blue',
  'purple', 'sky', 'pink', 'sky', 'orange', 'crimson', 'blue', 'purple', 'sky', 'orange',
  'sky', 'orange', 'purple', 'blue', 'pink', 'sky', 'pink', 'sky', 'orange', 'purple',
  'blue', 'pink', 'sky', 'orange', 'sky', 'green', 'crimson', 'blue', 'pink', 'sky',
  'orange', 'sky', 'orange', 'purple', 'blue', 'purple', 'sky', 'orange', 'sky', 'green',
  'purple', 'blue', 'pink', 'sky', 'orange', 'sky', 'green', 'purple', 'orange', 'pink',
];

function paletteForQuizId(id: number): PaletteKey {
  return P3_NON_COLLIDING_PALETTES[(id - 1) % P3_NON_COLLIDING_PALETTES.length];
}

/**
 * 21 Bonus Quizzes across the 60-quiz episode:
 * - 3x Shuffle Green Door   (#04, #24, #48)
 * - 3x Correct Shadow       (#08, #28, #44) — superhero characters only (no logos!)
 * - 3x Find Correct Pieces  (#16, #36, #52)
 * - 12x Emoji Math          (#12, #20, #22, #32, #34, #38, #40, #42, #50, #54, #56, #60)
 */
export const PROJECT3_BONUS_QUIZZES_BY_ID: Record<number, BonusQuizItem> = {
  // Quiz #04 (Easy) — Shuffle Door Round 1/3: Spider-Man
  4: {
    kind: 'bonus',
    bonusType: 'shuffle_door',
    id: 4,
    difficulty: 'easy',
    palette: paletteForQuizId(4),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'FIND THE HIDDEN',
    promptHighlight: 'SPIDER-MAN',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/shadows/spiderman_crouch.png',
    rightHeaderImageSrc: 'project3/bonus/shuffle_door/door_closed.png',
    hiddenImageSrc: 'project3/shadows/spiderman_crouch.png',
    closedDoorImageSrc: 'project3/bonus/shuffle_door/door_closed.png',
    openDoorImageSrc: 'project3/bonus/shuffle_door/door_open.png',
    backgroundImageSrc: 'project3/bonus/shuffle_door/shuffle_door_bg.jpg',
    hiddenLabel: 'SPIDER-MAN',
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

  // Quiz #08 (Easy) — Correct Shadow Round 1/3: Doctor Strange (Characters Only)
  8: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 8,
    difficulty: 'easy',
    palette: paletteForQuizId(8),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/heroes/doctor_strange_main.png',
    rightHeaderEmojiCode: '2753',
    correctOptionId: 4,
    shadowRotationDeg: -5,
    options: [
      { id: 1, imageSrc: 'project3/shadows/thor_funko.png', label: 'Thor' },
      { id: 2, imageSrc: 'project3/shadows/deadpool_swords.png', label: 'Deadpool' },
      { id: 3, imageSrc: 'project3/shadows/hulk_head.png', label: 'Hulk' },
      {
        id: 4,
        imageSrc: 'project3/heroes/doctor_strange_main.png',
        label: 'Doctor Strange',
        rotationDeg: -5,
      },
      { id: 5, imageSrc: 'project3/shadows/black_widow.png', label: 'Black Widow' },
      { id: 6, imageSrc: 'project3/shadows/spiderman_crouch.png', label: 'Spider-Man' },
      { id: 7, imageSrc: 'project3/heroes/ant_man_2_main.png', label: 'Ant-Man' },
      { id: 8, imageSrc: 'project3/heroes/loki_chibi_main.png', label: 'Loki' },
      { id: 9, imageSrc: 'project3/heroes/falcon_chibi_main.png', label: 'Falcon' },
    ],
  },

  // Quiz #12 (Easy) — Emoji Math 1/12: ANT + MAN = ANT-MAN
  12: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 12,
    difficulty: 'easy',
    palette: paletteForQuizId(12),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/ant_man_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/ant_man_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/ant_man_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/ant_man_2.png',
    leftHint: 'ANT',
    rightHint: 'MAN',
    showHints: false,
    answerText: 'ANT-MAN',
    resultImageSrc: 'project3/bonus/emoji_math/ant_man_res.png',
    resultScenePreset: 'hero_crimson',
  },

  // Quiz #16 (Medium) — Find Correct Pieces 1/3: Spider-Man Comic Art
  16: {
    kind: 'bonus',
    bonusType: 'puzzle_pieces',
    id: 16,
    difficulty: 'medium',
    palette: paletteForQuizId(16),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'FIND THE',
    promptHighlight: 'CORRECT',
    promptSuffix: 'PIECES',
    leftHeaderImageSrc: 'project3/shadows/spiderman_crouch.png',
    rightHeaderEmojiCode: '1f9e9',
    imageSrc: 'project3/bonus/puzzle/puzzle_1.jpg',
    cutouts: [
      {
        index: 0,
        x: 375,
        y: 120,
        size: 135,
        tabs: { top: 0, right: 1, bottom: -1, left: 0 },
        correctPieceId: 2,
      },
      {
        index: 1,
        x: 265,
        y: 315,
        size: 135,
        tabs: { top: -1, right: 1, bottom: 0, left: 1 },
        correctPieceId: 4,
      },
      {
        index: 2,
        x: 495,
        y: 345,
        size: 135,
        tabs: { top: 1, right: 0, bottom: 1, left: -1 },
        correctPieceId: 6,
      },
    ],
    pieces: [
      {
        id: 1,
        cutoutIndex: 0,
        tabs: { top: 0, right: 1, bottom: -1, left: 0 },
        isCorrect: false,
        decoyVariant: 'shifted',
        shiftX: 85,
        shiftY: -50,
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
        tabs: { top: -1, right: 1, bottom: 0, left: 1 },
        isCorrect: false,
        decoyVariant: 'flipped',
      },
      {
        id: 4,
        cutoutIndex: 1,
        tabs: { top: -1, right: 1, bottom: 0, left: 1 },
        isCorrect: true,
      },
      {
        id: 5,
        cutoutIndex: 2,
        tabs: { top: 1, right: 0, bottom: 1, left: -1 },
        isCorrect: false,
        decoyVariant: 'tinted',
      },
      {
        id: 6,
        cutoutIndex: 2,
        tabs: { top: 1, right: 0, bottom: 1, left: -1 },
        isCorrect: true,
      },
    ],
  },

  // Quiz #20 (Medium) — Emoji Math 2/12: SPIDER + MAN = SPIDER-MAN
  20: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 20,
    difficulty: 'medium',
    palette: paletteForQuizId(20),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/spiderman_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/spiderman_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/spiderman_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/spiderman_2.png',
    leftHint: 'SPIDER',
    rightHint: 'MAN',
    showHints: false,
    answerText: 'SPIDER-MAN',
    resultImageSrc: 'project3/bonus/emoji_math/spiderman_res.png',
    resultScenePreset: 'hero_cosmic',
  },

  // Quiz #22 (Medium) — Emoji Math 3/12: LIGHTNING + HAMMER = THOR
  22: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 22,
    difficulty: 'medium',
    palette: paletteForQuizId(22),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/thor_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/thor_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/thor_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/thor_2.png',
    leftHint: 'LIGHTNING',
    rightHint: 'HAMMER',
    showHints: false,
    answerText: 'THOR',
    resultImageSrc: 'project3/bonus/emoji_math/thor_res.png',
    resultScenePreset: 'hero_midnight',
  },

  // Quiz #24 (Medium) — Shuffle Door 2/3: Thor
  24: {
    kind: 'bonus',
    bonusType: 'shuffle_door',
    id: 24,
    difficulty: 'medium',
    palette: paletteForQuizId(24),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'FIND THE HIDDEN',
    promptHighlight: 'THOR',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/shadows/thor_funko.png',
    rightHeaderImageSrc: 'project3/bonus/shuffle_door/door_closed.png',
    hiddenImageSrc: 'project3/shadows/thor_funko.png',
    closedDoorImageSrc: 'project3/bonus/shuffle_door/door_closed.png',
    openDoorImageSrc: 'project3/bonus/shuffle_door/door_open.png',
    backgroundImageSrc: 'project3/bonus/shuffle_door/shuffle_door_bg.jpg',
    hiddenLabel: 'THOR',
    initialSlot: 0,
    swaps: [
      [0, 2],
      [1, 2],
      [0, 1],
      [1, 2],
      [0, 2],
      [0, 1],
    ],
    preTimerFrames: 300,
  },

  // Quiz #28 (Medium) — Correct Shadow 2/3: Deadpool (Characters Only)
  28: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 28,
    difficulty: 'medium',
    palette: paletteForQuizId(28),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/shadows/deadpool_swords.png',
    rightHeaderEmojiCode: '2753',
    correctOptionId: 7,
    shadowRotationDeg: 6,
    options: [
      { id: 1, imageSrc: 'project3/shadows/spiderman_crouch.png', label: 'Spider-Man' },
      { id: 2, imageSrc: 'project3/shadows/hulk_head.png', label: 'Hulk' },
      { id: 3, imageSrc: 'project3/shadows/thor_funko.png', label: 'Thor' },
      { id: 4, imageSrc: 'project3/heroes/ant_man_2_main.png', label: 'Ant-Man' },
      { id: 5, imageSrc: 'project3/heroes/hulk_smash_main.png', label: 'Hulk Smash' },
      { id: 6, imageSrc: 'project3/heroes/sentry_main.png', label: 'Sentry' },
      {
        id: 7,
        imageSrc: 'project3/shadows/deadpool_swords.png',
        label: 'Deadpool',
        rotationDeg: 6,
      },
      { id: 8, imageSrc: 'project3/heroes/gambit_chibi_main.png', label: 'Gambit' },
      { id: 9, imageSrc: 'project3/heroes/doctor_strange_main.png', label: 'Doctor Strange' },
    ],
  },

  // Quiz #32 (Hard) — Emoji Math 4/12: SUN + TREE = SENTRY
  32: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 32,
    difficulty: 'hard',
    palette: paletteForQuizId(32),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/sentry_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/sentry_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/sentry_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/sentry_2.png',
    leftHint: 'SUN',
    rightHint: 'TREE',
    showHints: false,
    answerText: 'SENTRY',
    resultImageSrc: 'project3/bonus/emoji_math/sentry_res.png',
    resultScenePreset: 'hero_amber',
  },

  // Quiz #34 (Hard) — Emoji Math 5/12: HAWK + EYE = HAWKEYE
  34: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 34,
    difficulty: 'hard',
    palette: paletteForQuizId(34),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/hawkeye_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/hawkeye_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/hawkeye_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/hawkeye_2.png',
    leftHint: 'HAWK',
    rightHint: 'EYE',
    showHints: false,
    answerText: 'HAWKEYE',
    resultImageSrc: 'project3/bonus/emoji_math/hawkeye_res.png',
    resultScenePreset: 'hero_violet',
  },

  // Quiz #36 (Hard) — Find Correct Pieces 2/3: Doctor Doom & Tony Stark
  36: {
    kind: 'bonus',
    bonusType: 'puzzle_pieces',
    id: 36,
    difficulty: 'hard',
    palette: paletteForQuizId(36),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'FIND THE',
    promptHighlight: 'CORRECT',
    promptSuffix: 'PIECES',
    leftHeaderImageSrc: 'project3/heroes/doctor_doom_bust_main.png',
    rightHeaderEmojiCode: '1f9e9',
    imageSrc: 'project3/bonus/puzzle/puzzle_2.jpg',
    cutouts: [
      {
        index: 0,
        x: 195,
        y: 155,
        size: 135,
        tabs: { top: 0, right: -1, bottom: 1, left: 0 },
        correctPieceId: 1,
      },
      {
        index: 1,
        x: 505,
        y: 140,
        size: 135,
        tabs: { top: 1, right: 0, bottom: -1, left: 1 },
        correctPieceId: 5,
      },
      {
        index: 2,
        x: 365,
        y: 395,
        size: 135,
        tabs: { top: -1, right: 1, bottom: 0, left: -1 },
        correctPieceId: 3,
      },
    ],
    pieces: [
      {
        id: 1,
        cutoutIndex: 0,
        tabs: { top: 0, right: -1, bottom: 1, left: 0 },
        isCorrect: true,
      },
      {
        id: 2,
        cutoutIndex: 0,
        tabs: { top: 0, right: -1, bottom: 1, left: 0 },
        isCorrect: false,
        decoyVariant: 'flipped',
      },
      {
        id: 3,
        cutoutIndex: 2,
        tabs: { top: -1, right: 1, bottom: 0, left: -1 },
        isCorrect: true,
      },
      {
        id: 4,
        cutoutIndex: 1,
        tabs: { top: 1, right: 0, bottom: -1, left: 1 },
        isCorrect: false,
        decoyVariant: 'shifted',
        shiftX: -90,
        shiftY: 55,
      },
      {
        id: 5,
        cutoutIndex: 1,
        tabs: { top: 1, right: 0, bottom: -1, left: 1 },
        isCorrect: true,
      },
      {
        id: 6,
        cutoutIndex: 2,
        tabs: { top: -1, right: 1, bottom: 0, left: -1 },
        isCorrect: false,
        decoyVariant: 'tinted',
      },
    ],
  },

  // Quiz #38 (Hard) — Emoji Math 6/12: U.S. + AGENT = U.S. AGENT
  38: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 38,
    difficulty: 'hard',
    palette: paletteForQuizId(38),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/us_agent_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/us_agent_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/us_agent_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/us_agent_2.png',
    leftHint: 'U.S.',
    rightHint: 'AGENT',
    showHints: false,
    answerText: 'U.S. AGENT',
    resultImageSrc: 'project3/bonus/emoji_math/us_agent_res.png',
    resultScenePreset: 'hero_cosmic',
  },

  // Quiz #40 (Hard) — Emoji Math 7/12: HUMAN + TORCH = HUMAN TORCH
  40: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 40,
    difficulty: 'hard',
    palette: paletteForQuizId(40),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/human_torch_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/human_torch_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/human_torch_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/human_torch_2.png',
    leftHint: 'HUMAN',
    rightHint: 'TORCH',
    showHints: false,
    answerText: 'HUMAN TORCH',
    resultImageSrc: 'project3/bonus/emoji_math/human_torch_res.png',
    resultScenePreset: 'hero_amber',
  },

  // Quiz #42 (Hard) — Emoji Math 8/12: WINTER + SOLDIER = WINTER SOLDIER
  42: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 42,
    difficulty: 'hard',
    palette: paletteForQuizId(42),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/winter_soldier_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/winter_soldier_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/winter_soldier_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/winter_soldier_2.png',
    leftHint: 'WINTER',
    rightHint: 'SOLDIER',
    showHints: false,
    answerText: 'WINTER SOLDIER',
    resultImageSrc: 'project3/bonus/emoji_math/winter_soldier_res.png',
    resultScenePreset: 'hero_midnight',
  },

  // Quiz #44 (Hard) — Correct Shadow 3/3: Black Widow (Characters Only, Zero Logos!)
  44: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 44,
    difficulty: 'hard',
    palette: paletteForQuizId(44),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'FIND THE CORRECT',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/shadows/black_widow.png',
    rightHeaderEmojiCode: '2753',
    correctOptionId: 2,
    shadowRotationDeg: 5,
    options: [
      { id: 1, imageSrc: 'project3/shadows/spiderman_crouch.png', label: 'Spider-Man' },
      {
        id: 2,
        imageSrc: 'project3/shadows/black_widow.png',
        label: 'Black Widow',
        rotationDeg: 5,
      },
      { id: 3, imageSrc: 'project3/shadows/deadpool_swords.png', label: 'Deadpool' },
      { id: 4, imageSrc: 'project3/shadows/hulk_head.png', label: 'Hulk' },
      { id: 5, imageSrc: 'project3/heroes/falcon_chibi_main.png', label: 'Falcon' },
      { id: 6, imageSrc: 'project3/shadows/thor_funko.png', label: 'Thor' },
      { id: 7, imageSrc: 'project3/heroes/cap_america_3d_main.png', label: 'Captain America' },
      { id: 8, imageSrc: 'project3/heroes/doctor_doom_bust_main.png', label: 'Doctor Doom' },
      { id: 9, imageSrc: 'project3/heroes/ant_man_main.png', label: 'Ant-Man' },
    ],
  },

  // Quiz #48 (Hard) — Shuffle Door 3/3: Hulk
  48: {
    kind: 'bonus',
    bonusType: 'shuffle_door',
    id: 48,
    difficulty: 'hard',
    palette: paletteForQuizId(48),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'FIND THE HIDDEN',
    promptHighlight: 'HULK',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/shadows/hulk_head.png',
    rightHeaderImageSrc: 'project3/bonus/shuffle_door/door_closed.png',
    hiddenImageSrc: 'project3/shadows/hulk_head.png',
    closedDoorImageSrc: 'project3/bonus/shuffle_door/door_closed.png',
    openDoorImageSrc: 'project3/bonus/shuffle_door/door_open.png',
    backgroundImageSrc: 'project3/bonus/shuffle_door/shuffle_door_bg.jpg',
    hiddenLabel: 'HULK',
    initialSlot: 2,
    swaps: [
      [1, 2],
      [0, 2],
      [0, 1],
      [1, 2],
      [0, 1],
      [0, 2],
    ],
    preTimerFrames: 300,
  },

  // Quiz #50 (Impossible) — Emoji Math 9/12: GAME + BIT = GAMBIT
  50: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 50,
    difficulty: 'impossible',
    palette: paletteForQuizId(50),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/gambit_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/gambit_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/gambit_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/gambit_2.png',
    leftHint: 'GAME',
    rightHint: 'BIT',
    showHints: false,
    answerText: 'GAMBIT',
    resultImageSrc: 'project3/bonus/emoji_math/gambit_res.png',
    resultScenePreset: 'hero_violet',
  },

  // Quiz #52 (Impossible) — Find Correct Pieces 3/3: Ant-Man & Wasp
  52: {
    kind: 'bonus',
    bonusType: 'puzzle_pieces',
    id: 52,
    difficulty: 'impossible',
    palette: paletteForQuizId(52),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'FIND THE',
    promptHighlight: 'CORRECT',
    promptSuffix: 'PIECES',
    leftHeaderImageSrc: 'project3/heroes/antman_chibi_main.png',
    rightHeaderEmojiCode: '1f9e9',
    imageSrc: 'project3/bonus/puzzle/puzzle_3.jpg',
    cutouts: [
      {
        index: 0,
        x: 445,
        y: 95,
        size: 130,
        tabs: { top: 0, right: 1, bottom: -1, left: 1 },
        correctPieceId: 3,
      },
      {
        index: 1,
        x: 305,
        y: 270,
        size: 135,
        tabs: { top: -1, right: -1, bottom: 1, left: 0 },
        correctPieceId: 2,
      },
      {
        index: 2,
        x: 455,
        y: 405,
        size: 130,
        tabs: { top: 1, right: 0, bottom: 1, left: -1 },
        correctPieceId: 5,
      },
    ],
    pieces: [
      {
        id: 1,
        cutoutIndex: 1,
        tabs: { top: -1, right: -1, bottom: 1, left: 0 },
        isCorrect: false,
        decoyVariant: 'shifted',
        shiftX: 85,
        shiftY: -45,
      },
      {
        id: 2,
        cutoutIndex: 1,
        tabs: { top: -1, right: -1, bottom: 1, left: 0 },
        isCorrect: true,
      },
      {
        id: 3,
        cutoutIndex: 0,
        tabs: { top: 0, right: 1, bottom: -1, left: 1 },
        isCorrect: true,
      },
      {
        id: 4,
        cutoutIndex: 0,
        tabs: { top: 0, right: 1, bottom: -1, left: 1 },
        isCorrect: false,
        decoyVariant: 'flipped',
      },
      {
        id: 5,
        cutoutIndex: 2,
        tabs: { top: 1, right: 0, bottom: 1, left: -1 },
        isCorrect: true,
      },
      {
        id: 6,
        cutoutIndex: 2,
        tabs: { top: 1, right: 0, bottom: 1, left: -1 },
        isCorrect: false,
        decoyVariant: 'tinted',
      },
    ],
  },

  // Quiz #54 (Impossible) — Emoji Math 10/12: DEAD (RIP) + POOL = DEADPOOL
  54: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 54,
    difficulty: 'impossible',
    palette: paletteForQuizId(54),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/deadpool_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/deadpool_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/deadpool_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/deadpool_2.png',
    leftHint: 'DEAD',
    rightHint: 'POOL',
    showHints: false,
    answerText: 'DEADPOOL',
    resultImageSrc: 'project3/bonus/emoji_math/deadpool_res.png',
    resultScenePreset: 'hero_crimson',
  },

  // Quiz #56 (Impossible) — Emoji Math 11/12: MIST (full image) + KEY = MYSTIQUE
  56: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 56,
    difficulty: 'impossible',
    palette: paletteForQuizId(56),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/mystique_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/mystique_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/mystique_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/mystique_2.png',
    leftHint: 'MIST',
    rightHint: 'KEY',
    showHints: false,
    answerText: 'MYSTIQUE',
    resultImageSrc: 'project3/bonus/emoji_math/mystique_res.png',
    resultScenePreset: 'hero_cosmic',
  },

  // Quiz #60 (Impossible) — Emoji Math 12/12: LOCK + KEY = LOKI
  60: {
    kind: 'bonus',
    bonusType: 'emoji_math',
    id: 60,
    difficulty: 'impossible',
    palette: paletteForQuizId(60),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'GUESS THE',
    promptHighlight: 'SUPERHERO',
    promptSuffix: '',
    leftHeaderImageSrc: 'project3/bonus/emoji_math/loki_1.png',
    rightHeaderImageSrc: 'project3/bonus/emoji_math/loki_2.png',
    leftImageSrc: 'project3/bonus/emoji_math/loki_1.png',
    rightImageSrc: 'project3/bonus/emoji_math/loki_2.png',
    leftHint: 'LOCK',
    rightHint: 'KEY',
    showHints: false,
    answerText: 'LOKI',
    resultImageSrc: 'project3/bonus/emoji_math/loki_res.png',
    resultScenePreset: 'hero_emerald',
  },
};

function makeStandardHeroQuiz(
  id: number,
  difficulty: DifficultyLevel,
  entry: StandardHeroEntry
): QuizItem {
  const baseGrid = DIFFICULTY_GRIDS[difficulty];
  const maxRows =
    difficulty === 'impossible' ? 7 : baseGrid.rows;
  const maxCols =
    difficulty === 'hard' ? 15 : difficulty === 'impossible' ? 16 : baseGrid.cols;

  return {
    kind: 'standard',
    id,
    difficulty,
    palette: paletteForQuizId(id),
    voiceCuePrefix: 'EP3_Q',
    promptPrefix: 'FIND THE ODD',
    promptHighlight: entry.isVillain
      ? 'VILLAIN'
      : entry.isLogo
      ? 'LOGO'
      : 'SUPERHERO',
    promptSuffix: '',
    mainImageSrc: `project3/heroes/${entry.slug}_main.png`,
    oddImageSrc: `project3/heroes/${entry.slug}_odd.png`,
    animalLabel: entry.label,
    oddRow: Math.min(entry.oddRow, maxRows - 1),
    oddCol: Math.min(entry.oddCol, maxCols - 1),
  };
}

function buildTierQuizzes(
  startId: number,
  endId: number,
  difficulty: DifficultyLevel,
  entries: StandardHeroEntry[]
): AnyQuizItem[] {
  const out: AnyQuizItem[] = [];
  let ptr = 0;
  for (let id = startId; id <= endId; id++) {
    const bonus = PROJECT3_BONUS_QUIZZES_BY_ID[id];
    if (bonus) {
      out.push(bonus);
    } else {
      const entry = entries[ptr++];
      if (!entry) {
        throw new Error(`Ran out of Project 3 standard entries for slot #${id}`);
      }
      out.push(makeStandardHeroQuiz(id, difficulty, entry));
    }
  }
  if (ptr !== entries.length) {
    throw new Error(
      `Unused Project 3 standard entries in ${difficulty}: ${entries.length - ptr}`
    );
  }
  return out;
}

export const PROJECT3_EASY_QUIZZES: AnyQuizItem[] = buildTierQuizzes(
  1,
  12,
  'easy',
  EASY_HEROES
);
export const PROJECT3_MEDIUM_QUIZZES: AnyQuizItem[] = buildTierQuizzes(
  13,
  30,
  'medium',
  MEDIUM_HEROES
);
export const PROJECT3_HARD_QUIZZES: AnyQuizItem[] = buildTierQuizzes(
  31,
  48,
  'hard',
  HARD_HEROES
);
export const PROJECT3_IMPOSSIBLE_QUIZZES: AnyQuizItem[] = buildTierQuizzes(
  49,
  60,
  'impossible',
  IMPOSSIBLE_HEROES
);

export const PROJECT3_QUIZZES_60: AnyQuizItem[] = [
  ...PROJECT3_EASY_QUIZZES,
  ...PROJECT3_MEDIUM_QUIZZES,
  ...PROJECT3_HARD_QUIZZES,
  ...PROJECT3_IMPOSSIBLE_QUIZZES,
];
