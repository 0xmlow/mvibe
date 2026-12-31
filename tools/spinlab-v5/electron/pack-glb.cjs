// Pack a GLB for the web: positions to 16 bits, normals to 8, everything through
// meshoptimizer's codec (EXT_meshopt_compression). A 28k-triangle scan goes from about
// 600 KB to about 130 KB. GLTFLoader reads it with the MeshoptDecoder the app already has.
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, ITEMS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

async function packGLB(input) {
  const { MeshoptEncoder } = await import("meshoptimizer");
  await MeshoptEncoder.ready;
  const jsonLength = input.readUInt32LE(12), json = JSON.parse(input.subarray(20, 20 + jsonLength).toString("utf8")), bin = input.subarray(28 + jsonLength);
  const accessors = json.accessors ?? [], views = json.bufferViews ?? [], chunks = [], outViews = [], outAccessors = [];
  let length = 0, plain = 0;
  const put = (bytes) => { const at = length; chunks.push(Buffer.from(bytes)); length += bytes.length; const pad = (4 - (length % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); length += pad; } return at; };
  const read = (index) => {
    const a = accessors[index], v = views[a.bufferView], n = ITEMS[a.type], size = BYTES[a.componentType], stride = v.byteStride ?? n * size, base = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const get = { 5123: (at) => bin.readUInt16LE(at), 5125: (at) => bin.readUInt32LE(at), 5126: (at) => bin.readFloatLE(at), 5121: (at) => bin.readUInt8(at) }[a.componentType];
    const out = a.componentType === 5126 ? new Float32Array(a.count * n) : new Uint32Array(a.count * n);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) out[i * n + c] = get(base + i * stride + c * size);
    return { out, n, count: a.count, normalized: a.normalized, type: a.type, componentType: a.componentType };
  };
  const compressed = (encoded, count, stride, mode, target) => {
    // The fallback buffer holds no bytes: a reader without the extension is refused by extensionsRequired.
    outViews.push({ buffer: 1, byteOffset: plain, byteLength: count * stride, ...(mode === "ATTRIBUTES" ? { byteStride: stride } : {}), target, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: put(encoded), byteLength: encoded.length, byteStride: stride, mode, count } } });
    plain += Math.ceil((count * stride) / 4) * 4;
    return outViews.length - 1;
  };
  const vertex = (typed, stride, count, accessor) => {
    const encoded = MeshoptEncoder.encodeVertexBuffer(new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength), count, stride);
    outAccessors.push({ ...accessor, count, bufferView: compressed(encoded, count, stride, "ATTRIBUTES", 34962) });
    return outAccessors.length - 1;
  };

  for (const node of [...(json.nodes ?? [])]) {
    if (node.mesh === undefined) continue;
    const mesh = json.meshes[node.mesh];
    if (mesh.primitives.some((p) => p.targets || p.indices === undefined) || node.skin !== undefined || mesh.packed) throw new Error("pack-glb takes plain indexed meshes, one node each");
    mesh.packed = true;
    // One box for the whole mesh; the node's transform undoes the scaling.
    const parts = mesh.primitives.map((p) => ({ p, index: read(p.indices).out, attributes: Object.fromEntries(Object.entries(p.attributes).map(([k, v]) => [k, read(v)])) }));
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (const { attributes: { POSITION } } of parts) for (let i = 0; i < POSITION.out.length; i++) { min[i % 3] = Math.min(min[i % 3], POSITION.out[i]); max[i % 3] = Math.max(max[i % 3], POSITION.out[i]); }
    const middle = min.map((v, i) => (v + max[i]) / 2), half = Math.max(...min.map((v, i) => (max[i] - v) / 2)) || 1;
    for (const { p, index, attributes } of parts) {
      const [remap, unique] = MeshoptEncoder.reorderMesh(index, true, true);
      for (const [name, a] of Object.entries(attributes)) {
        const place = (i) => remap[i], n = a.n;
        if (name === "POSITION") {
          const q = new Int16Array(unique * 4), lo = [1, 1, 1], hi = [-1, -1, -1];
          for (let i = 0; i < a.count; i++) { const to = place(i); if (to === 0xffffffff) continue; for (let c = 0; c < 3; c++) { const v = Math.round(((a.out[i * 3 + c] - middle[c]) / half) * 32767); q[to * 4 + c] = v; lo[c] = Math.min(lo[c], v / 32767); hi[c] = Math.max(hi[c], v / 32767); } }
          p.attributes[name] = vertex(q, 8, unique, { type: "VEC3", componentType: 5122, normalized: true, min: lo.map((v) => Math.round(v * 32767)), max: hi.map((v) => Math.round(v * 32767)) });
        } else if (name === "NORMAL") {
          const q = new Int8Array(unique * 4);
          for (let i = 0; i < a.count; i++) { const to = place(i); if (to !== 0xffffffff) for (let c = 0; c < 3; c++) q[to * 4 + c] = Math.round(a.out[i * 3 + c] * 127); }
          p.attributes[name] = vertex(q, 4, unique, { type: "VEC3", componentType: 5120, normalized: true });
        } else {
          // Texture coordinates and colours stay float: they can run outside 0 to 1.
          const q = new Float32Array(unique * n);
          for (let i = 0; i < a.count; i++) { const to = place(i); if (to !== 0xffffffff) for (let c = 0; c < n; c++) q[to * n + c] = a.out[i * n + c] / (a.normalized ? (a.componentType === 5121 ? 255 : 65535) : 1); }
          p.attributes[name] = vertex(q, n * 4, unique, { type: a.type, componentType: 5126 });
        }
      }
      const wide = unique > 65535, ix = wide ? index : Uint16Array.from(index), stride = wide ? 4 : 2;
      const encoded = MeshoptEncoder.encodeIndexBuffer(new Uint8Array(ix.buffer), index.length, stride);
      outAccessors.push({ type: "SCALAR", componentType: wide ? 5125 : 5123, count: index.length, bufferView: compressed(encoded, index.length, stride, "TRIANGLES", 34963) });
      p.indices = outAccessors.length - 1;
    }
    // Move the mesh to a child, so the node keeps its own transform.
    json.nodes.push({ mesh: node.mesh, translation: middle, scale: [half, half, half] });
    delete node.mesh;
    node.children = [...(node.children ?? []), json.nodes.length - 1];
  }
  json.meshes?.forEach((m) => delete m.packed);
  for (const image of json.images ?? []) if (image.bufferView !== undefined) {
    const v = views[image.bufferView], at = v.byteOffset ?? 0;
    outViews.push({ buffer: 0, byteOffset: put(bin.subarray(at, at + v.byteLength)), byteLength: v.byteLength });
    image.bufferView = outViews.length - 1;
  }
  json.accessors = outAccessors; json.bufferViews = outViews;
  json.buffers = [{ byteLength: length }, { byteLength: plain, extensions: { EXT_meshopt_compression: { fallback: true } } }];
  const names = ["KHR_mesh_quantization", "EXT_meshopt_compression"];
  json.extensionsUsed = [...new Set([...(json.extensionsUsed ?? []), ...names])]; json.extensionsRequired = [...new Set([...(json.extensionsRequired ?? []), ...names])];
  let text = Buffer.from(JSON.stringify(json)); text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
  const body = Buffer.concat(chunks), header = Buffer.alloc(20), binHeader = Buffer.alloc(8);
  header.write("glTF", 0); header.writeUInt32LE(2, 4); header.writeUInt32LE(28 + text.length + body.length, 8); header.writeUInt32LE(text.length, 12); header.write("JSON", 16);
  binHeader.writeUInt32LE(body.length, 0); binHeader.write("BIN\0", 4);
  return Buffer.concat([header, text, binHeader, body]);
}

module.exports = { packGLB };
