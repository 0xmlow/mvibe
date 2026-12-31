// Spinlab V6 forge: make pieces instead of only loading them.
//
// - SVG to 3D, ported from SVG Forge 3D (mvibe/tools/svg-forge-3d): fills and strokes
//   become extruded, bevelled shapes, their colours kept, with the same material presets.
// - Type to 3D: text drawn on a canvas, traced to contours (marching squares, simplified),
//   then extruded. Any font the machine has, no typeface files to ship.
// - GLB export of whatever is on the plinth (GLTFExporter, binary, textures as JPEG).
// - Decimation by vertex clustering, used to build the museum library at a byte budget.
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mergeVertices, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MeshoptSimplifier } from "three/examples/jsm/libs/meshopt_simplifier.module.js";
import { bakeMatrix, flipWinding, isMesh, plainGeometry, triangles } from "./pieces";

export const FORGE_MATERIALS = {
  plastic: { metalness: 0, roughness: 0.28, transmission: 0, clearcoat: 0.6 },
  metal: { metalness: 0.92, roughness: 0.22, transmission: 0, clearcoat: 0.25 },
  chrome: { metalness: 1, roughness: 0.055, transmission: 0, clearcoat: 1 },
  gold: { metalness: 1, roughness: 0.24, transmission: 0, clearcoat: 0.45, color: "#d4a017" },
  glass: { metalness: 0.08, roughness: 0.06, transmission: 0.82, clearcoat: 1 },
  rubber: { metalness: 0, roughness: 0.9, transmission: 0, clearcoat: 0 },
  clay: { metalness: 0, roughness: 1, transmission: 0, clearcoat: 0 },
  neon: { metalness: 0, roughness: 0.42, transmission: 0, clearcoat: 0, emissive: 1.6 },
  holographic: { metalness: 0.78, roughness: 0.12, transmission: 0.35, clearcoat: 1 },
} as const;
export type ForgeMaterial = keyof typeof FORGE_MATERIALS;

export type ForgeOptions = {
  depth: number;        // 0.2 .. 3, relative to the artwork's size
  bevel: number;        // 0 .. 1
  material: ForgeMaterial;
  color: string;        // used when the SVG has no colours or preserveColors is off
  preserveColors: boolean;
  quality: number;      // curve segments
};
export const FORGE_DEFAULTS: ForgeOptions = { depth: 1.2, bevel: 0.45, material: "plastic", color: "#7b61ff", preserveColors: true, quality: 24 };

