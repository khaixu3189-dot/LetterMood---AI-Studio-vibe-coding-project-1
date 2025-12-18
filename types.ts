
export enum TemplateType {
  DIARY = 'diary',
  LETTER = 'letter',
  GREETING = 'greeting'
}

export type LanguageScope = 'zh' | 'en' | 'bilingual';

export interface HandwritingProfile {
  id: string;
  name: string;
  scope: LanguageScope;
  tags: string[];
  glyphs: Record<string, string>; // char -> base64
  isDefault: boolean;
  createdAt: number;
  updatedAt: number;
  stats: {
    chineseCount: number;
    latinCount: number;
    fallbackUsage: number;
  };
}

export interface Project {
  id: string;
  parentId?: string; // For versioning
  version: number;
  title: string;
  content: string;
  profileId: string;
  templateType: TemplateType;
  backgroundUrl: string;
  thumbnailUrl?: string;
  stickers: Sticker[];
  createdAt: number;
  updatedAt: number;
  metadata?: {
    location?: string;
    weather?: string;
    date?: string;
  };
}

export interface Sticker {
  id: string;
  url: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface PaperStudioImage {
  id: string;
  url: string;
  isReference: boolean;
  isSticker: boolean;
}

export interface PaperVariant {
  id: string;
  url: string;
  prompt: string;
}

export type ViewState = 
  | 'onboarding' 
  | 'gallery' 
  | 'profiles' 
  | 'profile-detail'
  | 'create' 
  | 'paper-studio' 
  | 'preview' 
  | 'export';

export interface AppState {
  currentView: ViewState;
  activeProjectId?: string;
  activeProfileId?: string;
}
