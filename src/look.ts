import { isOutfitId, OUTFIT_BY_ID, type OutfitId, type Slot } from './scene/catalog';
import { isPaletteId, type PaletteId } from './scene/palettes';

/** Stage bilan bir xil shakl, lekin three.js'ni yuklamasdan ishlatish uchun shu yerda. */
export interface Look {
  palette: PaletteId;
  head: OutfitId | null;
  face: OutfitId | null;
  neck: OutfitId | null;
}

const KEY = 'ilhomlandim.look.v1';

export const isWinter = (d = new Date()) => [11, 0, 1].includes(d.getMonth());
export const isNewYear = (d = new Date()) => (d.getMonth() === 11 && d.getDate() >= 10) || (d.getMonth() === 0 && d.getDate() <= 10);

export const PRESETS: readonly { id: string; name: string; look: Omit<Look, 'palette'> & { palette?: PaletteId } }[] = [
  { id: 'yangiyil', name: 'Yangi yil', look: { head: 'santa', face: null, neck: 'scarf' } },
  { id: 'milliy', name: 'Milliy', look: { head: 'doppi', face: null, neck: null, palette: 'shafaq' } },
  { id: 'dj', name: 'DJ', look: { head: 'headphones', face: 'shades', neck: null, palette: 'tun' } },
  { id: 'malika', name: 'Malika', look: { head: 'crown', face: null, neck: 'bowtie', palette: 'lavanda' } },
  { id: 'talaba', name: 'Talaba', look: { head: 'cap', face: 'glasses', neck: null, palette: 'yalpiz' } },
];

export function defaultLook(): Look {
  return isNewYear()
    ? { palette: 'musaffo', head: 'santa', face: null, neck: 'scarf' }
    : { palette: 'musaffo', head: null, face: null, neck: null };
}

export function loadLook(): Look {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultLook();
    const v = JSON.parse(raw) as Record<string, unknown>;
    const slot = (s: Slot): OutfitId | null => {
      const id = v[s];
      return isOutfitId(id) && OUTFIT_BY_ID.get(id)?.slot === s ? id : null;
    };
    return {
      palette: isPaletteId(v.palette) ? v.palette : 'musaffo',
      head: slot('head'),
      face: slot('face'),
      neck: slot('neck'),
    };
  } catch {
    return defaultLook();
  }
}

export function saveLook(l: Look): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(l));
  } catch {
    /* maxfiy rejimda saqlab bo'lmasligi mumkin — muammo emas */
  }
}
