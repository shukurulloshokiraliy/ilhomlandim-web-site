import { PRESETS, type Look } from '../look';
import { CATALOG, SLOT_NAMES, type OutfitId, type Slot } from '../scene/catalog';
import { PALETTES, PALETTE_IDS } from '../scene/palettes';
import { OUTFIT_ICONS } from './outfitIcons';

export interface WardrobeCallbacks {
  getLook(): Look;
  setLook(next: Look): void;
  play(action: 'wave' | 'jump' | 'spin'): void;
}

const SLOTS: Slot[] = ['head', 'face', 'neck'];

/** Garderob paneli: to'plamlar, kiyim turlari, kiyim kartalari, ranglar va harakatlar. */
export function mountWardrobe(root: HTMLElement, cb: WardrobeCallbacks): { sync(): void } {
  const $ = <T extends HTMLElement>(sel: string) => {
    const el = root.querySelector<T>(sel);
    if (!el) throw new Error(`Garderob: ${sel} topilmadi`);
    return el;
  };
  const tabsEl = $('[data-tabs]');
  const gridEl = $('[data-outfits]');
  const swEl = $('[data-swatches]');
  const preEl = $('[data-presets]');
  let slot: Slot = 'head';

  // --- tablar (WAI-ARIA tablist, o'q tugmalari bilan)
  tabsEl.innerHTML = SLOTS.map(
    (s) => `<button class="tab" role="tab" type="button" id="tab-${s}" data-slot="${s}" aria-controls="outfits-grid">${SLOT_NAMES[s]}</button>`,
  ).join('');
  gridEl.id = 'outfits-grid';
  gridEl.setAttribute('role', 'tabpanel');

  tabsEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-slot]');
    if (b) selectTab(b.dataset.slot as Slot, true);
  });
  tabsEl.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = SLOTS.indexOf(slot);
    const next = SLOTS[(i + (e.key === 'ArrowRight' ? 1 : SLOTS.length - 1)) % SLOTS.length]!;
    selectTab(next, true);
    tabsEl.querySelector<HTMLButtonElement>(`[data-slot="${next}"]`)?.focus();
  });

  function selectTab(s: Slot, animate: boolean): void {
    slot = s;
    for (const b of tabsEl.querySelectorAll<HTMLButtonElement>('[data-slot]')) {
      const on = b.dataset.slot === s;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    }
    gridEl.setAttribute('aria-labelledby', `tab-${s}`);
    renderGrid(animate);
  }

  function renderGrid(animate: boolean): void {
    const look = cb.getLook();
    const items = CATALOG.filter((o) => o.slot === slot);
    gridEl.innerHTML = items
      .map(
        (o, i) => `<button class="outfit" type="button" data-outfit="${o.id}" aria-pressed="${look[slot] === o.id}" style="--i:${animate ? i : 0}${animate ? '' : ';animation:none'}">
          ${OUTFIT_ICONS[o.id]}<b>${o.name}</b><small>${o.note}</small></button>`,
      )
      .join('');
  }

  gridEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-outfit]');
    if (!b) return;
    const id = b.dataset.outfit as OutfitId;
    const look = cb.getLook();
    cb.setLook({ ...look, [slot]: look[slot] === id ? null : id });
  });

  // --- ranglar (radiogroup)
  swEl.innerHTML = PALETTE_IDS.map((id) => {
    const p = PALETTES[id];
    return `<button class="swatch" type="button" role="radio" data-pal="${id}" title="${p.name}" aria-label="${p.name}" style="--sw:radial-gradient(circle at 35% 30%, ${p.fur[0]}, ${p.fur[1]} 55%, ${p.fur[2]})"></button>`;
  }).join('');
  swEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-pal]');
    if (b) cb.setLook({ ...cb.getLook(), palette: b.dataset.pal as Look['palette'] });
  });

  // --- tayyor to'plamlar
  preEl.innerHTML = PRESETS.map((p) => `<button class="chip" type="button" data-preset="${p.id}">${p.name}</button>`).join('');
  preEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-preset]');
    const p = PRESETS.find((x) => x.id === b?.dataset.preset);
    if (!p) return;
    const cur = cb.getLook();
    cb.setLook({ palette: p.look.palette ?? cur.palette, head: p.look.head, face: p.look.face, neck: p.look.neck });
    cb.play('jump');
  });

  // --- harakatlar
  root.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((b) =>
    b.addEventListener('click', () => cb.play(b.dataset.action as 'wave' | 'jump' | 'spin')),
  );
  root.querySelector('[data-random]')?.addEventListener('click', () => {
    const pick = (s: Slot) => {
      const list = CATALOG.filter((o) => o.slot === s);
      return Math.random() < 0.25 ? null : list[Math.floor(Math.random() * list.length)]!.id;
    };
    cb.setLook({
      palette: PALETTE_IDS[Math.floor(Math.random() * PALETTE_IDS.length)]!,
      head: pick('head'),
      face: pick('face'),
      neck: pick('neck'),
    });
  });
  root.querySelector('[data-clear]')?.addEventListener('click', () =>
    cb.setLook({ ...cb.getLook(), head: null, face: null, neck: null }),
  );

  function sync(): void {
    const look = cb.getLook();
    for (const b of gridEl.querySelectorAll<HTMLButtonElement>('[data-outfit]'))
      b.setAttribute('aria-pressed', String(look[slot] === b.dataset.outfit));
    for (const b of swEl.querySelectorAll<HTMLButtonElement>('[data-pal]')) {
      const on = b.dataset.pal === look.palette;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    }
    for (const b of preEl.querySelectorAll<HTMLButtonElement>('[data-preset]')) {
      const p = PRESETS.find((x) => x.id === b.dataset.preset)!;
      const on = p.look.head === look.head && p.look.face === look.face && p.look.neck === look.neck;
      b.setAttribute('aria-pressed', String(on));
    }
  }

  selectTab('head', false);
  sync();
  return { sync };
}