function safeColor(value: string | undefined, fallback: string) {
  if (!value || value === "none" || value === "transparent" || /^url\(/i.test(value)) return fallback;
  try { return `#${new THREE.Color(value).getHexString()}`; } catch { return fallback; }
}

function isViewBoxRect(shape: THREE.Shape, width: number | null, height: number | null) {
  if (!width || !height) return false;
  const points = shape.getPoints(4);
  if (points.length !== 4 && points.length !== 5) return false;
  const size = new THREE.Box2().setFromPoints(points).getSize(new THREE.Vector2());
  return Math.abs(size.x - width) / width < 0.01 && Math.abs(size.y - height) / height < 0.01;
}

function strokeToShape(subPath: THREE.Path, strokeWidth: number, divisions: number) {
  const points = subPath.getPoints(divisions);
  if (points.length < 2) return null;
  const half = strokeWidth / 2, left: THREE.Vector2[] = [], right: THREE.Vector2[] = [];
  for (let i = 0; i < points.length; i++) {
    const current = points[i], previous = points[Math.max(0, i - 1)], next = points[Math.min(points.length - 1, i + 1)];
    const dx = next.x - previous.x, dy = next.y - previous.y, length = Math.hypot(dx, dy) || 1;
    const nx = -dy / length, ny = dx / length;
    left.push(new THREE.Vector2(current.x + nx * half, current.y + ny * half));
    right.push(new THREE.Vector2(current.x - nx * half, current.y - ny * half));
  }
  const shape = new THREE.Shape();
  shape.moveTo(left[0].x, left[0].y);
  for (let i = 1; i < left.length; i++) shape.lineTo(left[i].x, left[i].y);
  for (let i = right.length - 1; i >= 0; i--) shape.lineTo(right[i].x, right[i].y);
  shape.closePath();
  return shape;
}

type Entry = { shape: THREE.Shape; color: string; opacity: number };

function parseSVG(svg: string, fallbackColor: string, quality: number): Entry[] {
  const data = new SVGLoader().parse(svg);
  const match = svg.match(/viewBox\s*=\s*["']\s*([\d.\-]+)[,\s]+([\d.\-]+)[,\s]+([\d.\-]+)[,\s]+([\d.\-]+)/i);
  const viewWidth = match ? Number(match[3]) : null, viewHeight = match ? Number(match[4]) : null;
  const entries: Entry[] = [];
  data.paths.forEach((path) => {
    const style = (path.userData?.style ?? {}) as Record<string, string>;
    const hasFill = !!style.fill && style.fill !== "none" && style.fill !== "transparent";
    const hasStroke = !!style.stroke && style.stroke !== "none" && style.stroke !== "transparent";
    if (hasFill || (!hasFill && !hasStroke)) {
      SVGLoader.createShapes(path).forEach((shape) => {
        if (!isViewBoxRect(shape, viewWidth, viewHeight)) entries.push({ shape, color: safeColor(style.fill, fallbackColor), opacity: Number.isFinite(Number(style.fillOpacity)) ? Number(style.fillOpacity) : 1 });
      });
    }
    if (hasStroke) {
      const strokeWidth = Math.max(0.01, parseFloat(style.strokeWidth || "1"));
      path.subPaths.forEach((subPath) => {
        const shape = strokeToShape(subPath, strokeWidth, Math.max(8, Math.round(quality * 0.75)));
        if (shape) entries.push({ shape, color: safeColor(style.stroke, fallbackColor), opacity: Number.isFinite(Number(style.strokeOpacity)) ? Number(style.strokeOpacity) : 1 });
      });
    }
  });
  return entries;
}

export function forgeMaterial(options: ForgeOptions, sourceColor: string, sourceOpacity = 1) {
  const preset = FORGE_MATERIALS[options.material] ?? FORGE_MATERIALS.plastic;
  const color = ("color" in preset && preset.color) || (options.preserveColors ? sourceColor : options.color);
  const opacity = Math.max(0.02, Math.min(1, sourceOpacity));
  const m = new THREE.MeshPhysicalMaterial({
    color, metalness: preset.metalness, roughness: preset.roughness, opacity,
    transparent: opacity < 1 || preset.transmission > 0, transmission: preset.transmission,
    thickness: preset.transmission > 0 ? 0.65 : 0, ior: preset.transmission > 0 ? 1.5 : 1.45,
    clearcoat: preset.clearcoat, clearcoatRoughness: 0.08,
    emissive: "emissive" in preset && preset.emissive ? color : "#000000", emissiveIntensity: ("emissive" in preset && preset.emissive) || 0,
    envMapIntensity: 1.1,
  });
  m.userData.sourceColor = sourceColor; m.userData.sourceOpacity = sourceOpacity;
  return m;
}

/** Extrude a list of shapes into a centred, normalised group. Shared by SVG and type. */
function extrudeEntries(entries: Entry[], options: ForgeOptions, name: string) {
  if (!entries.length) throw new Error("No filled or stroked vector paths were found");
  const flat = new THREE.ShapeGeometry(entries.map((e) => e.shape), Math.max(4, options.quality));
  flat.computeBoundingBox();
  const flatSize = flat.boundingBox!.getSize(new THREE.Vector3());
  const maxFlat = Math.max(flatSize.x, flatSize.y, 1);
  flat.dispose();
  const depth = Math.max(0.001, options.depth * maxFlat * 0.1);
  const bevelSize = Math.min(maxFlat * 0.018, maxFlat * 0.08) * Math.max(0, options.bevel);
  const settings: THREE.ExtrudeGeometryOptions = {
    depth, bevelEnabled: options.bevel > 0, bevelThickness: bevelSize * 0.85, bevelSize, bevelOffset: 0,
    bevelSegments: Math.max(1, Math.round(1 + options.bevel * 5)), curveSegments: Math.max(4, Math.round(options.quality)), steps: 1,
  };
  const raw = entries.map((entry) => ({ geometry: new THREE.ExtrudeGeometry(entry.shape, settings), entry }));
  const bounds = new THREE.Box3();
  raw.forEach(({ geometry }) => { geometry.computeBoundingBox(); bounds.union(geometry.boundingBox!); });
  const center = bounds.getCenter(new THREE.Vector3()), size = bounds.getSize(new THREE.Vector3());
  const k = 4 / Math.max(size.x, size.y, size.z, 0.0001);
  // Later SVG paths are drawn over earlier ones. Give each a hair more depth, front and
  // back, or overlapping shapes share one plane and flicker.
  const lift = Math.min(0.02, 0.3 / entries.length);
  const group = new THREE.Group();
  group.name = name;
  raw.forEach(({ geometry, entry }, i) => {
    geometry.translate(-center.x, -center.y, -center.z);
    // SVG's y runs down. Mirroring it turns the solid inside out, so turn it back.
    geometry.scale(k, -k, k * (1 + i * lift));
    const solid = toCreasedNormals(flipWinding(geometry), 0.6);
    if (solid !== geometry) geometry.dispose();
    solid.computeBoundingBox(); solid.computeBoundingSphere();
    const mesh = new THREE.Mesh(solid, forgeMaterial(options, entry.color, entry.opacity));
    mesh.name = `${name}_${String(i + 1).padStart(3, "0")}`;
    mesh.castShadow = true; mesh.receiveShadow = true;
    group.add(mesh);
  });
  return group;
}

/** SVG text to a 3D group. The SVG Forge pipeline. */
export function svgToGroup(svg: string, incoming: Partial<ForgeOptions> = {}) {
  const options = { ...FORGE_DEFAULTS, ...incoming };
  return extrudeEntries(parseSVG(svg, options.color, options.quality), options, "SVG_Forge");
}

// --- Type ---------------------------------------------------------------------
// Draw the words with the browser's own font rendering, then trace the bitmap.

function traceContours(mask: Uint8Array, w: number, h: number): Array<Array<[number, number]>> {
  // Marching squares on a binary mask, walking each boundary once. Pixels are cells;
  // the contour runs along pixel edges, which the simplifier then straightens.
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x] === 1;
  const visited = new Uint8Array(w * h * 4); // one flag per pixel edge direction
  const contours: Array<Array<[number, number]>> = [];
  // Directions: 0 right (top edge), 1 down (right edge), 2 left (bottom edge), 3 up (left edge).
  const dx = [1, 0, -1, 0], dy = [0, 1, 0, -1];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!inside(x, y) || inside(x, y - 1)) continue; // start at a top edge
    if (visited[(y * w + x) * 4]) continue;
    // Walk the boundary keeping the solid on the right-hand side.
    const pts: Array<[number, number]> = [];
    let cx = x, cy = y, dir = 0, guard = 0;
    do {
      visited[(cy * w + cx) * 4 + dir] = 1;
      // Corner of the current edge start.
      const corner: [number, number] = dir === 0 ? [cx, cy] : dir === 1 ? [cx + 1, cy] : dir === 2 ? [cx + 1, cy + 1] : [cx, cy + 1];
      pts.push(corner);
      // Try to turn left (outer corner), go straight, or turn right (inner corner).
      const left = (dir + 3) % 4, right = (dir + 1) % 4;
      const ahead = [cx + dx[dir], cy + dy[dir]], aheadLeft = [cx + dx[dir] + dx[left], cy + dy[dir] + dy[left]];
      if (inside(aheadLeft[0], aheadLeft[1])) { cx = aheadLeft[0]; cy = aheadLeft[1]; dir = left; }
      else if (inside(ahead[0], ahead[1])) { cx = ahead[0]; cy = ahead[1]; }
      else dir = right;
      if (++guard > w * h * 4) break;
    } while (!(cx === x && cy === y && dir === 0));
    if (pts.length > 8) contours.push(pts);
  }
  return contours;
}

