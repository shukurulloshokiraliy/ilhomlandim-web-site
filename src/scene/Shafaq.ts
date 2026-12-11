import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Material,
  type Object3D,
  type Texture,
} from 'three';
import { createFurMaterial, createFurMesh, type FurMaterial } from './fur';
import { buildOutfit, OUTFIT_BY_ID, type OutfitId, type Slot } from './outfits';
import { PALETTES, type PaletteId } from './palettes';
import { radialTexture } from './textures';

export type Action = 'wave' | 'jump' | 'spin';

export interface ShafaqOptions {
  shells: number;
  onBurst?: (local: Vector3, kind: 'sparkle' | 'heart') => void;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt));
const easeOutBack = (t: number) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function disposeDeep(obj: Object3D): void {
  obj.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    const mats: Material[] = Array.isArray(m.material) ? m.material : [m.material];
    for (const mat of mats) {
      for (const v of Object.values(mat)) if ((v as Texture | null)?.isTexture) (v as Texture).dispose();
      mat.dispose();
    }
  });
}

interface Worn {
  id: OutfitId;
  obj: Object3D;
  born: number;
  leaving?: number;
}

/** Shafaq — yumshoq pompon qahramon: mo'yna, yuz, qo'llar, antenna va kiyimlar. */
export class Shafaq {
  /** Stage joylashtiradi (pozitsiya/masshtab). */
  readonly root = new Group();
  /** Hit-test uchun lokal radius (root masshtabida). */
  readonly hitRadius = 1.25;

  private readonly pivot = new Group();
  private readonly turn = new Group();
  private readonly content = new Group();
  private readonly furMats: FurMaterial[] = [];
  private readonly eyesOpen = new Group();
  private readonly eyesHappy = new Group();
  private readonly eyeBall: Group[] = [];
  private readonly mouthSmile: Mesh;
  private readonly mouthOpen: Mesh;
  private readonly antenna = new Group();
  private readonly armL = new Group();
  private readonly armR = new Group();
  private readonly slots: Record<Slot, Group> = { head: new Group(), face: new Group(), neck: new Group(), feet: new Group(), back: new Group() };
  private readonly worn: Record<Slot, Worn | null> = { head: null, face: null, neck: null, feet: null, back: null };
  private readonly feet: Mesh[] = [];
  private capTarget = 0;
  private cap = 0;
  private readonly leaving: Worn[] = [];
  /** Har bir kiyim bir marta quriladi va qayta ishlatiladi (shader/geometriya qayta yaratilmaydi). */
  private readonly wardrobe = new Map<OutfitId, Object3D>();
  private readonly feetMat: MeshPhysicalMaterial;
  private readonly tubeMat: MeshPhysicalMaterial;
  private readonly glowMat: MeshStandardMaterial;
  private readonly glowSprite: SpriteMaterial;
  private readonly shadow: Mesh;
  private readonly opts: ShafaqOptions;

  // holat
  private time = 0;
  private yaw = 0;
  private pitch = 0;
  private targetYaw = 0;
  private targetPitch = 0;
  private baseYaw = 0;
  private eyeX = 0;
  private eyeY = 0;
  private squash = 0;
  private squashVel = 0;
  private antVel = 0;
  private antAngle = 0;
  private nextBlink = 2;
  private blinkT = -1;
  private happyUntil = 0;
  private talkUntil = 0;
  private action: { kind: Action; t0: number } | null = null;
  private palFrom = new Map<string, Color>();
  private palTo = new Map<string, Color>();
  private palT = 1;
  private paletteId: PaletteId = 'musaffo';
  private hitCount: number[] = [];

