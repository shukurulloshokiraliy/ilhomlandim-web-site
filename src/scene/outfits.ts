import {
  CanvasTexture,
  Euler,
  Color,
  ExtrudeGeometry,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Shape,
  SRGBColorSpace,
  Vector3,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  CircleGeometry,
  CapsuleGeometry,
  type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { doppiTexture, stripeTexture } from './textures';

import { OUTFIT_BY_ID, type OutfitId } from './catalog';

export type { OutfitId, Slot } from './catalog';

const velvet = (color: string, sheen = '#ffffff') =>
  new MeshPhysicalMaterial({ color, roughness: 0.85, sheen: 1, sheenColor: sheen, sheenRoughness: 0.45 });

const gloss = (color: string, rough = 0.3) =>
  new MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 1, clearcoatRoughness: 0.15 });

function santa(): Object3D {
  const g = new Group();
  const pts: Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push(new Vector2(0.66 * Math.pow(1 - t, 1.15) + 0.004, t * 1.05));
  }
  const cone = new LatheGeometry(pts, 48);
  // uchini yon tomonga egamiz
  const pos = cone.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setX(i, pos.getX(i) + 0.42 * Math.pow(y, 2.2));
    pos.setY(i, y - 0.18 * Math.pow(y, 3));
  }
  cone.computeVertexNormals();
  const red = velvet('#D3263E', '#FF9DAA');
  const white = velvet('#FFF8F0', '#ffffff');
  g.add(new Mesh(cone, red));
  const brim = new Mesh(new TorusGeometry(0.64, 0.13, 20, 64), white);
  brim.rotation.x = Math.PI / 2;
  brim.position.y = 0.02;
  g.add(brim);
  const ball = new Mesh(new SphereGeometry(0.13, 24, 16), white);
  ball.position.set(0.44, 0.88, 0);
  g.add(ball);
  g.position.set(0.02, 0.86, -0.02);
  g.rotation.set(-0.08, 0, -0.16);
  return g;
}

/** Tekis aylanani yumaloq kvadratga (superellips) aylantiradi — do'ppi shakli. */
function squircle(geo: CylinderGeometry, p = 4): CylinderGeometry {
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 1e-5) continue;
    const a = Math.atan2(z, x) + Math.PI / 4;
    const k = 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), p) + Math.pow(Math.abs(Math.sin(a)), p), 1 / p);
    const s = 0.86 * k;
    pos.setX(i, x * s);
    pos.setZ(i, z * s);
  }
  geo.computeVertexNormals();
  return geo;
}

function doppi(): Object3D {
  const g = new Group();
  const map = doppiTexture();
  const side = new MeshPhysicalMaterial({ map, roughness: 0.75, sheen: 0.6, sheenColor: '#ffffff', sheenRoughness: 0.5 });
  const top = velvet('#16131B', '#6B6380');
  const body = squircle(new CylinderGeometry(0.76, 0.9, 0.38, 96, 1, false));
  const m = new Mesh(body, [side, top, top]);
  g.add(m);
  g.position.set(0, 0.7, -0.04);
  g.rotation.set(-0.14, 0.3, 0.06);
  return g;
}

function crown(): Object3D {
  const g = new Group();
  const geo = new CylinderGeometry(0.4, 0.43, 0.26, 120, 1, true);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0) {
      const a = Math.atan2(pos.getZ(i), pos.getX(i));
      pos.setY(i, pos.getY(i) + 0.16 * Math.pow(Math.max(0, Math.cos(a * 5)), 3));
    }
  }
  geo.computeVertexNormals();
  const gold = new MeshStandardMaterial({ color: '#FFC44D', metalness: 1, roughness: 0.22, side: DoubleSide });
  g.add(new Mesh(geo, gold));
  const band = new Mesh(new TorusGeometry(0.43, 0.035, 12, 64), gold);
  band.rotation.x = Math.PI / 2;
  band.position.y = -0.12;
  g.add(band);
  const gems = ['#FF4D7E', '#5AB0FF', '#FF4D7E', '#7CE3C5', '#B58CFF'];
  gems.forEach((c, i) => {
    const a = (i / 5) * Math.PI * 2;
    const gem = new Mesh(new SphereGeometry(0.05, 16, 12), gloss(c, 0.08));
    gem.position.set(Math.cos(a) * 0.405, 0.3, Math.sin(a) * 0.405);
    g.add(gem);
  });
  g.scale.setScalar(1.3);
  g.position.set(0, 0.98, 0);
  g.rotation.set(-0.06, 0.6, 0.12);
  return g;
}

