import EmblaCarousel, { type EmblaCarouselType, type EmblaOptionsType } from 'embla-carousel';

/** Embla slayderini o'q tugmalari bilan ulaydi: [data-embla=name] + [data-prev=name]/[data-next=name]. */
export function slider(name: string, opts: EmblaOptionsType = {}): EmblaCarouselType | null {
  const root = document.querySelector<HTMLElement>(`[data-embla="${name}"]`);
  if (!root) return null;
  const api = EmblaCarousel(root, { align: 'start', containScroll: 'trimSnaps', dragFree: true, ...opts });
  const prev = document.querySelector<HTMLButtonElement>(`[data-prev="${name}"]`);
  const next = document.querySelector<HTMLButtonElement>(`[data-next="${name}"]`);
  prev?.addEventListener('click', () => api.scrollPrev());
  next?.addEventListener('click', () => api.scrollNext());
  const update = () => {
    if (prev) prev.disabled = !api.canScrollPrev();
    if (next) next.disabled = !api.canScrollNext();
  };
  api.on('select', update).on('reInit', update).on('init', update);
  update();
  return api;
}
