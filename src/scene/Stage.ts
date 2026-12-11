import {
  NeutralToneMapping,
  DirectionalLight,
  HemisphereLight,
  IcosahedronGeometry,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Ray,
  Scene,
  Sphere,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  CapsuleGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Bursts, Snow } from './effects';
import type { Look } from '../look';
import type { Slot } from './catalog';
import { PALETTES } from './palettes';
import { Shafaq, type Action } from './Shafaq';
import { radialTexture } from './textures';

export type Theme = 'light' | 'dark';

export type { Look };

export interface StageOptions {
  canvas: HTMLCanvasElement;
  theme: Theme;
  look: Look;
  reducedMotion: boolean;
  /** Fasl effekti: qor. */
  snow: boolean;
  /** Plakat rejimi (skrinshot uchun): soddalashtirilgan sahna. */
  poster?: boolean;
}

export interface StageApi {
  setLook(look: Look): void;
  setTheme(theme: Theme): void;
  play(action: Action): void;
  /** Ko'rinish maydonidagi nuqtada Shafaq bormi (bosish uchun). */
  pokeAt(clientX: number, clientY: number): boolean;
  dispose(): void;
}

const FOV = 30;
const CAM_Z = 12;
/** Qahramonning vizual balandligi (oyoqdan antenna uchigacha, lokal birlikda). */
const CHAR_H = 3.45;
const CHAR_CENTER_Y = 0.22;

interface Floater {
  mesh: Mesh;
  base: Vector3;
  depth: number;
  spin: Vector3;
  phase: number;
}

const damp = (a: number, b: number, l: number, dt: number) => a + (b - a) * (1 - Math.exp(-l * dt));