function headphones(): Object3D {
  const g = new Group();
  const dark = gloss('#211C33', 0.45);
  const band = new Mesh(new TorusGeometry(1.12, 0.06, 14, 64, Math.PI), dark);
  band.position.y = 0.06;
  g.add(band);
  const glow = new MeshStandardMaterial({ color: '#C4B5FD', emissive: '#A78BFA', emissiveIntensity: 2.2 });
  for (const s of [-1, 1]) {
    const cup = new Mesh(new CylinderGeometry(0.28, 0.28, 0.2, 40), dark);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(s * 1.1, 0.06, 0);
    g.add(cup);
    const ring = new Mesh(new TorusGeometry(0.19, 0.03, 12, 40), glow);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(s * 1.21, 0.06, 0);
    g.add(ring);
    const pad = new Mesh(new TorusGeometry(0.22, 0.07, 12, 40), velvet('#2E2747', '#8C7CF0'));
    pad.rotation.y = Math.PI / 2;
    pad.position.set(s * 0.98, 0.06, 0);
    g.add(pad);
  }
  g.rotation.x = -0.1;
  return g;
}

function bow(): Object3D {
  const g = new Group();
  const pink = velvet('#FF6F91', '#FFD0DC');
  for (const s of [-1, 1]) {
    const lobe = new Mesh(new SphereGeometry(0.2, 32, 20), pink);
    lobe.scale.set(1.25, 0.8, 0.45);
    lobe.position.x = s * 0.2;
    lobe.rotation.z = s * 0.35;
    g.add(lobe);
  }
  const knot = new Mesh(new SphereGeometry(0.085, 20, 14), velvet('#E8466D', '#FFC2D1'));
  g.add(knot);
  g.position.set(0.55, 0.86, 0.38);
  g.lookAt(1.2, 1.9, 0.9);
  return g;
}

function glassesBase(frameColor: string, lensColor: string, lensOpacity: number): Group {
  const g = new Group();
  const frame = gloss(frameColor, 0.25);
  const lens = new MeshPhysicalMaterial({
    color: lensColor,
    transparent: true,
    opacity: lensOpacity,
    roughness: 0.05,
    clearcoat: 1,
    depthWrite: false,
  });
  for (const s of [-1, 1]) {
    const rim = new Mesh(new TorusGeometry(0.2, 0.028, 12, 48), frame);
    rim.position.set(s * 0.33, 0, 0);
    g.add(rim);
    const l = new Mesh(new CircleGeometry(0.19, 40), lens);
    l.position.set(s * 0.33, 0, 0.002);
    g.add(l);
    const arm = new Mesh(new CapsuleGeometry(0.018, 0.5, 4, 8), frame);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(s * 0.52, 0.02, -0.26);
    arm.rotation.z = s * 0.25;
    g.add(arm);
  }
  const bridge = new Mesh(new TorusGeometry(0.07, 0.022, 8, 20, Math.PI), frame);
  bridge.position.y = 0.04;
  g.add(bridge);
  g.position.set(0, 0.11, 1.08);
  return g;
}

const glasses = () => glassesBase('#2A2340', '#BFE3FF', 0.18);
const shades = () => glassesBase('#FF5C8A', '#2B1230', 0.82);

function bowtie(): Object3D {
  const g = new Group();
  const m = gloss('#3A8DDE', 0.35);
  for (const s of [-1, 1]) {
    const w = new Mesh(new CylinderGeometry(0.02, 0.15, 0.24, 3), m);
    w.rotation.z = (s * Math.PI) / 2;
    w.position.x = s * 0.13;
    w.scale.z = 0.5;
    g.add(w);
  }
  g.add(new Mesh(new SphereGeometry(0.06, 16, 12), m));
  g.position.set(0, -0.6, 0.86);
  g.rotation.x = -0.45;
  return g;
}


