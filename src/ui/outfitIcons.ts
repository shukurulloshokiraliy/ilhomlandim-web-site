import type { OutfitId } from '../scene/catalog';

/** Garderob kartalari uchun qo'lda chizilgan kichik SVG belgilar (emoji emas). */
const S = (body: string) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;

export const OUTFIT_ICONS: Readonly<Record<OutfitId, string>> = {
  santa: S(
    '<path d="M14 44c4-16 14-28 28-30 6-1 9 4 8 10" fill="#e23b54"/><circle cx="50" cy="26" r="5" fill="#fff6ee"/><rect x="10" y="42" width="40" height="10" rx="5" fill="#fff6ee"/>',
  ),
  doppi: S(
    '<path d="M12 46V30c0-6 9-12 20-12s20 6 20 12v16z" fill="#16131b"/><path d="M26 26c5 1 6 8 2 12-2 2-5 1-5-1 3-1 3-5 1-8-1-1 0-3 2-3z" fill="#f4efe6"/><path d="M42 26c-5 1-6 8-2 12 2 2 5 1 5-1-3-1-3-5-1-8 1-1 0-3-2-3z" fill="#f4efe6"/><rect x="12" y="42" width="40" height="3" fill="#f4efe6"/>',
  ),
  crown: S(
    '<path d="M12 44l-2-22 12 10 10-16 10 16 12-10-2 22z" fill="#ffc44d"/><rect x="12" y="44" width="40" height="6" rx="2" fill="#f0a92c"/><circle cx="32" cy="34" r="3.5" fill="#ff4d7e"/><circle cx="20" cy="38" r="2.5" fill="#5ab0ff"/><circle cx="44" cy="38" r="2.5" fill="#7ce3c5"/>',
  ),
  cap: S(
    '<path d="M12 40c0-13 9-22 20-22s20 9 20 22z" fill="#3a8dde"/><path d="M30 40h26c2 0 2 4 0 5-8 2-18 2-26 0z" fill="#2c74bf"/><circle cx="32" cy="18" r="3" fill="#f0627a"/>',
  ),
  headphones: S(
    '<path d="M12 38v-6a20 20 0 0 1 40 0v6" fill="none" stroke="#211c33" stroke-width="5" stroke-linecap="round"/><rect x="7" y="34" width="12" height="18" rx="6" fill="#211c33"/><rect x="45" y="34" width="12" height="18" rx="6" fill="#211c33"/><circle cx="13" cy="43" r="3" fill="#c4b5fd"/><circle cx="51" cy="43" r="3" fill="#c4b5fd"/>',
  ),
  bow: S(
    '<path d="M32 32 12 20c-4-2-6 2-6 6v12c0 4 2 8 6 6z" fill="#ff6f91"/><path d="M32 32 52 20c4-2 6 2 6 6v12c0 4-2 8-6 6z" fill="#ff6f91"/><circle cx="32" cy="32" r="6" fill="#e8466d"/>',
  ),
  glasses: S(
    '<circle cx="20" cy="34" r="10" fill="#bfe3ff" fill-opacity=".35" stroke="#2a2340" stroke-width="3.5"/><circle cx="44" cy="34" r="10" fill="#bfe3ff" fill-opacity=".35" stroke="#2a2340" stroke-width="3.5"/><path d="M28 32q4-3 8 0" fill="none" stroke="#2a2340" stroke-width="3"/>',
  ),
  shades: S(
    '<circle cx="20" cy="34" r="10" fill="#2b1230" stroke="#ff5c8a" stroke-width="3.5"/><circle cx="44" cy="34" r="10" fill="#2b1230" stroke="#ff5c8a" stroke-width="3.5"/><path d="M28 32q4-3 8 0" fill="none" stroke="#ff5c8a" stroke-width="3"/><path d="M14 30l5-3" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>',
  ),
  scarf: S(
    '<path d="M10 24c8 6 36 6 44 0v10c-8 6-36 6-44 0z" fill="#e23b54"/><path d="M18 27v10M26 29v10M34 29v10M42 28v10" stroke="#fff4e8" stroke-width="3"/><path d="M18 34h10v20l-5 3-5-3z" fill="#e23b54"/><path d="M18 42h10M18 49h10" stroke="#fff4e8" stroke-width="3"/>',
  ),
  bowtie: S(
    '<path d="M32 32 12 20v24z" fill="#3a8dde"/><path d="M32 32 52 20v24z" fill="#3a8dde"/><circle cx="32" cy="32" r="5" fill="#2c74bf"/>',
  ),
};
