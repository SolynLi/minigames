export type Gesture = 'pinch' | 'open' | 'none';

export interface Point {
  x: number;
  y: number;
}

export interface SeedData {
  id: string;
  x: number;
  y: number;
  color: string;
  isLanded: boolean;
}

export interface FlowerData {
  id: string;
  x: number;
  y: number;
  color: string;
  petalColor: string;
  stage: 'sprout' | 'stem' | 'bloom';
  stemHeight: number;
  variation: number;
}

export const COLORS = {
  cyan: '#00BCD4',
  deepCyan: '#009fb6',
  darkTeal: '#005e74',
  pink: '#FF4081',
  lightPink: '#FCE4EC',
  softBlush: '#f2dae2',
  dustyRose: '#c9b2ba',
  lavenderWhite: '#ffe4ff',
  darkNeutral: '#0e0e0e',
  gray: '#757575',
};

export const FLOWER_COLORS = [
  { main: '#FF4081', petals: '#FCE4EC' }, // Pink Daisy
  { main: '#00BCD4', petals: '#E0F7FA' }, // Cyan Daisy
  { main: '#FFEB3B', petals: '#FFFDE7' }, // Yellow Daisy
  { main: '#9C27B0', petals: '#F3E5F5' }, // Purple Daisy
  { main: '#FF9800', petals: '#FFF3E0' }, // Orange Daisy
  { main: '#E91E63', petals: '#F8BBD0' }, // Rose Daisy
];
