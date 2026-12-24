import {
  AnyQuizItem,
  BonusQuizItem,
  BoxSlotIndex,
  DifficultyLevel,
  GuessTheWordQuizItem,
  PaletteKey,
} from '../types';

const PALETTE_CYCLE: PaletteKey[] = [
  'sky',
  'orange',
  'purple',
  'green',
  'pink',
  'blue',
  'crimson',
];

const SCENE_THEME_CYCLE: NonNullable<GuessTheWordQuizItem['sceneTheme']>[] = [
  'sky',
  'sunny_diner',
  'hero_violet',
  'jungle',
  'berry_orchard',
  'ocean',
  'hero_crimson',
  'garden_harvest',
  'hero_cosmic',
  'hero_amber',
  'hero_emerald',
  'hero_midnight',
];

const GTW_TIMER_FRAMES = 600; // 10.00s exact @ 60fps
const GTW_WORD_REVEAL_FRAMES = 240; // 4.00s reveal
const GTW_BONUS_REVEAL_FRAMES = 270; // 4.50s reveal

function gtwWord(
  id: number,
  difficulty: DifficultyLevel,
  clues: string[],
  answerText: string,
  categoryHint: string,
  resultPhotoSrc?: string
): GuessTheWordQuizItem {
  const slug = answerText
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return {
    kind: 'guess_the_word',
    id,
    difficulty,
    palette: PALETTE_CYCLE[(id - 1) % PALETTE_CYCLE.length],
    promptPrefix: 'GUESS THE',
    promptHighlight: clues.length >= 3 ? 'MOVIE / PHRASE' : 'WORD',
    promptSuffix: '',
    clues: clues.map((fn) => ({ imageSrc: `gtw_ep1/clues/${fn}` })),
    resultPhotoSrc: resultPhotoSrc ?? `gtw_ep1/answers/${slug}.png`,
    answerText,
    categoryHint,
    sceneTheme: SCENE_THEME_CYCLE[(id - 1) % SCENE_THEME_CYCLE.length],
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_WORD_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
  };
}

function gtwWordPrompt(
  id: number,
  difficulty: DifficultyLevel,
  clues: string[],
  answerText: string,
  categoryHint: string,
  promptHighlight = 'WORD'
): GuessTheWordQuizItem {
  const item = gtwWord(id, difficulty, clues, answerText, categoryHint);
  item.promptHighlight = promptHighlight;
  return item;
}

const SWAPS_SET_A: Array<[BoxSlotIndex, BoxSlotIndex]> = [
  [0, 1],
  [1, 2],
  [0, 2],
  [0, 1],
  [1, 2],
  [0, 1],
];
const SWAPS_SET_B: Array<[BoxSlotIndex, BoxSlotIndex]> = [
  [1, 2],
  [0, 1],
  [1, 2],
  [0, 2],
  [0, 1],
  [1, 2],
];
const SWAPS_SET_C: Array<[BoxSlotIndex, BoxSlotIndex]> = [
  [0, 2],
  [1, 2],
  [0, 1],
  [1, 2],
  [0, 2],
  [0, 1],
];

function pal(id: number): PaletteKey {
  return PALETTE_CYCLE[(id - 1) % PALETTE_CYCLE.length];
}