function simplify(points: Array<[number, number]>, tolerance: number): Array<[number, number]> {
  if (points.length < 4) return points;
  const keep = new Uint8Array(points.length); keep[0] = 1; keep[points.length - 1] = 1;
  const stack: Array<[number, number]> = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    let far = -1, farD = 0;
    const [ax, ay] = points[a], [bx, by] = points[b], len = Math.hypot(bx - ax, by - ay) || 1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = points[i];
      const d = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / len;
      if (d > farD) { farD = d; far = i; }
    }
    if (farD > tolerance && far > 0) { keep[far] = 1; stack.push([a, far], [far, b]); }
  }
  return points.filter((_, i) => keep[i]);
}

function smooth(points: Array<[number, number]>, passes = 1): Array<[number, number]> {
  let p = points;
  for (let k = 0; k < passes; k++) p = p.map((pt, i) => { const a = p[(i - 1 + p.length) % p.length], b = p[(i + 1) % p.length]; return [(a[0] + pt[0] * 2 + b[0]) / 4, (a[1] + pt[1] * 2 + b[1]) / 4] as [number, number]; });
  return p;
}

export type TypeOptions = ForgeOptions & { font: string; weight: number; lineHeight: number };
export const TYPE_DEFAULTS: TypeOptions = { ...FORGE_DEFAULTS, depth: 1.6, bevel: 0.5, material: "chrome", color: "#c9ff35", preserveColors: false, font: "Helvetica Neue, Helvetica, Arial, sans-serif", weight: 900, lineHeight: 1.05 };

