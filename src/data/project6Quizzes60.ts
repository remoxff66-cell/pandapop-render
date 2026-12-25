import {
  AnyQuizItem,
  BonusQuizItem,
  BoxSlotIndex,
  DIFFICULTY_GRIDS,
  DifficultyLevel,
  ImposterPlacement,
  PaletteKey,
  SpotImposterBonusItem,
} from '../types';

interface ImposterChartEntry {
  slug: string;
  label: string;
}

const PALETTE_CYCLE: PaletteKey[] = [
  'sky',
  'orange',
  'purple',
  'green',
  'pink',
  'blue',
  'crimson',
];

function paletteForQuizId(id: number): PaletteKey {
  return PALETTE_CYCLE[(id - 1) % PALETTE_CYCLE.length];
}

const P6_TIMER_FRAMES = 720; // 12.00s exact @ 60fps (per user request; Intro shows 10 SECONDS)
const P6_REVEAL_FRAMES = 270; // 4.50s exact @ 60fps (matches Project 1 reveal window)
const P6_PRE_TIMER_FRAMES = 300; // 5.00s peek/memorize window for Shuffle Box & Memory Check

const SWAPS_A: Array<[BoxSlotIndex, BoxSlotIndex]> = [
  [0, 1],
  [1, 2],
  [0, 2],
  [0, 1],
  [1, 2],
  [0, 1],
];
const SWAPS_B: Array<[BoxSlotIndex, BoxSlotIndex]> = [
  [1, 2],
  [0, 1],
  [1, 2],
  [0, 2],
  [0, 1],
  [1, 2],
];
const SWAPS_C: Array<[BoxSlotIndex, BoxSlotIndex]> = [
  [0, 2],
  [1, 2],
  [0, 1],
  [1, 2],
  [0, 2],
  [0, 1],
];

/**
 * 43 Unique Spot the Imposter main rounds curated from `project 5/60_impostor_charts/`
 * across the 4 difficulty tiers (paired with 17 Bonus Quizzes = 60 Total):
 * - Easy       (Q01-Q12):  9 Imposter (12x5) + 3 Bonus
 * - Medium     (Q13-Q30): 13 Imposter (14x6) + 5 Bonus
 * - Hard       (Q31-Q48): 12 Imposter (16x7) + 6 Bonus
 * - Impossible (Q49-Q60):  9 Imposter (18x8) + 3 Bonus
 */
const EASY_IMPOSTERS: ImposterChartEntry[] = [
  { slug: '01_pufferfish', label: 'Pufferfish' },
  { slug: '02_shark', label: 'Shark' },
  { slug: '03_octopus', label: 'Octopus' },
  { slug: '06_sea_turtle', label: 'Sea Turtle' },
  { slug: '07_crab', label: 'Crab' },
  { slug: '08_orca', label: 'Orca' },
  { slug: '15_unicorn', label: 'Unicorn' },
  { slug: '22_wizard', label: 'Wizard' },
  { slug: '39_pumpkin', label: 'Pumpkin' },
];

const MEDIUM_IMPOSTERS: ImposterChartEntry[] = [
  { slug: '05_dolphin', label: 'Dolphin' },
  { slug: '09_trex', label: 'T-Rex' },
  { slug: '11_triceratops', label: 'Triceratops' },
  { slug: '14_dragon', label: 'Dragon' },
  { slug: '16_bigfoot', label: 'Bigfoot' },
  { slug: '17_yeti', label: 'Yeti' },
  { slug: '19_ghost', label: 'Ghost' },
  { slug: '20_vampire', label: 'Vampire' },
  { slug: '21_zombie', label: 'Zombie' },
  { slug: '23_oni_ogre', label: 'Oni Ogre' },
  { slug: '24_robot', label: 'Robot' },
  { slug: '28_saturn', label: 'Saturn' },
  { slug: '29_earth', label: 'Earth' },
];

const HARD_IMPOSTERS: ImposterChartEntry[] = [
  { slug: '25_alien', label: 'Alien' },
  { slug: '26_space_invader', label: 'Space Invader' },
  { slug: '27_astronaut', label: 'Astronaut' },
  { slug: '30_full_moon', label: 'Full Moon' },
  { slug: '31_sun', label: 'Sun' },
  { slug: '34_football', label: 'Football' },
  { slug: '35_basketball', label: 'Basketball' },
  { slug: '37_soccer_ball', label: 'Soccer Ball' },
  { slug: '40_skull', label: 'Skull' },
  { slug: '41_santa', label: 'Santa' },
  { slug: '43_reindeer', label: 'Reindeer' },
  { slug: '44_firefighter', label: 'Firefighter' },
];

