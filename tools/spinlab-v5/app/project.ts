// Reading a saved project. A project file comes from disk, from an older version, or from
// someone else, so every field is checked and a bad one falls back instead of reaching the
// renderer. Pure: the caller passes the lists of valid names.

export type PieceSource =
  | { kind: "library"; key: string }
  | { kind: "svg"; svg: string; name: string }
  | { kind: "text"; text: string; font?: string };

export type ProjectLists = { scenes: string[]; moves: string[]; looks: string[]; lenses: string[]; fx: string[]; materials: string[]; eggLimit: number };

const RATIOS = ["1:1", "9:16", "16:9"], EGG_MODES = ["both", "room", "plinth"];
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const oneOf = (v: unknown, list: string[]) => (typeof v === "string" && list.includes(v) ? v : undefined);
const within = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : undefined);
const flag = (v: unknown) => (typeof v === "boolean" ? v : undefined);
const text = (v: unknown, max: number) => (typeof v === "string" && v.length <= max ? v : undefined);

function readPiece(v: unknown): PieceSource | undefined {
  if (!record(v)) return undefined;
  if (v.kind === "library" && text(v.key, 300)) return { kind: "library", key: String(v.key) };
  if (v.kind === "svg" && text(v.svg, 5e6)) return { kind: "svg", svg: String(v.svg), name: text(v.name, 300) ?? "forge.svg" };
  if (v.kind === "text" && text(v.text, 400)) return { kind: "text", text: String(v.text), font: text(v.font, 200) };
  return undefined;
}

/** Null when this is not a Spinlab project at all; otherwise only valid fields, the rest undefined. */
export function readProject(raw: unknown, lists: ProjectLists) {
  if (!record(raw) || ![2, 3, 4, 5].includes(Number(raw.version))) return null;
  const sceneName = oneOf(raw.sceneName, lists.scenes);
  if (!sceneName) return null;
  const photos = (Array.isArray(raw.photos) ? raw.photos : [])
    .filter((p): p is { name?: unknown; dataUrl: string } => record(p) && typeof p.dataUrl === "string" && /^data:image\/(png|jpe?g|webp|gif|avif|bmp);base64,/i.test(p.dataUrl))
    .slice(0, lists.eggLimit).map((p) => ({ name: text(p.name, 300) ?? "photo", dataUrl: p.dataUrl }));
  const fx = (Array.isArray(raw.fx) ? raw.fx : []).filter(record).filter((f) => oneOf(f.id, lists.fx)).slice(0, 12).map((f) => ({
    id: String(f.id), target: f.target === "piece" ? "piece" as const : "frame" as const,
    params: Object.fromEntries(Object.entries(record(f.params) ? f.params : {}).filter(([, v]) => (typeof v === "number" && Number.isFinite(v)) || (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)))) as Record<string, number | string>,
  }));
  const f = record(raw.forge) ? raw.forge : null;
  return {
    sceneName, photos, fx,
    ratio: oneOf(raw.ratio, RATIOS) as "1:1" | "9:16" | "16:9" | undefined,
    format: oneOf(raw.format, ["GIF", "VIDEO"]) as "GIF" | "VIDEO" | undefined,
    eggMode: oneOf(raw.eggMode, EGG_MODES) as "both" | "room" | "plinth" | undefined,
    duration: within(raw.duration, 1, 30), fps: within(raw.fps, 6, 50), size: within(raw.size, 120, 1200),
    videoSize: within(raw.videoSize, 480, 2160), videoFps: within(raw.videoFps, 24, 60),
    move: oneOf(raw.move, lists.moves), look: oneOf(raw.look, lists.looks), lens: oneOf(raw.lens, lists.lenses),
    ao: flag(raw.ao), spin: flag(raw.spin), float: flag(raw.float), brand: flag(raw.brand), grain: within(raw.grain, 0, 2),
    piece: readPiece(raw.piece),
    forge: f ? {
      depth: within(f.depth, 0.2, 3), bevel: within(f.bevel, 0, 1), material: oneOf(f.material, lists.materials),
      color: typeof f.color === "string" && /^#[0-9a-f]{6}$/i.test(f.color) ? f.color : undefined, preserveColors: flag(f.preserveColors),
    } : undefined,
  };
}