/** Words to a 3D group. Multi-line with \n. Any installed font. */
export function textToGroup(text: string, incoming: Partial<TypeOptions> = {}) {
  const options = { ...TYPE_DEFAULTS, ...incoming };
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (!lines.length) throw new Error("Type something first");
  if (text.length > 400) throw new Error("Keep the type under 400 characters");
  const pad = 40, probe = document.createElement("canvas").getContext("2d")!;
  // 220 px letters, smaller for a long line so the tracing canvas stays within bounds.
  probe.font = `${options.weight} 220px ${options.font}`;
  const size = Math.max(24, Math.min(220, Math.floor((220 * 6000) / Math.max(1, ...lines.map((l) => probe.measureText(l).width))), Math.floor(6000 / lines.length)));
  probe.font = `${options.weight} ${size}px ${options.font}`;
  const width = Math.ceil(Math.max(...lines.map((l) => probe.measureText(l).width))) + pad * 2;
  const height = Math.ceil(lines.length * size * options.lineHeight) + pad * 2;
  const c = document.createElement("canvas"); c.width = width; c.height = height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#000"; g.fillRect(0, 0, width, height);
  g.fillStyle = "#fff"; g.font = `${options.weight} ${size}px ${options.font}`; g.textBaseline = "top"; g.textAlign = "center";
  lines.forEach((line, i) => g.fillText(line, width / 2, pad + i * size * options.lineHeight));
  const data = g.getImageData(0, 0, width, height).data;
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) mask[i] = data[i * 4] > 127 ? 1 : 0;
  const contours = traceContours(mask, width, height).map((pts) => smooth(simplify(pts, 1.6), 1));
  // The tracer walks a solid one way round and a hole the other, so the sign of the area
  // tells them apart. A hole belongs to the smallest solid round it: the dot inside an @ or
  // a © is its own solid, not a hole in a hole.
  const area = (pts: Array<[number, number]>) => { let a = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; a += x1 * y2 - x2 * y1; } return a / 2; };
  const containsPoint = (poly: Array<[number, number]>, [px, py]: [number, number]) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit; } return hit; };
  const traced = contours.filter((pts) => pts.length > 2).map((pts) => ({ pts, area: area(pts) }));
  const shapes = traced.filter((c) => c.area > 0).sort((a, b) => a.area - b.area).map((c) => ({ ...c, shape: new THREE.Shape(c.pts.map(([x, y]) => new THREE.Vector2(x, y))) }));
  for (const hole of traced.filter((c) => c.area < 0)) {
    shapes.find((s) => s.area > -hole.area && containsPoint(s.pts, hole.pts[0]))?.shape.holes.push(new THREE.Path(hole.pts.map(([x, y]) => new THREE.Vector2(x, y))));
  }
  if (!shapes.length) throw new Error("That text has no shapes to forge");
  const entries: Entry[] = shapes.map(({ shape }) => ({ shape, color: options.color, opacity: 1 }));
  return extrudeEntries(entries, { ...options, quality: 6 }, "Type");
}