const IMPOSSIBLE_IMPOSTERS: ImposterChartEntry[] = [
  { slug: '45_police', label: 'Police Officer' },
  { slug: '47_chef', label: 'Chef' },
  { slug: '48_pilot', label: 'Pilot' },
  { slug: '49_detective', label: 'Detective' },
  { slug: '50_construction', label: 'Builder' },
  { slug: '53_ninja', label: 'Ninja' },
  { slug: '54_laughing_tears', label: 'Laughing Emoji' },
  { slug: '56_star_struck', label: 'Star-Struck Emoji' },
  { slug: '57_partying', label: 'Party Emoji' },
];

/**
 * Generates 4 well-spread quadrant positions (1 per quadrant, never clumped)
 * deterministically from quiz id and grid size.
 */
function buildImposterPlacements(
  quizId: number,
  slug: string,
  label: string,
  rows: number,
  cols: number
): ImposterPlacement[] {
  const midR = Math.floor(rows / 2);
  const midC = Math.floor(cols / 2);
  const quadrants: Array<{ rMin: number; rMax: number; cMin: number; cMax: number }> = [
    { rMin: 0, rMax: midR - 1, cMin: 1, cMax: midC - 1 },
    { rMin: 0, rMax: midR - 1, cMin: midC + 1, cMax: cols - 2 },
    { rMin: midR + 1, rMax: rows - 1, cMin: 1, cMax: midC - 1 },
    { rMin: midR + 1, rMax: rows - 1, cMin: midC + 1, cMax: cols - 2 },
  ];

  // Rotate quadrant assignment order per quiz id so Imp 1..4 vary across rounds
  return [0, 1, 2, 3].map((impIdx) => {
    const q = quadrants[(impIdx + quizId) % 4];
    const rSpan = Math.max(1, q.rMax - q.rMin + 1);
    const cSpan = Math.max(1, q.cMax - q.cMin + 1);
    const row = q.rMin + ((quizId * 3 + impIdx * 5) % rSpan);
    const col = q.cMin + ((quizId * 7 + impIdx * 3) % cSpan);
    const impNum = impIdx + 1;
    return {
      row,
      col,
      imposterImageSrc: `project6/imposters/${slug}_imp${impNum}.png`,
      label: `${label} Imposter ${impNum}`,
    };
  });
}

function makeMainImposterQuiz(
  id: number,
  difficulty: DifficultyLevel,
  entry: ImposterChartEntry
): SpotImposterBonusItem {
  const grid = DIFFICULTY_GRIDS[difficulty];
  return {
    kind: 'bonus',
    bonusType: 'spot_imposter',
    id,
    difficulty,
    palette: paletteForQuizId(id),
    promptPrefix: 'SPOT 4',
    promptHighlight: 'IMPOSTERS',
    promptSuffix: '',
    rows: grid.rows,
    cols: grid.cols,
    characterImageSrc: `project6/imposters/${entry.slug}_main.png`,
    imposters: buildImposterPlacements(
      id,
      entry.slug,
      entry.label,
      grid.rows,
      grid.cols
    ),
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
  };
}

/**
 * 17 Bonus Quizzes placed across Easy, Medium, Hard & Impossible (never consecutive):
 * - 3x Correct Shadow   (#08, #30, #48) — 100% strictly non-round silhouettes
 * - 3x Shuffle Box      (#04, #28, #42) — studio wood table bg + 3 boxes + crown/diamond/guitar
 * - 5x Zoom In Mystery  (#12, #24, #33, #45, #60) — strawberry, basketball, pineapple, watermelon, donut
 * - 3x Mystery Box      (#16, #36, #56) — spotlight stage bg + red ? mystery box
 * - 3x Memory Check     (#20, #39, #52) — clownfish, cupcake, rocket
 */
