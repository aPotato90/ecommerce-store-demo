import * as THREE from "three";

import { CLAY, GLAZES } from "../shop/glazes";
import type {
  GlazeId,
  HandlePart,
  ModelSpec,
  SpoutPart,
  VesselPart,
} from "../shop/types";

// Builds stoneware pieces from the lathe profiles in the catalogue. No model files: every piece
// is a few hundred numbers. Shared by the 3D viewer and scripts/render-stills.mjs, so the stills
// and the live view are the same object. Relative imports only (the stills script serves this
// file to a browser without a bundler).

const speckleCache = new Map<number, THREE.CanvasTexture>();

/** Iron speckle in the clay showing through the glaze. One small canvas, reused. */
function speckleTexture(amount: number): THREE.CanvasTexture {
  const key = Math.round(amount * 100);
  const cached = speckleCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 512, 512);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600 * amount; i++) {
    g.fillStyle = `rgba(60,42,30,${0.25 + rnd() * 0.5})`;
    g.beginPath();
    g.arc(rnd() * 512, rnd() * 512, rnd() * 1.6 + 0.3, 0, Math.PI * 2);
    g.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  speckleCache.set(key, texture);
  return texture;
}

function smooth(points: [number, number][], n = 80): THREE.Vector2[] {
  return new THREE.SplineCurve(
    points.map(([x, y]) => new THREE.Vector2(x, y)),
  ).getSpacedPoints(n);
}

/** Offsets a profile inward by `t` along its 2D normals. */
function inset(points: THREE.Vector2[], t: number): THREE.Vector2[] {
  return points.map((p, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const d = new THREE.Vector2().subVectors(b, a).normalize();
    return new THREE.Vector2(Math.max(0.05, p.x + d.y * t), p.y - d.x * t);
  });
}

/** Plates and saucers: map the speckle across the face, not around the axis (no radial streaks). */
function planarUVs(geometry: THREE.BufferGeometry, size: number) {
  const pos = geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) / size + 0.5;
    uv[i * 2 + 1] = pos.getZ(i) / size + 0.5;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

export type GlazeMaterials = {
  body: THREE.MeshPhysicalMaterial;
  flatBody: THREE.MeshPhysicalMaterial;
  plain: THREE.MeshPhysicalMaterial;
  foot: THREE.MeshStandardMaterial;
};

export function glazeMaterials(glaze: GlazeId): GlazeMaterials {
  const m = GLAZES[glaze].material;
  const common = {
    roughness: m.roughness,
    clearcoat: m.clearcoat,
    clearcoatRoughness: m.clearcoatRoughness,
  };
  const flatMap = speckleTexture(m.speckle).clone();
  flatMap.repeat.set(1.5, 1.5);
  return {
    body: new THREE.MeshPhysicalMaterial({
      ...common,
      vertexColors: true,
      map: speckleTexture(m.speckle),
    }),
    flatBody: new THREE.MeshPhysicalMaterial({
      ...common,
      vertexColors: true,
      map: flatMap,
    }),
    plain: new THREE.MeshPhysicalMaterial({ ...common, color: m.color }),
    foot: new THREE.MeshStandardMaterial({
      color: CLAY.color,
      roughness: CLAY.roughness,
      map: speckleTexture(1),
    }),
  };
}

/** Glaze colours per vertex: lighter or rust where it breaks at the rim, darker where it pools. */
function paintGlaze(
  geometry: THREE.BufferGeometry,
  glaze: GlazeId,
  top: number,
  floor: number,
  footR: number,
) {
  const m = GLAZES[glaze].material;
  const pos = geometry.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const base = new THREE.Color(m.color);
  const rim = new THREE.Color(m.rim);
  const pool = new THREE.Color(m.pool ?? m.color);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const r = Math.hypot(pos.getX(i), pos.getZ(i));
    c.copy(base).lerp(
      rim,
      THREE.MathUtils.smoothstep(y, top - m.rimBand, top + 0.2) * 0.75,
    );
    if (m.pool && y < floor + 1.2 && r < footR) c.lerp(pool, 0.6);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

function vessel(
  part: VesselPart,
  glaze: GlazeId,
  mats: GlazeMaterials,
  segments: number,
) {
  const { wall = 0.45, floor = 0.7, glazeLine = 0.5 } = part;
  const outer = smooth(part.outer);
  const rim = outer[outer.length - 1];
  const inner = inset(outer, wall)
    .filter((p) => p.y > floor)
    .reverse();
  const footR = part.outer[0][0];
  const path = [
    new THREE.Vector2(0.01, 0.25),
    new THREE.Vector2(footR * 0.78, 0.25),
    new THREE.Vector2(footR * 0.84, 0.02),
    new THREE.Vector2(footR * 0.95, 0),
    ...outer,
    new THREE.Vector2(rim.x - wall * 0.15, rim.y + wall * 0.25),
    new THREE.Vector2(rim.x - wall * 0.55, rim.y + wall * 0.3),
    ...inner,
    new THREE.Vector2(0.01, floor),
  ];
  const split =
    4 +
    Math.max(
      0,
      outer.findIndex((p) => p.y > glazeLine),
    );
  const body = new THREE.LatheGeometry(path.slice(split), segments);
  const foot = new THREE.LatheGeometry(path.slice(0, split + 1), segments);
  paintGlaze(body, glaze, rim.y, floor, footR);
  if (part.flat) {
    planarUVs(body, rim.x * 2);
    planarUVs(foot, rim.x * 2);
  }
  const group = new THREE.Group();
  group.add(new THREE.Mesh(body, part.flat ? mats.flatBody : mats.body));
  group.add(new THREE.Mesh(foot, mats.foot));
  return group;
}

function handle(part: HandlePart, mats: GlazeMaterials) {
  const { x, y0, y1, reach, radius = 0.38 } = part;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x - 0.2, y1, 0),
    new THREE.Vector3(x + reach * 0.75, y1 + 0.2, 0),
    new THREE.Vector3(x + reach, (y0 + y1) / 2, 0),
    new THREE.Vector3(x + reach * 0.7, y0 - 0.1, 0),
    new THREE.Vector3(x - 0.2, y0, 0),
  ]);
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 64, radius, 16, false),
    mats.plain,
  );
  mesh.scale.z = 0.75;
  return mesh;
}

