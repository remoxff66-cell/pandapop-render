import voiceCuesRaw from './voiceoverCues.json';

export interface VoiceCueInfo {
  file: string;
  durationSec: number;
  durationFrames: number;
}

export const VOICEOVER_CUES = voiceCuesRaw as Record<string, VoiceCueInfo>;

export function getVoiceCue(id: string): VoiceCueInfo | undefined {
  return VOICEOVER_CUES[id];
}