export const PROJECT6_BONUS_QUIZZES_BY_ID: Record<number, BonusQuizItem> = {
  // #04 (Easy) — Shuffle Box 1/3: Crown
  4: {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 4,
    difficulty: 'easy',
    palette: paletteForQuizId(4),
    promptPrefix: 'SHUFFLE',
    promptHighlight: 'THE BOX',
    promptSuffix: '',
    hiddenImageSrc: 'project6/bonus/shuffle/char_crown.png',
    boxImageSrc: 'project6/bonus/shuffle/box_1.png',
    backgroundImageSrc: 'project6/bonus/shuffle/shuffle_bg.jpg',
    hiddenLabel: 'CROWN',
    initialSlot: 1,
    swaps: SWAPS_A,
    preTimerFrames: P6_PRE_TIMER_FRAMES,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
  },

  // #08 (Easy) — Correct Shadow 1/3: Rocket (9 distinct non-round shapes)
  8: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 8,
    difficulty: 'easy',
    palette: paletteForQuizId(8),
    promptPrefix: 'MATCH THE',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    correctOptionId: 4,
    shadowRotationDeg: -6,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    options: [
      { id: 1, imageSrc: 'project6/emojis/02_crown.png', label: 'Crown' },
      { id: 2, imageSrc: 'project6/emojis/03_diamond.png', label: 'Diamond' },
      { id: 3, imageSrc: 'project6/emojis/05_umbrella.png', label: 'Umbrella' },
      { id: 4, imageSrc: 'project6/emojis/01_rocket.png', label: 'Rocket', rotationDeg: -6 },
      { id: 5, imageSrc: 'project6/emojis/06_pizza_slice.png', label: 'Pizza Slice' },
      { id: 6, imageSrc: 'project6/emojis/08_banana.png', label: 'Banana' },
      { id: 7, imageSrc: 'project6/emojis/09_french_fries.png', label: 'French Fries' },
      { id: 8, imageSrc: 'project6/emojis/12_lightning_bolt.png', label: 'Lightning Bolt' },
      { id: 9, imageSrc: 'project6/emojis/14_butterfly.png', label: 'Butterfly' },
    ],
  },

  // #12 (Easy) — Zoom In Mystery 1/5: Strawberry
  12: {
    kind: 'bonus',
    bonusType: 'zoom_in_mystery',
    id: 12,
    difficulty: 'easy',
    palette: paletteForQuizId(12),
    promptPrefix: 'WHAT IS',
    promptHighlight: 'ZOOMED IN?',
    promptSuffix: '',
    zoomImageSrc: 'project6/bonus/zoom_in/zoom_01_strawberry_clue.png',
    revealImageSrc: 'project6/bonus/zoom_in/zoom_01_strawberry_answer.png',
    correctOptionId: 2,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    options: [
      { id: 1, label: 'APPLE' },
      { id: 2, label: 'STRAWBERRY' },
      { id: 3, label: 'TOMATO' },
      { id: 4, label: 'CHERRY' },
    ],
  },

  // #16 (Medium) — Mystery Box 1/3
  16: {
    kind: 'bonus',
    bonusType: 'mystery_box',
    id: 16,
    difficulty: 'medium',
    palette: paletteForQuizId(16),
    promptPrefix: 'PICK A',
    promptHighlight: 'MYSTERY BOX',
    promptSuffix: '',
    boxImageSrc: 'project6/bonus/mystery/mystery_box.png',
    backgroundImageSrc: 'project6/bonus/mystery/mystery_bg.jpg',
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    boxes: [
      { slot: 0, isTrap: false, label: '+1 COIN!', imageSrc: 'assets/golden_coin_hd.png' },
      { slot: 1, isTrap: true, label: 'TRAP!', imageSrc: 'project6/emojis/11_pirate_skull.png' },
      { slot: 2, isTrap: false, label: '+1 COIN!', imageSrc: 'assets/golden_coin_hd.png' },
    ],
  },

  // #20 (Medium) — Memory Check 1/3: Clownfish
  20: {
    kind: 'bonus',
    bonusType: 'memory_check',
    id: 20,
    difficulty: 'medium',
    palette: paletteForQuizId(20),
    promptPrefix: 'HOW MANY',
    promptHighlight: 'CLOWNFISH?',
    promptSuffix: '',
    targetImageSrc: 'project6/emojis/01_clownfish.png',
    targetLabel: 'Clownfish',
    targetCount: 4,
    preTimerFrames: P6_PRE_TIMER_FRAMES,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    decoyImageSrcs: [
      'project6/emojis/02_blue_tang.png',
      'project6/emojis/09_frog.png',
      'project6/emojis/10_owl.png',
      'project6/emojis/06_pig.png',
    ],
  },

  // #24 (Medium) — Zoom In Mystery 2/5: Basketball
  24: {
    kind: 'bonus',
    bonusType: 'zoom_in_mystery',
    id: 24,
    difficulty: 'medium',
    palette: paletteForQuizId(24),
    promptPrefix: 'WHAT IS',
    promptHighlight: 'ZOOMED IN?',
    promptSuffix: '',
    zoomImageSrc: 'project6/bonus/zoom_in/zoom_02_basketball_clue.png',
    revealImageSrc: 'project6/bonus/zoom_in/zoom_02_basketball_answer.png',
    correctOptionId: 3,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    options: [
      { id: 1, label: 'SOCCER BALL' },
      { id: 2, label: 'TENNIS BALL' },
      { id: 3, label: 'BASKETBALL' },
      { id: 4, label: 'ORANGE' },
    ],
  },

  // #28 (Medium) — Shuffle Box 2/3: Diamond
  28: {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 28,
    difficulty: 'medium',
    palette: paletteForQuizId(28),
    promptPrefix: 'SHUFFLE',
    promptHighlight: 'THE BOX',
    promptSuffix: '',
    hiddenImageSrc: 'project6/bonus/shuffle/char_diamond.png',
    boxImageSrc: 'project6/bonus/shuffle/box_2.png',
    backgroundImageSrc: 'project6/bonus/shuffle/shuffle_bg.jpg',
    hiddenLabel: 'DIAMOND',
    initialSlot: 0,
    swaps: SWAPS_B,
    preTimerFrames: P6_PRE_TIMER_FRAMES,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
  },

  // #30 (Medium) — Correct Shadow 2/3: Knight Helmet (9 distinct non-round shapes)
  30: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 30,
    difficulty: 'medium',
    palette: paletteForQuizId(30),
    promptPrefix: 'MATCH THE',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    correctOptionId: 5,
    shadowRotationDeg: 5,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    options: [
      { id: 1, imageSrc: 'project6/emojis/04_guitar.png', label: 'Guitar' },
      { id: 2, imageSrc: 'project6/emojis/07_ice_cream_cone.png', label: 'Ice Cream Cone' },
      { id: 3, imageSrc: 'project6/emojis/10_cupcake.png', label: 'Cupcake' },
      { id: 4, imageSrc: 'project6/emojis/11_rainbow.png', label: 'Rainbow' },
      { id: 5, imageSrc: 'project6/emojis/12_knight_helmet.png', label: 'Knight Helmet', rotationDeg: 5 },
      { id: 6, imageSrc: 'project6/emojis/13_palm_tree.png', label: 'Palm Tree' },
      { id: 7, imageSrc: 'project6/emojis/15_racing_car.png', label: 'Racing Car' },
      { id: 8, imageSrc: 'project6/emojis/16_camera.png', label: 'Camera' },
      { id: 9, imageSrc: 'project6/emojis/17_game_controller.png', label: 'Game Controller' },
    ],
  },

  // #33 (Hard) — Zoom In Mystery 3/5: Pineapple
  33: {
    kind: 'bonus',
    bonusType: 'zoom_in_mystery',
    id: 33,
    difficulty: 'hard',
    palette: paletteForQuizId(33),
    promptPrefix: 'WHAT IS',
    promptHighlight: 'ZOOMED IN?',
    promptSuffix: '',
    zoomImageSrc: 'project6/bonus/zoom_in/zoom_03_pineapple_clue.png',
    revealImageSrc: 'project6/bonus/zoom_in/zoom_03_pineapple_answer.png',
    correctOptionId: 1,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    options: [
      { id: 1, label: 'PINEAPPLE' },
      { id: 2, label: 'COCONUT' },
      { id: 3, label: 'CORN' },
      { id: 4, label: 'WAFFLE' },
    ],
  },

  // #36 (Hard) — Mystery Box 2/3
  36: {
    kind: 'bonus',
    bonusType: 'mystery_box',
    id: 36,
    difficulty: 'hard',
    palette: paletteForQuizId(36),
    promptPrefix: 'PICK A',
    promptHighlight: 'MYSTERY BOX',
    promptSuffix: '',
    boxImageSrc: 'project6/bonus/mystery/mystery_box.png',
    backgroundImageSrc: 'project6/bonus/mystery/mystery_bg.jpg',
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    boxes: [
      { slot: 0, isTrap: true, label: 'TRAP!', imageSrc: 'project6/emojis/11_pirate_skull.png' },
      { slot: 1, isTrap: false, label: '+1 COIN!', imageSrc: 'assets/golden_coin_hd.png' },
      { slot: 2, isTrap: false, label: '+1 COIN!', imageSrc: 'assets/golden_coin_hd.png' },
    ],
  },

  // #39 (Hard) — Memory Check 2/3: Cupcake
  39: {
    kind: 'bonus',
    bonusType: 'memory_check',
    id: 39,
    difficulty: 'hard',
    palette: paletteForQuizId(39),
    promptPrefix: 'HOW MANY',
    promptHighlight: 'CUPCAKES?',
    promptSuffix: '',
    targetImageSrc: 'project6/emojis/10_cupcake.png',
    targetLabel: 'Cupcake',
    targetCount: 5,
    preTimerFrames: P6_PRE_TIMER_FRAMES,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    decoyImageSrcs: [
      'project6/emojis/06_pizza_slice.png',
      'project6/emojis/07_ice_cream_cone.png',
      'project6/emojis/09_french_fries.png',
      'project6/emojis/08_banana.png',
    ],
  },

  // #42 (Hard) — Shuffle Box 3/3: Guitar
  42: {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 42,
    difficulty: 'hard',
    palette: paletteForQuizId(42),
    promptPrefix: 'SHUFFLE',
    promptHighlight: 'THE BOX',
    promptSuffix: '',
    hiddenImageSrc: 'project6/bonus/shuffle/char_guitar.png',
    boxImageSrc: 'project6/bonus/shuffle/box_3.png',
    backgroundImageSrc: 'project6/bonus/shuffle/shuffle_bg.jpg',
    hiddenLabel: 'GUITAR',
    initialSlot: 2,
    swaps: SWAPS_C,
    preTimerFrames: P6_PRE_TIMER_FRAMES,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
  },

  // #45 (Hard) — Zoom In Mystery 4/5: Watermelon
  45: {
    kind: 'bonus',
    bonusType: 'zoom_in_mystery',
    id: 45,
    difficulty: 'hard',
    palette: paletteForQuizId(45),
    promptPrefix: 'WHAT IS',
    promptHighlight: 'ZOOMED IN?',
    promptSuffix: '',
    zoomImageSrc: 'project6/bonus/zoom_in/zoom_04_watermelon_clue.png',
    revealImageSrc: 'project6/bonus/zoom_in/zoom_04_watermelon_answer.png',
    correctOptionId: 4,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    options: [
      { id: 1, label: 'GRAPEFRUIT' },
      { id: 2, label: 'DRAGONFRUIT' },
      { id: 3, label: 'APPLE SLICE' },
      { id: 4, label: 'WATERMELON' },
    ],
  },

  // #48 (Hard) — Correct Shadow 3/3: Trophy (9 distinct non-round shapes)
  48: {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 48,
    difficulty: 'hard',
    palette: paletteForQuizId(48),
    promptPrefix: 'MATCH THE',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    correctOptionId: 7,
    shadowRotationDeg: -5,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    options: [
      { id: 1, imageSrc: 'project6/emojis/15_bumblebee.png', label: 'Bumblebee' },
      { id: 2, imageSrc: 'project6/emojis/18_heart_balloon.png', label: 'Heart Balloon' },
      { id: 3, imageSrc: 'project6/emojis/19_electric_guitar.png', label: 'Electric Guitar' },
      { id: 4, imageSrc: 'project6/emojis/20_treasure_chest.png', label: 'Treasure Chest' },
      { id: 5, imageSrc: 'project6/emojis/05_cowboy.png', label: 'Cowboy' },
      { id: 6, imageSrc: 'project6/emojis/11_pirate_skull.png', label: 'Pirate Skull' },
      { id: 7, imageSrc: 'project6/emojis/19_trophy.png', label: 'Trophy', rotationDeg: -5 },
      { id: 8, imageSrc: 'project6/emojis/14_genie.png', label: 'Genie' },
      { id: 9, imageSrc: 'project6/emojis/03_melting.png', label: 'Melting Emoji' },
    ],
  },

  // #52 (Impossible) — Memory Check 3/3: Rocket
  52: {
    kind: 'bonus',
    bonusType: 'memory_check',
    id: 52,
    difficulty: 'impossible',
    palette: paletteForQuizId(52),
    promptPrefix: 'HOW MANY',
    promptHighlight: 'ROCKETS?',
    promptSuffix: '',
    targetImageSrc: 'project6/emojis/01_rocket.png',
    targetLabel: 'Rocket',
    targetCount: 6,
    preTimerFrames: P6_PRE_TIMER_FRAMES,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    decoyImageSrcs: [
      'project6/emojis/15_racing_car.png',
      'project6/emojis/16_fire_engine.png',
      'project6/emojis/17_school_bus.png',
      'project6/emojis/12_knight_helmet.png',
    ],
  },

  // #56 (Impossible) — Mystery Box 3/3
  56: {
    kind: 'bonus',
    bonusType: 'mystery_box',
    id: 56,
    difficulty: 'impossible',
    palette: paletteForQuizId(56),
    promptPrefix: 'FINAL',
    promptHighlight: 'MYSTERY BOX',
    promptSuffix: '',
    boxImageSrc: 'project6/bonus/mystery/mystery_box.png',
    backgroundImageSrc: 'project6/bonus/mystery/mystery_bg.jpg',
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    boxes: [
      { slot: 0, isTrap: false, label: '+1 COIN!', imageSrc: 'assets/golden_coin_hd.png' },
      { slot: 1, isTrap: false, label: '+1 COIN!', imageSrc: 'assets/golden_coin_hd.png' },
      { slot: 2, isTrap: true, label: 'TRAP!', imageSrc: 'project6/emojis/11_pirate_skull.png' },
    ],
  },

  // #60 (Impossible) — Zoom In Mystery 5/5: Donut
  60: {
    kind: 'bonus',
    bonusType: 'zoom_in_mystery',
    id: 60,
    difficulty: 'impossible',
    palette: paletteForQuizId(60),
    promptPrefix: 'WHAT IS',
    promptHighlight: 'ZOOMED IN?',
    promptSuffix: '',
    zoomImageSrc: 'project6/bonus/zoom_in/zoom_05_donut_clue.png',
    revealImageSrc: 'project6/bonus/zoom_in/zoom_05_donut_answer.png',
    correctOptionId: 2,
    timerFrames: P6_TIMER_FRAMES,
    revealFrames: P6_REVEAL_FRAMES,
    voiceCuePrefix: 'EP6_Q',
    chromeVariant: 'project6',
    options: [
      { id: 1, label: 'CUPCAKE' },
      { id: 2, label: 'DONUT' },
      { id: 3, label: 'ICE CREAM' },
      { id: 4, label: 'BIRTHDAY CAKE' },
    ],
  },
};

