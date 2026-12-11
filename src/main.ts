import './styles/base.css';
import './styles/home.css';
import { hydrateIcons } from './icons';
import { isWinter, loadLook, PRESETS, saveLook, type Look } from './look';
import type { StageApi } from './scene/Stage';
import { applyTheme, bindThemeToggle, currentTheme, type Theme } from './theme';
import { navState, revealOnScroll, tilt } from './ui/effects';
import { mountWardrobe } from './ui/wardrobe';

const params = new URLSearchParams(location.search);
const posterPreset = params.get('poster');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let look: Look = loadLook();
let stage: StageApi | null = null;

// ---------------------------------------------------------------- plakat rejimi (skrinshot skripti uchun)
if (posterPreset) {
  document.documentElement.classList.add('poster-mode');
  const p = PRESETS.find((x) => x.id === posterPreset);
  if (p) look = { palette: p.look.palette ?? 'musaffo', head: p.look.head, face: p.look.face, neck: p.look.neck };
  const t = params.get('theme');
  if (t === 'light' || t === 'dark') applyTheme(t, false);
}

// ---------------------------------------------------------------- UI
hydrateIcons();
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));
const nav = document.querySelector<HTMLElement>('[data-nav]');
if (nav) navState(nav);
revealOnScroll();
tilt('[data-tilt], .poster');

bindThemeToggle((t: Theme) => stage?.setTheme(t));

const wardrobeRoot = document.querySelector<HTMLElement>('.wardrobe__panel');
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

// --- kolleksiya: plakatni bossangiz, Shafaq o'sha obrazni kiyadi
const postersEl = document.querySelector<HTMLElement>('[data-posters]');
if (postersEl) {
  const shown = PRESETS.filter((p) => p.id !== 'talaba');
  postersEl.innerHTML = shown
    .map(
      (p) => `<button type="button" class="poster" data-wear="${p.id}" aria-label="${p.name} obrazini kiyintirish">
        <figure style="margin:0;height:100%"><img src="/gallery/${p.id}.jpg" alt="Shafaq — ${p.name} obrazi" loading="lazy" decoding="async" width="640" height="800" />
        <figcaption>${p.name} <small>Kiyintirish →</small></figcaption></figure></button>`,
    )
    .join('');
  postersEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-wear]');
    const p = PRESETS.find((x) => x.id === b?.dataset.wear);
    if (!p) return;
    look = { palette: p.look.palette ?? look.palette, head: p.look.head, face: p.look.face, neck: p.look.neck };
    saveLook(look);
    wardrobe?.sync();
    stage?.setLook(look);
    document.getElementById('garderob')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    setTimeout(() => stage?.play('spin'), 700);
  });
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
  if ((e.target as HTMLElement).closest('a, button, input, select, textarea, label, [role="tab"], .wardrobe__panel, .card'))
    return;
  stage.pokeAt(e.clientX, e.clientY);
});

const idle = (cb: () => void) =>
  'requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 600 }) : setTimeout(cb, 60);
if (posterPreset) void boot3D();
else idle(() => void boot3D());
