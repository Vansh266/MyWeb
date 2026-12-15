export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export type WeatherType = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy';

export type SeasonType = 'spring' | 'summer' | 'autumn' | 'winter';

export type DiarySectionKind =
  | 'toc'
  | 'projects'
  | 'experience'
  | 'achievements'
  | 'skills'
  | 'about'
  | 'contact';

export interface DiaryProjectItem {
  title: string;
  description: string;
  role: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export interface DiaryListEntry {
  title: string;
  organization?: string;
  period?: string;
  description: string;
}

export interface DiaryPage {
  id: string;
  kind: DiarySectionKind;
  numberLabel?: string;
  title: string;
  subtitle?: string;
  summary: string;
  projects?: DiaryProjectItem[];
  entries?: DiaryListEntry[];
  skillGroups?: Array<{ category: string; items: string[] }>;
  highlights?: string[];
  contacts?: Array<{ label: string; value: string; href: string }>;
}

export type DeskItemType = 'lamp' | 'clock' | 'papers' | 'custom';

export interface DeskItemConfig {
  id: string;
  type: DeskItemType;
  label: string;
  description: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  compact?: { position: [number, number, number]; scale: number };
  enabled: boolean;
  interactive?: boolean;
  modelPath?: string;
  details?: {
    title: string;
    items: string[];
    note?: string;
  };
}

export interface EnvironmentPalette {
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  sunColor: string;
  sunIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  windowGlow: string;
  isDarkTheme: boolean;
}