function buildTierQuizzes(
  startId: number,
  endId: number,
  difficulty: DifficultyLevel,
  entries: ImposterChartEntry[]
): AnyQuizItem[] {
  const out: AnyQuizItem[] = [];
  let ptr = 0;
  for (let id = startId; id <= endId; id++) {
    const bonus = PROJECT6_BONUS_QUIZZES_BY_ID[id];
    if (bonus) {
      out.push(bonus);
    } else {
      const entry = entries[ptr++];
      if (!entry) {
        throw new Error(`Ran out of Project 6 imposter entries for slot #${id}`);
      }
      out.push(makeMainImposterQuiz(id, difficulty, entry));
    }
  }
  if (ptr !== entries.length) {
    throw new Error(
      `Unused Project 6 imposter entries in ${difficulty}: ${entries.length - ptr}`
    );
  }
  return out;
}

export const PROJECT6_EASY_QUIZZES: AnyQuizItem[] = buildTierQuizzes(
  1,
  12,
  'easy',
  EASY_IMPOSTERS
);
export const PROJECT6_MEDIUM_QUIZZES: AnyQuizItem[] = buildTierQuizzes(
  13,
  30,
  'medium',
  MEDIUM_IMPOSTERS
);
export const PROJECT6_HARD_QUIZZES: AnyQuizItem[] = buildTierQuizzes(
  31,
  48,
  'hard',
  HARD_IMPOSTERS
);
export const PROJECT6_IMPOSSIBLE_QUIZZES: AnyQuizItem[] = buildTierQuizzes(
  49,
  60,
  'impossible',
  IMPOSSIBLE_IMPOSTERS
);

export const PROJECT6_QUIZZES_60: AnyQuizItem[] = [
  ...PROJECT6_EASY_QUIZZES,
  ...PROJECT6_MEDIUM_QUIZZES,
  ...PROJECT6_HARD_QUIZZES,
  ...PROJECT6_IMPOSSIBLE_QUIZZES,
];

export const PROJECT6_BONUS_QUIZZES_17: BonusQuizItem[] = Object.keys(
  PROJECT6_BONUS_QUIZZES_BY_ID
)
  .map((k) => Number(k))
  .sort((a, b) => a - b)
  .map((id) => PROJECT6_BONUS_QUIZZES_BY_ID[id]);
