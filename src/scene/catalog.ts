/** Kiyimlar ro'yxati — three.js'siz (UI darhol yuklanishi uchun). 3D qismi outfits.ts'da. */
export type Slot = 'head' | 'face' | 'neck' | 'feet' | 'back';

export type OutfitId =
  | 'santa'
  | 'doppi'
  | 'beanie'
  | 'bucket'
  | 'cap'
  | 'crown'
  | 'headphones'
  | 'bow'
  | 'glasses'
  | 'shades'
  | 'visor'
  | 'scarf'
  | 'chain'
  | 'bowtie'
  | 'sneakers'
  | 'retro'
  | 'boots'
  | 'backpack'
  | 'wings';

export interface OutfitMeta {
  readonly id: OutfitId;
  readonly slot: Slot;
  readonly name: string;
  readonly note: string;
  /** Trend belgisi (kartada "Trend" yorlig'i). */
  readonly trend?: boolean;
  /** Bosh kiyimi antennani yopsa — antenna yashiriladi. */
  readonly hidesAntenna?: boolean;
}

export const SLOTS: readonly Slot[] = ['head', 'face', 'neck', 'feet', 'back'];

export const SLOT_NAMES: Readonly<Record<Slot, string>> = {
  head: 'Bosh kiyim',
  face: 'Ko’zoynak',
  neck: 'Bo’yin',
  feet: 'Oyoq kiyim',
  back: 'Orqa',
};

export const CATALOG: readonly OutfitMeta[] = [
  { id: 'santa', slot: 'head', name: 'Qorbobo qalpog’i', note: 'Yangi yil', hidesAntenna: true },
  { id: 'beanie', slot: 'head', name: 'Beanie', note: 'To’qima', trend: true, hidesAntenna: true },
  { id: 'bucket', slot: 'head', name: 'Panama', note: 'Bucket hat', trend: true, hidesAntenna: true },
  { id: 'doppi', slot: 'head', name: 'Chust do’ppi', note: 'Milliy', hidesAntenna: true },
  { id: 'cap', slot: 'head', name: 'Kepka', note: 'Ko’cha uslubi', hidesAntenna: true },
  { id: 'crown', slot: 'head', name: 'Toj', note: 'Malika', hidesAntenna: true },
  { id: 'headphones', slot: 'head', name: 'Quloqchin', note: 'Musiqa' },
  { id: 'bow', slot: 'head', name: 'Bant', note: 'Nozik' },
  { id: 'glasses', slot: 'face', name: 'Ko’zoynak', note: 'Aqlli' },
  { id: 'shades', slot: 'face', name: 'Qora ko’zoynak', note: 'Yulduz' },
  { id: 'visor', slot: 'face', name: 'VR ko’zoynak', note: 'Kelajak', trend: true },
  { id: 'scarf', slot: 'neck', name: 'Qishki sharf', note: 'Iliq' },
  { id: 'chain', slot: 'neck', name: 'Oltin zanjir', note: 'Hip-hop', trend: true },
  { id: 'bowtie', slot: 'neck', name: 'Kapalak', note: 'Rasmiy' },
  { id: 'sneakers', slot: 'feet', name: 'Oq krossovka', note: 'Klassika', trend: true },
  { id: 'retro', slot: 'feet', name: 'Retro krossovka', note: '90-yillar', trend: true },
  { id: 'boots', slot: 'feet', name: 'Qishki etik', note: 'Issiq' },
  { id: 'backpack', slot: 'back', name: 'Ryukzak', note: 'Talaba' },
  { id: 'wings', slot: 'back', name: 'Qanotlar', note: 'Farishta', trend: true },
];

export const OUTFIT_BY_ID: ReadonlyMap<OutfitId, OutfitMeta> = new Map(CATALOG.map((o) => [o.id, o]));

export function isOutfitId(v: unknown): v is OutfitId {
  return typeof v === 'string' && OUTFIT_BY_ID.has(v as OutfitId);
}
