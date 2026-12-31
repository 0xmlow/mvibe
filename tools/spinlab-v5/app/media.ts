// Encoders and timing for exports. The timing and MP4 container code is pure, so
// tests/unit.test.mjs runs it in node.

/**
 * GIF stores delays in hundredths of a second, so one rounded delay per frame drifts:
 * 90 frames at 18 fps came out 5.4 s, not 5. Round the running clock instead, and the
 * delays add up to the clip's real length.
 */
export function gifDelays(frames: number, fps: number): number[] {
  const at = (i: number) => Math.round((i * 100) / fps);
  return Array.from({ length: frames }, (_, i) => Math.max(2, at(i + 1) - at(i)) * 10);
}

/** Even width and height with `longest` on the long side. H.264 needs even sizes. */
export function outputSize(ratio: string, longest: number): [number, number] {
  const [a, b] = ratio.split(":").map(Number);
  const k = longest / Math.max(a, b), even = (v: number) => Math.max(2, Math.round(v / 2) * 2);
  return [even(a * k), even(b * k)];
}

/**
 * An animated GLB has its own clip length. Play it a whole number of times in the loop,
 * so the piece ends where it began: the count nearest its real speed, at least one.
 */
export function clipTimeAt(progress: number, clipSeconds: number, loopSeconds: number): number {
  if (!(clipSeconds > 0)) return 0;
  return progress * Math.max(1, Math.round(loopSeconds / clipSeconds)) * clipSeconds;
}

export type Sample = { data: Uint8Array; key: boolean; timestamp: number };
export type MuxOptions = {
  width: number; height: number; fps: number; avcC: Uint8Array;
  /** Colour codes from ISO 23001-8: primaries, transfer, matrix, full range. */
  color?: [number, number, number, boolean];
};

const u32 = (...v: number[]) => { const out = new Uint8Array(v.length * 4), d = new DataView(out.buffer); v.forEach((n, i) => d.setUint32(i * 4, n >>> 0)); return out; };
const u16 = (...v: number[]) => { const out = new Uint8Array(v.length * 2), d = new DataView(out.buffer); v.forEach((n, i) => d.setUint16(i * 2, n & 0xffff)); return out; };
const ascii = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));
function join(parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
  let at = 0; for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}
const box = (type: string, ...parts: Uint8Array[]) => { const body = join(parts); return join([u32(body.length + 8), ascii(type), body]); };
const full = (type: string, flags: number, ...parts: Uint8Array[]) => box(type, u32(flags), ...parts);
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

/**
 * One H.264 track in an MP4, index first, every frame exactly 1/fps long. A recorder
 * stamps frames with the wall clock, so a slow frame stretched the clip and the loop
 * stuttered; here the length is set by the frame count alone.
 */