function cap(): Object3D {
  const g = new Group();
  const blue = velvet('#3A8DDE', '#B8DBFF');
  const dome = new Mesh(new SphereGeometry(0.8, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), blue);
  dome.scale.set(1, 0.72, 1);
  g.add(dome);
  // soyabon: yassilangan ellipsoid, oldinga chiqib turadi
  const brim = new Mesh(new SphereGeometry(0.62, 40, 16), gloss('#2C74BF', 0.5));
  brim.scale.set(0.9, 0.05, 0.9);
  brim.position.set(0, 0.03, 0.6);
  brim.rotation.x = 0.12;
  g.add(brim);
  const btn = new Mesh(new SphereGeometry(0.06, 16, 12), velvet('#F0627A'));
  btn.position.y = 0.58;
  g.add(btn);
  g.position.set(0, 0.6, 0.02);
  g.rotation.set(-0.16, 0, 0.06);
  return g;
}

function knit(a: string, b: string): MeshPhysicalMaterial {
  const map = stripeTexture(a, b, 24);
  map.repeat.set(3, 1);
  return new MeshPhysicalMaterial({ map, roughness: 0.95, sheen: 1, sheenColor: '#ffffff', sheenRoughness: 0.6 });
}

function beanie(): Object3D {
  const g = new Group();
  const mat = knit('#E07A4F', '#D26B42');
  const dome = new Mesh(new SphereGeometry(0.76, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  dome.scale.set(1, 0.86, 1);
  g.add(dome);
  const cuff = new Mesh(new CylinderGeometry(0.79, 0.8, 0.24, 64, 1, true), knit('#C9643B', '#B95A34'));
  cuff.position.y = 0.06;
  g.add(cuff);
  const pom = new Mesh(new SphereGeometry(0.17, 24, 16), velvet('#FFF4E6'));
  pom.position.y = 0.68;
  g.add(pom);
  g.position.set(0, 0.72, 0);
  g.rotation.set(-0.12, 0, -0.08);
  return g;
}

function bucket(): Object3D {
  const g = new Group();
  const pts = [
    new Vector2(0.95, -0.17),
    new Vector2(0.78, -0.08),
    new Vector2(0.6, 0.0),
    new Vector2(0.56, 0.2),
    new Vector2(0.5, 0.36),
    new Vector2(0.3, 0.42),
    new Vector2(0.001, 0.43),
  ];
  const geo = new LatheGeometry(pts, 64);
  const mat = new MeshPhysicalMaterial({ color: '#CDBB9C', roughness: 0.9, sheen: 0.7, sheenColor: '#fff6e0', side: DoubleSide });
  g.add(new Mesh(geo, mat));
  const band = new Mesh(new CylinderGeometry(0.585, 0.6, 0.09, 64, 1, true), new MeshPhysicalMaterial({ color: '#2B2A33', roughness: 0.6, side: DoubleSide }));
  band.position.y = 0.06;
  g.add(band);
  g.position.set(0, 0.78, 0);
  g.rotation.set(-0.08, 0, 0.1);
  return g;
}

function visor(): Object3D {
  const g = new Group();
  const shell = new Mesh(new RoundedBoxGeometry(1.0, 0.36, 0.3, 6, 0.14), gloss('#F4F1EC', 0.35));
  g.add(shell);
  // old tomondagi shisha panel: gradient bilan yonib turadi
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const gr = ctx.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, '#FF7AA2');
  gr.addColorStop(0.5, '#B8A6FF');
  gr.addColorStop(1, '#5AA9FF');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 256, 64);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  const glass = new Mesh(
    new RoundedBoxGeometry(0.9, 0.26, 0.06, 4, 0.03),
    new MeshPhysicalMaterial({ color: '#111018', roughness: 0.05, clearcoat: 1, emissive: new Color('#ffffff'), emissiveMap: tex, emissiveIntensity: 0.9 }),
  );
  glass.position.z = 0.14;
  g.add(glass);
  const strap = new Mesh(new TorusGeometry(0.98, 0.045, 10, 64), velvet('#2A2733'));
  strap.rotation.x = Math.PI / 2;
  strap.position.z = -0.95;
  g.add(strap);
  g.position.set(0, 0.11, 0.97);
  return g;
}

