// Geometry and memory helpers for whatever stands on the plinth.
import * as THREE from "three";

export const isMesh = (o: THREE.Object3D): o is THREE.Mesh => (o as THREE.Mesh).isMesh === true;
export const materialsOf = (o: THREE.Object3D): THREE.Material[] => { const m = (o as THREE.Mesh).material; return m ? (Array.isArray(m) ? m : [m]) : []; };
export const triangles = (g: THREE.BufferGeometry) => (g.index ? g.index.count : g.attributes.position?.count ?? 0) / 3;

export function countTriangles(root: THREE.Object3D) {
  let n = 0;
  root.traverse((o) => { if (isMesh(o)) n += triangles(o.geometry) * ((o as THREE.InstancedMesh).isInstancedMesh ? (o as THREE.InstancedMesh).count : 1); });
  return Math.round(n);
}

/** Free everything a tree holds on the GPU: geometry, materials, their textures, instances, skeletons. */
export function disposeTree(root: THREE.Object3D, keep?: Set<THREE.Texture>) {
  root.traverse((o) => {
    const m = o as THREE.Mesh & { skeleton?: THREE.Skeleton };
    m.geometry?.dispose();
    m.skeleton?.dispose();
    if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    for (const material of materialsOf(o)) {
      for (const value of Object.values(material)) if ((value as THREE.Texture | null)?.isTexture && !keep?.has(value as THREE.Texture)) (value as THREE.Texture).dispose();
      material.dispose();
    }
  });
}

/** Swap two corners of every triangle, so a mirrored solid faces outward again. */
export function flipWinding(geometry: THREE.BufferGeometry) {
  if (geometry.index) {
    const ix = geometry.index;
    for (let i = 0; i + 2 < ix.count; i += 3) { const b = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, b); }
    ix.needsUpdate = true;
    return geometry;
  }
  for (const attribute of Object.values(geometry.attributes) as THREE.BufferAttribute[]) {
    for (let i = 0; i + 2 < attribute.count; i += 3) for (let c = 0; c < attribute.itemSize; c++) {
      const b = attribute.getComponent(i + 1, c);
      attribute.setComponent(i + 1, c, attribute.getComponent(i + 2, c)); attribute.setComponent(i + 2, c, b);
    }
    attribute.needsUpdate = true;
  }
  return geometry;
}

/**
 * A plain float copy of a mesh's geometry in its own space. Quantised files store
 * positions as small integers, which a baked transform would clamp to rubble; skinned and
 * morphed meshes are frozen in the pose they are in.
 */
export function plainGeometry(mesh: THREE.Mesh) {
  const geometry = mesh.geometry.clone();
  const posed = (mesh as unknown as THREE.SkinnedMesh).isSkinnedMesh || !!geometry.morphAttributes.position?.length;
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    if (name.startsWith("skin")) { geometry.deleteAttribute(name); continue; }
    const a = attribute as THREE.BufferAttribute;
    if (a.array instanceof Float32Array && !(a as unknown as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute) continue;
    const out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) out[i * a.itemSize + c] = a.getComponent(i, c);
    geometry.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
  }
  if (posed) {
    const position = geometry.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
    for (let i = 0; i < position.count; i++) { mesh.getVertexPosition(i, v); position.setXYZ(i, v.x, v.y, v.z); }
    geometry.morphAttributes = {};
    geometry.computeVertexNormals();
  }
  geometry.boundingBox = null; geometry.boundingSphere = null;
  return geometry;
}

/** Bake a transform, keeping the solid the right way out when the transform mirrors it. */
export function bakeMatrix(geometry: THREE.BufferGeometry, matrix: THREE.Matrix4) {
  geometry.applyMatrix4(matrix);
  return matrix.determinant() < 0 ? flipWinding(geometry) : geometry;
}

export type Bounds = { center: THREE.Vector3; size: THREE.Vector3; min: THREE.Vector3; trimmed: boolean };