export function muxMP4(samples: Sample[], o: MuxOptions): Uint8Array {
  if (!samples.length) throw new Error("No video frames were encoded");
  const tick = 512, timescale = Math.round(o.fps * tick), n = samples.length, duration = n * tick;
  const frameOf = (s: Sample) => Math.round((s.timestamp * o.fps) / 1e6);
  // Samples arrive in decode order. If the encoder reordered frames, shift them on screen.
  const shifts = samples.map((s, i) => frameOf(s) - i), lead = Math.max(0, ...shifts.map((d) => -d));
  const reordered = shifts.some((d) => d !== 0);
  const keys = samples.flatMap((s, i) => (s.key ? [i + 1] : []));
  const color = o.color ? [box("colr", ascii("nclx"), u16(o.color[0], o.color[1], o.color[2]), new Uint8Array([o.color[3] ? 0x80 : 0]))] : [];
  const avc1 = box("avc1", new Uint8Array(6), u16(1), new Uint8Array(16), u16(o.width, o.height), u32(0x480000, 0x480000, 0), u16(1), new Uint8Array(32), u16(0x18, 0xffff), box("avcC", o.avcC), ...color);
  const moov = (offset: number) => box("moov",
    full("mvhd", 0, u32(0, 0, timescale, duration, 0x10000), u16(0x100, 0), u32(0, 0), MATRIX, new Uint8Array(24), u32(2)),
    box("trak",
      full("tkhd", 3, u32(0, 0, 1, 0, duration, 0, 0), u16(0, 0, 0, 0), MATRIX, u32(o.width * 65536, o.height * 65536)),
      ...(lead ? [box("edts", full("elst", 0, u32(1, duration, lead * tick, 0x10000)))] : []),
      box("mdia",
        full("mdhd", 0, u32(0, 0, timescale, duration), u16(0x55c4, 0)),
        full("hdlr", 0, u32(0), ascii("vide"), u32(0, 0, 0), ascii("Spinlab\0")),
        box("minf", full("vmhd", 1, u16(0, 0, 0, 0)), box("dinf", full("dref", 0, u32(1), full("url ", 1))),
          box("stbl", full("stsd", 0, u32(1), avc1), full("stts", 0, u32(1, n, tick)),
            ...(reordered ? [full("ctts", 0, u32(n, ...shifts.flatMap((d) => [1, (d + lead) * tick])))] : []),
            full("stss", 0, u32(keys.length, ...keys)), full("stsc", 0, u32(1, 1, n, 1)),
            full("stsz", 0, u32(0, n, ...samples.map((s) => s.data.length))), full("stco", 0, u32(1, offset)))))));
  const ftyp = box("ftyp", ascii("isom"), u32(0x200), ascii("isomiso2avc1mp41"));
  const head = moov(ftyp.length + moov(0).length + 8), media = join(samples.map((s) => s.data));
  return join([ftyp, head, u32(media.length + 8), ascii("mdat"), media]);
}

const PRIMARIES: Record<string, number> = { bt709: 1, bt470bg: 5, smpte170m: 6 };
const TRANSFER: Record<string, number> = { bt709: 1, smpte170m: 6, "iec61966-2-1": 13 };
const COLOR_MATRIX: Record<string, number> = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6 };

export type VideoOptions = { width: number; height: number; fps: number; frames: number; signal?: AbortSignal; onProgress?: (fraction: number) => void };

/** High profile at the lowest level that carries this size and rate. */
export function h264Codec(width: number, height: number, fps: number) {
  const blocks = Math.ceil(width / 16) * Math.ceil(height / 16), rate = blocks * fps;
  const levels: Array<[number, number, number]> = [[0x1f, 3600, 108000], [0x28, 8192, 245760], [0x2a, 8704, 522240], [0x32, 22080, 589824], [0x33, 36864, 983040], [0x34, 36864, 2073600]];
  const level = levels.find(([, size, speed]) => blocks <= size && rate <= speed) ?? levels[levels.length - 1];
  return `avc1.6400${level[0].toString(16)}`;
}

/**
 * Draw every frame and encode it. `draw` renders frame i and returns the canvas to read.
 * WebCodecs gives exact timing and runs as fast as the GPU; a browser without it falls
 * back to a MediaRecorder paced in real time.
 */
export async function encodeVideo(draw: (frame: number) => HTMLCanvasElement, o: VideoOptions): Promise<{ blob: Blob; ext: "mp4" | "webm"; exact: boolean }> {
  const bitrate = Math.round(Math.max(6e6, Math.min(60e6, o.width * o.height * o.fps * 0.22)));
  const config: VideoEncoderConfig = { codec: h264Codec(o.width, o.height, o.fps), width: o.width, height: o.height, bitrate, framerate: o.fps, latencyMode: "quality", avc: { format: "avc" } };
  const supported = typeof VideoEncoder !== "undefined" && (await VideoEncoder.isConfigSupported(config).catch(() => null))?.supported;
  return supported ? encodeExact(draw, o, config) : recordLive(draw, o, bitrate);
}

