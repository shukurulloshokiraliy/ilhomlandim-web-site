import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas mavjud emas');
  return [c, ctx];
}

function tex(c: HTMLCanvasElement, srgb = true): CanvasTexture {
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Yumshoq radial dog' — nur, uchqun va qor uchun. */
export function radialTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)', size = 128): Texture {
  const [c, ctx] = canvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, inner.replace(/[\d.]+\)$/, '0.55)'));
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return tex(c, false);
}

/** Chust do'ppi: qora asosda oq "qalampir" naqshlari, pastda hoshiya. */
export function doppiTexture(): Texture {
  const W = 1024;
  const H = 256;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = '#121016';
  ctx.fillRect(0, 0, W, H);
  // nozik tikuv chiziqlari
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let y = 8; y < H; y += 10) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // pastki hoshiya
  ctx.fillStyle = '#F4EFE6';
  ctx.fillRect(0, H - 34, W, 6);
  ctx.fillRect(0, H - 18, W, 3);
  // 4 ta qalampir naqshi (do'ppining 4 tomoni)
  const pepper = (cx: number, cy: number, s: number, flip: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s * flip, s);
    ctx.beginPath();
    ctx.moveTo(0, -70);
    ctx.bezierCurveTo(48, -60, 58, 10, 18, 52);
    ctx.bezierCurveTo(4, 66, -22, 70, -30, 56);
    ctx.bezierCurveTo(-8, 48, 6, 30, 2, 6);
    ctx.bezierCurveTo(-2, -24, -26, -40, -10, -66);
    ctx.closePath();
    ctx.fillStyle = '#F4EFE6';
    ctx.fill();
    // ichki o'yiq
    ctx.beginPath();
    ctx.moveTo(10, -40);
    ctx.bezierCurveTo(32, -30, 34, 6, 14, 30);
    ctx.bezierCurveTo(20, 4, 18, -20, 10, -40);
    ctx.fillStyle = '#121016';
    ctx.fill();
    ctx.restore();
  };
  for (let i = 0; i < 4; i++) {
    const cx = (i + 0.5) * (W / 4);
    pepper(cx, 110, 1.15, 1);
    // kichik nuqtalar
    ctx.fillStyle = '#F4EFE6';
    for (const [dx, dy] of [
      [-70, 40],
      [70, 40],
      [-80, -40],
      [80, -40],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx + dx, 110 + dy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const t = tex(c);
  t.wrapS = RepeatWrapping;
  return t;
}

/** To'qilgan sharf uchun yo'l-yo'l naqsh. */
export function stripeTexture(a: string, b: string, stripes = 8): Texture {
  const [c, ctx] = canvas(256, 256);
  const step = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? b : a;
    ctx.fillRect(i * step, 0, step, 256);
  }
  // to'qima teksturasi: V-ko'rinishidagi halqalar
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 8) {
    for (let x = 0; x < 256; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 4, y + 6);
      ctx.lineTo(x + 8, y);
      ctx.stroke();
    }
  }
  const t = tex(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
