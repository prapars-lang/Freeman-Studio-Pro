export type ProjectType = 'MUSIC_VIDEO' | 'VIRAL_OBJECT';

export interface ProjectRequest {
  type: ProjectType;
  sceneCount: number;
  
  // Music Video Specific
  theme?: string;
  musicStyle?: string;
  ageGroup?: string;
  language?: string;

  // Viral Object Specific
  objectName?: string;
  topic?: string;
  viralMode?: string;
}

export interface LyricSection {
  id: string;
  section: string; // Verse/Chorus OR Hook/Problem/Solution
  text: string;
  audioUrl?: string; // For TTS preview
  isLoadingAudio?: boolean;
}

export interface ProductionData {
  title: string;
  tempo: string; // BPM or Pacing
  instruments: string; // Instruments or Sound Effects
  vocalTone: string;
  sunoPrompt: string; // Music prompt or Bgm prompt
  key: string;
}

export interface CharacterProfile {
  name: string;
  personality: string;
  voiceTone: string;
  mood: string;
}

export interface Scene {
  number: number;
  description: string;
  visualPrompt: string;
  videoPrompt?: string; // Specific prompt for Veo
  imageUrl?: string;
  videoUrl?: string;
  isGeneratingImage?: boolean;
  isGeneratingVideo?: boolean;
}

export interface MarketingData {
  youtubeTitle: string;
  description: string;
  tags: string[];
  socialCaption: string;
}

export interface ProjectPlan {
  type: ProjectType;
  production: ProductionData;
  character?: CharacterProfile; // Optional, for Viral mode
  lyrics: LyricSection[]; // Shared structure for Lyrics / Script
  storyboard: Scene[];
  marketing: MarketingData;
}

export interface StyleOption {
  id: string;
  label: string;
}

export interface ViralModeOption {
  id: string;
  label: string;
  emoji: string;
  description: string;
}
