/** Kiyimlar ro'yxati — three.js'siz (UI darhol yuklanishi uchun). 3D qismi outfits.ts'da. */
export type Slot = 'head' | 'face' | 'neck';

export type OutfitId =
  | 'santa'
  | 'doppi'
  | 'crown'
  | 'cap'
  | 'headphones'
  | 'bow'
  | 'glasses'
  | 'shades'
  | 'scarf'
  | 'bowtie';

export interface OutfitMeta {
  readonly id: OutfitId;
  readonly slot: Slot;
  readonly name: string;
  readonly note: string;
  /** Bosh kiyimi antennani yopsa — antenna yashiriladi. */
  readonly hidesAntenna?: boolean;
}

export const SLOT_NAMES: Readonly<Record<Slot, string>> = {
  head: 'Bosh',
  face: 'Yuz',
  neck: 'Bo’yin',
};

export const CATALOG: readonly OutfitMeta[] = [
  { id: 'santa', slot: 'head', name: 'Qorbobo qalpog’i', note: 'Yangi yil', hidesAntenna: true },
  { id: 'doppi', slot: 'head', name: 'Chust do’ppi', note: 'Milliy', hidesAntenna: true },
  { id: 'crown', slot: 'head', name: 'Toj', note: 'Malika', hidesAntenna: true },
  { id: 'cap', slot: 'head', name: 'Kepka', note: 'Ko’cha', hidesAntenna: true },
  { id: 'headphones', slot: 'head', name: 'Quloqchin', note: 'Musiqa' },
  { id: 'bow', slot: 'head', name: 'Bant', note: 'Nozik' },
  { id: 'glasses', slot: 'face', name: 'Ko’zoynak', note: 'Aqlli' },
  { id: 'shades', slot: 'face', name: 'Qora ko’zoynak', note: 'Yulduz' },
  { id: 'scarf', slot: 'neck', name: 'Qishki sharf', note: 'Iliq' },
  { id: 'bowtie', slot: 'neck', name: 'Kapalak', note: 'Rasmiy' },
];

export const OUTFIT_BY_ID: ReadonlyMap<OutfitId, OutfitMeta> = new Map(CATALOG.map((o) => [o.id, o]));

export function isOutfitId(v: unknown): v is OutfitId {
  return typeof v === 'string' && OUTFIT_BY_ID.has(v as OutfitId);
}