function scarf(): Object3D {
  const g = new Group();
  const map = stripeTexture('#E23B54', '#FFF4E8', 10);
  map.repeat.set(6, 1);
  const knitMat = new MeshPhysicalMaterial({ map, roughness: 0.9, sheen: 0.8, sheenColor: '#ffffff', sheenRoughness: 0.6 });
  const ring = new Mesh(new TorusGeometry(0.88, 0.16, 24, 72), knitMat);
  ring.rotation.x = Math.PI / 2;
  ring.scale.set(1, 1, 0.8);
  g.add(ring);
  const knot = new Mesh(new SphereGeometry(0.14, 24, 16), knitMat);
  knot.position.set(-0.36, -0.02, 0.78);
  g.add(knot);
  const tailMap = map.clone();
  tailMap.repeat.set(1, 1);
  tailMap.needsUpdate = true;
  const tailMat = new MeshPhysicalMaterial({ map: tailMap, roughness: 0.9, sheen: 0.8, sheenColor: '#ffffff' });
  for (const [dx, rz] of [
    [-0.08, 0.12],
    [0.06, -0.18],
  ] as const) {
    const tail = new Mesh(new RoundedBoxGeometry(0.2, 0.42, 0.06, 3, 0.03), tailMat);
    tail.position.set(-0.36 + dx, -0.26, 0.8);
    tail.rotation.set(-0.3, 0, rz);
    g.add(tail);
  }
  g.position.y = -0.6;
  g.rotation.x = -0.1;
  return g;
}

function chain(): Object3D {
  const g = new Group();
  const gold = new MeshStandardMaterial({ color: '#FFC44D', metalness: 1, roughness: 0.2 });
  const n = 52;
  const links = new InstancedMesh(new TorusGeometry(0.058, 0.02, 8, 16), gold, n);
  const m = new Matrix4();
  const q = new Quaternion();
  const e = new Vector3();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const pos = new Vector3(Math.sin(a) * 1.08, 0, Math.cos(a) * 1.04);
    // har bir halqa zanjir yo'nalishida cho'zilgan, qo'shnisi 90° burilgan
    q.setFromEuler(new Euler(i % 2 ? Math.PI / 2 : 0, a, 0, 'YXZ'));
    m.compose(pos, q, e.set(1.45, 1, 1));
    links.setMatrixAt(i, m);
  }
  g.add(links);
  const pendant = new Mesh(new CylinderGeometry(0.11, 0.11, 0.03, 32), gold);
  pendant.rotation.x = Math.PI / 2;
  pendant.position.set(0, -0.15, 1.07);
  g.add(pendant);
  const gem = new Mesh(new SphereGeometry(0.045, 16, 12), gloss('#FF4D7E', 0.08));
  gem.position.set(0, -0.15, 1.1);
  g.add(gem);
  g.position.y = -0.56;
  g.rotation.x = -0.2;
  return g;
}

function shoe(kind: 'sneakers' | 'retro' | 'boots', side: number): Group {
  const g = new Group();
  const palette = {
    sneakers: { upper: '#FBFAF7', band: '#D9DEE6', sole: '#FFFFFF', accent: '#8FC3FF' },
    retro: { upper: '#E23B54', band: '#1F1B2E', sole: '#F3E9D8', accent: '#FFFFFF' },
    boots: { upper: '#8A5A3C', band: '#FFF6EA', sole: '#2A221E', accent: '#C9A27E' },
  }[kind];
  const sole = new Mesh(new RoundedBoxGeometry(0.44, 0.11, 0.74, 4, 0.05), gloss(palette.sole, 0.55));
  sole.position.y = -0.08;
  g.add(sole);
  const tall = kind === 'boots';
  const upper = new Mesh(new SphereGeometry(0.25, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), velvet(palette.upper));
  upper.scale.set(0.84, tall ? 1.25 : 0.78, 1.38);
  upper.position.y = -0.04;
  g.add(upper);
  const band = new Mesh(new TorusGeometry(0.205, 0.03, 10, 40), tall ? velvet(palette.band) : gloss(palette.band, 0.4));
  band.rotation.x = Math.PI / 2;
  band.scale.set(1, 1.36, 1);
  band.position.y = tall ? 0.2 : -0.01;
  g.add(band);
  if (!tall) {
    for (let i = 0; i < 3; i++) {
      const lace = new Mesh(new CapsuleGeometry(0.014, 0.14, 4, 8), gloss(palette.accent, 0.3));
      lace.rotation.z = Math.PI / 2;
      lace.position.set(0, 0.13 - i * 0.025, 0.06 + i * 0.08);
      lace.rotation.x = 0.5;
      g.add(lace);
    }
    const heel = new Mesh(new RoundedBoxGeometry(0.12, 0.12, 0.04, 2, 0.02), gloss(palette.accent, 0.3));
    heel.position.set(0, 0.08, -0.32);
    g.add(heel);
  }
  g.position.set(side * 0.38, -1.03, 0.26);
  return g;
}

