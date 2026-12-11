import { isOutfitId, OUTFIT_BY_ID, SLOTS, type OutfitId, type Slot } from './scene/catalog';
import { isPaletteId, type PaletteId } from './scene/palettes';

/** Stage bilan bir xil shakl, lekin three.js'ni yuklamasdan ishlatish uchun shu yerda. */
export type Look = { palette: PaletteId } & Record<Slot, OutfitId | null>;

const KEY = 'ilhomlandim.look.v2';

export const isWinter = (d = new Date()) => [11, 0, 1].includes(d.getMonth());
export const isNewYear = (d = new Date()) => (d.getMonth() === 11 && d.getDate() >= 10) || (d.getMonth() === 0 && d.getDate() <= 10);

export const EMPTY: Record<Slot, null> = { head: null, face: null, neck: null, feet: null, back: null };

export interface Preset {
  id: string;
  name: string;
  note: string;
  look: Partial<Look>;
}

export const PRESETS: readonly Preset[] = [
  { id: 'yangiyil', name: 'Yangi yil', note: 'Qishki bayram', look: { head: 'santa', neck: 'scarf', feet: 'boots', palette: 'musaffo' } },
  { id: 'street', name: 'Streetwear', note: 'Trend', look: { head: 'bucket', neck: 'chain', feet: 'retro', palette: 'yalpiz' } },
  { id: 'milliy', name: 'Milliy', note: 'O’zbekona', look: { head: 'doppi', palette: 'shafaq' } },
  { id: 'dj', name: 'DJ', note: 'Tungi klub', look: { head: 'headphones', face: 'shades', feet: 'sneakers', palette: 'tun' } },
  { id: 'kelajak', name: 'Kelajak', note: 'Texno', look: { face: 'visor', back: 'wings', feet: 'sneakers', palette: 'lavanda' } },
  { id: 'malika', name: 'Malika', note: 'Nafis', look: { head: 'crown', neck: 'bowtie', back: 'wings', palette: 'lavanda' } },
  { id: 'talaba', name: 'Talaba', note: 'Darsga', look: { head: 'cap', face: 'glasses', back: 'backpack', feet: 'sneakers', palette: 'musaffo' } },
  { id: 'qish', name: 'Qishki sayr', note: 'Iliq', look: { head: 'beanie', neck: 'scarf', feet: 'boots', palette: 'shafaq' } },
];

export function applyPreset(cur: Look, p: Preset): Look {
  return { ...cur, ...EMPTY, ...p.look, palette: p.look.palette ?? cur.palette };
}

export function defaultLook(): Look {
  const base: Look = { palette: 'musaffo', ...EMPTY };
  return isNewYear() ? applyPreset(base, PRESETS[0]!) : base;
}

export function loadLook(): Look {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultLook();
    const v = JSON.parse(raw) as Record<string, unknown>;
    const look: Look = { palette: isPaletteId(v.palette) ? v.palette : 'musaffo', ...EMPTY };
    for (const s of SLOTS) {
      const id = v[s];
      look[s] = isOutfitId(id) && OUTFIT_BY_ID.get(id)?.slot === s ? id : null;
    }
    return look;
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
