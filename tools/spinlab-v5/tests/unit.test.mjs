// Pure logic, no browser: node --test tests/unit.test.mjs (Node 22.18+ strips the types)
import test from "node:test";
import assert from "node:assert/strict";
import { clipTimeAt, gifDelays, h264Codec, muxMP4, outputSize } from "../app/media.ts";
import { readProject } from "../app/project.ts";

test("GIF delays add up to the clip's real length", () => {
  for (const [frames, fps] of [[90, 18], [120, 24], [150, 30], [60, 12]]) {
    const total = gifDelays(frames, fps).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(total - (frames / fps) * 1000) <= 10, `${frames}@${fps}: ${total}`);
  }
});

test("output sizes are even and keep the shape", () => {
  assert.deepEqual(outputSize("9:16", 1080), [608, 1080]);
  assert.deepEqual(outputSize("16:9", 1920), [1920, 1080]);
  assert.deepEqual(outputSize("1:1", 481), [482, 482]);
});

test("an animated piece ends where it began", () => {
  for (const [clip, loop] of [[2, 5], [7, 5], [0.8, 3]]) {
    const cycles = clipTimeAt(1, clip, loop) / clip;
    assert.ok(cycles >= 1 && Math.abs(cycles - Math.round(cycles)) < 1e-9);
  }
  assert.equal(clipTimeAt(0.5, 0, 5), 0);
});

test("H.264 levels rise with size and rate", () => {
  assert.equal(h264Codec(720, 720, 30), "avc1.64001f");
  assert.equal(h264Codec(1080, 1080, 30), "avc1.640028");
  assert.equal(h264Codec(1440, 1440, 60), "avc1.64002a");
});

function boxes(bytes, from = 0, to = bytes.length) {
  const view = new DataView(bytes.buffer, bytes.byteOffset), out = [];
  while (from < to) { const size = view.getUint32(from); assert.ok(size >= 8 && from + size <= to, "box size"); out.push({ type: String.fromCharCode(...bytes.subarray(from + 4, from + 8)), from: from + 8, to: from + size }); from += size; }
  return out;
}

test("the MP4 index points at the first frame and every frame lasts 1/fps", () => {
  const samples = [0, 1, 2].map((i) => ({ data: new Uint8Array([9, i, 9]), key: i === 0, timestamp: Math.round((i * 1e6) / 30) }));
  const bytes = muxMP4(samples, { width: 64, height: 32, fps: 30, avcC: new Uint8Array([1, 100, 0, 31, 255, 225]) });
  const top = boxes(bytes);
  assert.deepEqual(top.map((b) => b.type), ["ftyp", "moov", "mdat"]);
  const inside = (box, type) => boxes(bytes, box.from, box.to).find((b) => b.type === type);
  const stbl = ["trak", "mdia", "minf", "stbl"].reduce(inside, top[1]);
  const view = new DataView(bytes.buffer, bytes.byteOffset), stco = inside(stbl, "stco"), stts = inside(stbl, "stts");
  assert.equal(view.getUint32(stco.from + 8), top[2].from);
  assert.deepEqual([view.getUint32(stts.from + 8), view.getUint32(stts.from + 12)], [3, 512]);
  assert.equal(inside(stbl, "ctts"), undefined);
});

const lists = { scenes: ["Neon", "Moon"], moves: ["hero"], looks: ["AgX"], lenses: ["deep"], fx: ["vhs"], materials: ["chrome"], eggLimit: 2 };

test("a damaged project never reaches the renderer", () => {
  for (const bad of [null, 4, "x", [], {}, { version: 5 }, { version: 5, sceneName: "constructor" }, { version: 99, sceneName: "Neon" }]) assert.equal(readProject(bad, lists), null);
  const p = readProject({ version: 4, sceneName: "Neon", duration: 1e9, fps: "fast", move: "toString", grain: NaN, photos: [{ dataUrl: "https://example.com/x.png" }, { dataUrl: "data:image/png;base64,AA" }, 7], fx: [{ id: "vhs", params: { a: 1, b: {}, c: "#ff0000", d: "url(x)" } }, { id: "nope" }], piece: { kind: "library" } }, lists);
  assert.equal(p.duration, 30); assert.equal(p.fps, undefined); assert.equal(p.move, undefined); assert.equal(p.grain, undefined);
  assert.equal(p.photos.length, 1); assert.deepEqual(p.fx, [{ id: "vhs", target: "frame", params: { a: 1, c: "#ff0000" } }]); assert.equal(p.piece, undefined);
});