function spout(part: SpoutPart, mats: GlazeMaterials) {
  const [x0, y0] = part.from;
  const [x1, y1] = part.to;
  const length = Math.hypot(x1 - x0, y1 - y0);
  const geometry = new THREE.CylinderGeometry(
    part.radius[1],
    part.radius[0],
    length,
    32,
    1,
    true,
  );
  const mesh = new THREE.Mesh(geometry, mats.plain);
  mesh.material.side = THREE.DoubleSide;
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
  mesh.rotation.z = Math.atan2(x0 - x1, y1 - y0);
  return mesh;
}

/** A whole piece in one glaze, standing on y = 0, centred on its axis. Units: cm. */
export function buildPiece(model: ModelSpec, glaze: GlazeId, segments = 96): THREE.Group {
  const mats = glazeMaterials(glaze);
  const piece = new THREE.Group();
  for (const part of model.parts) {
    const object =
      part.type === "vessel"
        ? vessel(part, glaze, mats, segments)
        : part.type === "handle"
          ? handle(part, mats)
          : spout(part, mats);
    if (part.type !== "spout" && part.offset) object.position.set(...part.offset);
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) child.castShadow = child.receiveShadow = true;
    });
    piece.add(object);
  }
  piece.userData.glaze = glaze;
  return piece;
}

/** The studio's steel banding wheel, for the home page. Returns the height of its top. */
export function buildBandingWheel(): { wheel: THREE.Group; top: number } {
  const steel = new THREE.MeshStandardMaterial({
    color: "#6d716e",
    roughness: 0.42,
    metalness: 0.75,
  });
  const wheel = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 1.1, 96), steel);
  head.position.y = 6.2;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 5.6, 48), steel);
  stem.position.y = 2.9;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(7, 7.6, 0.8, 96), steel);
  base.position.y = 0.4;
  for (const m of [head, stem, base]) {
    m.castShadow = m.receiveShadow = true;
    wheel.add(m);
  }
  return { wheel, top: 6.75 };
}

/** Frees GPU memory for everything under `root` (geometries, materials, cloned textures). */
export function disposeObject(root: THREE.Object3D) {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) {
      const map = (material as THREE.MeshStandardMaterial).map;
      if (map && ![...speckleCache.values()].includes(map as THREE.CanvasTexture))
        map.dispose();
      material.dispose();
    }
  });
}

/** A glaze test tile, as it hangs over the glaze buckets in the studio. */
export function buildTestTile(glaze: GlazeId): THREE.Mesh {
  const w = 4.2;
  const h = 6.2;
  const r = 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 + r, 0);
  shape.lineTo(w / 2 - r, 0);
  shape.quadraticCurveTo(w / 2, 0, w / 2, r);
  shape.lineTo(w / 2, h - r);
  shape.quadraticCurveTo(w / 2, h, w / 2 - r, h);
  shape.lineTo(-w / 2 + r, h);
  shape.quadraticCurveTo(-w / 2, h, -w / 2, h - r);
  shape.lineTo(-w / 2, r);
  shape.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0);
  const hole = new THREE.Path();
  hole.absarc(0, h - 0.9, 0.35, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.7,
    bevelEnabled: true,
    bevelSize: 0.12,
    bevelThickness: 0.12,
    bevelSegments: 4,
  });
  const m = GLAZES[glaze].material;
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshPhysicalMaterial({
      color: m.color,
      roughness: m.roughness,
      clearcoat: m.clearcoat,
      clearcoatRoughness: m.clearcoatRoughness,
      map: speckleTexture(m.speckle),
    }),
  );
  mesh.castShadow = true;
  mesh.rotation.x = -0.1;
  return mesh;
}
