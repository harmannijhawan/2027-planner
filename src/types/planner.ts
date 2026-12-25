export type ThemeId = 'cream' | 'sakura' | 'lavender' | 'sage' | 'butter';
export type FontPairId = 'fraunces-dm' | 'cormorant-jakarta' | 'jakarta-dm';
export type CoverId = 'linen' | 'sakura' | 'meadow' | 'lavender' | 'midnight';
export type WeekStart = 'monday' | 'sunday';
export type MoodId = 'radiant' | 'calm' | 'cozy' | 'focused' | 'tired' | 'grateful';

export type NavSection =
  | 'home'
  | 'year'
  | 'calendar'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'goals'
  | 'habits'
  | 'notes'
  | 'journal'
  | 'stickers'
  | 'assistant'
  | 'settings';

export type PageBackground = 'plain' | 'dots' | 'lined' | 'grid';

export interface TimeBlock {
  id: string;
  hour: number; // 6..22
  title: string;
  color: string;
  done: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  done: boolean;
  priority: 'high' | 'medium' | 'low';
  category?: string;
}

export interface DailyEntry {
  dateKey: string; // YYYY-MM-DD
  focus: string;
  priorities: TaskItem[];
  tasks: TaskItem[];
  timeBlocks: TimeBlock[];
  dailyGoal: string;
  mood: MoodId | null;
  gratitude: [string, string, string];
  notes: string;
  journalText: string;
  background: PageBackground;
}

export interface WeeklyEntry {
  weekStartKey: string; // YYYY-MM-DD
  focus: string;
  priorities: TaskItem[];
  checklist: TaskItem[];
  reflection: string;
}

export interface MonthlyEntry {
  monthKey: string; // YYYY-MM
  focus: string;
  goals: TaskItem[];
  tasks: TaskItem[];
  reflection: string;
}

export interface ImportantDate {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string;
  category: 'birthday' | 'anniversary' | 'event' | 'deadline' | 'reminder';
  notes?: string;
}

export interface Habit {
  id: string;
  name: string;
  color: string;
  targetPerWeek: number;
  completions: Record<string, boolean>; // dateKey -> true
  createdAt: string;
}

export type GoalCategory =
  | 'yearly'
  | 'personal'
  | 'academic'
  | 'career'
  | 'travel'
  | 'bucket';

export interface GoalItem {
  id: string;
  title: string;
  category: GoalCategory;
  progress: number; // 0..100
  done: boolean;
  dueDate?: string;
  notes?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  category: string;
  content: string;
  dateKey: string;
  pinned: boolean;
  updatedAt: string;
}

export type StickerCategory =
  | 'Flowers'
  | 'Stars'
  | 'Hearts'
  | 'Bows'
  | 'Food'
  | 'Study'
  | 'Travel'
  | 'Nature'
  | 'Cute Objects';

export interface PlacedSticker {
  id: string;
  stickerId: string;
  surface: string; // e.g. "scrapbook" or "daily:2027-01-01"
  x: number; // percentage 0..92
  y: number; // percentage 0..88
  scale: number;
  rotation: number;
}

export interface PlannerSettings {
  plannerTitle: string;
  ownerName: string;
  themeId: ThemeId;
  fontPair: FontPairId;
  coverId: CoverId;
  weekStart: WeekStart;
  animationsEnabled: boolean;
  decorationsEnabled: boolean;
  ambientSound: boolean;
  dashboardWidgets: {
    quote: boolean;
    mood: boolean;
    tasks: boolean;
    habits: boolean;
    events: boolean;
    yearProgress: boolean;
  };
}

export interface PlannerData {
  daily: Record<string, DailyEntry>;
  weekly: Record<string, WeeklyEntry>;
  monthly: Record<string, MonthlyEntry>;
  events: ImportantDate[];
  habits: Habit[];
  goals: GoalItem[];
  notes: NoteItem[];
  placedStickers: PlacedSticker[];
  settings: PlannerSettings;
  updatedAt: string;
}

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  provider: 'google' | 'password';
}