export function createStage(opts: StageOptions): StageApi {
  const { canvas } = opts;
  const lowEnd = (navigator.hardwareConcurrency ?? 8) <= 4 || Math.min(innerWidth, innerHeight) < 640;

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: !!opts.poster,
  });
  let dpr = Math.min(devicePixelRatio, lowEnd ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, CAM_Z);

  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();

  const hemi = new HemisphereLight(0xffffff, 0xf1e4d8, 1.1);
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 6, 8);
  const rim = new DirectionalLight(0x9fd0ff, 1.6);
  rim.position.set(-6, 2, -6);
  scene.add(hemi, key, rim);

  // ---------------------------------------------------------------- qahramon
  const bursts = new Bursts(120);
  scene.add(bursts.points);

  const shafaq = new Shafaq({
    shells: lowEnd ? 22 : 34,
    onBurst: (local, kind) => {
      const world = shafaq.root.localToWorld(local.clone());
      const pal = PALETTES[shafaq.palette];
      const colors = kind === 'heart' ? ['#FF6F91', '#FFB3C7', pal.glow] : [pal.glow, pal.fur[1], pal.fur[2], '#ffffff'];
      bursts.emit(world, kind === 'heart' ? 14 : 26, colors, 2.4 * shafaq.root.scale.x);
    },
  });
  scene.add(shafaq.root);
  (window as unknown as { __shafaq: Shafaq; __r: WebGLRenderer }).__shafaq = shafaq;
  (window as unknown as { __r: WebGLRenderer }).__r = renderer;

  // ---------------------------------------------------------------- suzuvchi 3D shakllar
  const floaters: Floater[] = [];
  if (!opts.poster) {
    const iri = (color: string) =>
      new MeshPhysicalMaterial({
        color,
        roughness: 0.18,
        metalness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        iridescence: 0.9,
        iridescenceIOR: 1.6,
        iridescenceThicknessMinimum: 180,
        iridescenceThicknessMaximum: 620,
      });
    const shapes: [BufferGeometry, string, [number, number, number], number][] = [
      [new TorusGeometry(0.5, 0.2, 32, 72), '#F7B3CF', [-9.2, 3.6, -10], 1],
      [new SphereGeometry(0.5, 48, 32), '#8FC3FF', [8.6, -3.4, -8], 1],
      [new RoundedBoxGeometry(0.7, 0.7, 0.7, 5, 0.2), '#C9B8FF', [-8.4, -4.4, -9], 1],
      [new CapsuleGeometry(0.2, 0.6, 10, 24), '#FFC9A8', [7.8, 4.2, -7], 1],
      [new IcosahedronGeometry(0.34, 0), '#9FE6D6', [3.4, -6.2, -12], 1],
      [new SphereGeometry(0.2, 32, 24), '#FF9DB8', [2.6, -4.6, -6], 1],
    ];
    shapes.forEach(([geo, color, p], i) => {
      const mesh = new Mesh(geo, iri(color));
      mesh.position.set(...p);
      scene.add(mesh);
      floaters.push({
        mesh,
        base: new Vector3(...p),
        depth: 0.25 + (-p[2] / 12) * 0.6,
        spin: new Vector3(0.2 + i * 0.05, 0.3 - i * 0.03, 0.1),
        phase: i * 1.7,
      });
    });
  }

  const snow = opts.snow && !opts.reducedMotion && !opts.poster ? new Snow(lowEnd ? 160 : 280, radialTexture()) : null;
  if (snow) scene.add(snow.points);

  // ---------------------------------------------------------------- holat
  let look: Look = { ...opts.look };
  shafaq.applyPalette(look.palette, true);
  (['head', 'face', 'neck'] as Slot[]).forEach((s) => shafaq.setOutfit(s, look[s], true));

  const pointer = new Vector2(innerWidth * 0.5, innerHeight * 0.4);
  let pointerActive = false;
  let scrollY = scrollYNow();
  let scrollVel = 0;
  let wind = 0;
  let width = 0;
  let height = 0;
  let worldPerPx = 1;
  const target = { x: 0, y: 0, s: 1, yaw: 0, visible: true };
  let placed = false;

  function scrollYNow(): number {
    return window.scrollY || document.documentElement.scrollTop;
  }

  function setTheme(theme: Theme): void {
    const dark = theme === 'dark';
    hemi.color.set(dark ? '#C7D0FF' : '#FFFFFF');
    hemi.groundColor.set(dark ? '#21173A' : '#F3E6DA');
    hemi.intensity = dark ? 0.9 : 1.15;
    key.intensity = dark ? 1.9 : 2.3;
    rim.color.set(dark ? '#9CC8FF' : '#FFC1D6');
    rim.intensity = dark ? 2.4 : 1.2;
    renderer.toneMappingExposure = dark ? 1.1 : 1.02;
    shafaq.setLighting(dark ? 0.42 : 0.52, dark ? 0.6 : 0.3, dark ? 0.55 : 0.74);
    snow?.setColor(dark ? '#FFFFFF' : '#8FB4E8', dark ? 0.85 : 0.55);
    for (const f of floaters) {
      const m = f.mesh.material as MeshPhysicalMaterial;
      m.envMapIntensity = dark ? 0.9 : 1.2;
    }
  }
  setTheme(opts.theme);

  function resize(): void {
    width = canvas.clientWidth || innerWidth;
    height = canvas.clientHeight || innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const visibleH = 2 * CAM_Z * Math.tan((FOV * Math.PI) / 360);
    worldPerPx = visibleH / height;
    bursts.setPixelScale(height / visibleH * 1.0);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  /** DOM'dagi [data-shafaq] langarlaridan eng markaziysini topib, qahramonni o'sha joyga olib boradi. */
  function readAnchor(): void {
    const anchors = document.querySelectorAll<HTMLElement>('[data-shafaq]');
    let best: { r: DOMRect; el: HTMLElement; d: number } | null = null;
    const cy = height / 2;
    for (const el of anchors) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const mid = r.top + r.height / 2;
      const inView = r.bottom > 0 && r.top < height;
      const d = Math.abs(mid - cy) + (inView ? 0 : height);
      if (!best || d < best.d) best = { r, el, d };
    }
    if (!best) {
      target.visible = false;
      return;
    }
    const { r, el } = best;
    const sizePx = Math.min(r.height, r.width * 1.15);
    target.s = (sizePx * worldPerPx) / CHAR_H;
    target.x = (r.left + r.width / 2 - width / 2) * worldPerPx;
    target.y = -(r.top + r.height / 2 - height / 2) * worldPerPx - CHAR_CENTER_Y * target.s;
    target.yaw = Number(el.dataset.yaw ?? 0);
    target.visible = true;
  }

  // ---------------------------------------------------------------- hodisalar
  const onPointer = (e: PointerEvent) => {
    pointer.set(e.clientX, e.clientY);
    pointerActive = true;
  };
  const onLeave = () => {
    pointerActive = false;
  };
  addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('pointerleave', onLeave);

  const onVis = () => {
    if (document.hidden) renderer.setAnimationLoop(null);
    else {
      last = performance.now();
      renderer.setAnimationLoop(frame);
    }
  };
  document.addEventListener('visibilitychange', onVis);

  function screenOf(v: Vector3): Vector2 {
    const p = v.clone().project(camera);
    return new Vector2(((p.x + 1) / 2) * width, ((1 - p.y) / 2) * height);
  }

  // ---------------------------------------------------------------- kadr
  let last = performance.now();
  let t = 0;
  let frames = 0;
  let slowFrames = 0;
  const center = new Vector3();

  function frame(now: number): void {
    // rAF vaqti performance.now()'dan oldin bo'lishi mumkin — manfiy dt'ni kesamiz
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    t += dt;

    // moslashuvchan sifat: sekin qurilmalarda piksel zichligini pasaytiramiz
    frames++;
    if (dt > 1 / 40) slowFrames++;
    if (frames === 120) {
      if (slowFrames > 50 && dpr > 1) {
        dpr = Math.max(1, dpr - 0.5);
        renderer.setPixelRatio(dpr);
        resize();
      }
      frames = 0;
      slowFrames = 0;
    }

    const sy = scrollYNow();
    const v = (sy - scrollY) / Math.max(dt, 1e-3);
    scrollY = sy;
    scrollVel = damp(scrollVel, v / Math.max(height, 1), 6, dt);
    wind = damp(wind, Math.max(-0.25, Math.min(0.25, scrollVel * 0.12)), 4, dt);

    readAnchor();
    const r = shafaq.root;
    const follow = placed ? 7 : 1000;
    r.position.x = damp(r.position.x, target.x, follow, dt);
    r.position.y = damp(r.position.y, target.y, follow, dt);
    const s = damp(r.scale.x, target.visible ? target.s : 0.0001, follow, dt);
    r.scale.setScalar(Math.max(s, 0.0001));
    r.visible = s > 0.01;
    placed = true;
    shafaq.setBaseYaw(target.yaw);

    if (pointerActive && !opts.reducedMotion) {
      center.set(r.position.x, r.position.y + CHAR_CENTER_Y * s, 0);
      const c = screenOf(center);
      const span = Math.max(width, height) * 0.5;
      shafaq.lookAt((pointer.x - c.x) / span, (pointer.y - c.y) / span);
    } else {
      shafaq.lookAt(Math.sin(t * 0.35) * 0.25, Math.sin(t * 0.5) * 0.15);
    }

    shafaq.update(opts.reducedMotion ? dt * 0.5 : dt, opts.reducedMotion ? 0 : -wind);
    bursts.update(dt);
    snow?.update(dt, t, scrollVel);

    const px = pointerActive ? (pointer.x / width - 0.5) : 0;
    const py = pointerActive ? (pointer.y / height - 0.5) : 0;
    const scrollWorld = (scrollY / Math.max(height, 1)) * 1.6;
    for (const f of floaters) {
      const m = f.mesh;
      // shakllar faqat hero uchun: aylantirganda yuqoriga suzib chiqib ketadi
      const y = f.base.y + Math.sin(t * 0.5 + f.phase) * 0.25 + scrollWorld * (2.2 + f.depth * 3);
      m.position.set(f.base.x - px * 0.6 * f.depth + Math.cos(t * 0.3 + f.phase) * 0.15, y + py * 0.4 * f.depth, f.base.z);
      if (!opts.reducedMotion) {
        m.rotation.x += f.spin.x * dt;
        m.rotation.y += f.spin.y * dt;
      }
    }

    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);

  // Kiyimlar shaderlarini oldindan (fon rejimida) kompilyatsiya qilamiz.
  const warm = () => {
    const g = shafaq.warmupGroup();
    g.position.set(0, -100, 0);
    renderer
      .compileAsync(g, camera, scene)
      .catch(() => undefined)
      .finally(() => {
        for (const c of [...g.children]) g.remove(c);
      });
  };
  if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 2500 });
  else setTimeout(warm, 1200);

  const hit = new Sphere();
  const ray = new Ray();

  return {
    setLook(next) {
      if (next.palette !== look.palette) shafaq.applyPalette(next.palette);
      for (const s of ['head', 'face', 'neck'] as Slot[]) if (next[s] !== look[s]) shafaq.setOutfit(s, next[s]);
      look = { ...next };
    },
    setTheme,
    play: (a) => shafaq.play(a),
    pokeAt(x, y) {
      const r = shafaq.root;
      if (!r.visible) return false;
      hit.center.set(r.position.x, r.position.y + CHAR_CENTER_Y * r.scale.x, 0);
      hit.radius = shafaq.hitRadius * r.scale.x;
      const ndc = new Vector3((x / width) * 2 - 1, -(y / height) * 2 + 1, 0.5).unproject(camera);
      ray.set(camera.position, ndc.sub(camera.position).normalize());
      if (!ray.intersectsSphere(hit)) return false;
      shafaq.poke();
      return true;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      removeEventListener('pointermove', onPointer);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
      envRT.dispose();
      shafaq.dispose();
      renderer.dispose();
    },
  };
}

