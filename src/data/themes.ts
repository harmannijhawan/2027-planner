import type { CoverId, FontPairId, MoodId, ThemeId } from '../types/planner';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  description: string;
  swatches: [string, string, string, string];
}

export const THEMES: ThemeMeta[] = [
  {
    id: 'cream',
    name: 'Cream Atelier',
    description: 'Warm linen paper with soft rose-clay ink.',
    swatches: ['#faf6f0', '#f4ede3', '#b86f68', '#2c2420'],
  },
  {
    id: 'sakura',
    name: 'Blush Sakura',
    description: 'Delicate cherry blossom tint with petal accents.',
    swatches: ['#fbf5f6', '#f6eaed', '#c36b7f', '#352328'],
  },
  {
    id: 'lavender',
    name: 'Lavender Dusk',
    description: 'Quiet wisteria paper for calm evening journaling.',
    swatches: ['#f6f5fa', '#eeebf5', '#7b6aa8', '#272335'],
  },
  {
    id: 'sage',
    name: 'Sage Botanical',
    description: 'Soft eucalyptus wash inspired by pressed leaves.',
    swatches: ['#f4f7f3', '#e8efe7', '#5e8468', '#212d24'],
  },
  {
    id: 'butter',
    name: 'Butter Morning',
    description: 'Sunlight ivory paper with warm honey accents.',
    swatches: ['#fbf8ef', '#f4eedc', '#b58c3f', '#30291c'],
  },
];

export interface FontPairMeta {
  id: FontPairId;
  name: string;
  sample: string;
}

export const FONT_PAIRS: FontPairMeta[] = [
  { id: 'fraunces-dm', name: 'Fraunces + DM Sans', sample: 'Soft Editorial' },
  { id: 'cormorant-jakarta', name: 'Cormorant + Jakarta', sample: 'Classic Stationery' },
  { id: 'jakarta-dm', name: 'Jakarta + DM Sans', sample: 'Modern Minimal' },
];

export interface CoverMeta {
  id: CoverId;
  name: string;
  subtitle: string;
  imageUrl?: string;
  gradient: string;
  inkColor: string;
}

export const COVERS: CoverMeta[] = [
  {
    id: 'linen',
    name: 'Linen Chamomile',
    subtitle: 'Woven cream linen with pressed chamomile & blush ribbon',
    imageUrl: '/src/assets/images/cover_linen_botanical_1798188274551.jpg',
    gradient: 'linear-gradient(145deg, #f3ece2 0%, #e7ddd0 100%)',
    inkColor: '#3b3029',
  },
  {
    id: 'sakura',
    name: 'Sakura Washi',
    subtitle: 'Hand-painted cherry blossoms on pale cotton washi',
    imageUrl: '/src/assets/images/cover_sakura_watercolor_1798188273903.jpg',
    gradient: 'linear-gradient(145deg, #f9e8ec 0%, #ebe3f2 100%)',
    inkColor: '#4a3139',
  },
  {
    id: 'meadow',
    name: 'Sage Meadow',
    subtitle: 'Eucalyptus stems and wild chamomile under baby blue',
    imageUrl: '/src/assets/images/cover_sage_meadow_1798188272994.jpg',
    gradient: 'linear-gradient(145deg, #e7f0e6 0%, #dfecf4 100%)',
    inkColor: '#2c3d30',
  },
  {
    id: 'lavender',
    name: 'Wisteria Mist',
    subtitle: 'Soft matte lilac bookcloth with blind-debossed year',
    gradient: 'linear-gradient(145deg, #e6e1f2 0%, #d9d0ea 100%)',
    inkColor: '#322b45',
  },
  {
    id: 'midnight',
    name: 'Ink Evening',
    subtitle: 'Quiet charcoal slate cloth with warm foil lettering',
    gradient: 'linear-gradient(145deg, #3c373c 0%, #262228 100%)',
    inkColor: '#f4eee6',
  },
];

export interface MonthTheme {
  monthIndex: number; // 0..11
  name: string;
  shortName: string;
  season: string;
  accent: string;
  tint: string;
  border: string;
  phrase: string;
  motif: string;
}