const footwear = (kind: 'sneakers' | 'retro' | 'boots') => () => {
  const g = new Group();
  g.add(shoe(kind, -1), shoe(kind, 1));
  g.userData.hidesFeet = true;
  return g;
};

function backpack(): Object3D {
  const g = new Group();
  const main = velvet('#5AA9FF', '#D6EBFF');
  const bag = new Mesh(new RoundedBoxGeometry(1.4, 1.35, 0.5, 6, 0.22), main);
  bag.position.set(0, 0.05, -0.92);
  g.add(bag);
  const pocket = new Mesh(new RoundedBoxGeometry(0.8, 0.5, 0.18, 4, 0.08), velvet('#3A8DDE'));
  pocket.position.set(0, -0.25, -1.2);
  g.add(pocket);
  for (const s of [-1, 1]) {
    const strap = new Mesh(new CapsuleGeometry(0.05, 0.5, 6, 12), velvet('#2C74BF'));
    strap.scale.set(1.6, 1, 0.6);
    strap.position.set(s * 0.56, -0.42, 0.94);
    strap.rotation.set(-0.5, 0, s * 0.12);
    g.add(strap);
    const clip = new Mesh(new RoundedBoxGeometry(0.1, 0.07, 0.04, 2, 0.015), gloss('#1F1B2E', 0.3));
    clip.position.set(s * 0.55, -0.44, 1.0);
    clip.rotation.x = -0.5;
    g.add(clip);
  }
  return g;
}

function wings(): Object3D {
  const g = new Group();
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.3, 0.55, 0.9, 0.85, 1.25, 0.75);
  shape.bezierCurveTo(1.1, 0.55, 1.2, 0.45, 1.05, 0.32);
  shape.bezierCurveTo(1.12, 0.2, 0.95, 0.12, 0.85, 0.05);
  shape.bezierCurveTo(0.85, -0.08, 0.6, -0.12, 0.5, -0.18);
  shape.bezierCurveTo(0.3, -0.25, 0.1, -0.12, 0, 0);
  const geo = new ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 24 });
  geo.translate(0, 0, -0.02);
  const pearl = new MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.25, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.5, sheen: 1, sheenColor: '#FFD6E7' });
  const flap: Object3D[] = [];
  for (const s of [-1, 1]) {
    const pivot = new Group();
    pivot.position.set(s * 0.36, -0.12, -0.78);
    const w = new Mesh(geo, pearl);
    w.scale.set(s, 1, 1);
    pivot.add(w);
    pivot.rotation.y = s * -0.85;
    pivot.userData.side = s;
    flap.push(pivot);
    g.add(pivot);
  }
  g.userData.tick = (t: number) => {
    for (const p of flap) p.rotation.y = (p.userData.side as number) * (-0.85 - Math.sin(t * 3) * 0.18);
  };
  return g;
}

const BUILDERS: Readonly<Record<OutfitId, () => Object3D>> = {
  santa,
  doppi,
  beanie,
  bucket,
  cap,
  crown,
  headphones,
  bow,
  glasses,
  shades,
  visor,
  scarf,
  chain,
  bowtie,
  sneakers: footwear('sneakers'),
  retro: footwear('retro'),
  boots: footwear('boots'),
  backpack,
  wings,
};

export function buildOutfit(id: OutfitId): Object3D {
  return BUILDERS[id]();
}

export { OUTFIT_BY_ID };
