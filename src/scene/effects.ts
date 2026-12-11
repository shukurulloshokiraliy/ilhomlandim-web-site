import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Points,
  PointsMaterial,
  ShaderMaterial,
  Vector3,
  type Texture,
} from 'three';

/** Bir martalik uchqunlar/yurakchalar portlashi uchun kichik zarrachalar tizimi. */
export class Bursts {
  readonly points: Points;
  private readonly pos: Float32Array;
  private readonly vel: Float32Array;
  private readonly life: Float32Array;
  private readonly color: Float32Array;
  private readonly size: Float32Array;
  private readonly alpha: Float32Array;
  private cursor = 0;
  private readonly n: number;

  constructor(n = 96) {
    this.n = n;
    this.pos = new Float32Array(n * 3);
    this.vel = new Float32Array(n * 3);
    this.life = new Float32Array(n);
    this.color = new Float32Array(n * 3);
    this.size = new Float32Array(n);
    this.alpha = new Float32Array(n);
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(this.pos, 3));
    geo.setAttribute('aColor', new BufferAttribute(this.color, 3));
    geo.setAttribute('aSize', new BufferAttribute(this.size, 1));
    geo.setAttribute('aAlpha', new BufferAttribute(this.alpha, 1));
    const mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uScale: { value: 300 } },
      vertexShader: /* glsl */ `
        attribute vec3 aColor; attribute float aSize; attribute float aAlpha;
        uniform float uScale;
        varying vec3 vColor; varying float vAlpha;
        void main(){
          vColor = aColor; vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uScale / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor; varying float vAlpha;
        void main(){
          vec2 p = gl_PointCoord * 2.0 - 1.0;
          // 4 nurli yulduzcha
          float star = max(0.0, 1.0 - (abs(p.x) * abs(p.y) * 14.0 + length(p) * 0.85));
          float core = smoothstep(0.35, 0.0, length(p));
          float a = clamp(star + core, 0.0, 1.0) * vAlpha;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vColor * a, a);
          #include <colorspace_fragment>
        }`,
    });
    this.points = new Points(geo, mat);
    this.points.frustumCulled = false;
  }

  setPixelScale(s: number): void {
    (this.points.material as ShaderMaterial).uniforms.uScale!.value = s;
  }

  emit(at: Vector3, count: number, palette: readonly string[], speed = 2.2): void {
    const c = new Color();
    for (let k = 0; k < count; k++) {
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.n;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const sp = speed * (0.4 + Math.random() * 0.8);
      this.pos.set([at.x, at.y, at.z], i * 3);
      this.vel.set(
        [Math.sin(ph) * Math.cos(th) * sp, Math.abs(Math.cos(ph)) * sp * 1.1 + 0.6, Math.sin(ph) * Math.sin(th) * sp * 0.6],
        i * 3,
      );
      this.life[i] = 1;
      c.set(palette[k % palette.length] ?? '#ffffff');
      this.color.set([c.r, c.g, c.b], i * 3);
      this.size[i] = 0.18 + Math.random() * 0.22;
    }
  }

  update(dt: number): void {
    let alive = false;
    for (let i = 0; i < this.n; i++) {
      const l = this.life[i]!;
      if (l <= 0) {
        this.alpha[i] = 0;
        continue;
      }
      alive = true;
      const nl = l - dt / 1.1;
      this.life[i] = nl;
      this.vel[i * 3 + 1]! -= 3.2 * dt;
      for (let a = 0; a < 3; a++) {
        this.vel[i * 3 + a]! *= 1 - 1.6 * dt;
        this.pos[i * 3 + a]! += this.vel[i * 3 + a]! * dt;
      }
      this.alpha[i] = Math.max(0, nl) * Math.min(1, (1 - nl) * 8);
    }
    const g = this.points.geometry;
    g.getAttribute('position').needsUpdate = true;
    g.getAttribute('aAlpha').needsUpdate = true;
    g.getAttribute('aColor').needsUpdate = alive;
    g.getAttribute('aSize').needsUpdate = alive;
  }
}

/** Qishki qor — yengil Points, kamera atrofida aylanib turadi. */
export class Snow {
  readonly points: Points;
  private readonly pos: Float32Array;
  private readonly speed: Float32Array;
  private readonly n: number;
  private readonly box = new Vector3(16, 10, 8);

  constructor(n: number, map: Texture) {
    this.n = n;
    this.pos = new Float32Array(n * 3);
    this.speed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      this.pos[i * 3] = (Math.random() - 0.5) * this.box.x;
      this.pos[i * 3 + 1] = (Math.random() - 0.5) * this.box.y;
      this.pos[i * 3 + 2] = -Math.random() * this.box.z + 2;
      this.speed[i] = 0.25 + Math.random() * 0.45;
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(this.pos, 3));
    this.points = new Points(
      geo,
      new PointsMaterial({ size: 0.09, map, transparent: true, depthWrite: false, opacity: 0.85, sizeAttenuation: true }),
    );
    this.points.frustumCulled = false;
  }

  setColor(hex: string, opacity: number): void {
    const m = this.points.material as PointsMaterial;
    m.color.set(hex);
    m.opacity = opacity;
  }

  update(dt: number, t: number, scrollVel: number): void {
    const hy = this.box.y / 2;
    for (let i = 0; i < this.n; i++) {
      const y = i * 3 + 1;
      this.pos[y]! -= (this.speed[i]! + scrollVel * 0.6) * dt;
      this.pos[i * 3]! += Math.sin(t * 0.8 + i) * 0.12 * dt;
      if (this.pos[y]! < -hy) this.pos[y] = hy;
      if (this.pos[y]! > hy) this.pos[y] = -hy;
    }
    this.points.geometry.getAttribute('position').needsUpdate = true;
  }
}
