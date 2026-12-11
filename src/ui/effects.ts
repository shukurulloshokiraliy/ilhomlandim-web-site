const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => matchMedia('(pointer: fine)').matches;

/** Elementlar ko'rinishga kirganda yumshoq paydo bo'ladi. */
export function revealOnScroll(): void {
  const els = document.querySelectorAll<HTMLElement>('.reveal');
  if (!('IntersectionObserver' in window) || reduced()) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  // bir guruhdagi elementlarga ketma-ket kechikish
  const groups = new Map<Element | null, number>();
  els.forEach((el) => {
    const n = groups.get(el.parentElement) ?? 0;
    groups.set(el.parentElement, n + 1);
    el.style.setProperty('--d', `${Math.min(n, 6) * 70}ms`);
    io.observe(el);
  });
}

/** Kartalarga kursor bo'yicha yengil 3D qiyalik va yorug'lik dog'i. */
export function tilt(selector: string, max = 6): void {
  if (!fine() || reduced()) return;
  document.addEventListener(
    'pointermove',
    (e) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(selector);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${(x - 0.5) * max}deg`);
      el.style.setProperty('--rx', `${(0.5 - y) * max}deg`);
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
    },
    { passive: true },
  );
  document.addEventListener(
    'pointerout',
    (e) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(selector);
      if (el && !el.contains(e.relatedTarget as Node | null)) {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      }
    },
    { passive: true },
  );
}

/** Nav: aylantirilganda shisha fon; joriy bo'limni belgilaydi. */
export function navState(nav: HTMLElement): void {
  const onScroll = () => nav.classList.toggle('is-stuck', scrollY > 8);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const map = new Map(links.map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const a = map.get(e.target.id);
        if (a && e.isIntersecting) {
          links.forEach((l) => l.removeAttribute('aria-current'));
          a.setAttribute('aria-current', 'true');
        }
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  map.forEach((_, id) => {
    const s = document.getElementById(id);
    if (s) io.observe(s);
  });
}
