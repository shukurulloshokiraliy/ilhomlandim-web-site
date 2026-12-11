import { createIcons, Glasses, Footprints, Crown, Shirt, Backpack } from 'lucide';
import type { EmblaCarouselType } from 'embla-carousel';
import { applyPreset, EMPTY, PRESETS, type Look } from '../look';
import { CATALOG, SLOT_NAMES, SLOTS, type OutfitId, type Slot } from '../scene/catalog';
import { PALETTES, PALETTE_IDS } from '../scene/palettes';
import { OUTFIT_ICONS } from './outfitIcons';
import { slider } from './slider';

export interface WardrobeCallbacks {
  getLook(): Look;
  setLook(next: Look): void;
  play(action: 'wave' | 'jump' | 'spin'): void;
}

const SLOT_ICON: Record<Slot, string> = {
  head: 'crown',
  face: 'glasses',
  neck: 'shirt',
  feet: 'footprints',
  back: 'backpack',
};

const sameLook = (a: Look, p: Look) => a.palette === p.palette && SLOTS.every((s) => a[s] === p[s]);

/** Garderob: tayyor obrazlar slayderi, kiyim turlari tablari, kiyimlar slayderi, ranglar va harakatlar. */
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

  // --- tayyor obrazlar (slayder kartalari)
  preEl.innerHTML = PRESETS.map((p) => {
    const pal = PALETTES[p.look.palette ?? 'musaffo'];
    const count = SLOTS.filter((s) => p.look[s]).length;
    return `<button class="preset" type="button" data-preset="${p.id}">
      <b>${p.name}</b><small>${p.note} · ${count} ta buyum</small>
      <span class="dots" aria-hidden="true">${pal.fur.map((c) => `<i style="--sw:${c}"></i>`).join('')}</span></button>`;
  }).join('');
  slider('presets');
  preEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-preset]');
    const p = PRESETS.find((x) => x.id === b?.dataset.preset);
    if (!p) return;
    cb.setLook(applyPreset(cb.getLook(), p));
    cb.play('jump');
  });

  // --- kiyim turlari (WAI-ARIA tablist)
  tabsEl.innerHTML = SLOTS.map(
    (s) =>
      `<button class="tab" role="tab" type="button" id="tab-${s}" data-slot="${s}" aria-controls="outfits-grid"><i data-lucide="${SLOT_ICON[s]}"></i>${SLOT_NAMES[s]}</button>`,
  ).join('');
  createIcons({ icons: { Crown, Glasses, Shirt, Footprints, Backpack }, root: tabsEl } as Parameters<typeof createIcons>[0]);

  tabsEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-slot]');
    if (b) selectTab(b.dataset.slot as Slot);
  });
  tabsEl.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = SLOTS.indexOf(slot);
    const next = SLOTS[(i + (e.key === 'ArrowRight' ? 1 : SLOTS.length - 1)) % SLOTS.length]!;
    selectTab(next);
    tabsEl.querySelector<HTMLButtonElement>(`[data-slot="${next}"]`)?.focus();
  });

  let outfitSlider: EmblaCarouselType | null = null;
  function selectTab(s: Slot): void {
    slot = s;
    for (const b of tabsEl.querySelectorAll<HTMLButtonElement>('[data-slot]')) {
      const on = b.dataset.slot === s;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    }
    gridEl.setAttribute('aria-labelledby', `tab-${s}`);
    const look = cb.getLook();
    gridEl.innerHTML = CATALOG.filter((o) => o.slot === s)
      .map(
        (o, i) => `<button class="outfit" type="button" data-outfit="${o.id}" aria-pressed="${look[s] === o.id}" style="--i:${i}">
          ${o.trend ? '<span class="badge">Trend</span>' : ''}${OUTFIT_ICONS[o.id]}<b>${o.name}</b><small>${o.note}</small></button>`,
      )
      .join('');
    if (outfitSlider) {
      outfitSlider.reInit();
      outfitSlider.scrollTo(0, true);
    } else outfitSlider = slider('outfits');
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

  // --- harakatlar (sahna yonidagi chiplar)
  const scope = root.closest('section') ?? document;
  scope.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((b) =>
    b.addEventListener('click', () => cb.play(b.dataset.action as 'wave' | 'jump' | 'spin')),
  );
  scope.querySelector('[data-random]')?.addEventListener('click', () => {
    const next: Look = { ...cb.getLook(), palette: PALETTE_IDS[Math.floor(Math.random() * PALETTE_IDS.length)]! };
    for (const s of SLOTS) {
      const list = CATALOG.filter((o) => o.slot === s);
      next[s] = Math.random() < 0.4 ? null : list[Math.floor(Math.random() * list.length)]!.id;
    }
    cb.setLook(next);
    cb.play('spin');
  });
  scope.querySelector('[data-clear]')?.addEventListener('click', () => cb.setLook({ ...cb.getLook(), ...EMPTY }));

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
      b.setAttribute('aria-pressed', String(sameLook(look, applyPreset(look, p))));
    }
  }

  selectTab('head');
  sync();
  return { sync };
}
