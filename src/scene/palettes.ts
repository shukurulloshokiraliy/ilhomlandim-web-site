/** Shafaq rang to'plamlari. Har biri mo'yna gradienti, chekka yorug'ligi va oyoqlar rangi. */
export interface Palette {
  readonly id: PaletteId;
  readonly name: string;
  /** Mo'yna: yorug' → o'rta → soya tomoni. */
  readonly fur: readonly [string, string, string];
  readonly rim: string;
  readonly feet: string;
  readonly antenna: string;
  readonly glow: string;
}

export type PaletteId = 'musaffo' | 'shafaq' | 'lavanda' | 'yalpiz' | 'tun';

export const PALETTES: Readonly<Record<PaletteId, Palette>> = {
  musaffo: {
    id: 'musaffo',
    name: 'Musaffo',
    fur: ['#FFF6FB', '#F7B3CF', '#86BDFF'],
    rim: '#CFE6FF',
    feet: '#3A8DDE',
    antenna: '#F0627A',
    glow: '#FFE08A',
  },
  shafaq: {
    id: 'shafaq',
    name: 'Shafaq',
    fur: ['#FFF1E6', '#FDA4AF', '#F0627A'],
    rim: '#FFD9C2',
    feet: '#E11D48',
    antenna: '#F0627A',
    glow: '#FFE08A',
  },
  lavanda: {
    id: 'lavanda',
    name: 'Lavanda',
    fur: ['#FBF5FF', '#E3B6F2', '#9FA8F8'],
    rim: '#E2DCFF',
    feet: '#6D5EF0',
    antenna: '#B07CF0',
    glow: '#F5D0FE',
  },
  yalpiz: {
    id: 'yalpiz',
    name: 'Yalpiz',
    fur: ['#F2FFFB', '#A6EBDC', '#4FC3B8'],
    rim: '#D5FFF4',
    feet: '#119A8A',
    antenna: '#2BB3A3',
    glow: '#FFF3A6',
  },
  tun: {
    id: 'tun',
    name: 'Tun',
    fur: ['#D8DEFF', '#8C95F5', '#3A3398'],
    rim: '#B9C3FF',
    feet: '#1E1B4B',
    antenna: '#6366F1',
    glow: '#C4B5FD',
  },
};

export const PALETTE_IDS = Object.keys(PALETTES) as PaletteId[];

export function isPaletteId(v: unknown): v is PaletteId {
  return typeof v === 'string' && v in PALETTES;
}
