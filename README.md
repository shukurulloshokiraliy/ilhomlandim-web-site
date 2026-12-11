# Ilhomlandim.ai — veb-sayt

Shafaq 3D maskoti, slayderli garderob (19 ta kiyim, trend buyumlar), showreel video, Gemini'da yasalgan kolleksiya, "Anime 3D — tez kunda" sahifasi, dark/qaymoq-light rejim, maxfiylik siyosati va ma'lumot o'chirish sahifalari.

**Stek:** TypeScript (strict) · Vite 8 · three.js r187 · Lucide (ikonlar) · GSAP + ScrollTrigger (animatsiya) · Lenis (silliq skroll) · Embla Carousel (slayderlar) · sof CSS · o'z-o'zidan joylangan shriftlar (Onest, Unbounded).

## Lokal ishga tushirish

Node.js 20+ kerak.

```bash
git clone https://github.com/shukurulloshokiraliy/ilhomlandim-web-site.git
cd ilhomlandim-web-site
npm install
npm run dev        # http://localhost:5173 — ishlab chiqish rejimi
```

Tayyor (production) versiya:

```bash
npm run build      # tip tekshiruvi + dist/ papkaga yig'ish
npm run preview    # http://localhost:4173
```

`dist/` papkasi — oddiy statik fayllar. Domen (ilhomlandim.app) olinganda Vercel, Netlify, Cloudflare Pages yoki istalgan VPS'dagi nginx'ga shundayicha qo'yiladi.

## Tuzilishi

```
ilhomlandim-web-site/
├─ index.html             bosh sahifa (hero, imkoniyatlar, garderob, video, kolleksiya, qanday ishlaydi)
├─ anime.html             "Anime 3D avatar — tez kunda" (yigit/qiz tanlovi)
├─ privacy.html           maxfiylik siyosati (uz + en) — Meta App Review uchun
├─ data-deletion.html     ma'lumotlarni o'chirish yo'riqnomasi + so'rov shakli (uz + en)
├─ public/
│  ├─ gallery/            kolleksiya: gem-*.webp (Gemini), *.jpg (shu 3D modeldan render)
│  ├─ video/              showreel.mp4 / .webm / .jpg (3D sahnadan kadrma-kadr render)
│  ├─ anime/              anime avatar eskizlari (Gemini)
│  ├─ shafaq.svg          WebGL bo'lmasa ko'rinadigan 2D Shafaq
│  └─ favicon.svg
└─ src/
   ├─ main.ts             bosh sahifa: UI, garderob, 3D sahnani kechiktirib yuklash
   ├─ legal.ts            huquqiy sahifalar
   ├─ anime.ts            anime sahifasi
   ├─ look.ts             tanlangan obraz (localStorage), tayyor to'plamlar, mavsum
   ├─ theme.ts            dark/light + View Transitions animatsiyasi
   ├─ icons.ts            Lucide ikonlari (faqat ishlatilganlari import qilinadi)
   ├─ ui/                 garderob (Embla slayderlar), slider.ts, nav/menyu, kiyim belgilari
   ├─ styles/             base.css (tokenlar), home.css, legal.css, anime.css
   └─ scene/
      ├─ Stage.ts         renderer, kamera, yorug'lik, DOM-langarlar, moslashuvchan sifat
      ├─ Shafaq.ts        qahramon: mo'yna, yuz, antenna, harakatlar, kiyim almashinuvi
      ├─ fur.ts           "shell" mo'yna shaderi (instancing, 1 draw call)
      ├─ outfits.ts       19 ta 3D kiyim: bosh, ko'zoynak, bo'yin, oyoq, orqa (procedural, model fayllarsiz)
      ├─ catalog.ts       kiyimlar ro'yxati (three.js'siz — UI darhol yuklanadi)
      ├─ palettes.ts      5 ta rang to'plami
      ├─ effects.ts       uchqunlar va qor
      └─ textures.ts      canvas teksturalar (do'ppi naqshi, sharf, nur)
```

## Qanday ishlaydi (qisqacha)

- **Yengil:** birinchi ekran ~15 KB JS + CSS bilan chiziladi. three.js (≈150 KB gzip) brauzer bo'sh qolganda alohida yuklanadi. Hech qanday 3D model fayli yo'q — Shafaq va kiyimlar kodda quriladi.
- **Bitta canvas:** Shafaq sahifa bo'ylab "yuradi". Har bo'limda `data-shafaq` atributli joy bor; sahna ekran markaziga eng yaqin joyni topib, qahramonni o'sha yerga yumshoq olib boradi.
- **Mo'yna:** 40 qavatli shell-texturing (mobilda 24), alpha-to-coverage bilan — saralashsiz va bitta draw call. Alfa kanali `MAX` bilan yoziladi, shuning uchun shaffof canvas orqali sahifa foni "teshib" ko'rinmaydi.
- **Tejamkor:** tab yashirilsa render to'xtaydi; sekin qurilmada piksel zichligi avtomatik pasayadi; `prefers-reduced-motion` hurmat qilinadi; WebGL bo'lmasa 2D SVG ko'rsatiladi.
- **Shaxsiy ma'lumot yo'q:** sayt hech narsani serverga yubormaydi. Garderob tanlovi va mavzu faqat brauzerdagi localStorage'da.

## Kolleksiya va videoni qayta yaratish

`?poster=<to'plam>&theme=dark|light` manzili Shafaqni plakat rejimida ko'rsatadi (`yangiyil`, `street`, `milliy`, `dj`, `kelajak`, `malika`, `talaba`, `qish`). Plakat rejimida `window.__stage` ochiq: video skripti Playwright'ning `page.clock` soati bilan vaqtni boshqarib, har kadrni suratga oladi, keyin `ffmpeg` bilan `public/video/` ga yig'iladi.

## Domen ulanganda qilinadigan ishlar

1. `privacy.html` va `data-deletion.html` dagi `privacy@ilhomlandim.app` manzilini haqiqiy pochtaga almashtiring.
2. Meta ilovasi sozlamalarida: Privacy Policy URL → `https://ilhomlandim.app/privacy.html`, Data Deletion Instructions URL → `https://ilhomlandim.app/data-deletion.html`.
3. `index.html` dagi `og:image` ni to'liq URL bilan yozing.
