import './styles/base.css';
import './styles/home.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { hydrateIcons } from './icons';
import { applyPreset, isWinter, loadLook, PRESETS, saveLook, type Look } from './look';
import type { StageApi } from './scene/Stage';
import { applyTheme, bindThemeToggle, currentTheme, type Theme } from './theme';
import { navState } from './ui/nav';
import { slider } from './ui/slider';
import { mountWardrobe } from './ui/wardrobe';

const params = new URLSearchParams(location.search);
const posterPreset = params.get('poster');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let look: Look = loadLook();
let stage: StageApi | null = null;

// ---------------------------------------------------------------- plakat rejimi (skrinshot/video skripti uchun)
if (posterPreset) {
  document.documentElement.classList.add('poster-mode');
  const p = PRESETS.find((x) => x.id === posterPreset);
  if (p) look = applyPreset(look, p);
  const t = params.get('theme');
  if (t === 'light' || t === 'dark') applyTheme(t, false);
}

// ---------------------------------------------------------------- kolleksiya (Gemini rasmlari + obrazlar)
interface Shot {
  img: string;
  title: string;
  tag: string;
  preset?: string;
}
const SHOTS: Shot[] = [
  { img: '/gallery/gem-hero.webp', title: 'Shafaq', tag: 'Gemini' },
  { img: '/gallery/gem-yangiyil.webp', title: 'Yangi yil', tag: 'Gemini', preset: 'yangiyil' },
  { img: '/gallery/gem-street.webp', title: 'Streetwear', tag: 'Gemini', preset: 'street' },
  { img: '/gallery/gem-milliy.webp', title: 'Milliy', tag: 'Gemini', preset: 'milliy' },
  { img: '/gallery/gem-dj.webp', title: 'DJ', tag: 'Gemini', preset: 'dj' },
  { img: '/gallery/kelajak.jpg', title: 'Kelajak', tag: '3D render', preset: 'kelajak' },
  { img: '/gallery/malika.jpg', title: 'Malika', tag: '3D render', preset: 'malika' },
  { img: '/gallery/talaba.jpg', title: 'Talaba', tag: '3D render', preset: 'talaba' },
];

const postersEl = document.querySelector<HTMLElement>('[data-posters]');
if (postersEl) {
  postersEl.innerHTML = SHOTS.map(
    (s) => `<button type="button" class="poster" ${s.preset ? `data-wear="${s.preset}"` : 'data-wear=""'} aria-label="${s.title}${s.preset ? ' obrazini kiyintirish' : ''}">
      <img src="${s.img}" alt="Shafaq — ${s.title}" loading="lazy" decoding="async" width="800" height="1000" />
      <span class="tag"><i data-lucide="${s.tag === 'Gemini' ? 'sparkles' : 'cpu'}"></i>${s.tag}</span>
      <span class="poster__cap">${s.title}${s.preset ? '<small>Kiyintirish <i data-lucide="arrow-up-right"></i></small>' : ''}</span></button>`,
  ).join('');
  // rasm hali yo'q bo'lsa, kartani yashiramiz
  postersEl.querySelectorAll('img').forEach((img) =>
    img.addEventListener('error', () => {
      img.closest('.poster')?.remove();
      gallery?.reInit();
    }),
  );
}

// ---------------------------------------------------------------- UI
hydrateIcons();
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));
const nav = document.querySelector<HTMLElement>('[data-nav]');
if (nav) navState(nav);

bindThemeToggle((t: Theme) => stage?.setTheme(t));

const gallery = slider('gallery', { dragFree: false });

const wardrobeRoot = document.querySelector<HTMLElement>('[data-wardrobe]');
const wardrobe = wardrobeRoot
  ? mountWardrobe(wardrobeRoot, {
      getLook: () => look,
      setLook(next) {
        look = next;
        if (!posterPreset) saveLook(look);
        stage?.setLook(look);
        wardrobe?.sync();
      },
      play: (a) => stage?.play(a),
    })
  : null;

postersEl?.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-wear]');
  const p = PRESETS.find((x) => x.id === b?.dataset.wear);
  if (!p) return;
  look = applyPreset(look, p);
  saveLook(look);
  wardrobe?.sync();
  stage?.setLook(look);
  scrollToId('garderob');
  setTimeout(() => stage?.play('spin'), 800);
});

// ---------------------------------------------------------------- silliq skroll + animatsiyalar
let lenis: Lenis | null = null;
if (!reducedMotion && !posterPreset) {
  gsap.registerPlugin(ScrollTrigger);
  lenis = new Lenis({ lerp: 0.12, anchors: { offset: -72 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // hero birdaniga, qolganlari skroll bilan
  gsap.from('.hero [data-anim]', { y: 28, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.1 });
  for (const el of gsap.utils.toArray<HTMLElement>('main > :not(.hero) [data-anim]')) {
    gsap.from(el, {
      y: 36,
      autoAlpha: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  }
}

function scrollToId(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -72 });
  else el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
}

// ---------------------------------------------------------------- video: ko'rinsa o'ynaydi, tugma bilan to'xtatiladi
const video = document.querySelector<HTMLVideoElement>('[data-video]');
const videoBox = video?.closest<HTMLElement>('.video');
const vBtn = document.querySelector<HTMLButtonElement>('[data-video-toggle]');
if (video && videoBox) {
  let userPaused = false;
  const setState = () => {
    const playing = !video.paused;
    videoBox.classList.toggle('is-playing', playing);
    vBtn?.setAttribute('aria-label', playing ? 'Videoni to‘xtatish' : 'Videoni ijro etish');
  };
  video.addEventListener('play', setState);
  video.addEventListener('pause', setState);
  vBtn?.addEventListener('click', () => {
    if (video.paused) {
      userPaused = false;
      void video.play();
    } else {
      userPaused = true;
      video.pause();
    }
  });
  if (!reducedMotion)
    new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        if (e.isIntersecting && !userPaused) {
          video.preload = 'auto';
          void video.play().catch(() => {});
        } else if (!e.isIntersecting) video.pause();
      },
      { threshold: 0.35 },
    ).observe(video);
}

// ---------------------------------------------------------------- 3D sahna (kechiktirib yuklanadi)
function hasWebGL2(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

async function boot3D(): Promise<void> {
  const canvas = document.getElementById('stage') as HTMLCanvasElement | null;
  if (!canvas || !hasWebGL2()) {
    document.documentElement.classList.add('no-3d');
    return;
  }
  try {
    const { createStage } = await import('./scene/Stage');
    stage = createStage({
      canvas,
      theme: currentTheme(),
      look,
      reducedMotion,
      snow: isWinter(),
      poster: !!posterPreset,
    });
    if (posterPreset) (window as unknown as { __stage: StageApi }).__stage = stage;
    document.documentElement.classList.add('has-3d');
    document.documentElement.dataset.ready = '1';
  } catch (err) {
    console.error('3D sahnani ishga tushirib bo‘lmadi:', err);
    document.documentElement.classList.add('no-3d');
  }
}

// Shafaqni bosish: canvas sahifa ortida, shuning uchun bosishni hujjat darajasida tutamiz.
document.addEventListener('pointerdown', (e) => {
  if (!stage || e.button !== 0) return;
  if ((e.target as HTMLElement).closest('a, button, input, select, textarea, label, video, [role="tab"], .wardrobe__panel, .card, .embla'))
    return;
  stage.pokeAt(e.clientX, e.clientY);
});

const idle = (cb: () => void) =>
  'requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 600 }) : setTimeout(cb, 60);
if (posterPreset) void boot3D();
else idle(() => void boot3D());
