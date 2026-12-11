import {
  AddEquation,
  BufferGeometry,
  CustomBlending,
  MaxEquation,
  OneFactor,
  ZeroFactor,
  Color,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
  Vector3,
} from 'three';

/**
 * "Shell" usulidagi mo'yna: bitta geometriya N qavat bo'lib, bitta draw call'da
 * instancing orqali chiziladi. Tolalar 3D xesh to'rida hosil bo'ladi (UV choki yo'q),
 * alpha-to-coverage bilan qirralari yumshoq chiqadi va saralash talab qilinmaydi.
 */

const vertexShader = /* glsl */ `
  attribute float aShell;
  uniform float uFurLen;
  uniform float uTime;
  uniform vec3 uForce;      // og'irlik + shamol (obyekt fazosida)
  uniform vec3 uFaceDir;    // yuz qismida mo'yna kaltaroq
  uniform float uLump;      // pompon notekisligi
  uniform float uFaceAmt;
  uniform float uCapAmt;
  varying vec3 vNormalV;
  varying vec3 vObjN;
  varying vec3 vViewPos;
  varying float vT;

  void main() {
    float t = aShell;
    vec3 n = normalize(normal);
    float lump = uLump * (sin(n.x * 7.3 + 1.3) * sin(n.y * 6.1 + 0.4) * sin(n.z * 7.7 + 2.1));
    float face = smoothstep(0.78, 0.97, dot(n, uFaceDir));
    float cap = smoothstep(0.35, 0.7, n.y) * uCapAmt;
    float len = uFurLen * (1.0 - 0.6 * face * uFaceAmt) * (1.0 - 0.8 * cap);
    vec3 p = position * (1.0 + lump) + n * t * len;
    float sway = sin(uTime * 1.7 + n.x * 3.0 + n.y * 2.0) * 0.012;
    p += (uForce + vec3(sway, 0.0, sway)) * t * t;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vNormalV = normalize(normalMatrix * n);
    vObjN = n;
    vViewPos = mv.xyz;
    vT = t;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uC1;
  uniform vec3 uC2;
  uniform vec3 uC3;
  uniform vec3 uRim;
  uniform vec3 uKeyDir;
  uniform float uAmbient;
  uniform float uDensity;
  uniform float uRimStrength;
  uniform float uAO;
  uniform vec3 uGradDir;
  varying vec3 vNormalV;
  varying vec3 vObjN;
  varying vec3 vViewPos;
  varying float vT;

  float hash13(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }

  void main() {
    vec3 q = vObjN * uDensity;
    vec3 cell = floor(q);
    float h = hash13(cell);
    vec3 lean = vec3(hash13(cell + 17.0), hash13(cell + 43.0), hash13(cell + 71.0)) - 0.5;
    vec3 jitter = vec3(hash13(cell + 5.0), hash13(cell + 9.0), hash13(cell + 13.0)) - 0.5;
    vec3 f = fract(q) - 0.5 - jitter * 0.3 - lean * vT * 0.45;
    float alpha = 1.0;
    if (vT > 0.001) {
      float strandLen = mix(0.7, 1.0, h);
      // qalin, bir-biriga kirib ketadigan tolalar: yumshoq "plush" ko'rinish, donadorliksiz
      float thick = 0.95 * (1.0 - pow(vT / strandLen, 1.7));
      float r = length(f);
      alpha = smoothstep(thick, thick - 0.45, r);
      if (vT > strandLen) alpha = 0.0;
      if (alpha < 0.02) discard;
    }

    float g = dot(vObjN, uGradDir) * 0.5 + 0.5;
    // o'rta rang ustun bo'lsin: yorug' rang faqat eng yuqori nuqtada
    vec3 col = g > 0.62 ? mix(uC2, uC1, smoothstep(0.62, 1.0, g)) : mix(uC3, uC2, smoothstep(0.1, 0.62, g));
    col *= mix(uAO, 1.0, smoothstep(0.0, 0.85, vT)) * mix(0.985, 1.015, h);

    vec3 N = normalize(vNormalV);
    vec3 V = normalize(-vViewPos);
    float wrap = max(0.0, (dot(N, uKeyDir) + 0.55) / 1.55);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    col = col * (uAmbient + wrap * 0.62) + uRim * rim * uRimStrength * (0.25 + vT * 0.75);

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export interface FurOptions {
  shells: number;
  furLength: number;
  density: number;
  lump?: number;
  faceDir?: Vector3;
}

export type FurMaterial = ShaderMaterial & {
  uniforms: {
    uFurLen: { value: number };
    uTime: { value: number };
    uForce: { value: Vector3 };
    uFaceDir: { value: Vector3 };
    uLump: { value: number };
    uFaceAmt: { value: number };
    uCapAmt: { value: number };
    uC1: { value: Color };
    uC2: { value: Color };
    uC3: { value: Color };
    uRim: { value: Color };
    uKeyDir: { value: Vector3 };
    uAmbient: { value: number };
    uDensity: { value: number };
    uRimStrength: { value: number };
    uAO: { value: number };
    uGradDir: { value: Vector3 };
  };
};

export function createFurMaterial(opts: FurOptions): FurMaterial {
  const mat = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    alphaToCoverage: true,
    // Rang almashtiriladi, alfa esa MAX bilan yoziladi: ichki qavatlar shaffof sahifani
    // "teshib" ko'rsatmaydi (aks holda mo'yna oqarib, donador ko'rinadi).
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: ZeroFactor,
    blendEquationAlpha: MaxEquation,
    blendSrcAlpha: OneFactor,
    blendDstAlpha: OneFactor,
    uniforms: {
      uFurLen: { value: opts.furLength },
      uTime: { value: 0 },
      uForce: { value: new Vector3(0, -0.05, 0) },
      uFaceDir: { value: (opts.faceDir ?? new Vector3(0, 0, 1)).clone().normalize() },
      uLump: { value: opts.lump ?? 0.035 },
      uFaceAmt: { value: opts.faceDir ? 1 : 0 },
      uCapAmt: { value: 0 },
      uC1: { value: new Color() },
      uC2: { value: new Color() },
      uC3: { value: new Color() },
      uRim: { value: new Color() },
      uKeyDir: { value: new Vector3(0.45, 0.6, 0.66).normalize() },
      uAmbient: { value: 0.42 },
      uDensity: { value: opts.density },
      uRimStrength: { value: 0.55 },
      uAO: { value: 0.55 },
      uGradDir: { value: new Vector3(-0.35, 0.85, 0.35).normalize() },
    },
  });
  return mat as FurMaterial;
}

/** Oddiy geometriyani N qavatli instanced mo'ynaga aylantiradi. */
export function createFurMesh(base: BufferGeometry, shells: number, material: FurMaterial): Mesh {
  const geo = new InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.getAttribute('position'));
  geo.setAttribute('normal', base.getAttribute('normal'));
  const t = new Float32Array(shells);
  for (let i = 0; i < shells; i++) t[i] = i / (shells - 1);
  geo.setAttribute('aShell', new InstancedBufferAttribute(t, 1));
  geo.instanceCount = shells;
  base.computeBoundingSphere();
  geo.boundingSphere = base.boundingSphere?.clone() ?? null;
  if (geo.boundingSphere) geo.boundingSphere.radius *= 1.4;
  const mesh = new Mesh(geo, material);
  mesh.frustumCulled = false;
  return mesh;
}