export const GTW_EP1_QUIZZES_60: AnyQuizItem[] = [
  // =========================================================================
  // TIER 1: EASY (Q01 - Q15) — 12 Word + 3 Bonus (#05, #10, #15)
  // =========================================================================
  gtwWord(1, 'easy', ['sun.png', 'flower.png'], 'SUNFLOWER', 'bright yellow flower'),
  gtwWord(2, 'easy', ['snowflake.png', 'man.png'], 'SNOWMAN', 'chilly winter friend'),
  gtwWord(3, 'easy', ['flame.png', 'dog.png'], 'HOT DOG', 'classic ballpark snack'),
  gtwWord(4, 'easy', ['star.png', 'fish.png'], 'STARFISH', 'ocean sea creature'),
  {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 5,
    difficulty: 'easy',
    palette: pal(5),
    promptPrefix: 'SHUFFLE',
    promptHighlight: 'THE BOX',
    promptSuffix: '',
    hiddenImageSrc: 'gtw_ep1/clues/dog.png',
    boxImageSrc: 'gtw_ep1/bonus/project4_box_blue.png',
    backgroundImageSrc: 'gtw_ep1/bonus/project4_bg.png',
    hiddenLabel: 'PUPPY',
    initialSlot: 1,
    swaps: SWAPS_SET_A,
    preTimerFrames: 270,
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
  },
  gtwWord(6, 'easy', ['ice-cube.png', 'whipped-cream.png'], 'ICE CREAM', 'freezing sweet treat'),
  gtwWord(7, 'easy', ['rain.png', 'bow.png'], 'RAINBOW', 'colorful sky sight'),
  gtwWord(8, 'easy', ['clean.png', 'paintbrush.png'], 'TOOTHBRUSH', 'bathroom essential'),
  gtwWord(9, 'easy', ['frying-pan.png', 'birthday-cake.png'], 'PANCAKE', 'fluffy breakfast favorite'),
  {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 10,
    difficulty: 'easy',
    palette: pal(10),
    promptPrefix: 'MATCH THE',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    rightHeaderImageSrc: 'gtw_ep1/clues/birthday-cake.png',
    correctOptionId: 5,
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
    options: [
      { id: 1, imageSrc: 'gtw_ep1/clues/pizza.png' },
      { id: 2, imageSrc: 'gtw_ep1/clues/014-burger.png' },
      { id: 3, imageSrc: 'gtw_ep1/clues/017-donut.png' },
      { id: 4, imageSrc: 'gtw_ep1/clues/009-pie.png' },
      { id: 5, imageSrc: 'gtw_ep1/clues/birthday-cake.png' },
      { id: 6, imageSrc: 'gtw_ep1/clues/005-pudding.png' },
      { id: 7, imageSrc: 'gtw_ep1/clues/025-taco.png' },
      { id: 8, imageSrc: 'gtw_ep1/clues/001-chocolate-bar.png' },
      { id: 9, imageSrc: 'gtw_ep1/clues/whipped-cream.png' },
    ],
  },
  gtwWord(11, 'easy', ['coffee-cup.png', 'birthday-cake.png'], 'CUPCAKE', 'cute birthday treat'),
  gtwWord(12, 'easy', ['butter.png', 'fly.png'], 'BUTTERFLY', 'pretty winged insect'),
  gtwWord(13, 'easy', ['pine-tree.png', 'apple.png'], 'PINEAPPLE', 'spiky tropical fruit'),
  gtwWord(14, 'easy', ['drop.png', 'muskmelon.png'], 'WATERMELON', 'juicy summer fruit'),
  {
    kind: 'standard',
    id: 15,
    difficulty: 'easy',
    palette: pal(15),
    promptPrefix: 'FIND THE',
    promptHighlight: 'ODD PIZZA',
    promptSuffix: '',
    mainImageSrc: 'gtw_ep1/odd/pizza_main.png',
    oddImageSrc: 'gtw_ep1/odd/pizza_odd.png',
    animalLabel: 'Pizza',
    oddRow: 2,
    oddCol: 8,
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
  },

  // =========================================================================
  // TIER 2: MEDIUM (Q16 - Q35) — 16 Word + 4 Bonus (#20, #25, #30, #35)
  // =========================================================================
  gtwWord(16, 'medium', ['flame.png', '002-truck.png'], 'FIRE TRUCK', 'loud emergency vehicle'),
  gtwWord(17, 'medium', ['flame.png', '001-chocolate-bar.png'], 'HOT CHOCOLATE', 'cozy winter drink'),
  gtwWord(18, 'medium', ['003-cow.png', '004-boy.png'], 'COWBOY', 'Wild West rider'),
  gtwWord(19, 'medium', ['005-pudding.png', 'fish.png'], 'JELLYFISH', 'glowing ocean creature'),
  {
    kind: 'bonus',
    bonusType: 'memory_check',
    id: 20,
    difficulty: 'medium',
    palette: pal(20),
    promptPrefix: 'HOW MANY',
    promptHighlight: 'APPLES?',
    promptSuffix: '',
    targetImageSrc: 'gtw_ep1/clues/apple.png',
    targetLabel: 'Apple',
    targetCount: 4,
    preTimerFrames: 270,
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
    decoyImageSrcs: [
      'gtw_ep1/clues/007-strawberry.png',
      'gtw_ep1/clues/016-corn.png',
      'gtw_ep1/clues/muskmelon.png',
      'gtw_ep1/clues/017-donut.png',
    ],
  },
  gtwWord(21, 'medium', ['007-wave.png', '008-horse.png'], 'SEAHORSE', 'adorable underwater animal'),
  gtwWord(22, 'medium', ['apple.png', '009-pie.png'], 'APPLE PIE', 'classic American dessert'),
  gtwWord(23, 'medium', ['010-wicker-basket.png', '011-beach-ball.png'], 'BASKETBALL', 'fast court sport'),
  gtwWord(24, 'medium', ['sun.png', 'glass-of-water.png'], 'SUNGLASSES', 'sunny day eyewear'),
  {
    kind: 'bonus',
    bonusType: 'mystery_box',
    id: 25,
    difficulty: 'medium',
    palette: pal(25),
    promptPrefix: 'PICK A',
    promptHighlight: 'MYSTERY BOX',
    promptSuffix: '',
    boxImageSrc: 'gtw_ep1/bonus/project4_box_red.png',
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
    boxes: [
      { slot: 0, isTrap: false, label: '+1 COIN!', imageSrc: 'gtw_ep1/clues/023-coin.png' },
      { slot: 1, isTrap: true, label: 'TRAP!', imageSrc: 'gtw_ep1/clues/021-bomb.png' },
      { slot: 2, isTrap: false, label: '+1 COIN!', imageSrc: 'gtw_ep1/clues/023-coin.png' },
    ],
  },
  gtwWord(26, 'medium', ['013-cheese.png', '014-burger.png'], 'CHEESEBURGER', 'juicy American fast food'),
  gtwWord(27, 'medium', ['015-fruit.png', 'butter.png'], 'PEANUT BUTTER', 'creamy sandwich spread'),
  gtwWord(28, 'medium', ['012-egg.png', '017-plant.png'], 'EGGPLANT', 'glossy purple vegetable'),
  gtwWord(29, 'medium', ['018-onion.png', '019-diamond-ring.png'], 'ONION RINGS', 'crispy burger side'),
  {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 30,
    difficulty: 'medium',
    palette: pal(30),
    promptPrefix: 'SHUFFLE',
    promptHighlight: 'THE BOX',
    promptSuffix: '',
    hiddenImageSrc: 'gtw_ep1/clues/001-cat.png',
    boxImageSrc: 'gtw_ep1/bonus/project4_box_red.png',
    backgroundImageSrc: 'gtw_ep1/bonus/project4_bg.png',
    hiddenLabel: 'KITTY',
    initialSlot: 0,
    swaps: SWAPS_SET_B,
    preTimerFrames: 270,
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
  },
  gtwWord(31, 'medium', ['020-balloon.png', '016-corn.png'], 'POPCORN', 'movie theater snack'),
  gtwWordPrompt(32, 'medium', ['022-spider.png', 'man.png'], 'SPIDER-MAN', 'web-slinging hero', 'SUPERHERO'),
  gtwWordPrompt(33, 'medium', ['023-bat.png', 'man.png'], 'BATMAN', 'Gotham City hero', 'SUPERHERO'),
  gtwWordPrompt(34, 'medium', ['014-burger.png', '021-king.png'], 'BURGER KING', 'royal fast food chain', 'BRAND'),
  {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 35,
    difficulty: 'medium',
    palette: pal(35),
    promptPrefix: 'MATCH THE',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    rightHeaderImageSrc: 'gtw_ep1/clues/025-rocket.png',
    correctOptionId: 7,
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
    options: [
      { id: 1, imageSrc: 'gtw_ep1/clues/015-airplane.png' },
      { id: 2, imageSrc: 'gtw_ep1/clues/018-cruise.png' },
      { id: 3, imageSrc: 'gtw_ep1/clues/002-truck.png' },
      { id: 4, imageSrc: 'gtw_ep1/clues/020-travel.png' },
      { id: 5, imageSrc: 'gtw_ep1/clues/011-bicycle.png' },
      { id: 6, imageSrc: 'gtw_ep1/clues/021-bomb.png' },
      { id: 7, imageSrc: 'gtw_ep1/clues/025-rocket.png' },
      { id: 8, imageSrc: 'gtw_ep1/clues/031-lightbulb.png' },
      { id: 9, imageSrc: 'gtw_ep1/clues/026-bell.png' },
    ],
  },

  // =========================================================================
  // TIER 3: HARD (Q36 - Q50) — 12 Word + 3 Bonus (#40, #45, #50)
  // =========================================================================
  gtwWordPrompt(36, 'hard', ['025-taco.png', '026-bell.png'], 'TACO BELL', 'Mexican fast food spot', 'BRAND'),
  gtwWordPrompt(37, 'hard', ['star.png', '027-dollars.png'], 'STARBUCKS', 'famous coffee chain', 'BRAND'),
  gtwWordPrompt(38, 'hard', ['024-eye.png', '029-smartphone.png'], 'IPHONE', 'Apple smartphone', 'TECH WORD'),
  gtwWord(39, 'hard', ['030-flash.png', '031-lightbulb.png'], 'FLASHLIGHT', 'darkness beam tool'),
  {
    kind: 'bonus',
    bonusType: 'memory_check',
    id: 40,
    difficulty: 'hard',
    palette: pal(40),
    promptPrefix: 'HOW MANY',
    promptHighlight: 'BURGERS?',
    promptSuffix: '',
    targetImageSrc: 'gtw_ep1/clues/014-burger.png',
    targetLabel: 'Burger',
    targetCount: 5,
    preTimerFrames: 270,
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
    decoyImageSrcs: [
      'gtw_ep1/clues/pizza.png',
      'gtw_ep1/clues/025-taco.png',
      'gtw_ep1/clues/013-cheese.png',
      'gtw_ep1/clues/017-donut.png',
    ],
  },
  gtwWord(41, 'hard', ['009-pie.png', '028-rat.png'], 'PIRATE', 'sound it out — sea adventurer'),
  gtwWord(42, 'hard', ['033-tea.png', '034-chair.png'], 'TEACHER', 'sound it out — classroom leader'),
  gtwWord(43, 'hard', ['032-number-1.png', '016-corn.png'], 'UNICORN', 'one plus corn — magical horse'),
  gtwWord(44, 'hard', ['035-stone.png', '001-cat.png'], 'ROCKET', 'sound it out — blasts to space', 'gtw_ep1/clues/025-rocket.png'),
  {
    kind: 'standard',
    id: 45,
    difficulty: 'hard',
    palette: pal(45),
    promptPrefix: 'FIND THE',
    promptHighlight: 'ODD DONUT',
    promptSuffix: '',
    mainImageSrc: 'gtw_ep1/odd/donut_main.png',
    oddImageSrc: 'gtw_ep1/odd/donut_odd.png',
    animalLabel: 'Donut',
    oddRow: 4,
    oddCol: 11,
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
  },
  gtwWordPrompt(46, 'hard', ['003-milk-bottle.png', '004-queen.png'], 'DAIRY QUEEN', 'royal ice cream chain', 'BRAND'),
  gtwWordPrompt(47, 'hard', ['005-animal.png', '006-foot.png'], 'CHEETOS', 'cheetah plus toes snack', 'SNACK'),
  gtwWordPrompt(48, 'hard', ['002-fishing-net.png', '008-clapperboard.png'], 'NETFLIX', 'streaming giant', 'BRAND'),
  gtwWordPrompt(
    49,
    'hard',
    ['007-strawberry.png', '003-milk-bottle.png', '010-handshake.png'],
    'STRAWBERRY MILKSHAKE',
    'pink diner treat',
    'FOOD WORD'
  ),
  {
    kind: 'bonus',
    bonusType: 'shuffle_box',
    id: 50,
    difficulty: 'hard',
    palette: pal(50),
    promptPrefix: 'SHUFFLE',
    promptHighlight: 'THE BOX',
    promptSuffix: '',
    hiddenImageSrc: 'gtw_ep1/clues/019-owl.png',
    boxImageSrc: 'gtw_ep1/bonus/project4_box_blue.png',
    backgroundImageSrc: 'gtw_ep1/bonus/project4_bg.png',
    hiddenLabel: 'OWL',
    initialSlot: 2,
    swaps: SWAPS_SET_C,
    preTimerFrames: 270,
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
  },

  // =========================================================================
  // TIER 4: IMPOSSIBLE (Q51 - Q60) — 8 Word + 2 Bonus (#55, #60)
  // =========================================================================
  gtwWord(51, 'impossible', ['020-balloon.png', '011-bicycle.png'], 'POPSICLE', 'icy summer treat on a stick'),
  gtwWordPrompt(52, 'impossible', ['012-sofa.png', '013-potato.png'], 'COUCH POTATO', 'loves watching TV', 'IDIOM'),
  gtwWordPrompt(53, 'impossible', ['009-pig.png', '015-airplane.png'], 'WHEN PIGS FLY', 'never gonna happen', 'IDIOM'),
  gtwWordPrompt(54, 'impossible', ['016-puzzle-piece.png', 'birthday-cake.png'], 'PIECE OF CAKE', 'means super easy', 'IDIOM'),
  {
    kind: 'bonus',
    bonusType: 'correct_shadow',
    id: 55,
    difficulty: 'impossible',
    palette: pal(55),
    promptPrefix: 'MATCH THE',
    promptHighlight: 'SHADOW',
    promptSuffix: '',
    rightHeaderImageSrc: 'gtw_ep1/clues/024-unicorn.png',
    correctOptionId: 4,
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
    options: [
      { id: 1, imageSrc: 'gtw_ep1/clues/008-horse.png' },
      { id: 2, imageSrc: 'gtw_ep1/clues/dog.png' },
      { id: 3, imageSrc: 'gtw_ep1/clues/001-cat.png' },
      { id: 4, imageSrc: 'gtw_ep1/clues/024-unicorn.png' },
      { id: 5, imageSrc: 'gtw_ep1/clues/003-cow.png' },
      { id: 6, imageSrc: 'gtw_ep1/clues/009-pig.png' },
      { id: 7, imageSrc: 'gtw_ep1/clues/019-owl.png' },
      { id: 8, imageSrc: 'gtw_ep1/clues/023-bat.png' },
      { id: 9, imageSrc: 'gtw_ep1/clues/028-rat.png' },
    ],
  },
  gtwWordPrompt(
    56,
    'impossible',
    ['rain.png', '001-cat.png', 'dog.png'],
    'RAINING CATS AND DOGS',
    'heavy downpour idiom',
    'IDIOM'
  ),
  gtwWordPrompt(
    57,
    'impossible',
    ['ice-cube.png', '014-mountain.png', '018-cruise.png'],
    'TITANIC',
    '1997 blockbuster ship',
    'MOVIE'
  ),
  gtwWordPrompt(
    58,
    'impossible',
    ['030-flash.png', '004-boy.png', '019-owl.png'],
    'HARRY POTTER',
    'famous young wizard',
    'MOVIE'
  ),
  gtwWordPrompt(
    59,
    'impossible',
    ['023-bat.png', 'man.png', '020-travel.png'],
    'BATMOBILE',
    'Gotham supercar',
    'HERO RIDE'
  ),
  {
    kind: 'bonus',
    bonusType: 'mystery_box',
    id: 60,
    difficulty: 'impossible',
    palette: pal(60),
    promptPrefix: 'FINAL',
    promptHighlight: 'MYSTERY BOX',
    promptSuffix: '',
    boxImageSrc: 'gtw_ep1/bonus/project4_box_blue.png',
    timerFrames: GTW_TIMER_FRAMES,
    revealFrames: GTW_BONUS_REVEAL_FRAMES,
    voiceCuePrefix: 'GTW1_Q',
    chromeVariant: 'guess_the_word',
    boxes: [
      { slot: 0, isTrap: false, label: '+1 COIN!', imageSrc: 'gtw_ep1/clues/023-coin.png' },
      { slot: 1, isTrap: false, label: '+1 COIN!', imageSrc: 'gtw_ep1/clues/023-coin.png' },
      { slot: 2, isTrap: true, label: 'TRAP!', imageSrc: 'gtw_ep1/clues/021-bomb.png' },
    ],
  },
];

export const GTW_EP1_EASY_QUIZZES = GTW_EP1_QUIZZES_60.slice(0, 15);
export const GTW_EP1_MEDIUM_QUIZZES = GTW_EP1_QUIZZES_60.slice(15, 35);
export const GTW_EP1_HARD_QUIZZES = GTW_EP1_QUIZZES_60.slice(35, 50);
export const GTW_EP1_IMPOSSIBLE_QUIZZES = GTW_EP1_QUIZZES_60.slice(50, 60);

export const GTW_EP1_BONUS_QUIZZES: BonusQuizItem[] = GTW_EP1_QUIZZES_60.filter(
  (q): q is BonusQuizItem => q.kind === 'bonus'
);