async function encodeExact(draw: (frame: number) => HTMLCanvasElement, o: VideoOptions, config: VideoEncoderConfig) {
  const samples: Sample[] = [];
  let avcC: Uint8Array | null = null, color: MuxOptions["color"], failure: Error | null = null;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data);
      samples.push({ data, key: chunk.type === "key", timestamp: chunk.timestamp });
      const d = meta?.decoderConfig;
      if (d?.description && !avcC) {
        avcC = ArrayBuffer.isView(d.description) ? new Uint8Array(d.description.buffer, d.description.byteOffset, d.description.byteLength).slice() : new Uint8Array(d.description as ArrayBuffer).slice();
        const c = d.colorSpace;
        if (c?.primaries && c.transfer && c.matrix) color = [PRIMARIES[c.primaries] ?? 2, TRANSFER[c.transfer] ?? 2, COLOR_MATRIX[c.matrix] ?? 2, !!c.fullRange];
      }
    },
    error: (error) => { failure = error; },
  });
  try {
    encoder.configure(config);
    for (let i = 0; i < o.frames; i++) {
      o.signal?.throwIfAborted();
      if (failure) throw failure;
      const frame = new VideoFrame(draw(i), { timestamp: Math.round((i * 1e6) / o.fps), duration: Math.round(1e6 / o.fps) });
      encoder.encode(frame, { keyFrame: i % Math.round(o.fps * 2) === 0 });
      frame.close();
      o.onProgress?.((i + 1) / o.frames);
      // Let the encoder drain and the page paint; raw frames are large.
      do await new Promise((r) => setTimeout(r, 0)); while (encoder.encodeQueueSize > 4 && !failure && !o.signal?.aborted);
    }
    await encoder.flush();
    if (failure) throw failure;
    if (!avcC) throw new Error("The video encoder gave no stream header");
    const bytes = muxMP4(samples, { width: o.width, height: o.height, fps: o.fps, avcC, color });
    return { blob: new Blob([bytes as BlobPart], { type: "video/mp4" }), ext: "mp4" as const, exact: true };
  } finally { if (encoder.state !== "closed") encoder.close(); }
}

async function recordLive(draw: (frame: number) => HTMLCanvasElement, o: VideoOptions, bitrate: number) {
  if (typeof MediaRecorder === "undefined") throw new Error("This browser cannot record video. Export a GIF instead");
  const canvas = draw(0);
  if (!canvas.captureStream) throw new Error("This browser cannot record video. Export a GIF instead");
  const mime = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m));
  if (!mime) throw new Error("This browser cannot record video. Export a GIF instead");
  let stream = canvas.captureStream(0);
  const manual = "requestFrame" in stream.getVideoTracks()[0];
  if (!manual) stream = canvas.captureStream(o.fps);
  const track = stream.getVideoTracks()[0] as MediaStreamTrack & { requestFrame?: () => void };
  const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bitrate }), chunks: Blob[] = [];
  let failed = false;
  recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
  recorder.onerror = () => { failed = true; };
  const finished = new Promise<void>((resolve) => { recorder.onstop = () => resolve(); });
  try {
    recorder.start();
    const began = performance.now();
    for (let i = 0; i < o.frames; i++) {
      o.signal?.throwIfAborted();
      draw(i); track.requestFrame?.();
      o.onProgress?.((i + 1) / o.frames);
      await new Promise((r) => setTimeout(r, Math.max(0, began + ((i + 1) * 1000) / o.fps - performance.now())));
    }
  } finally {
    if (recorder.state !== "inactive") { recorder.stop(); await finished; }
    stream.getTracks().forEach((t) => t.stop());
  }
  if (failed || !chunks.length) throw new Error("The video recorder failed");
  const type = mime.split(";")[0];
  return { blob: new Blob(chunks, { type }), ext: type === "video/mp4" ? "mp4" as const : "webm" as const, exact: false };
}

/** Bytes to base64 without building one string character by character. */
export function toBase64(bytes: Uint8Array) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(out);
}
