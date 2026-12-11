import './styles/base.css';
import './styles/home.css';
import './styles/anime.css';
import { hydrateIcons } from './icons';
import { bindThemeToggle } from './theme';
import { navState } from './ui/nav';

hydrateIcons();
bindThemeToggle(() => undefined);
const nav = document.querySelector<HTMLElement>('[data-nav]');
if (nav) navState(nav);
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));

// Rasm hali yo'q bo'lsa — chiroyli zaxira (ikonka + gradient) qoladi.
document.querySelectorAll<HTMLImageElement>('.hero-card__art img').forEach((img) => {
  const ok = () => img.closest('.hero-card__art')?.classList.add('has-img');
  if (img.complete && img.naturalWidth) ok();
  else img.addEventListener('load', ok, { once: true });
  img.addEventListener('error', () => img.remove(), { once: true });
});

// Tanlov: yigit yoki qiz (saqlanadi)
const KEY = 'ilhomlandim.anime';
const cards = [...document.querySelectorAll<HTMLButtonElement>('[data-pick]')];
const note = document.querySelector<HTMLElement>('[data-pick-note]');
const setPick = (v: string | null, announce = false) => {
  for (const c of cards) c.setAttribute('aria-checked', String(c.dataset.pick === v));
  if (announce && note && v) note.textContent = `Ajoyib tanlov! ${v === 'boy' ? 'Yigit' : 'Qiz'} avatari tayyor bo‘lishi bilan sizga birinchi bo‘lib ko‘rsatamiz.`;
};
try {
  setPick(localStorage.getItem(KEY));
} catch {
  /* e'tiborsiz */
}
for (const c of cards)
  c.addEventListener('click', () => {
    const v = c.dataset.pick ?? null;
    setPick(v, true);
    try {
      if (v) localStorage.setItem(KEY, v);
    } catch {
      /* e'tiborsiz */
    }
  });

// Yumshoq paydo bo'lish (GSAP'siz, yengil)
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
    { rootMargin: '0px 0px -10% 0px' },
  );
  document.querySelectorAll('[data-anim]').forEach((el, i) => {
    (el as HTMLElement).style.setProperty('--d', `${(i % 4) * 70}ms`);
    el.classList.add('will-in');
    io.observe(el);
  });
}
