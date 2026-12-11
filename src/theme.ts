export type Theme = 'light' | 'dark';
const KEY = 'ilhomlandim.theme';

export const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

export function applyTheme(t: Theme, persist = true): void {
  const root = document.documentElement;
  root.dataset.theme = t;
  if (persist) {
    try {
      localStorage.setItem(KEY, t);
    } catch {
      /* e'tiborsiz */
    }
  }
  for (const m of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    m.content = t === 'dark' ? '#0B0C1A' : '#F7F2E9';
  }
}

/** Mavzu tugmasi. View Transitions bor bo'lsa — aylana bo'lib ochiladigan animatsiya. */
export function bindThemeToggle(onChange: (t: Theme) => void): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    btn.addEventListener('click', (e) => {
      const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
      const run = () => {
        applyTheme(next);
        onChange(next);
      };
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
      if (!doc.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return run();
      const x = e.clientX || innerWidth - 40;
      const y = e.clientY || 30;
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      doc.startViewTransition(run).ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' },
        );
      });
    });
  }
}