  constructor(opts: ShafaqOptions) {
    this.opts = opts;
    this.root.add(this.pivot);
    this.pivot.position.y = -1.18;
    this.pivot.add(this.turn);
    this.turn.add(this.content);
    this.content.position.y = 1.18;

    // --- mo'yna tana
    const faceDir = new Vector3(0, 0.05, 1);
    const bodyMat = createFurMaterial({ shells: opts.shells, furLength: 0.23, density: 40, lump: 0.04, faceDir });
    const body = createFurMesh(new SphereGeometry(1, 96, 64), opts.shells, bodyMat);
    body.scale.set(1, 0.94, 0.96);
    this.content.add(body);
    this.furMats.push(bodyMat);

    // --- qo'llar (mo'ynali sharchalar)
    const limbMat = createFurMaterial({ shells: opts.shells, furLength: 0.1, density: 34, lump: 0.02 });
    this.furMats.push(limbMat);
    const armGeo = new SphereGeometry(0.25, 40, 28);
    for (const [arm, s] of [
      [this.armL, -1],
      [this.armR, 1],
    ] as const) {
      arm.position.set(s * 0.82, -0.22, 0.12);
      const m = createFurMesh(armGeo, opts.shells, limbMat);
      m.position.set(s * 0.18, -0.05, 0);
      m.scale.set(1, 0.78, 0.82);
      arm.add(m);
      arm.rotation.z = s * -0.35;
      this.content.add(arm);
    }

    // --- oyoqlar (baxmal)
    this.feetMat = new MeshPhysicalMaterial({ roughness: 0.8, sheen: 1, sheenColor: '#ffffff', sheenRoughness: 0.4 });
    const footGeo = new SphereGeometry(0.24, 32, 20);
    for (const s of [-1, 1]) {
      const f = new Mesh(footGeo, this.feetMat);
      f.scale.set(1, 0.55, 1.3);
      f.position.set(s * 0.38, -1.04, 0.24);
      this.content.add(f);
      this.feet.push(f);
    }

    // --- yuz
    const eyeMat = new MeshPhysicalMaterial({ color: '#25102E', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 });
    const shineMat = new MeshBasicMaterial({ color: '#ffffff' });
    const face = new Group();
    for (const s of [-1, 1]) {
      const g = new Group();
      const ball = new Mesh(new SphereGeometry(0.115, 32, 20), eyeMat);
      ball.scale.set(0.85, 1.15, 0.5);
      g.add(ball);
      const shine = new Mesh(new SphereGeometry(0.034, 12, 8), shineMat);
      shine.position.set(0.03, 0.05, 0.05);
      g.add(shine);
      const shine2 = new Mesh(new SphereGeometry(0.016, 10, 6), shineMat);
      shine2.position.set(-0.03, -0.045, 0.05);
      g.add(shine2);
      g.position.set(s * 0.31, 0.1, 0.955);
      g.rotation.y = s * 0.3;
      this.eyeBall.push(g);
      this.eyesOpen.add(g);

      const arc = new Mesh(new TorusGeometry(0.085, 0.026, 10, 24, Math.PI), eyeMat);
      arc.position.set(s * 0.31, 0.08, 0.965);
      arc.rotation.y = s * 0.3;
      this.eyesHappy.add(arc);
    }
    this.eyesHappy.visible = false;
    face.add(this.eyesOpen, this.eyesHappy);

    this.mouthSmile = new Mesh(new TorusGeometry(0.075, 0.022, 10, 28, Math.PI), eyeMat);
    this.mouthSmile.rotation.z = Math.PI;
    this.mouthSmile.position.set(0, -0.14, 0.99);
    this.mouthOpen = new Mesh(new SphereGeometry(0.075, 24, 16), new MeshPhysicalMaterial({ color: '#3B0F1A', roughness: 0.4 }));
    this.mouthOpen.scale.set(1, 0.8, 0.35);
    this.mouthOpen.position.set(0, -0.17, 0.985);
    this.mouthOpen.visible = false;
    face.add(this.mouthSmile, this.mouthOpen);

    const blush = radialTexture('rgba(255,96,140,0.75)', 'rgba(255,96,140,0)');
    for (const s of [-1, 1]) {
      const cheek = new Sprite(new SpriteMaterial({ map: blush, depthWrite: false, transparent: true, opacity: 0.85 }));
      cheek.scale.set(0.32, 0.2, 1);
      cheek.position.set(s * 0.5, -0.09, 0.93);
      face.add(cheek);
    }
    this.content.add(face);

    // --- jingalak antenna
    this.tubeMat = new MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.8 });
    const curve = new CatmullRomCurve3([
      new Vector3(0, 0, 0),
      new Vector3(0, 0.22, 0.02),
      new Vector3(0.14, 0.36, 0.03),
      new Vector3(0.18, 0.52, 0),
      new Vector3(0.06, 0.6, -0.02),
      new Vector3(-0.04, 0.54, 0),
      new Vector3(-0.02, 0.66, 0),
      new Vector3(0.02, 0.8, 0),
    ]);
    this.antenna.add(new Mesh(new TubeGeometry(curve, 64, 0.032, 10), this.tubeMat));
    this.glowMat = new MeshStandardMaterial({ emissiveIntensity: 2.4, roughness: 0.3 });
    const bulb = new Mesh(new SphereGeometry(0.085, 24, 16), this.glowMat);
    bulb.position.set(0.02, 0.85, 0);
    this.antenna.add(bulb);
    this.glowSprite = new SpriteMaterial({
      map: radialTexture('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'),
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.75,
    });
    const halo = new Sprite(this.glowSprite);
    halo.scale.setScalar(0.62);
    halo.position.copy(bulb.position);
    this.antenna.add(halo);
    this.antenna.position.set(0, 0.86, 0);
    this.content.add(this.antenna);

    // --- kiyim joylari
    for (const g of Object.values(this.slots)) this.content.add(g);

    // --- kontakt soya
    this.shadow = new Mesh(
      new PlaneGeometry(2.6, 2.6),
      new MeshBasicMaterial({
        map: radialTexture('rgba(30,10,40,0.55)', 'rgba(30,10,40,0)'),
        transparent: true,
        depthWrite: false,
      }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.set(0, -1.19, 0.15);
    this.shadow.scale.set(1, 0.6, 1);
    this.root.add(this.shadow);

    this.applyPalette(this.paletteId, true);
  }

  // ---------------------------------------------------------------- ranglar

  private paletteTargets(id: PaletteId): Record<string, string> {
    const p = PALETTES[id];
    return {
      c1: p.fur[0],
      c2: p.fur[1],
      c3: p.fur[2],
      rim: p.rim,
      feet: p.feet,
      tube: p.antenna,
      glow: p.glow,
    };
  }

  private colorRefs(): Record<string, Color[]> {
    return {
      c1: this.furMats.map((m) => m.uniforms.uC1.value),
      c2: this.furMats.map((m) => m.uniforms.uC2.value),
      c3: this.furMats.map((m) => m.uniforms.uC3.value),
      rim: this.furMats.map((m) => m.uniforms.uRim.value),
      feet: [this.feetMat.color],
      tube: [this.tubeMat.color],
      glow: [this.glowMat.color, this.glowMat.emissive, this.glowSprite.color],
    };
  }

  applyPalette(id: PaletteId, instant = false): void {
    this.paletteId = id;
    const targets = this.paletteTargets(id);
    const refs = this.colorRefs();
    for (const [k, hex] of Object.entries(targets)) {
      const first = refs[k]?.[0];
      if (!first) continue;
      this.palFrom.set(k, first.clone());
      this.palTo.set(k, new Color(hex));
    }
    this.palT = instant ? 1 : 0;
    if (instant) this.blendPalette(1);
    else this.react('happy', 0.9);
  }

  get palette(): PaletteId {
    return this.paletteId;
  }

  private blendPalette(t: number): void {
    const refs = this.colorRefs();
    for (const [k, list] of Object.entries(refs)) {
      const a = this.palFrom.get(k);
      const b = this.palTo.get(k);
      if (!a || !b) continue;
      for (const c of list) c.copy(a).lerp(b, t);
    }
  }

  setLighting(ambient: number, rimStrength: number, ao: number): void {
    for (const m of this.furMats) {
      m.uniforms.uAmbient.value = ambient;
      m.uniforms.uRimStrength.value = rimStrength;
      m.uniforms.uAO.value = ao;
    }
  }

  // ---------------------------------------------------------------- kiyimlar

  setOutfit(slot: Slot, id: OutfitId | null, silent = false): void {
    const cur = this.worn[slot];
    if (cur?.id === id) return;
    if (cur) {
      cur.leaving = this.time;
      this.leaving.push(cur);
      this.worn[slot] = null;
    }
    if (id) {
      const def = OUTFIT_BY_ID.get(id);
      if (!def || def.slot !== slot) return;
      const obj = this.outfit(id);
      obj.scale.setScalar(silent ? 1 : 0.001);
      this.slots[slot].add(obj);
      this.worn[slot] = { id, obj, born: silent ? -10 : this.time };
      if (!silent) {
        this.kick(0.22);
        this.react('happy', 1.1);
        this.opts.onBurst?.(new Vector3(0, slot === 'head' ? 1.1 : slot === 'face' ? 0.1 : -0.4, 0.8), 'sparkle');
      }
    }
    const head = this.worn.head ? OUTFIT_BY_ID.get(this.worn.head.id) : undefined;
    this.antenna.visible = !head?.hidesAntenna;
    // bosh kiyim bo'lsa, tepadagi mo'ynani qisqartiramiz — kiyim "o'tirib" turadi
    this.capTarget = head?.hidesAntenna ? (head.id === 'crown' ? 0.55 : 1) : 0;
    const shoes = !!this.worn.feet;
    for (const f of this.feet) f.visible = !shoes;
  }

  private outfit(id: OutfitId): Object3D {
    let obj = this.wardrobe.get(id);
    if (!obj) {
      obj = buildOutfit(id);
      obj.userData.baseScale = obj.scale.clone();
      this.wardrobe.set(id, obj);
    }
    return obj;
  }

  /**
   * Barcha kiyimlarni oldindan quradi va bitta guruhda qaytaradi — Stage ularning
   * shaderlarini fon rejimida kompilyatsiya qiladi, shunda birinchi bosishda "qotish" bo'lmaydi.
   */
  warmupGroup(): Group {
    const g = new Group();
    for (const id of OUTFIT_BY_ID.keys()) {
      const o = this.outfit(id);
      if (!o.parent) g.add(o);
    }
    return g;
  }

  dispose(): void {
    for (const o of this.wardrobe.values()) disposeDeep(o);
    this.wardrobe.clear();
  }

  // ---------------------------------------------------------------- muloqot

  /** -1..1 oralig'ida: kursor qayerda ekanligi (Shafaq markaziga nisbatan). */
  lookAt(nx: number, ny: number): void {
    this.targetYaw = clamp(nx, -1, 1) * 0.5;
    this.targetPitch = clamp(-ny, -1, 1) * 0.28;
  }

  setBaseYaw(y: number): void {
    this.baseYaw = y;
  }

  play(kind: Action): void {
    this.action = { kind, t0: this.time };
    this.react('happy', kind === 'spin' ? 1.2 : 1.6);
    if (kind === 'wave') this.talkUntil = this.time + 1.4;
    this.kick(0.18);
  }

  /** Bosilganda: quvonadi, ketma-ket ko'p bossangiz — hayron bo'ladi. */
  poke(): void {
    const now = this.time;
    this.hitCount = this.hitCount.filter((t) => now - t < 2.5);
    this.hitCount.push(now);
    this.kick(0.35);
    if (this.hitCount.length >= 4) {
      this.play('spin');
      this.hitCount = [];
    } else {
      this.react('happy', 1.2);
      this.opts.onBurst?.(new Vector3(0, 0.9, 0.9), 'heart');
    }
  }

  private react(kind: 'happy', dur: number): void {
    if (kind === 'happy') this.happyUntil = this.time + dur;
  }

  private kick(amount: number): void {
    this.squashVel += amount * 9;
  }

  // ---------------------------------------------------------------- kadr

  update(dt: number, wind: number): void {
    this.time += dt;
    const t = this.time;
    this.cap = damp(this.cap, this.capTarget, 6, dt);
    for (const m of this.furMats) {
      m.uniforms.uCapAmt.value = this.cap;
      m.uniforms.uTime.value = t;
      m.uniforms.uForce.value.set(0, -0.06 + wind, 0);
    }

    if (this.palT < 1) {
      this.palT = Math.min(1, this.palT + dt / 0.7);
      this.blendPalette(easeInOut(this.palT));
    }

    // prujinali "squash"
    const k = 90;
    const c = 9;
    this.squashVel += (-k * this.squash - c * this.squashVel) * dt;
    this.squash += this.squashVel * dt;

    const breath = Math.sin(t * 2.2) * 0.022;
    let jumpY = 0;
    let spin = 0;
    let wave = 0;
    if (this.action) {
      const p = (t - this.action.t0) / (this.action.kind === 'wave' ? 1.8 : this.action.kind === 'jump' ? 0.85 : 1.0);
      if (p >= 1) {
        if (this.action.kind === 'jump') this.kick(0.3);
        this.action = null;
      } else if (this.action.kind === 'jump') {
        jumpY = Math.sin(p * Math.PI) * 0.9;
      } else if (this.action.kind === 'spin') {
        spin = easeInOut(p) * Math.PI * 2;
        jumpY = Math.sin(p * Math.PI) * 0.25;
      } else {
        wave = Math.sin(Math.min(1, p * 4) * Math.PI * 0.5) * (1 - Math.max(0, (p - 0.8) / 0.2));
      }
    }

    const sy = 1 + breath - this.squash;
    const sxz = 1 - breath * 0.5 + this.squash * 0.6;
    this.pivot.scale.set(sxz, sy, sxz);
    this.pivot.position.y = -1.18 + jumpY;
    const sh = 1 - jumpY * 0.45;
    this.shadow.scale.set(sh, 0.6 * sh, 1);
    (this.shadow.material as MeshBasicMaterial).opacity = 0.9 * sh;

    // qarash
    this.yaw = damp(this.yaw, this.targetYaw + this.baseYaw, 5, dt);
    this.pitch = damp(this.pitch, this.targetPitch, 5, dt);
    const idleSway = Math.sin(t * 0.9) * 0.05;
    this.turn.rotation.set(this.pitch, this.yaw + spin + idleSway, Math.sin(t * 1.3) * 0.025);
    this.eyeX = damp(this.eyeX, this.targetYaw * 0.08, 8, dt);
    this.eyeY = damp(this.eyeY, this.targetPitch * 0.08, 8, dt);
    this.eyeBall.forEach((g, i) => {
      g.position.x = (i === 0 ? -0.31 : 0.31) + this.eyeX;
      g.position.y = 0.1 + this.eyeY;
    });

    // ko'z qisish
    if (t > this.nextBlink && this.blinkT < 0) this.blinkT = 0;
    let lid = 1;
    if (this.blinkT >= 0) {
      this.blinkT += dt;
      const p = this.blinkT / 0.16;
      lid = Math.max(0.08, Math.abs(1 - 2 * Math.min(1, p)));
      if (p >= 1) {
        this.blinkT = -1;
        this.nextBlink = t + 2.2 + Math.random() * 3.5;
        lid = 1;
      }
    }
    for (const g of this.eyeBall) g.scale.y = lid;

    const happy = t < this.happyUntil;
    this.eyesOpen.visible = !happy;
    this.eyesHappy.visible = happy;
    const talking = t < this.talkUntil || happy;
    this.mouthSmile.visible = !talking;
    this.mouthOpen.visible = talking;
    if (talking) this.mouthOpen.scale.y = t < this.talkUntil ? 0.45 + Math.abs(Math.sin(t * 13)) * 0.6 : 0.9;

    // qo'llar
    const armIdle = Math.sin(t * 2.2) * 0.08;
    this.armL.rotation.z = 0.35 + armIdle + (happy ? Math.sin(t * 10) * 0.15 : 0);
    this.armR.rotation.z = -0.35 - armIdle + wave * (2.3 + Math.sin(t * 14) * 0.35) - (happy && !wave ? Math.sin(t * 10) * 0.15 : 0);

    // antenna — inersiyali prujina
    const drive = (this.targetYaw - this.yaw) * 2 + this.squashVel * 0.02;
    this.antVel += (-30 * this.antAngle - 3.2 * this.antVel + drive * 14) * dt;
    this.antAngle += this.antVel * dt;
    this.antenna.rotation.z = this.antAngle * 0.4 + Math.sin(t * 1.6) * 0.06;
    this.antenna.rotation.x = Math.sin(t * 1.1) * 0.05;
    this.glowSprite.opacity = 0.55 + Math.sin(t * 3) * 0.2;

    // kiyimlar animatsiyasi
    for (const w of Object.values(this.worn)) {
      if (!w) continue;
      (w.obj.userData.tick as ((t: number) => void) | undefined)?.(t);
      const p = clamp((t - w.born) / 0.6, 0, 1);
      const s = p >= 1 ? 1 : Math.max(0.001, easeOutBack(p));
      const base = w.obj.userData.baseScale as Vector3;
      w.obj.scale.set(base.x * s, base.y * s, base.z * s);
    }
    for (let i = this.leaving.length - 1; i >= 0; i--) {
      const w = this.leaving[i]!;
      const p = clamp((t - (w.leaving ?? t)) / 0.25, 0, 1);
      const b = w.obj.userData.baseScale as Vector3;
      w.obj.scale.copy(b).multiplyScalar(Math.max(0.001, 1 - p));
      if (p >= 1) {
        w.obj.removeFromParent();
        const base = w.obj.userData.baseScale as Vector3;
        w.obj.scale.copy(base);
        this.leaving.splice(i, 1);
      }
    }
  }
}
