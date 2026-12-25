import type { StickerCategory } from '../types/planner';

export interface StickerDef {
  id: string;
  label: string;
  category: StickerCategory;
  accent: string;
  bg: string;
}

export const STICKER_CATEGORIES: StickerCategory[] = [
  'Flowers',
  'Stars',
  'Hearts',
  'Bows',
  'Food',
  'Study',
  'Travel',
  'Nature',
  'Cute Objects',
];

export const STICKERS: StickerDef[] = [
  // Flowers
  { id: 'fl-daisy', label: 'Chamomile', category: 'Flowers', accent: '#c9a23b', bg: '#fffdf7' },
  { id: 'fl-sakura', label: 'Sakura Bloom', category: 'Flowers', accent: '#d8899f', bg: '#fff7f9' },
  { id: 'fl-tulip', label: 'Soft Tulip', category: 'Flowers', accent: '#c96f7b', bg: '#fdf5f6' },
  // Stars
  { id: 'st-gold', label: 'Gold Star', category: 'Stars', accent: '#c89b3c', bg: '#fffaf0' },
  { id: 'st-twinkle', label: 'Four-Point', category: 'Stars', accent: '#7e6fa8', bg: '#f7f5fc' },
  { id: 'st-moon', label: 'Crescent', category: 'Stars', accent: '#6b86a8', bg: '#f2f6fb' },
  // Hearts
  { id: 'ht-blush', label: 'Blush Heart', category: 'Hearts', accent: '#cc7486', bg: '#fff5f7' },
  { id: 'ht-outline', label: 'Ink Heart', category: 'Hearts', accent: '#8e625b', bg: '#fcf8f6' },
  { id: 'ht-double', label: 'Paired Hearts', category: 'Hearts', accent: '#b76b8c', bg: '#fbf3f7' },
  // Bows
  { id: 'bw-silk', label: 'Silk Ribbon', category: 'Bows', accent: '#cf8c98', bg: '#fff7f8' },
  { id: 'bw-sage', label: 'Sage Bow', category: 'Bows', accent: '#698c6f', bg: '#f4f8f5' },
  { id: 'bw-sky', label: 'Blue Bow', category: 'Bows', accent: '#6d94b3', bg: '#f2f7fb' },
  // Food
  { id: 'fd-matcha', label: 'Matcha Cup', category: 'Food', accent: '#6e9368', bg: '#f4f8f3' },
  { id: 'fd-croissant', label: 'Croissant', category: 'Food', accent: '#c28b52', bg: '#fcf6ef' },
  { id: 'fd-berry', label: 'Strawberry', category: 'Food', accent: '#c9626a', bg: '#fef4f5' },
  // Study
  { id: 'sd-book', label: 'Open Book', category: 'Study', accent: '#6e849c', bg: '#f3f6fa' },
  { id: 'sd-pencil', label: 'Fountain Pen', category: 'Study', accent: '#9d7c54', bg: '#faf6f0' },
  { id: 'sd-clip', label: 'Brass Clip', category: 'Study', accent: '#b58d3d', bg: '#fbf8f0' },
  // Travel
  { id: 'tr-stamp', label: 'Air Mail', category: 'Travel', accent: '#698aa3', bg: '#f2f6fa' },
  { id: 'tr-compass', label: 'Little Compass', category: 'Travel', accent: '#9c7356', bg: '#faf4ef' },
  { id: 'tr-ticket', label: 'Train Ticket', category: 'Travel', accent: '#83739c', bg: '#f6f3fa' },
  // Nature
  { id: 'nt-cloud', label: 'Day Cloud', category: 'Nature', accent: '#7ba0ba', bg: '#f3f8fc' },
  { id: 'nt-leaf', label: 'Pressed Leaf', category: 'Nature', accent: '#648a6b', bg: '#f3f7f4' },
  { id: 'nt-sun', label: 'Morning Sun', category: 'Nature', accent: '#cfa042', bg: '#fdf9ee' },
  // Cute Objects
  { id: 'ob-wax', label: 'Wax Seal', category: 'Cute Objects', accent: '#b9696b', bg: '#fbf3f3' },
  { id: 'ob-candle', label: 'Taper Candle', category: 'Cute Objects', accent: '#c48f5a', bg: '#fcf6ef' },
  { id: 'ob-envelope', label: 'Love Note', category: 'Cute Objects', accent: '#c98895', bg: '#fdf5f6' },
];

export const WASHI_TAPES = [
  { id: 'washi-blush', label: 'Blush Gingham', bg: 'repeating-linear-gradient(45deg, #f3d5dc, #f3d5dc 6px, #fae8ec 6px, #fae8ec 12px)' },
  { id: 'washi-sage', label: 'Sage Botanical', bg: 'repeating-linear-gradient(90deg, #dce8dd, #dce8dd 10px, #edf3ed 10px, #edf3ed 20px)' },
  { id: 'washi-butter', label: 'Butter Stripe', bg: 'repeating-linear-gradient(-45deg, #f6e7bf, #f6e7bf 6px, #fcf5e1 6px, #fcf5e1 12px)' },
  { id: 'washi-lavender', label: 'Wisteria Dot', bg: 'radial-gradient(#c6b9de 1.5px, #eae4f5 1.5px)' },
  { id: 'washi-sky', label: 'Baby Blue', bg: 'linear-gradient(90deg, #d7e7f2 0%, #e7f1f8 50%, #d7e7f2 100%)' },
];