// --- Export -------------------------------------------------------------------

/** The piece as a GLB. World transforms are baked, so what you see is what you save. */
export async function groupToGLB(root: THREE.Object3D): Promise<ArrayBuffer> {
  const out = new THREE.Group(); out.name = "Spinlab_Piece";
  root.updateWorldMatrix(true, true);
  root.traverse((o) => {
    if (!isMesh(o) || !o.visible) return;
    const geometry = bakeMatrix(plainGeometry(o), o.matrixWorld);
    const materials = (Array.isArray(o.material) ? o.material : [o.material]).map((m) => { const c = m.clone(); for (const t of ["map", "emissiveMap", "normalMap", "roughnessMap", "metalnessMap"] as const) { const tex = (c as unknown as Record<string, THREE.Texture | null>)[t]; if (tex && !tex.userData.mimeType) tex.userData.mimeType = "image/jpeg"; } return c; });
    const mesh = new THREE.Mesh(geometry, materials.length === 1 ? materials[0] : materials);
    mesh.name = o.name || "Spinlab_Mesh";
    out.add(mesh);
  });
  if (!out.children.length) throw new Error("Nothing on the plinth to save");
  const exporter = new GLTFExporter();
  const result = await new Promise<ArrayBuffer | object>((resolve, reject) => exporter.parse(out, resolve, reject, { binary: true, onlyVisible: true, truncateDrawRange: true, maxTextureSize: 2048 }));
  out.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); } });
  if (!(result instanceof ArrayBuffer)) throw new Error("GLB export did not produce binary data");
  return result;
}

// --- Decimation ---------------------------------------------------------------

/** The simplifier is a small WASM module. Await this once before thinning anything. */
export const simplifierReady = () => MeshoptSimplifier.ready;

/**
 * Thin a mesh by collapsing edges, meshoptimizer's quadric method. The first version
 * averaged vertices on a grid, which folded the two walls of a thin bone into one and
 * left the skulls full of black holes. Texture coordinates and colours weigh in, so a
 * seam stays put; if a mesh is too broken to reach the budget, it is left heavier.
 */
export function decimateGeometry(geometry: THREE.BufferGeometry, targetTriangles: number) {
  if (triangles(geometry) <= targetTriangles) return geometry;
  const loose = geometry.clone();
  // Normals split every facet's corners. They are made again below, so weld without them.
  loose.deleteAttribute("normal"); loose.deleteAttribute("tangent");
  const src = mergeVertices(loose, 1e-6);
  loose.dispose();
  const pos = src.attributes.position as THREE.BufferAttribute, count = pos.count;
  const flat = (a: THREE.BufferAttribute) => { const out = new Float32Array(count * a.itemSize); for (let i = 0; i < count; i++) for (let c = 0; c < a.itemSize; c++) out[i * a.itemSize + c] = a.getComponent(i, c); return out; };
  const positions = flat(pos), index = Uint32Array.from(src.index!.array).subarray(0, Math.floor(src.index!.count / 3) * 3);
  const soft = (["uv", "color"] as const).filter((n) => src.attributes[n]).map((n) => ({ data: flat(src.attributes[n] as THREE.BufferAttribute), size: src.attributes[n].itemSize, weight: n === "uv" ? 1 : 0.5 }));
  const stride = soft.reduce((a, x) => a + x.size, 0), target = Math.max(1, Math.floor(targetTriangles)) * 3;
  let packed: Float32Array | null = null, weights: number[] = [];
  if (stride) {
    packed = new Float32Array(count * stride); weights = soft.flatMap((x) => Array<number>(x.size).fill(x.weight));
    for (let i = 0; i < count; i++) { let at = i * stride; for (const x of soft) for (let c = 0; c < x.size; c++) packed[at++] = x.data[i * x.size + c]; }
  }
  const thin = (flags: Array<"Prune">) => (packed ? MeshoptSimplifier.simplifyWithAttributes(index, positions, 3, packed, stride, weights, null, target, 1, flags) : MeshoptSimplifier.simplify(index, positions, 3, target, 1, flags))[0];
  // Pruning drops loose crumbs. Some CT scans are nothing but crumbs, and it would drop
  // the whole skull, so when it takes far more than asked, thin again without it.
  let result = thin(["Prune"]);
  if (result.length < target * 0.6) result = thin([]);
  if (!result.length) { src.dispose(); return geometry; }
  // Keep only the vertices still in use.
  const remap = new Int32Array(count).fill(-1), kept: number[] = [], next = new Uint32Array(result.length);
  for (let i = 0; i < result.length; i++) { const v = result[i]; if (remap[v] < 0) { remap[v] = kept.length; kept.push(v); } next[i] = remap[v]; }
  const out = new THREE.BufferGeometry();
  for (const [name, attribute] of Object.entries(src.attributes)) {
    const a = attribute as THREE.BufferAttribute, data = new Float32Array(kept.length * a.itemSize);
    kept.forEach((v, i) => { for (let c = 0; c < a.itemSize; c++) data[i * a.itemSize + c] = a.getComponent(v, c); });
    out.setAttribute(name, new THREE.BufferAttribute(data, a.itemSize));
  }
  out.setIndex(new THREE.BufferAttribute(next, 1));
  out.computeVertexNormals();
  smoothSeams(out);
  out.computeBoundingBox(); out.computeBoundingSphere();
  src.dispose();
  return out;
}

