import {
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
  const body = squircle(new CylinderGeometry(0.72, 0.84, 0.46, 96, 1, false));
  const m = new Mesh(body, [side, top, top]);
  g.add(m);
  g.position.set(0, 0.84, -0.04);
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

function cap(): Object3D {
  const g = new Group();
  const blue = velvet('#3A8DDE', '#B8DBFF');
  const dome = new Mesh(new SphereGeometry(0.66, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), blue);
  dome.scale.set(1, 0.72, 1);
  g.add(dome);
  const brim = new Mesh(new CylinderGeometry(0.52, 0.52, 0.035, 48, 1, false, -Math.PI / 2, Math.PI), blue);
  brim.scale.set(1, 1, 1.15);
  brim.position.set(0, 0.0, 0.36);
  brim.rotation.x = 0.12;
  g.add(brim);
  const btn = new Mesh(new SphereGeometry(0.06, 16, 12), velvet('#F0627A'));
  btn.position.y = 0.47;
  g.add(btn);
  g.position.set(0, 0.86, 0);
  g.rotation.set(-0.12, 0, 0.08);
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

function scarf(): Object3D {
  const g = new Group();
  const map = stripeTexture('#E23B54', '#FFF4E8', 10);
  map.repeat.set(6, 1);
  const knit = new MeshPhysicalMaterial({ map, roughness: 0.9, sheen: 0.8, sheenColor: '#ffffff', sheenRoughness: 0.6 });
  const ring = new Mesh(new TorusGeometry(0.84, 0.17, 24, 72), knit);
  ring.rotation.x = Math.PI / 2;
  ring.scale.set(1, 1, 0.8);
  g.add(ring);
  const tailMap = map.clone();
  tailMap.repeat.set(1, 1);
  tailMap.needsUpdate = true;
  const tail = new Mesh(new CapsuleGeometry(0.12, 0.2, 6, 16), new MeshPhysicalMaterial({ map: tailMap, roughness: 0.9, sheen: 0.8, sheenColor: '#ffffff' }));
  tail.scale.set(1.3, 1, 0.5);
  tail.position.set(-0.4, -0.24, 0.98);
  tail.rotation.z = -0.45;
  tail.rotation.x = -0.35;
  g.add(tail);
  g.position.y = -0.46;
  g.rotation.x = -0.12;
  return g;
}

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

const BUILDERS: Readonly<Record<OutfitId, () => Object3D>> = {
  santa,
  doppi,
  crown,
  cap,
  headphones,
  bow,
  glasses,
  shades,
  scarf,
  bowtie,
};

export function buildOutfit(id: OutfitId): Object3D {
  return BUILDERS[id]();
}

export { OUTFIT_BY_ID };
