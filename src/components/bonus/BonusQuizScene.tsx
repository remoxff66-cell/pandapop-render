import React from 'react';
import { PandaPopAudioMixer } from '../../audio/AudioMixer';
import {
  EPISODE_1_2_3_USED_BGM_IDS,
  EPISODE_1_AND_2_USED_BGM_IDS,
  EPISODE_1_USED_BGM_IDS,
  PROJECT6_NEW_BGM_IDS,
} from '../../audio/bgmRotation';
import { BonusQuizItem } from '../../types';
import { CorrectShadowQuiz } from './CorrectShadowQuiz';
import { EmojiMathQuiz } from './EmojiMathQuiz';
import { FindCorrectPiecesQuiz } from './FindCorrectPiecesQuiz';
import { MemoryCheckQuiz } from './MemoryCheckQuiz';
import { MysteryBoxQuiz } from './MysteryBoxQuiz';
import { ShuffleBoxQuiz } from './ShuffleBoxQuiz';
import { ShuffleDoorQuiz } from './ShuffleDoorQuiz';
import { SpotDifferencesQuiz } from './SpotDifferencesQuiz';
import { SpotImposterQuiz } from './SpotImposterQuiz';
import { ZoomInMysteryQuiz } from './ZoomInMysteryQuiz';

interface BonusQuizSceneProps {
  quiz: BonusQuizItem;
  enableStandaloneMusic?: boolean;
  musicSeed?: number;
}

export const BonusQuizScene: React.FC<BonusQuizSceneProps> = ({
  quiz,
  enableStandaloneMusic = true,
  musicSeed,
}) => {
  let content: React.ReactNode;
  switch (quiz.bonusType) {
    case 'correct_shadow':
      content = <CorrectShadowQuiz quiz={quiz} />;
      break;
    case 'shuffle_box':
      content = <ShuffleBoxQuiz quiz={quiz} />;
      break;
    case 'shuffle_door':
      content = <ShuffleDoorQuiz quiz={quiz} />;
      break;
    case 'emoji_math':
      content = <EmojiMathQuiz quiz={quiz} />;
      break;
    case 'puzzle_pieces':
      content = <FindCorrectPiecesQuiz quiz={quiz} />;
      break;
    case 'spot_differences':
      content = <SpotDifferencesQuiz quiz={quiz} />;
      break;
    case 'spot_imposter':
      content = <SpotImposterQuiz quiz={quiz} />;
      break;
    case 'mystery_box':
      content = <MysteryBoxQuiz quiz={quiz} />;
      break;
    case 'memory_check':
      content = <MemoryCheckQuiz quiz={quiz} />;
      break;
    case 'zoom_in_mystery':
      content = <ZoomInMysteryQuiz quiz={quiz} />;
      break;
  }

  return (
    <>
      {enableStandaloneMusic && (
        <PandaPopAudioMixer
          quizzes={[quiz]}
          showLevelTransitions={false}
          skipQuizTransitions
          musicSeed={musicSeed ?? 20261200 + quiz.id}
          excludeTrackIds={
            quiz.voiceCuePrefix === 'EP2_Q'
              ? EPISODE_1_USED_BGM_IDS
              : quiz.voiceCuePrefix === 'EP3_Q'
              ? EPISODE_1_AND_2_USED_BGM_IDS
              : quiz.voiceCuePrefix === 'GTW1_Q'
              ? EPISODE_1_2_3_USED_BGM_IDS
              : undefined
          }
          includeOnlyTrackIds={
            quiz.voiceCuePrefix === 'EP6_Q' ? PROJECT6_NEW_BGM_IDS : undefined
          }
          episodeVoicePrefix={
            quiz.voiceCuePrefix === 'EP2_Q'
              ? 'EP2_'
              : quiz.voiceCuePrefix === 'EP3_Q'
              ? 'EP3_'
              : quiz.voiceCuePrefix === 'GTW1_Q'
              ? 'GTW1_'
              : quiz.voiceCuePrefix === 'EP6_Q'
              ? 'EP6_'
              : ''
          }
        />
      )}
      {content}
    </>
  );
};
