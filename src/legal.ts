import './styles/base.css';
import './styles/legal.css';
import { hydrateIcons } from './icons';
import { bindThemeToggle } from './theme';
import { navState } from './ui/effects';

hydrateIcons();
bindThemeToggle(() => undefined);
const nav = document.querySelector<HTMLElement>('[data-nav]');
if (nav) navState(nav);
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));

/**
 * Ma'lumot o'chirish so'rovi: server yo'q, shuning uchun so'rov kodi yaratib,
 * tayyor xat (mailto) ochamiz. Kod foydalanuvchida qoladi — holatni so'rash uchun.
 */
const form = document.querySelector<HTMLFormElement>('[data-deletion-form]');
if (form) {
  const out = document.querySelector<HTMLElement>('[data-code]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const handle = String(data.get('handle') ?? '').trim();
    const channel = String(data.get('channel') ?? '');
    const note = String(data.get('note') ?? '').trim();
    if (!handle) {
      form.querySelector<HTMLInputElement>('[name="handle"]')?.focus();
      return;
    }
    const rnd = crypto.getRandomValues(new Uint32Array(1))[0]!.toString(36).toUpperCase();
    const code = `DEL-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${rnd.padStart(7, '0').slice(0, 7)}`;
    const to = form.dataset.email ?? '';
    const subject = `Ma'lumotlarni o'chirish so'rovi ${code}`;
    const body = [`So'rov kodi: ${code}`, `Akkaunt: ${handle}`, `Kanal: ${channel}`, note ? `Izoh: ${note}` : '', '', 'Iltimos, men haqimdagi barcha ma’lumotlarni o’chiring.']
      .filter(Boolean)
      .join('\n');
    if (out) {
      out.textContent = `So'rov kodingiz: ${code} — uni saqlab qo'ying.`;
      out.classList.add('is-on');
    }
    location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