/**
 * The extents of a piece without its outliers. A spacecraft with 60 m booms framed as
 * a speck in V3 and V4 because the bounding box is the booms. Sample the triangles,
 * weighted by area, and take the 97th percentile of the radial distance and the 2nd to
 * 98th of the height,
 * then only trust the trimmed fit if it is clearly smaller than the box: 97% of the
 * surface area is inside it, so what is left out is booms, antennae and wires.
 */
export function pieceBounds(root: THREE.Object3D): Bounds | null {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) return null;
  const size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
  // Weight by triangle area, not vertex count: a long thin boom is tessellated with
  // hundreds of vertices and almost no surface, and a vertex percentile is all boom.
  const radial: Array<[number, number]> = [], heights: Array<[number, number]> = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), ab = new THREE.Vector3(), ac = new THREE.Vector3();
  let totalArea = 0;
  root.traverse((node) => {
    if (!isMesh(node) || !node.geometry?.attributes?.position) return;
    const geometry = node.geometry as THREE.BufferGeometry;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const index = geometry.index;
    const triCount = Math.floor((index ? index.count : pos.count) / 3);
    const stride = Math.max(1, Math.floor(triCount / 8000));
    for (let t = 0; t < triCount; t += stride) {
      const i0 = index ? index.getX(t * 3) : t * 3, i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1, i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(node.matrixWorld);
      b.fromBufferAttribute(pos, i1).applyMatrix4(node.matrixWorld);
      c.fromBufferAttribute(pos, i2).applyMatrix4(node.matrixWorld);
      const area = ab.subVectors(b, a).cross(ac.subVectors(c, a)).length() * 0.5 * stride;
      if (!(area > 0)) continue;
      const cx = (a.x + b.x + c.x) / 3, cy = (a.y + b.y + c.y) / 3, cz = (a.z + b.z + c.z) / 3;
      radial.push([Math.hypot(cx - center.x, cz - center.z), area]);
      heights.push([cy, area]);
      totalArea += area;
    }
  });
  if (radial.length < 100 || totalArea <= 0) return { center, size, min: box.min.clone(), trimmed: false };
  radial.sort((p, q) => p[0] - q[0]); heights.sort((p, q) => p[0] - q[0]);
  const q = (arr: Array<[number, number]>, t: number) => { let acc = 0; for (const [v, w] of arr) { acc += w; if (acc >= totalArea * t) return v; } return arr[arr.length - 1][0]; };
  const r97 = q(radial, 0.97), y2 = q(heights, 0.02), y98 = q(heights, 0.98);
  const boxRadial = Math.hypot(size.x / 2, size.z / 2);
  // A piece is boom-heavy when 97% of its surface sits inside less than half of its box,
  // radially or vertically. Only then is the fit trimmed. A tail, a stand or a base plate
  // is small but not that small, so ordinary pieces keep their whole box and nothing is
  // ever cropped off the plinth.
  const radialRatio = r97 / boxRadial, heightRatio = (y98 - y2) / size.y;
  if (radialRatio > 0.5 && heightRatio > 0.5) return { center, size, min: box.min.clone(), trimmed: false };
  const k = Math.max(0.3, Math.min(radialRatio, heightRatio));
  const radius = (radialRatio <= 0.5 ? Math.max(r97, boxRadial * k) : boxRadial) * 1.08;
  const lo = heightRatio <= 0.5 ? y2 : box.min.y, hi = heightRatio <= 0.5 ? y98 : box.max.y;
  return {
    center: new THREE.Vector3(center.x, (lo + hi) / 2, center.z),
    // The footprint is a disc of this radius; the framing takes hypot(halfX, halfZ), so
    // hand it a square whose diagonal is the radius, not a square of side 2r.
    size: new THREE.Vector3(radius * Math.SQRT2, Math.max(hi - lo, size.y * 0.3), radius * Math.SQRT2),
    min: box.min.clone(), trimmed: true,
  };
}