export const MONTH_THEMES: MonthTheme[] = [
  { monthIndex: 0, name: 'January', shortName: 'Jan', season: 'Winter', accent: '#6d8ca8', tint: '#edf3f8', border: '#cfdde9', phrase: 'Fresh pages and quiet mornings.', motif: 'snowflake' },
  { monthIndex: 1, name: 'February', shortName: 'Feb', season: 'Winter', accent: '#c07482', tint: '#f9ecef', border: '#eccdd3', phrase: 'Small kindnesses kept close.', motif: 'heart' },
  { monthIndex: 2, name: 'March', shortName: 'Mar', season: 'Spring', accent: '#6c9174', tint: '#edf4ee', border: '#cfe0d2', phrase: 'Soft buds and lighter evenings.', motif: 'sprout' },
  { monthIndex: 3, name: 'April', shortName: 'Apr', season: 'Spring', accent: '#c88096', tint: '#faeff2', border: '#efd3db', phrase: 'Petals drifting past the window.', motif: 'blossom' },
  { monthIndex: 4, name: 'May', shortName: 'May', season: 'Spring', accent: '#809b63', tint: '#f1f5eb', border: '#d8e4c8', phrase: 'Warm tea and open notebooks.', motif: 'leaf' },
  { monthIndex: 5, name: 'June', shortName: 'Jun', season: 'Summer', accent: '#c19645', tint: '#f9f3e4', border: '#e9dbb8', phrase: 'Long golden light until dusk.', motif: 'sun' },
  { monthIndex: 6, name: 'July', shortName: 'Jul', season: 'Summer', accent: '#6999b5', tint: '#ebf3f7', border: '#cbe0eb', phrase: 'Breeze, iced drinks, slow afternoons.', motif: 'wave' },
  { monthIndex: 7, name: 'August', shortName: 'Aug', season: 'Summer', accent: '#c48358', tint: '#f8efe8', border: '#ebd3c2', phrase: 'Peaches, fireflies, and late chapters.', motif: 'peach' },
  { monthIndex: 8, name: 'September', shortName: 'Sep', season: 'Autumn', accent: '#8c7a62', tint: '#f4f0ea', border: '#dfd5c8', phrase: 'Crisp pencils and steady routines.', motif: 'acorn' },
  { monthIndex: 9, name: 'October', shortName: 'Oct', season: 'Autumn', accent: '#b76e54', tint: '#f8ede9', border: '#e7cbc1', phrase: 'Amber leaves pressed inside pages.', motif: 'maple' },
  { monthIndex: 10, name: 'November', shortName: 'Nov', season: 'Autumn', accent: '#836f9c', tint: '#f1edf6', border: '#dad0e7', phrase: 'Candlelight and gratitude lists.', motif: 'moon' },
  { monthIndex: 11, name: 'December', shortName: 'Dec', season: 'Winter', accent: '#6e7f98', tint: '#eef1f6', border: '#d1d8e5', phrase: 'Wrapping the year in soft ribbons.', motif: 'ribbon' },
];

export const MOODS: Array<{ id: MoodId; label: string; color: string; bg: string; note: string }> = [
  { id: 'radiant', label: 'Radiant', color: '#b5882f', bg: '#fbf3dd', note: 'Bright & energized' },
  { id: 'calm', label: 'Calm', color: '#5b8167', bg: '#e8f1eb', note: 'Steady & peaceful' },
  { id: 'cozy', label: 'Cozy', color: '#b87663', bg: '#f7ebe6', note: 'Warm & gentle' },
  { id: 'focused', label: 'Focused', color: '#5f7c9d', bg: '#e9eff5', note: 'Clear & creative' },
  { id: 'grateful', label: 'Grateful', color: '#b86c82', bg: '#f8e9ee', note: 'Full heart today' },
  { id: 'tired', label: 'Resting', color: '#7e6f9e', bg: '#efecf6', note: 'Taking it slow' },
];

export const DAILY_QUOTES: string[] = [
  'Small quiet routines build the loveliest years.',
  'Leave wide margins in your days for wonder to rest.',
  'Progress is rarely loud; it looks like showing up gently.',
  'Collect ordinary moments like pressed flowers.',
  'A calm plan is kinder than a crowded one.',
  'Every unfinished page is just room for tomorrow.',
  'Notice three soft things before the sun goes down.',
  'Your pace is allowed to feel like yours.',
  'Write it down so your mind can take a breath.',
  'Good days grow from tiny honest promises kept.',
  'Rest is a real appointment on the calendar.',
  'Let this season be simple, warm, and unhurried.',
];

export const POSITIVE_MESSAGES: string[] = [
  'You are doing better than you think you are.',
  'Take a sip of water and unclench your shoulders.',
  'One little checkmark at a time still moves mountains.',
  'Today does not need to be perfect to be lovely.',
  'Something unexpectedly sweet is ahead of you.',
  'Your effort counts even on the quiet days.',
];

export function getQuoteForDate(dateKey: string): string {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return DAILY_QUOTES[hash % DAILY_QUOTES.length];
}