/** Share one normal between vertices that sit on the same point, or texture seams show as creases. */
function smoothSeams(geometry: THREE.BufferGeometry) {
  const p = geometry.attributes.position as THREE.BufferAttribute, n = geometry.attributes.normal as THREE.BufferAttribute;
  const groups = new Map<string, number[]>();
  for (let i = 0; i < p.count; i++) { const key = `${p.getX(i)},${p.getY(i)},${p.getZ(i)}`, g = groups.get(key); if (g) g.push(i); else groups.set(key, [i]); }
  const v = new THREE.Vector3();
  for (const g of groups.values()) {
    if (g.length < 2) continue;
    v.set(0, 0, 0); for (const i of g) v.add(new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i)));
    if (v.lengthSq() < 1e-8) continue;
    v.normalize(); for (const i of g) n.setXYZ(i, v.x, v.y, v.z);
  }
}

export function decimateGroup(root: THREE.Object3D, targetTriangles: number, bare = false) {
  // `bare` is for the library builder. A CT scan's detail maps sit on an atlas cut into
  // thousands of islands, and every cut is an edge that cannot collapse. With no colour
  // to lose, drop the maps and the atlas and the bone thins as one skin.
  if (bare) root.traverse((o) => {
    if (!isMesh(o)) return;
    const materials = (Array.isArray(o.material) ? o.material : [o.material]) as THREE.MeshStandardMaterial[];
    if (materials.some((m) => m.map)) return;
    for (const m of materials) { m.normalMap?.dispose(); m.aoMap?.dispose(); m.normalMap = null; m.aoMap = null; m.needsUpdate = true; }
    o.geometry.deleteAttribute("uv");
  });
  // Skinned and morphed meshes keep their geometry: averaging bone indices tears them.
  const meshes: THREE.Mesh[] = []; let total = 0;
  root.traverse((o) => { if (isMesh(o)) { total += triangles(o.geometry); if (!(o as unknown as THREE.SkinnedMesh).isSkinnedMesh && !o.geometry.morphAttributes.position?.length) meshes.push(o); } });
  if (total <= targetTriangles) return { before: total, after: total };
  // Meshes can share one geometry; thin it once, and free the original once.
  const done = new Map<THREE.BufferGeometry, THREE.BufferGeometry>();
  for (const mesh of meshes) {
    const from = mesh.geometry;
    if (!done.has(from)) done.set(from, decimateGeometry(from, Math.max(200, Math.round(targetTriangles * (triangles(from) / total)))));
    mesh.geometry = done.get(from)!;
  }
  done.forEach((to, from) => { if (to !== from) from.dispose(); });
  let after = 0; root.traverse((o) => { if (isMesh(o)) after += triangles(o.geometry); });
  return { before: total, after };
}
