import { AnyQuizItem } from '../types';
import { QUIZZES_60 } from './quizzes60';

/**
 * Quick 4-quiz cross-tier preview (1 sample standard "Find the Odd Animal" grid from each difficulty tier).
 */
export const DEMO_QUIZZES: AnyQuizItem[] = [
  QUIZZES_60[0], // #01 Easy (12x5 Cheetah)
  QUIZZES_60[12], // #13 Medium (14x6 Cow)
  QUIZZES_60[30], // #31 Hard (16x7 Fox)
  QUIZZES_60[48], // #49 Impossible (18x8 Tiger)
];
