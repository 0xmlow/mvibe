"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { Pass } from "three/examples/jsm/postprocessing/Pass.js";
import { animateWorld, applyPhotoEggs, buildWorld as buildEnvironment, disposeWorld, eggCapacity, sceneMeta, PLINTH_TOP, EGG_LIMIT, type EggMode, type PhotoEgg, type SceneName } from "./worlds";
import { bakeEnvironment, contactShadowTexture, pbrInFlight } from "./kit";
import { toneTarget } from "./worlds";
import worldTone from "./world-tone.json";

// Metered by electron/meter.cjs --calibrate: a per-world exposure correction that puts
// each world on its target luminance. Missing worlds fall back to 1.
const calibration = worldTone as Record<string, { luma?: number; exposure?: number }>;
import { readProject, type PieceSource } from "./project";
import { clipTimeAt, encodeVideo, gifDelays, outputSize, toBase64 } from "./media";
import { countTriangles, disposeTree, isMesh, materialsOf, pieceBounds, type Bounds } from "./pieces";
import { ActionButton, DropTarget, Group, Section, Segmented, Slider } from "./ui";
import { fileToDataUrl, loadLocalProject, saveLocalProject, type Lens, type Look, type SavedProject } from "./persistence";
import { cameraDollyFactor, cameraHeightFactor, frameDistance, STUDIO_MOVES } from "./token-traits.mjs";
import { svgToGroup, textToGroup, groupToGLB, decimateGroup, simplifierReady, FORGE_DEFAULTS, FORGE_MATERIALS, TYPE_DEFAULTS, type ForgeOptions, type TypeOptions } from "./forge";
import { artTexture, wrapGroup, WRAP_DEFAULTS, type WrapOptions } from "./wrap";
import { FX, fxById, fxDefaults, fxRandom, MoshPass, STAGE_NAMES, type FxInstance } from "./mosh";

type Tool = "worlds" | "library" | "forge" | "wrap" | "fx";
type LibraryItem = { key: string; label: string; source: string; credit: string; license: string; url: string; thumb: string; bytes?: number; tris?: number; kind: "museum" | "wrapped" };
type LibraryManifest = { museum: LibraryItem[]; wrapped: LibraryItem[] };

type Ratio = "1:1" | "9:16" | "16:9";
export type CameraMove = "orbit" | "overhead" | "hero" | "low" | "crane" | "turntable";
export type ClipOptions = {
  frames: number; fps: number; turns: number; bobCycles: number;
  maxSize: number; colors: number; onProgress?: (fraction: number) => void;
  /** Render at this size instead of the stage's, so a clip never depends on the window. */
  render?: [number, number]; signal?: AbortSignal;
};
export type VideoClipOptions = { width: number; height: number; fps: number; seconds: number; onProgress?: (fraction: number) => void; signal?: AbortSignal };
/** One bob and one breath of the camera, in seconds of the preview's clock. */
const BOB_SPAN = (Math.PI * 2) / 0.7;
/** Reflection probes kept warm. Each holds about 6 MB on the GPU. */
const PROBE_LIMIT = 8;
/** Above this a piece still loads, with a one-click way to thin it. */
const HEAVY_TRIANGLES = 600_000;
const MAX_FILE_BYTES = 300 * 1024 * 1024;
export type { Lens, Look };

const OVERHEAD = /^(roof|roof-beam|roof-tier|rib|coffers|ring-beam|pergola|neon-roof|cornice|rose|skylight|chandelier|oculus)$/;

export const moveMeta: Record<CameraMove, { label: string; blurb: string; icon: string }> = {
  orbit: { label: "Safe hero orbit", blurb: "Full 360 at eye level", icon: "◉" },
  overhead: { label: "Plan view", blurb: "Straight down, full turn", icon: "▣" },
  hero: { label: "Hero descent", blurb: "360 from overhead to eye level", icon: "◐" },
  low: { label: "Worm's eye", blurb: "Low and looking up, full turn", icon: "△" },
  crane: { label: "Crane", blurb: "Rises and pushes in, settles back", icon: "↗" },
  turntable: { label: "Turntable", blurb: "Camera still, the piece turns", icon: "↻" },
};

const lookMeta: Record<Look, { tone: THREE.ToneMapping; blurb: string }> = {
  AgX: { tone: THREE.AgXToneMapping, blurb: "Film: soft roll-off, natural colour" },
  ACES: { tone: THREE.ACESFilmicToneMapping, blurb: "Punchy, saturated highlights" },
  Neutral: { tone: THREE.NeutralToneMapping, blurb: "Flat, true to the materials" },
};

// Depth of field. Focus follows the piece; the aperture decides how fast the room falls away.
const lensMeta: Record<Lens, { aperture: number; maxblur: number; blurb: string }> = {
  deep: { aperture: 0, maxblur: 0, blurb: "f/16, everything sharp" },
  portrait: { aperture: 0.0011, maxblur: 0.007, blurb: "f/2.8, the room softens" },
  macro: { aperture: 0.0028, maxblur: 0.015, blurb: "f/1.4, only the piece" },
};

// Camera maths lives in token-traits.mjs, shared with the live token renderer so the
// app and the minted piece frame and move a piece identically.
export { cameraHeightFactor, frameDistance } from "./token-traits.mjs";

/**
 * Runs a pass with the see-through things hidden: additive light shafts, rain, water,
 * fences, sky. Ambient occlusion and depth of field read the depth buffer, and a beam
 * of light must not cast an occlusion shadow or sit in focus like a wall.
 */
class SolidOnlyPass extends Pass {
  private hidden: THREE.Object3D[] = [];
  constructor(private inner: Pass, private scene: THREE.Scene) { super(); this.needsSwap = inner.needsSwap; }
  render(renderer: THREE.WebGLRenderer, writeBuffer: THREE.WebGLRenderTarget, readBuffer: THREE.WebGLRenderTarget, deltaTime: number, maskActive: boolean) {
    this.scene.traverse((o) => {
      if (!o.visible) return;
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (!m || (o as THREE.Mesh).isMesh !== true) return;
      const first = Array.isArray(m) ? m[0] : m;
      if (first.transparent || first.blending !== THREE.NormalBlending || o.userData.seeThrough) { o.visible = false; this.hidden.push(o); }
    });
    this.inner.renderToScreen = this.renderToScreen;
    this.inner.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
    this.hidden.forEach((o) => { o.visible = true; });
    this.hidden.length = 0;
  }
  setSize(w: number, h: number) { this.inner.setSize(w, h); }
  dispose() { this.inner.dispose(); }
}

// The last pass, in display space: vignette, a seeded grain that is the same for the
// same loop phase (so two renders of one job match), and a hair of chromatic
// aberration at the edges. It is what makes a render read as a photograph.
const LENS_SHADER = {
  uniforms: { tDiffuse: { value: null }, vignette: { value: 0.32 }, grain: { value: 0.35 }, aberration: { value: 0.35 }, seed: { value: 0 }, contrast: { value: 1 }, saturation: { value: 1 }, resolution: { value: new THREE.Vector2(1, 1) } },
  vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float vignette; uniform float grain; uniform float aberration; uniform float seed; uniform float contrast; uniform float saturation; uniform vec2 resolution;
    varying vec2 vUv;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    void main() {
      vec2 d = vUv - 0.5; float r2 = dot(d, d);
      vec2 off = d * r2 * aberration * 0.05;
      vec3 c;
      c.r = texture2D(tDiffuse, vUv + off).r; c.g = texture2D(tDiffuse, vUv).g; c.b = texture2D(tDiffuse, vUv - off).b;
      c = mix(vec3(0.5), c, contrast);
      c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, saturation);
      c *= 1.0 - vignette * smoothstep(0.12, 0.62, r2 * 2.0);
      float n = hash(floor(vUv * resolution) + seed) - 0.5;
      float luma = clamp(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.0, 1.0);
      c += n * grain * 0.1 * (1.0 - 0.55 * luma);
      gl_FragColor = vec4(c, 1.0);
    }`,
};

function pillIcon(kind: string) {
  if (kind === "upload") return "↗";
  if (kind === "play") return "▶";
  if (kind === "pause") return "Ⅱ";
  return "✦";
}

export function Studio() {
  const mountRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const projectRef = useRef<HTMLInputElement>(null);
  const queueRef = useRef<HTMLInputElement>(null);
  const svgRef = useRef<HTMLInputElement>(null);
  const artFileRef = useRef<HTMLInputElement>(null);
  const hydratedRef = useRef(false);
  const stepFrameRef = useRef<((delta: number, elapsed: number, advance: boolean, clipTime?: number) => void) | null>(null);
  const resizeRef = useRef<((size?: [number, number]) => void) | null>(null);
  const timeRef = useRef(0);
  const reframeRef = useRef<(() => void) | null>(null);
  // While an export runs it owns the canvas: the preview loop, resizes and shortcuts wait.
  const busyRef = useRef(false);
  const dirtyRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);
  const loadTurnRef = useRef(0);
  const boundsRef = useRef<Bounds | null>(null);
  const zoomRef = useRef(1);
  const scrubRef = useRef<HTMLInputElement>(null);
  const scrubTimeRef = useRef<HTMLElement>(null);
  const pieceSourceRef = useRef<PieceSource | null>(null);
  const clipsRef = useRef(new WeakMap<THREE.Object3D, THREE.AnimationClip[]>());
  const photoEggsRef = useRef<PhotoEgg[]>([]);
  const eggModeRef = useRef<EggMode>("both");
  const engine = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    asset: THREE.Group;
    world: THREE.Group;
    mixer?: THREE.AnimationMixer;
    raf: number;
    raycaster: THREE.Raycaster;
    occluded: Set<THREE.Object3D>;
    composer: EffectComposer;
    bloom: UnrealBloomPass;
    gtao: GTAOPass;
    aoPass: SolidOnlyPass;
    bokeh: BokehPass;
    dofPass: SolidOnlyPass;
    lens: ShaderPass;
    fxPasses: MoshPass[];
    maskTarget: THREE.WebGLRenderTarget;
    maskMaterial: THREE.MeshBasicMaterial;
    rig: { hemi: THREE.HemisphereLight; key: THREE.DirectionalLight; rim: THREE.DirectionalLight };
    pmrem: THREE.PMREMGenerator;
    probes: Map<string, THREE.WebGLRenderTarget>;
    contact: THREE.Mesh;
    exposure: number;
  } | null>(null);
  const brandRef = useRef(true);
  const exposureScaleRef = useRef(1);
  const sceneNameRef = useRef<SceneName>("Chrome");
  const playingRef = useRef(true);
  const moveRef = useRef<CameraMove>("hero");
  const durationRef = useRef(5);
  const fillRef = useRef(1);
  const elevationRef = useRef(0.22);
  const lookRef = useRef<Look>("AgX");
  const lensRef = useRef<Lens>("portrait");
  const aoRef = useRef(true);
  const grainRef = useRef(1); // 0 off, 1 fine, 2 film
  const spinRef = useRef(false);
  const floatRef = useRef(true);
  const orbitRef = useRef({ angle: 0.55, radius: 5.8, dragging: false, x: 0, view: 0.55 });
  const frameRef = useRef({ target: new THREE.Vector3(0, -0.05, 0), elevation: 0.22, distance: 6 });
  const [sceneName, setSceneName] = useState<SceneName>("Chrome");
  const [playing, setPlaying] = useState(true);
  const [assetName, setAssetName] = useState("Demo crystal");
  const [assetInfo, setAssetInfo] = useState("Drop in a GLB to replace it");
  const [ratio, setRatio] = useState<Ratio>("1:1");
  const [duration, setDuration] = useState(5);
  const [move, setMove] = useState<CameraMove>("hero");
  const [queue, setQueue] = useState<File[]>([]);
  const [fps, setFps] = useState(18);
  const [size, setSize] = useState(480);
  const [format, setFormat] = useState<"GIF" | "VIDEO">("GIF");
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [draggingFile, setDraggingFile] = useState(false);
  const [notice, setNotice] = useState("Ready to spin");
  const [fatal, setFatal] = useState("");
  const [saved, setSaved] = useState<"idle" | "saved" | "failed">("idle");
  const [loading, setLoading] = useState(false);
  const [heavy, setHeavy] = useState(0);
  const [videoSize, setVideoSize] = useState(1080);
  const [videoFps, setVideoFps] = useState(30);
  const [pieceStamp, setPieceStamp] = useState(0);
  const [photoEggs, setPhotoEggs] = useState<PhotoEgg[]>([]);
  const [eggMode, setEggMode] = useState<EggMode>("both");
  const [brand, setBrand] = useState(true);
  const [eggSlots, setEggSlots] = useState(9);
  const [look, setLook] = useState<Look>("AgX");
  const [lens, setLens] = useState<Lens>("portrait");
  const [ao, setAo] = useState(true);
  const [grain, setGrain] = useState(1);
  const [spin, setSpin] = useState(false);
  const [float, setFloat] = useState(true);
  const [search, setSearch] = useState("");
  const [tool, setTool] = useState<Tool>("worlds");
  // V6 forge: the last source, so sliders re-forge it live.
  const forgeSourceRef = useRef<{ kind: "svg"; svg: string; name: string } | { kind: "text"; text: string } | null>(null);
  const [forge, setForge] = useState<ForgeOptions>({ ...FORGE_DEFAULTS });
  const [typeText, setTypeText] = useState("SPIN\nLAB");
  const [typeFont, setTypeFont] = useState(TYPE_DEFAULTS.font);
  // V6 wrap: the unwrapped piece is kept so a wrap can be redone or undone.
  const unwrappedRef = useRef<THREE.Object3D | null>(null);
  const artRef = useRef<{ tex: THREE.Texture; canvas: HTMLCanvasElement; name: string } | null>(null);
  const [artName, setArtName] = useState<string | null>(null);
  const [wrapOptions, setWrapOptions] = useState<WrapOptions>({ ...WRAP_DEFAULTS });
  const [wrapped, setWrapped] = useState(false);
  // V6 FX: MOSH LAB effects stacked on the frame.
  const [fx, setFx] = useState<FxInstance[]>([]);
  const [fxPick, setFxPick] = useState(FX[0]?.id ?? "");
  // V6 library.
  const [library, setLibrary] = useState<LibraryManifest | null>(null);
  const [libraryTab, setLibraryTab] = useState<"museum" | "wrapped">("museum");
  const [librarySearch, setLibrarySearch] = useState("");
  const [libraryKey, setLibraryKey] = useState<string | null>(null);
  const [draggingTool, setDraggingTool] = useState<"" | "svg" | "art">("");
  const [voice, setVoice] = useState<"All" | "Arsham" | "Hadid" | "Wright" | "Abloh" | "Rooms" | "Voids">("All");

  const worldNames = useMemo(() => Object.keys(sceneMeta) as SceneName[], []);
  const roomCount = useMemo(() => worldNames.filter((n) => sceneMeta[n].room).length, [worldNames]);
  const shownWorlds = useMemo(() => worldNames.filter((name) => {
    const m = sceneMeta[name];
    if (voice === "Rooms" && !m.room) return false;
    if (voice === "Voids" && m.room) return false;
    if (voice !== "All" && voice !== "Rooms" && voice !== "Voids" && m.lead !== voice) return false;
    const q = search.trim().toLowerCase();
    return !q || name.toLowerCase().includes(q) || m.kicker.toLowerCase().includes(q) || m.lead.toLowerCase().includes(q);
  }), [worldNames, voice, search]);

  // Build a world and dress the shared rig for it: lights, reflection probe, fog,
  // exposure and bloom all come from the world's own Rig. Probes are baked once a world.
  const applyWorld = useCallback((name: SceneName) => {
    const current = engine.current;
    if (!current) return;
    const { rig } = buildEnvironment(name, current.world, current.scene, { brand: brandRef.current });
    const { hemi, key, rim } = current.rig;
    hemi.color.set(rig.hemi[0]); hemi.groundColor.set(rig.hemi[1]); hemi.intensity = rig.hemi[2];
    key.color.set(rig.key.color); key.intensity = rig.key.intensity;
    key.position.set(...rig.key.dir).normalize().multiplyScalar(14); key.target.position.set(0, -1, 0);
    if (rig.rim) {
      rim.color.set(rig.rim.color); rim.intensity = rig.rim.intensity;
      rim.position.set(...rig.rim.dir).normalize().multiplyScalar(14);
    } else rim.intensity = 0;
    let probe = current.probes.get(name);
    if (probe) current.probes.delete(name); else probe = bakeEnvironment(current.pmrem, rig);
    current.probes.set(name, probe);
    if (current.probes.size > PROBE_LIMIT) { const [oldest, target] = current.probes.entries().next().value!; target.dispose(); current.probes.delete(oldest); }
    current.scene.environment = probe.texture;
    current.scene.environmentIntensity = rig.envIntensity ?? 1;
    const boost = calibration[name]?.exposure ?? 1;
    current.exposure = rig.exposure * boost;
    // The calibration boost brightens the room; take some of it back off the key and
    // rim, which mostly light the piece, so a piece reads alike in a night world and a
    // noon one.
    const keep = 1 / Math.sqrt(Math.max(1, boost));
    key.intensity *= keep;
    rim.intensity *= keep;
    current.renderer.toneMappingExposure = current.exposure * exposureScaleRef.current;
    current.bloom.strength = rig.bloom.strength;
    current.bloom.radius = rig.bloom.radius;
    current.bloom.threshold = rig.bloom.threshold;
    current.bloom.enabled = rig.bloom.strength > 0.01;
    // A dark contact shadow on a dark floor reads as a hole; ease it off there.
    const floorLuma = new THREE.Color(rig.env[1]).getHSL({ h: 0, s: 0, l: 0 }).l;
    (current.contact.material as THREE.MeshBasicMaterial).opacity = 0.35 + floorLuma * 0.55;
    applyPhotoEggs(current.world, photoEggsRef.current, eggModeRef.current);
    setEggSlots(eggCapacity(current.world));
    // Overhead structure (roofs, beams, ribs, rings, chandeliers) fades away as the
    // camera rises through it: the dollhouse cut. V4 popped it in one frame; now each
    // piece gets its own materials and dissolves over the last metre and a half.
    const overhead: Array<{ object: THREE.Object3D; bottom: number; materials: THREE.Material[] }> = [];
    const box = new THREE.Box3();
    current.world.updateMatrixWorld(true);
    for (const child of current.world.children) {
      if (!OVERHEAD.test(child.name)) continue;
      box.setFromObject(child);
      if (box.isEmpty()) continue;
      const materials: THREE.Material[] = [];
      child.traverse((node) => {
        const m = node as THREE.Mesh;
        if (!m.material) return;
        const own = (Array.isArray(m.material) ? m.material : [m.material]).map((mat) => { const c = mat.clone(); c.transparent = true; return c; });
        m.material = own.length === 1 ? own[0] : own;
        materials.push(...own);
      });
      overhead.push({ object: child, bottom: box.min.y, materials });
    }
    current.world.userData.overhead = overhead;
    dirtyRef.current = true;
  }, []);

  useEffect(() => {
    if (!mountRef.current) return;
    const host = mountRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: false, powerPreference: "high-performance" }); }
    catch { setFatal("Spinlab needs WebGL 2. Turn on hardware acceleration in your browser, then reload."); return; }
    const onLost = (event: Event) => { event.preventDefault(); abortRef.current?.abort(); setFatal("The graphics card dropped the scene. Reload to bring it back; your settings are saved."); };
    renderer.domElement.addEventListener("webglcontextlost", onLost);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = lookMeta[lookRef.current].tone;
    renderer.toneMappingExposure = 1;
    renderer.info.autoReset = false;
    const pmrem = new THREE.PMREMGenerator(renderer);
    host.appendChild(renderer.domElement);
    // Post chain: render into a multisampled half-float target; ground-truth ambient
    // occlusion on the solid geometry; clamp the HDR; depth of field focused on the
    // piece; bloom the emissives; OutputPass tone-maps to the chosen look; then the lens
    // pass adds vignette, grain and a trace of aberration in display space.
    const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    composer.addPass(new RenderPass(scene, camera));
    const gtao = new GTAOPass(scene, camera, 1, 1);
    gtao.output = GTAOPass.OUTPUT.Default;
    gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1, thickness: 1, scale: 1.2, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, radiusExponent: 1, rings: 2, samples: 16 });
    gtao.blendIntensity = 0.9;
    const aoPass = new SolidOnlyPass(gtao, scene);
    aoPass.enabled = aoRef.current;
    composer.addPass(aoPass);
    // Clamp HDR before bloom. A light's glint on a mirror plinth or a chrome ring spikes
    // into the thousands, and bloom spreads one such pixel into a disc that fills the
    // frame. Anything over 6 already tone-maps to white, so the clamp is invisible
    // except in what it stops.
    composer.addPass(new ShaderPass({
      uniforms: { tDiffuse: { value: null }, ceiling: { value: 6 } },
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform sampler2D tDiffuse; uniform float ceiling; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); float m = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(m > ceiling ? c.rgb * (ceiling / m) : c.rgb, c.a); }",
    }));
    const bokeh = new BokehPass(scene, camera, { focus: 6, aperture: lensMeta[lensRef.current].aperture, maxblur: lensMeta[lensRef.current].maxblur });
    const dofPass = new SolidOnlyPass(bokeh, scene);
    dofPass.enabled = lensRef.current !== "deep";
    composer.addPass(dofPass);
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.35, 0.5, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    const lens = new ShaderPass(LENS_SHADER);
    composer.addPass(lens);
    // MOSH LAB effects are inserted between OutputPass and the lens pass, in display space,
    // which is where MOSH LAB itself runs them. A mask of the piece lets an effect target
    // the piece alone.
    const maskTarget = new THREE.WebGLRenderTarget(1, 1);
    const maskMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const asset = new THREE.Group();
    const world = new THREE.Group();
    scene.add(world, asset);
    // The light budget: one hemisphere fill, one shadow-casting key, one rim. Each
    // world sets their colour and strength; the world adds at most three practicals.
    const hemi = new THREE.HemisphereLight(0xdde4ff, 0x17111e, 1.1);
    const key = new THREE.DirectionalLight(0xffffff, 2.6);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
    key.shadow.camera.near = 0.5; key.shadow.camera.far = 40;
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
    const rim = new THREE.DirectionalLight(0xffffff, 0);
    scene.add(hemi, key, key.target, rim, rim.target);
    // Contact shadow: a radial gradient on the plinth top, sized to the piece.
    const contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: contactShadowTexture(), transparent: true, depthWrite: false, opacity: 0.75, color: 0x000000, alphaMap: contactShadowTexture() }));
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = PLINTH_TOP + 0.006;
    contact.scale.setScalar(4.2);
    contact.renderOrder = 1;
    scene.add(contact);
    const raycaster = new THREE.Raycaster();
    const occluded = new Set<THREE.Object3D>();
    const target = frameRef.current.target;
    const lineOfSight = new THREE.Vector3();

    // An export passes the exact pixels it wants; no argument follows the stage.
    const resize = (size?: [number, number]) => {
      const { width, height } = host.getBoundingClientRect();
      renderer.setPixelRatio(size ? 1 : Math.min(window.devicePixelRatio, 2));
      const w = size ? size[0] : Math.max(1, Math.round(width)), h = size ? size[1] : Math.max(1, Math.round(height)), ratio = renderer.getPixelRatio();
      renderer.setSize(w, h, false);
      composer.setPixelRatio(ratio);
      composer.setSize(w, h);
      bloom.resolution.set(w / 2, h / 2);
      lens.uniforms.resolution.value.set(w * ratio, h * ratio);
      maskTarget.setSize(Math.max(1, Math.round(w * ratio / 2)), Math.max(1, Math.round(h * ratio / 2)));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dirtyRef.current = true;
    };
    resizeRef.current = resize;
    const observer = new ResizeObserver(() => { if (!busyRef.current) { resize(); reframeRef.current?.(); } });
    observer.observe(host);
    resize();

    const stepFrame = (delta: number, elapsed: number, advance: boolean, clipTime?: number) => {
      // BUG FIX (V2): the orbit ran at a fixed 0.63 rad/s, so a full turn took 9.97s
      // and no 4s or 6s export ever closed its loop. Speed now follows the duration,
      // so one clip is exactly one turn and the last frame meets the first.
      if (advance) orbitRef.current.angle += (delta * Math.PI * 2) / Math.max(0.5, durationRef.current);
      const angle = orbitRef.current.angle;
      const move = moveRef.current;
      const phase = ((angle / (Math.PI * 2)) % 1 + 1) % 1;
      const radius = orbitRef.current.radius * cameraDollyFactor(move, phase);
      const height = Math.min(0.985, cameraHeightFactor(move, phase, frameRef.current.elevation));
      const ring = radius * Math.sqrt(Math.max(0.0001, 1 - height * height));
      // The turntable holds the camera where it was left and turns the piece instead.
      const cameraAngle = move === "turntable" ? orbitRef.current.view : angle;
      camera.position.set(
        target.x + Math.sin(cameraAngle) * ring,
        target.y + radius * height + Math.sin(elapsed * 0.7) * 0.06,
        target.z + Math.cos(cameraAngle) * ring
      );
      camera.up.set(0, 1, 0);
      camera.lookAt(target);
      asset.position.y = floatRef.current ? Math.sin(elapsed * 1.4) * 0.1 : 0;
      asset.rotation.y = (move === "turntable" || spinRef.current) ? angle : 0;
      // V4: the world moves on the same clock as the camera. Its phase is the turn
      // itself, so every ornament closes the loop when the orbit does.
      animateWorld(world, phase);
      // Focus on the piece; grain seeded by the phase so a job renders the same twice.
      (bokeh.uniforms as Record<string, { value: number }>).focus.value = camera.position.distanceTo(target);
      lens.uniforms.seed.value = Math.floor(phase * 1024) * 0.731;
      occluded.forEach((item) => { item.visible = true; });
      occluded.clear();
      for (const { object, bottom, materials } of (world.userData.overhead ?? []) as Array<{ object: THREE.Object3D; bottom: number; materials: THREE.Material[] }>) {
        const k = THREE.MathUtils.smoothstep(camera.position.y, bottom - 1.8, bottom - 0.3);
        const opacity = 1 - k;
        if (opacity < 0.03) { object.visible = false; occluded.add(object); continue; }
        for (const m of materials) m.opacity = opacity;
      }
      lineOfSight.copy(camera.position).sub(target);
      const cameraDistance = lineOfSight.length();
      raycaster.set(target, lineOfSight.normalize());
      raycaster.far = Math.max(.1, cameraDistance - .35);
      raycaster.intersectObject(world, true).forEach((hit) => {
        if (hit.object.parent?.name === "__photo-eggs") return;
        let blocker: THREE.Object3D = hit.object;
        while (blocker.parent && blocker.parent !== world && blocker.parent.name !== "__photo-eggs") blocker = blocker.parent;
        if (blocker.userData.neverOcclude || blocker.name === "__photo-eggs" || blocker.name === "plinth") return;
        blocker.visible = false;
        occluded.add(blocker);
      });
      const mixer = engine.current?.mixer;
      if (mixer) { if (clipTime !== undefined) mixer.setTime(clipTime); else if (advance) mixer.update(delta); }
      renderer.info.reset();
      const passes = engine.current?.fxPasses ?? [];
      if (passes.length) {
        const needMask = passes.some((pass) => pass.target === "piece");
        if (needMask) {
          // The piece alone, white on black, for effects that target it.
          const keepBackground = scene.background, keepFog = scene.fog;
          world.visible = false; contact.visible = false;
          scene.background = new THREE.Color(0x000000); scene.fog = null; scene.overrideMaterial = maskMaterial;
          renderer.setRenderTarget(maskTarget); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
          scene.overrideMaterial = null; scene.background = keepBackground; scene.fog = keepFog;
          world.visible = true; contact.visible = asset.visible;
        }
        for (const pass of passes) { pass.setPhase(phase); pass.setMask(needMask ? maskTarget.texture : null); }
      }
      composer.render();
    };
    stepFrameRef.current = stepFrame;
    let last = performance.now(), drawn = 0;
    const loop = (now: number) => {
      if (engine.current) engine.current.raf = requestAnimationFrame(loop);
      const delta = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
      if (busyRef.current) return;
      const playing = playingRef.current;
      // A paused stage holds still and rests the GPU. It redraws when something changes,
      // and twice a second in case a texture has just arrived.
      if (!playing && !dirtyRef.current && now - drawn < 500) return;
      if (playing) timeRef.current += delta;
      dirtyRef.current = false; drawn = now;
      stepFrame(delta, timeRef.current, playing);
      const phase = ((orbitRef.current.angle / (Math.PI * 2)) % 1 + 1) % 1;
      if (scrubRef.current && !scrubRef.current.matches(":active")) scrubRef.current.value = String(phase);
      if (scrubTimeRef.current) scrubTimeRef.current.textContent = `${(phase * durationRef.current).toFixed(1)} s`;
    };
    engine.current = {
      renderer, scene, camera, asset, world, raycaster, occluded, raf: requestAnimationFrame(loop),
      composer, bloom, gtao, aoPass, bokeh, dofPass, lens, fxPasses: [], maskTarget, maskMaterial, rig: { hemi, key, rim }, pmrem, probes: new Map(), contact, exposure: 1,
    };

    return () => {
      if (engine.current) cancelAnimationFrame(engine.current.raf);
      observer.disconnect();
      disposeWorld(world);
      disposeTree(asset);
      renderer.domElement.removeEventListener("webglcontextlost", onLost);
      engine.current?.probes.forEach((probe) => probe.dispose());
      composer.dispose();
      engine.current?.fxPasses.forEach((pass) => pass.dispose());
      maskTarget.dispose();
      gtao.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      engine.current = null;
    };
  }, [applyWorld]);

  useEffect(() => { moveRef.current = move; if (!busyRef.current) reframeRef.current?.(); }, [move]);
  useEffect(() => { durationRef.current = duration; }, [duration]);
  useEffect(() => { spinRef.current = spin; floatRef.current = float; }, [spin, float]);

  // The look, the lens, the occlusion and the grain are live: no world rebuild needed.
  useEffect(() => {
    lookRef.current = look; lensRef.current = lens; aoRef.current = ao; grainRef.current = grain;
    const current = engine.current;
    if (!current) return;
    current.renderer.toneMapping = lookMeta[look].tone;
    const bokehUniforms = current.bokeh.uniforms as Record<string, { value: number }>;
    bokehUniforms.aperture.value = lensMeta[lens].aperture;
    bokehUniforms.maxblur.value = lensMeta[lens].maxblur;
    current.dofPass.enabled = lens !== "deep";
    current.aoPass.enabled = ao;
    current.lens.uniforms.grain.value = grain === 0 ? 0 : grain === 1 ? 0.3 : 0.7;
    current.lens.uniforms.vignette.value = grain === 0 ? 0.18 : 0.3;
    current.lens.uniforms.aberration.value = grain === 0 ? 0.15 : 0.35;
    // AgX rolls highlights off gently and reads flat next to ACES; give it back a little bite.
    current.lens.uniforms.contrast.value = look === "AgX" ? 1.1 : 1;
    current.lens.uniforms.saturation.value = look === "AgX" ? 1.12 : 1;
    dirtyRef.current = true;
  }, [look, lens, ao, grain]);

  useEffect(() => {
    sceneNameRef.current = sceneName;
    brandRef.current = brand;
    applyWorld(sceneName);
  }, [sceneName, brand, applyWorld]);

  // The FX chain: one MoshPass per instance, inserted before the lens pass in order.
  useEffect(() => {
    const current = engine.current;
    if (!current) return;
    dirtyRef.current = true;
    // A slider only moves uniforms. Compile shaders again only when the stack changes.
    if (fx.length === current.fxPasses.length && fx.every((f, i) => current.fxPasses[i].def.id === f.id)) {
      fx.forEach((f, i) => { current.fxPasses[i].setParams(f.params); current.fxPasses[i].target = f.target ?? "frame"; });
      return;
    }
    for (const pass of current.fxPasses) { current.composer.removePass(pass); pass.dispose(); }
    current.fxPasses = [];
    const at = current.composer.passes.indexOf(current.lens);
    const size = current.renderer.getSize(new THREE.Vector2()).multiplyScalar(current.renderer.getPixelRatio());
    fx.forEach((instance, i) => {
      const def = fxById(instance.id);
      if (!def) return;
      const pass = new MoshPass(def, instance.params, instance.target ?? "frame");
      pass.setSize(size.x, size.y);
      current.composer.insertPass(pass, at + i);
      current.fxPasses.push(pass);
    });
  }, [fx]);

  // One reader for the autosave and for project files, so both get the same checks.
  const applyProject = useCallback((raw: unknown) => {
    const p = readProject(raw, { scenes: Object.keys(sceneMeta), moves: Object.keys(moveMeta), looks: Object.keys(lookMeta), lenses: Object.keys(lensMeta), fx: FX.map((f) => f.id), materials: Object.keys(FORGE_MATERIALS), eggLimit: EGG_LIMIT });
    if (!p) return null;
    const set = <T,>(value: T | undefined, apply: (value: T) => void) => { if (value !== undefined) apply(value); };
    setSceneName(p.sceneName as SceneName);
    set(p.ratio, setRatio); set(p.duration, setDuration); set(p.format, setFormat); set(p.eggMode, setEggMode);
    set(p.move as CameraMove | undefined, setMove); set(p.look as Look | undefined, setLook); set(p.lens as Lens | undefined, setLens);
    set(p.ao, setAo); set(p.grain, setGrain); set(p.spin, setSpin); set(p.float, setFloat); set(p.brand, setBrand);
    set(p.fps, setFps); set(p.size, setSize); set(p.videoSize, setVideoSize); set(p.videoFps, setVideoFps);
    setPhotoEggs(p.photos);
    setFx(p.fx.map((f) => ({ ...f, params: { ...fxDefaults(fxById(f.id)!), ...f.params } })));
    const options = { ...FORGE_DEFAULTS, ...Object.fromEntries(Object.entries(p.forge ?? {}).filter(([, v]) => v !== undefined)) } as ForgeOptions;
    setForge(options);
    return { piece: p.piece, forge: options };
  }, []);

  const projectNow = useCallback((): SavedProject => ({
    version: 5, savedAt: new Date().toISOString(), sceneName, ratio, duration, format, photos: photoEggs, eggMode,
    move, look, lens, ao, grain, spin, float, brand, fps, size, videoSize, videoFps, fx, forge, piece: pieceSourceRef.current ?? undefined,
  }), [sceneName, ratio, duration, format, photoEggs, eggMode, move, look, lens, ao, grain, spin, float, brand, fps, size, videoSize, videoFps, fx, forge]);

  useEffect(() => {
    photoEggsRef.current = photoEggs;
    eggModeRef.current = eggMode;
    dirtyRef.current = true;
    if (engine.current) applyPhotoEggs(engine.current.world, photoEggs, eggMode);
  }, [photoEggs, eggMode]);

  // Autosave, once the hand has rested: a slider drag is one save, not sixty.
  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = window.setTimeout(() => { saveLocalProject(projectNow()).then(() => setSaved("saved")).catch(() => setSaved("failed")); }, 400);
    return () => window.clearTimeout(timer);
  }, [projectNow, pieceStamp]);

  const addPhotoEggs = useCallback(async (incoming: FileList) => {
    // Shrink each photo to 1024 on its longest side before it is stored: 36 phone
    // photos at full size would make the autosave tens of megabytes.
    const results = await Promise.allSettled(Array.from(incoming).map(async (file) => ({ name: file.name, dataUrl: await shrinkPhoto(await fileToDataUrl(file)) })));
    const additions = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : [])), unread = results.length - additions.length;
    const room = Math.max(0, EGG_LIMIT - photoEggsRef.current.length), added = Math.min(room, additions.length);
    const next = [...photoEggsRef.current, ...additions].slice(0, EGG_LIMIT);
    photoEggsRef.current = next;
    setPhotoEggs(next);
    setNotice([`${added} photo${added === 1 ? "" : "s"} hung`, additions.length > room ? `${additions.length - room} left out, the limit is ${EGG_LIMIT}` : "", unread ? `${unread} could not be read` : ""].filter(Boolean).join(" · "));
  }, []);

  const saveProjectFile = useCallback(() => {
    const project = projectNow();
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    download(new Blob([JSON.stringify(project)], { type: "application/json" }), `Spinlab-V6-${stamp}.spinlab.json`);
    setNotice("Project file saved");
  }, [projectNow]);

  // Every export goes through here. It takes the canvas from the preview, renders at an
  // exact size, waits for textures still loading, and always gives the stage back.
  const withStage = useCallback(async <T,>(size: [number, number] | undefined, work: () => Promise<T>): Promise<T> => {
    if (!engine.current || !resizeRef.current) throw new Error("The studio is not ready");
    if (busyRef.current) throw new Error("An export is already running");
    busyRef.current = true;
    const angle = orbitRef.current.angle;
    try {
      for (let i = 0; i < 100 && pbrInFlight() > 0; i++) await new Promise((r) => setTimeout(r, 100));
      if (size) resizeRef.current(size);
      return await work();
    } finally {
      orbitRef.current.angle = angle;
      if (size) resizeRef.current?.();
      busyRef.current = false;
      dirtyRef.current = true;
    }
  }, []);

  /** Pose the studio for a point in the loop: camera, world, piece and its own animation. */
  const renderAt = useCallback((startAngle: number, progress: number, o: { turns: number; bobCycles: number; seconds: number; delta: number }) => {
    const mixer = engine.current?.mixer;
    const longest = Math.max(0, ...(mixer ? (clipsRef.current.get(mixer.getRoot() as THREE.Object3D) ?? []).map((c) => c.duration) : []));
    orbitRef.current.angle = startAngle + progress * o.turns * Math.PI * 2;
    stepFrameRef.current!(o.delta, progress * o.bobCycles * BOB_SPAN, false, clipTimeAt(progress, longest, o.seconds));
  }, []);

  /** Trails and datamosh read the frame before. Run the end of the loop first, so frame 0 follows it. */
  const warmUp = useCallback((frames: number, draw: (progress: number) => void) => {
    if (!engine.current?.fxPasses.some((pass) => pass.def.prev)) return;
    const lead = Math.min(frames, 24);
    for (let i = frames - lead; i < frames; i++) draw(i / frames);
  }, []);

  // One deterministic encoder for both the Export button and headless batch, so what
  // the app makes by hand and what the runner makes in bulk come off one pipeline.
  // Driving stepFrame on a synthetic clock is also what lets a clip close: exactly one
  // turn and a whole number of float cycles across the frame count.
  const renderClip = useCallback((options: ClipOptions) => withStage(options.render, async () => {
    const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
    const gif = GIFEncoder();
    const canvas = engine.current!.renderer.domElement;
    const scale = Math.min(1, options.maxSize / Math.max(canvas.width, canvas.height));
    const width = Math.max(2, Math.round((canvas.width * scale) / 2) * 2);
    const height = Math.max(2, Math.round((canvas.height * scale) / 2) * 2);
    const stage = document.createElement("canvas");
    stage.width = width;
    stage.height = height;
    const ctx = stage.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("no 2d context");
    ctx.imageSmoothingQuality = "high";
    const startAngle = orbitRef.current.angle, delays = gifDelays(options.frames, options.fps);
    const pose = { turns: options.turns, bobCycles: options.bobCycles, seconds: options.frames / options.fps, delta: 1 / options.fps };
    warmUp(options.frames, (progress) => renderAt(startAngle, progress, pose));
    for (let frame = 0; frame < options.frames; frame++) {
      options.signal?.throwIfAborted();
      renderAt(startAngle, frame / options.frames, pose);
      ctx.drawImage(canvas, 0, 0, width, height);
      stampFrame(ctx, width, height);
      const image = ctx.getImageData(0, 0, width, height);
      const palette = quantize(image.data, options.colors);
      const index = applyPalette(image.data, palette);
      gif.writeFrame(index, width, height, { palette, delay: delays[frame], repeat: 0 });
      options.onProgress?.((frame + 1) / options.frames);
      if (frame % 3 === 0) await new Promise((resolve) => window.setTimeout(resolve, 0));
    }
    gif.finish();
    return { bytes: gif.bytes(), width, height, frames: options.frames };
  }), [renderAt, warmUp, withStage]);

  // Video off the same clock, encoded frame by frame with exact timestamps.
  const renderVideo = useCallback((options: VideoClipOptions) => withStage([options.width, options.height], async () => {
    const source = engine.current!.renderer.domElement, out = document.createElement("canvas");
    out.width = options.width; out.height = options.height;
    const ctx = out.getContext("2d");
    if (!ctx) throw new Error("no 2d context");
    const frames = Math.round(options.seconds * options.fps), startAngle = orbitRef.current.angle;
    const pose = { turns: 1, bobCycles: 1, seconds: options.seconds, delta: 1 / options.fps };
    warmUp(frames, (progress) => renderAt(startAngle, progress, pose));
    const video = await encodeVideo((frame) => {
      renderAt(startAngle, frame / frames, pose);
      ctx.drawImage(source, 0, 0, out.width, out.height);
      stampFrame(ctx, out.width, out.height);
      return out;
    }, { ...options, frames });
    return { ...video, frames, width: out.width, height: out.height };
  }), [renderAt, warmUp, withStage]);

  // A poster: one frame at an exact size, PNG.
  const renderPoster = useCallback((phase: number, size: [number, number]) => withStage(size, async () => {
    const canvas = engine.current!.renderer.domElement, angle = orbitRef.current.angle;
    const pose = { turns: 1, bobCycles: 1, seconds: durationRef.current, delta: 0 };
    warmUp(24, (progress) => renderAt(angle, phase + progress - 1, pose));
    renderAt(angle, phase, pose);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("The poster could not be written");
    return { blob, width: canvas.width, height: canvas.height };
  }), [renderAt, warmUp, withStage]);

  // Mean luminance and colourfulness of the asset's own textures. Batch mode uses this
  // to pick a world that contrasts with the piece: a pale wrap vanishes in a pale room.
  const assetTone = useCallback(() => {
    const current = engine.current;
    if (!current) return null;
    const probe = document.createElement("canvas");
    probe.width = 32;
    probe.height = 32;
    const ctx = probe.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    let total = 0;
    let luma = 0;
    let spread = 0;
    const seen = new Set<THREE.Texture>();
    current.asset.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.forEach((material) => {
        const texture = (material as THREE.MeshStandardMaterial)?.map;
        const source = texture?.image as CanvasImageSource | undefined;
        if (!texture || !source || seen.has(texture)) return;
        seen.add(texture);
        try {
          ctx.drawImage(source, 0, 0, 32, 32);
        } catch { return; }
        const data = ctx.getImageData(0, 0, 32, 32).data;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          luma += 0.2126 * r + 0.7152 * g + 0.0722 * b;
          spread += Math.max(r, g, b) - Math.min(r, g, b);
          total++;
        }
      });
    });
    if (!total) return { luma: 128, colourfulness: 0, textures: 0 };
    return { luma: luma / total, colourfulness: spread / total, textures: seen.size };
  }, []);

  // BUG FIX (V2): the camera aimed at a fixed point and took its radius from the
  // model's largest side, so wide or flat objects sat low and small. Frame each asset
  // on its own bounds instead. A bounding sphere uses the box diagonal and wastes most
  // of the frame on anything flat, so fit the box: the widest silhouette an orbit can
  // produce is hypot(halfX, halfZ). V5 trims the box first (see pieceBounds).
  const frameAsset = useCallback((fill = 1, elevation = 0.22, forMove?: CameraMove) => {
    const current = engine.current;
    if (!current) return null;
    // Measure the piece at rest. Mid-bob or mid-spin the box is a different box.
    if (!boundsRef.current) {
      const { position, rotation } = current.asset, y = position.y, turn = rotation.y;
      position.y = 0; rotation.y = 0;
      boundsRef.current = pieceBounds(current.asset);
      position.y = y; rotation.y = turn;
    }
    const bounds = boundsRef.current;
    if (!bounds) return null;
    const { size, center } = bounds;
    const fovY = (current.camera.fov * Math.PI) / 180;
    const kind = forMove ?? moveRef.current;
    const distance = frameDistance({
      sizeX: size.x, sizeY: size.y, sizeZ: size.z,
      fovY, aspect: current.camera.aspect, fill, move: kind,
    });
    frameRef.current.target.copy(center);
    // The contact shadow follows the footprint of the piece.
    current.contact.position.x = center.x;
    current.contact.position.z = center.z;
    current.contact.scale.setScalar(Math.max(1.2, Math.max(size.x, size.z) * 1.35));
    frameRef.current.elevation = Math.min(0.92, Math.max(0, elevation));
    frameRef.current.distance = distance;
    orbitRef.current.radius = distance * zoomRef.current;
    dirtyRef.current = true;
    return { radius: distance, center: center.toArray(), size: size.toArray(), trimmed: bounds.trimmed };
  }, []);

  // The preview and the export share one framing: a new shape, move or ratio reframes at
  // once, and the zoom the hand chose is kept.
  useEffect(() => { reframeRef.current = () => frameAsset(fillRef.current, elevationRef.current); }, [frameAsset]);

  // Put a piece on the plinth: normalise on the trimmed bounds, stand it on its lowest
  // point, frame it. Shared by GLB loading, the forge, the wrap and the library. Nothing
  // is thrown away until the new piece has measured up.
  const placePiece = useCallback((model: THREE.Object3D, name: string, info: string, clips: THREE.AnimationClip[] = []) => {
    const current = engine.current;
    if (!current) return;
    let holder = model;
    if (model.userData.spinlabHolder) { model.position.set(0, 0, 0); model.scale.set(1, 1, 1); model.rotation.set(0, 0, 0); }
    else { holder = new THREE.Group(); holder.userData.spinlabHolder = true; holder.add(model); if (clips.length) clipsRef.current.set(holder, clips); }
    holder.updateMatrixWorld(true);
    const bounds = pieceBounds(holder);
    if (!bounds) throw new Error("There is nothing visible in that piece");
    const { size, center, min } = bounds;
    const scale = 3.45 / (Math.max(size.x, size.y, size.z) || 1);
    if (!Number.isFinite(scale) || !Number.isFinite(center.x + center.y + center.z)) throw new Error("That piece has broken coordinates");
    current.mixer?.stopAllAction(); current.mixer = undefined;
    const keep = new Set(artRef.current ? [artRef.current.tex] : []);
    for (const old of [...current.asset.children]) { current.asset.remove(old); if (old !== unwrappedRef.current && old !== holder) disposeTree(old, keep); }
    holder.scale.setScalar(scale);
    holder.position.set(-center.x * scale, -min.y * scale - 1.78, -center.z * scale);
    holder.traverse((node) => { if (isMesh(node)) { node.castShadow = true; node.receiveShadow = true; } });
    current.asset.add(holder);
    const own = clipsRef.current.get(holder);
    if (own?.length) { const mixer = new THREE.AnimationMixer(holder); own.forEach((clip) => mixer.clipAction(clip).play()); current.mixer = mixer; }
    boundsRef.current = null; zoomRef.current = 1;
    frameAsset(fillRef.current, elevationRef.current);
    const tris = countTriangles(holder);
    setHeavy(tris > HEAVY_TRIANGLES ? tris : 0);
    setAssetName(name);
    setAssetInfo(info + (bounds.trimmed ? " · framed on the body" : ""));
    setPieceStamp((n) => n + 1);
  }, [frameAsset]);

  /** A new piece replaces the one kept for UNWRAP. */
  const dropUnwrapped = useCallback(() => {
    const kept = unwrappedRef.current;
    unwrappedRef.current = null; setWrapped(false);
    if (kept && kept.parent !== engine.current?.asset) disposeTree(kept);
  }, []);

  // Scans and CAD files often come with another axis up. Tip the piece a quarter turn and
  // stand it on the plinth again; the copy kept for UNWRAP tips with it.
  const tipPiece = useCallback((axis: "x" | "y" | "z", quarters = 1) => {
    const piece = engine.current?.asset.children[0];
    if (!piece) return;
    const turn = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(+(axis === "x"), +(axis === "y"), +(axis === "z")), quarters * Math.PI / 2);
    for (const holder of new Set([piece, unwrappedRef.current])) holder?.children.forEach((child) => child.applyMatrix4(turn));
    placePiece(piece, assetName, assetInfo);
  }, [assetInfo, assetName, placePiece]);

  const loadExample = useCallback((kind: "Crystal" | "Ring" | "Relic" | "Bloom") => {
    const group = new THREE.Group();
    const chrome = new THREE.MeshPhysicalMaterial({ color: 0xdce4ff, metalness: .9, roughness: .12, clearcoat: 1 });
    const color = new THREE.MeshPhysicalMaterial({ color: 0x3aa0ff, metalness: .18, roughness: .18, clearcoat: 1 });
    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, place?: (m: THREE.Mesh) => void) => { const m = new THREE.Mesh(geometry, material); place?.(m); group.add(m); };
    if (kind === "Crystal") {
      const gem = new THREE.MeshPhysicalMaterial({ color: 0x8f7bff, metalness: .35, roughness: .06, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, flatShading: true });
      add(new THREE.IcosahedronGeometry(1.3, 1), gem, (m) => { m.scale.y = 1.35; m.rotation.z = .16; });
      add(new THREE.TorusGeometry(1.75, .035, 12, 120), new THREE.MeshStandardMaterial({ color: 0xc9ff35, emissive: 0xa8ff00, emissiveIntensity: .7 }), (m) => { m.rotation.x = Math.PI / 2.3; });
    } else if (kind === "Ring") {
      add(new THREE.TorusGeometry(1.45, .34, 32, 120), chrome);
      add(new THREE.OctahedronGeometry(.72, 0), color, (m) => { m.position.y = 2.2; });
    } else if (kind === "Relic") {
      add(new THREE.BoxGeometry(2.8, .45, 1.15, 8, 3, 5), chrome, (m) => { m.rotation.z = -.08; });
      add(new THREE.BoxGeometry(2.05, .9, 1, 8, 5, 5), color, (m) => { m.position.set(-.22, .58, 0); m.rotation.z = -.2; });
      for (let i = 0; i < 5; i++) add(new THREE.TorusGeometry(.28 + i * .025, .025, 8, 24, Math.PI), chrome, (m) => { m.position.set(-.55 + i * .23, .92 - i * .04, .51); m.rotation.x = Math.PI / 2; });
    } else {
      add(new THREE.SphereGeometry(.52, 24, 18), color);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; add(new THREE.CapsuleGeometry(.28, .9, 8, 16), i % 2 ? chrome : color, (m) => { m.position.set(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0); m.rotation.z = a - Math.PI / 2; }); }
    }
    loadTurnRef.current++;
    dropUnwrapped(); forgeSourceRef.current = null; pieceSourceRef.current = null; setLibraryKey(null);
    placePiece(group, kind, "Built-in example");
    setNotice(`${kind} on the plinth`);
  }, [dropUnwrapped, placePiece]);

  /** Forge a piece. Returns what went wrong, or null. */
  const forgeNow = useCallback((options: ForgeOptions, source = forgeSourceRef.current, font = typeFont): string | null => {
    if (!source) return null;
    try {
      const group = source.kind === "svg" ? svgToGroup(source.svg, options) : textToGroup(source.text, { ...options, font } as Partial<TypeOptions>);
      loadTurnRef.current++;
      dropUnwrapped(); setLibraryKey(null);
      pieceSourceRef.current = source.kind === "svg" ? { ...source } : { ...source, font };
      placePiece(group, source.kind === "svg" ? source.name.replace(/\.svg$/i, "") : source.text.replace(/\s+/g, " ").slice(0, 24), `${source.kind === "svg" ? "Forged from SVG" : "Forged from type"} · ${group.children.length} shapes · ${countLabel(countTriangles(group))} triangles`);
      setNotice(source.kind === "svg" ? "SVG forged into 3D" : "Type forged into 3D");
      return null;
    } catch (error) {
      const problem = messageOf(error, "The forge failed");
      setNotice(problem);
      return problem;
    }
  }, [dropUnwrapped, placePiece, typeFont]);

  // Sliders fire faster than a big SVG extrudes. Forge once per frame, with the last value.
  const forgeTimerRef = useRef(0);
  const reforge = useCallback((next: ForgeOptions) => {
    setForge(next);
    cancelAnimationFrame(forgeTimerRef.current);
    forgeTimerRef.current = requestAnimationFrame(() => { forgeNow(next); });
  }, [forgeNow]);

  const loadSVGText = useCallback((svg: string, name: string, options?: Partial<ForgeOptions>) => {
    forgeSourceRef.current = { kind: "svg", svg, name };
    const next = { ...forge, ...(options ?? {}) };
    if (options) setForge(next);
    return forgeNow(next, forgeSourceRef.current);
  }, [forge, forgeNow]);

  const loadType = useCallback((text: string, options?: Partial<ForgeOptions>, font?: string) => {
    forgeSourceRef.current = { kind: "text", text };
    const next = { ...forge, ...(options ?? {}) };
    if (options) setForge(next);
    return forgeNow(next, forgeSourceRef.current, font ?? typeFont);
  }, [forge, forgeNow, typeFont]);

  // Wrap the piece in the loaded art. The unwrapped original is kept for UNWRAP.
  const wrapNow = useCallback((options: WrapOptions = wrapOptions): string | null => {
    const current = engine.current, art = artRef.current;
    const fail = (problem: string) => { setNotice(problem); return problem; };
    if (!current || !art) return fail("Drop a painting first");
    const source = unwrappedRef.current ?? current.asset.children[0];
    if (!source) return fail("Nothing on the plinth to wrap");
    const had = unwrappedRef.current;
    try {
      const result = wrapGroup(source, art, options);
      unwrappedRef.current = source;
      placePiece(result, `${assetName.replace(/ · wrapped.*$/, "")} · wrapped in ${art.name}`, `${options.mode} projection · ${options.treatment}${options.tiles !== 1 ? ` · ${options.tiles}× tiles` : ""}`);
      setWrapped(true);
      setNotice("Wrapped");
      return null;
    } catch (error) {
      unwrappedRef.current = had;
      return fail(messageOf(error, "The wrap failed"));
    }
  }, [wrapOptions, placePiece, assetName]);

  const unwrapNow = useCallback(() => {
    const source = unwrappedRef.current;
    if (!source) return;
    unwrappedRef.current = null;
    placePiece(source, assetName.replace(/ · wrapped.*$/, ""), "Unwrapped");
    setWrapped(false);
    setNotice("Unwrapped");
  }, [placePiece, assetName]);

  const loadArt = useCallback(async (file: File | Blob, name: string): Promise<string | null> => {
    try {
      const art = await artTexture(file), old = artRef.current;
      artRef.current = { ...art, name };
      // A wrapped piece may still wear the old painting; it goes when that piece goes.
      if (old && !unwrappedRef.current) old.tex.dispose();
      setArtName(name);
      setNotice(`Painting loaded · ${art.canvas.width}×${art.canvas.height}`);
      return null;
    } catch { setNotice("That image could not be read"); return "That image could not be read"; }
  }, []);

  const exportPieceGLB = useCallback(async () => {
    const current = engine.current;
    if (!current) throw new Error("engine not ready");
    const bytes = await groupToGLB(current.asset);
    return bytes;
  }, []);

  const saveGLB = async () => {
    try {
      const bytes = await exportPieceGLB();
      download(new Blob([bytes], { type: "model/gltf-binary" }), `${assetName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "piece"}.spinlab.glb`);
      setNotice(`GLB saved · ${(bytes.byteLength / 1024 / 1024).toFixed(1)} MB`);
    } catch (error) { setNotice(messageOf(error, "The GLB export failed")); }
  };

  const lighten = async () => {
    const piece = engine.current?.asset.children[0];
    if (!piece) return;
    try {
      await simplifierReady();
      const { before, after } = decimateGroup(piece, 200_000);
      boundsRef.current = null; dirtyRef.current = true;
      setHeavy(0);
      setNotice(after < before ? `Lightened from ${countLabel(before)} to ${countLabel(after)} triangles` : "This piece is animated, so it stays as it is");
    } catch (error) { setNotice(messageOf(error, "The piece could not be lightened")); }
  };

  // The library: museum scans decimated into public/library, and the 600 WRAPPED pieces
  // from their IPFS pins. The manifest is written by electron/library.cjs.
  const [libraryError, setLibraryError] = useState(false);
  const loadManifest = useCallback(async () => {
    setLibraryError(false);
    try {
      const response = await fetch("./library/manifest.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const manifest = await response.json() as LibraryManifest;
      if (!Array.isArray(manifest?.museum) || !Array.isArray(manifest?.wrapped)) throw new Error("empty manifest");
      setLibrary(manifest);
      return manifest;
    } catch { setLibraryError(true); return null; }
  }, []);

  const loadFiles = useCallback(async (incoming: FileList | File[], label?: { name: string; info: string; source: PieceSource }): Promise<string | null> => {
    const fail = (problem: string) => { setNotice(problem); return problem; };
    const files = Array.from(incoming);
    const file = files.find((item) => /\.(glb|gltf)$/i.test(item.name));
    const svg = files.find((item) => item.name.toLowerCase().endsWith(".svg"));
    if (!file && svg) { setTool("forge"); return loadSVGText(await svg.text(), svg.name); }
    if (!file) return fail("Choose a .glb, .gltf or .svg file");
    if (file.size > MAX_FILE_BYTES) return fail(`${file.name} is ${Math.round(file.size / 1048576)} MB. The limit is ${MAX_FILE_BYTES / 1048576} MB`);
    const current = engine.current;
    if (!current) return fail("The studio is not ready");
    // The last piece asked for wins, however long the ones before it take.
    const turn = ++loadTurnRef.current;
    setLoading(true);
    setNotice(`Loading ${label?.name ?? file.name}…`);

    const objectUrls = new Map<string, string>();
    files.filter((item) => item !== file).forEach((item) => objectUrls.set(item.name.split("/").pop() ?? item.name, URL.createObjectURL(item)));
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => {
      if (/^(blob|data):/.test(url)) return url;
      let clean = url;
      try { clean = decodeURIComponent(url); } catch { /* a stray % in a name */ }
      return objectUrls.get(clean.split("/").pop() ?? clean) ?? url;
    });
    const draco = new DRACOLoader(manager).setDecoderPath("./draco/");
    const ktx2 = new KTX2Loader(manager).setTranscoderPath("./basis/").detectSupport(current.renderer);
    const loader = new GLTFLoader(manager).setDRACOLoader(draco).setKTX2Loader(ktx2).setMeshoptDecoder(MeshoptDecoder);
    try {
      const gltf = await loader.parseAsync(await file.arrayBuffer(), "");
      if (turn !== loadTurnRef.current) { disposeTree(gltf.scene); return null; }
      const model = gltf.scene;
      let meshCount = 0;
      const textures = new Set<THREE.Texture>(), anisotropy = current.renderer.capabilities.getMaxAnisotropy();
      model.traverse((node) => {
        if (!isMesh(node)) return;
        meshCount++;
        for (const material of materialsOf(node)) for (const value of Object.values(material)) if ((value as THREE.Texture | null)?.isTexture) textures.add(value as THREE.Texture);
      });
      textures.forEach((texture) => { texture.anisotropy = anisotropy; });
      dropUnwrapped(); forgeSourceRef.current = null;
      pieceSourceRef.current = label?.source ?? null;
      if (!label) setLibraryKey(null);
      const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : word.endsWith("h") ? "es" : "s"}`;
      placePiece(model, label?.name ?? file.name.replace(/\.(glb|gltf)$/i, ""), label?.info ?? [`${countLabel(countTriangles(model))} triangles`, count(meshCount, "mesh"), count(textures.size, "texture"), gltf.animations.length ? count(gltf.animations.length, "clip") : ""].filter(Boolean).join(" · "), gltf.animations);
      setNotice(`${label?.name ?? file.name} on the plinth · ${(file.size / 1048576).toFixed(1)} MB`);
      return null;
    } catch (error) {
      console.error(error);
      const why = error instanceof SyntaxError || error instanceof RangeError ? "the file is damaged or not a GLB" : messageOf(error, "it could not be decoded");
      return turn === loadTurnRef.current ? fail(`${file.name} did not load: ${why}`) : `${file.name}: ${why}`;
    } finally {
      if (turn === loadTurnRef.current) setLoading(false);
      draco.dispose();
      ktx2.dispose();
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    }
  }, [dropUnwrapped, placePiece, loadSVGText]);

  const loadLibraryItem = useCallback(async (item: LibraryItem): Promise<string | null> => {
    const turn = ++loadTurnRef.current, before = libraryKey;
    setLoading(true);
    setNotice(`Fetching ${item.label}…`);
    setLibraryKey(item.key);
    try {
      const bytes = await fetchPiece(item.url);
      if (turn !== loadTurnRef.current) return null;
      return await loadFiles([new File([bytes], `${item.key}.glb`, { type: "model/gltf-binary" })], {
        name: item.label, info: [item.source, item.license, item.credit !== item.source ? item.credit : ""].filter(Boolean).join(" · "), source: { kind: "library", key: item.key },
      });
    } catch (error) {
      const problem = `${item.label} did not load: ${messageOf(error, "the network failed")}`;
      if (turn === loadTurnRef.current) { setLibraryKey(before); setLoading(false); setNotice(problem); }
      return problem;
    }
  }, [libraryKey, loadFiles]);

  // Put a saved project's piece back when it can be made again.
  const restorePiece = useCallback(async (piece: PieceSource | undefined, options: ForgeOptions, manifest: LibraryManifest | null) => {
    if (!piece) return false;
    if (piece.kind === "library") {
      const item = [...(manifest?.museum ?? []), ...(manifest?.wrapped ?? [])].find((i) => i.key === piece.key);
      return !!item && !(await loadLibraryItem(item));
    }
    forgeSourceRef.current = piece;
    if (piece.kind === "text") { setTypeText(piece.text); if (piece.font) setTypeFont(piece.font); }
    return !forgeNow(options, piece, piece.kind === "text" ? piece.font : undefined);
  }, [forgeNow, loadLibraryItem]);

  const openProjectFile = async (file: File) => {
    try {
      const project = applyProject(JSON.parse(await file.text()));
      if (!project) throw new Error("not a project");
      await restorePiece(project.piece, project.forge, library);
      setNotice(`${file.name} opened`);
    } catch { setNotice("That project file could not be opened"); }
  };

  // First run: the example piece at once, then the last session over it.
  const startRef = useRef(false);
  useEffect(() => {
    if (!engine.current) return;
    if (!engine.current.asset.children.length) loadExample("Crystal");
    if (startRef.current) return;
    startRef.current = true;
    (async () => {
      const turn = loadTurnRef.current;
      const [manifest, project] = await Promise.all([loadManifest(), loadLocalProject().then(applyProject).catch(() => null)]);
      if (project && turn === loadTurnRef.current && await restorePiece(project.piece, project.forge, manifest)) setNotice("Picked up where you left off");
      hydratedRef.current = true;
      setPieceStamp((n) => n + 1);
    })();
  }, [applyProject, loadExample, loadManifest, restorePiece]);

  // --- Batch automation hook (additive; the UI never touches this) -------------
  // Published so a headless Electron runner can drive the real studio engine:
  // same lights, same PMREM environment, same GLB normalisation, same safe-orbit
  // occlusion pass. Batch mode drives stepFrame() on a deterministic clock so a
  // clip closes an exact 360 degrees and loops seamlessly.
  useEffect(() => {
    const api = {
      get ready() { return !!engine.current && !!stepFrameRef.current; },
      setScene: (name: SceneName) => { if (!Object.hasOwn(sceneMeta, name)) throw new Error(`no world called ${name}`); setSceneName(name); },
      setBrand: (on: boolean) => setBrand(!!on),
      // V5 look controls, all live.
      setLook: (value: Look) => { if (value in lookMeta) setLook(value); },
      setLens: (value: Lens) => { if (value in lensMeta) setLens(value); },
      setAO: (on: boolean) => setAo(!!on),
      setGrain: (level: number) => setGrain(Math.max(0, Math.min(2, Math.round(level)))),
      setPiece: (o: { spin?: boolean; float?: boolean }) => { if (typeof o.spin === "boolean") setSpin(o.spin); if (typeof o.float === "boolean") setFloat(o.float); },
      setExposureScale: (scale: number) => {
        exposureScaleRef.current = scale;
        if (engine.current) engine.current.renderer.toneMappingExposure = engine.current.exposure * scale;
      },
      // Render one frame at a loop phase and hand back what it looks like. The metering
      // and contact sheet tools use this; it is the "read the frame" step, automated.
      still: (phase: number, maxSize = 360) => {
        const current = engine.current, step = stepFrameRef.current;
        if (!current || !step) return null;
        const keep = orbitRef.current.angle;
        orbitRef.current.angle = keep + phase * Math.PI * 2;
        step(0, phase * ((Math.PI * 2) / 0.7), false);
        const canvas = current.renderer.domElement;
        const scale = Math.min(1, maxSize / Math.max(canvas.width, canvas.height));
        const stage = document.createElement("canvas");
        stage.width = Math.round(canvas.width * scale); stage.height = Math.round(canvas.height * scale);
        const ctx = stage.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(canvas, 0, 0, stage.width, stage.height);
        const data = ctx.getImageData(0, 0, stage.width, stage.height).data;
        let luma = 0, hot = 0, crushed = 0;
        for (let i = 0; i < data.length; i += 4) {
          const y = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
          luma += y; if (y > 250) hot++; if (y < 6) crushed++;
        }
        const n = data.length / 4;
        orbitRef.current.angle = keep;
        return {
          luma: luma / n, clipped: hot / n, crushed: crushed / n,
          png: stage.toDataURL("image/jpeg", 0.86).split(",")[1],
          calls: current.renderer.info.render.calls, triangles: current.renderer.info.render.triangles,
          lights: (() => { let k = 0; current.scene.traverse((o) => { if ((o as THREE.Light).isLight) k++; }); return k; })(),
        };
      },
      // V6: forge, wrap, FX, library, GLB out.
      loadSVG: (svg: string, options: Partial<ForgeOptions> = {}, name = "forge.svg") => mustPass(loadSVGText(svg, name, { ...FORGE_DEFAULTS, ...options })),
      loadText: (text: string, options: Partial<ForgeOptions> = {}, font?: string) => mustPass(loadType(text, { ...FORGE_DEFAULTS, ...options }, font)),
      wrap: async (dataUrl: string, options: Partial<WrapOptions> = {}) => { const blob = await (await fetch(dataUrl)).blob(); mustPass(await loadArt(blob, "art")); const next = { ...WRAP_DEFAULTS, ...options }; setWrapOptions(next); mustPass(wrapNow(next)); },
      unwrap: () => unwrapNow(),
      setFX: (list: FxInstance[]) => setFx((list ?? []).filter((f) => fxById(f.id)).map((f) => ({ id: f.id, params: { ...fxDefaults(fxById(f.id)!), ...(f.params ?? {}) }, target: f.target === "piece" ? "piece" : "frame" }))),
      fx: () => FX.map((f) => ({ id: f.id, name: f.name, stage: f.stage, params: f.params })),
      tip: (axis: "x" | "y" | "z", quarters = 1) => tipPiece(axis, quarters),
      exportGLB: async () => { const bytes = await exportPieceGLB(); return { base64: toBase64(new Uint8Array(bytes)), bytes: bytes.byteLength }; },
      decimate: async (target: number, bare = false) => { await simplifierReady(); boundsRef.current = null; return engine.current ? decimateGroup(engine.current.asset, target, bare) : null; },
      library: () => library,
      loadLibrary: async (key: string) => { const all = [...(library?.museum ?? []), ...(library?.wrapped ?? [])]; const item = all.find((i) => i.key === key || `wrapped:${i.key}` === key); if (!item) throw new Error(`no library item ${key}`); mustPass(await loadLibraryItem(item)); },
      // A poster frame at `scale` times the stage, PNG, base64 only across the bridge.
      poster: async (phase = 0, scale = 2) => {
        const canvas = engine.current!.renderer.domElement;
        const p = await renderPoster(phase, [Math.round(canvas.width * scale), Math.round(canvas.height * scale)]);
        return { base64: toBase64(new Uint8Array(await p.blob.arrayBuffer())), width: p.width, height: p.height };
      },
      eggSlots: () => (engine.current ? eggCapacity(engine.current.world) : 0),
      // Batch: photo eggs as data URLs, and where they hang.
      setPhotos: async (photos: PhotoEgg[], mode: EggMode = "both") => {
        const shrunk = await Promise.all(photos.slice(0, EGG_LIMIT).map(async (p) => ({ name: p.name, dataUrl: await shrinkPhoto(p.dataUrl) })));
        photoEggsRef.current = shrunk; eggModeRef.current = mode;
        setEggMode(mode); setPhotoEggs(shrunk);
        if (engine.current) applyPhotoEggs(engine.current.world, shrunk, mode);
        await new Promise((r) => setTimeout(r, 120));
      },
      texturesPending: () => pbrInFlight(),
      hideAsset: (hidden: boolean) => { if (engine.current) { engine.current.asset.visible = !hidden; engine.current.contact.visible = !hidden; } },
      toneTarget: () => toneTarget(sceneNameRef.current),
      // The metered tone table travels inside the bundle, so the packaged app has it too.
      tone: () => Object.fromEntries(Object.entries(calibration).map(([k, v]) => [k, v.luma ?? 128])),
      exposure: () => (engine.current ? engine.current.renderer.toneMappingExposure : 0),
      // Debug only: the live engine, for headless diagnosis.
      engine: () => engine.current,
      orbit: () => orbitRef.current,
      setStageSize: (width: number, height: number) => {
        const host = mountRef.current;
        if (!host) return;
        host.style.width = `${width}px`;
        host.style.height = `${height}px`;
      },
      loadGLB: async (bytes: ArrayBuffer, name: string) => {
        mustPass(await loadFiles([new File([bytes], name, { type: "model/gltf-binary" })]));
      },
      autoFrame: (fill: number, elevation: number, forMove?: CameraMove) => { fillRef.current = fill; elevationRef.current = elevation; zoomRef.current = 1; return frameAsset(fill, elevation, forMove); },
      setMove: (kind: CameraMove) => { if (kind in moveMeta) { moveRef.current = kind; setMove(kind); } },
      setStartAngle: (radians: number) => { orbitRef.current.angle = radians; orbitRef.current.view = radians; },
      scenes: () => Object.keys(sceneMeta),
      moves: () => Object.keys(moveMeta),
      looks: () => Object.keys(lookMeta),
      lenses: () => Object.keys(lensMeta),
      stopLoop: () => {
        if (engine.current) cancelAnimationFrame(engine.current.raf);
        playingRef.current = false;
      },
      // Only base64 crosses the bridge. Handing back the raw Uint8Array makes
      // executeJavaScript try to clone a megabyte of typed array and hang.
      renderClip: async (options: ClipOptions) => {
        const clip = await renderClip(options);
        return { base64: toBase64(clip.bytes), width: clip.width, height: clip.height, frames: clip.frames };
      },
      renderVideo: async (options: VideoClipOptions) => {
        const clip = await renderVideo(options);
        return { base64: toBase64(new Uint8Array(await clip.blob.arrayBuffer())), ext: clip.ext, exact: clip.exact, width: clip.width, height: clip.height, frames: clip.frames };
      },
      /** The world on the stage now: React applies setScene a beat after the call. */
      sceneOnStage: () => engine.current?.world.userData.sceneName ?? null,
      assetTone: () => assetTone(),
      state: () => ({
        assetName,
        assetInfo,
        notice,
        radius: orbitRef.current.radius,
        look: lookRef.current, lens: lensRef.current, ao: aoRef.current, grain: grainRef.current,
        canvas: engine.current
          ? [engine.current.renderer.domElement.width, engine.current.renderer.domElement.height]
          : null,
      }),
    };
    (window as unknown as { __spinlab?: typeof api }).__spinlab = api;
  }, [assetInfo, assetName, assetTone, frameAsset, loadFiles, notice, renderClip, renderVideo, renderPoster, loadSVGText, loadType, loadArt, wrapNow, unwrapNow, exportPieceGLB, library, loadLibraryItem, tipPiece]);

  // Export at a set size, whatever the window is doing: the GIF at up to twice its size
  // and scaled down, which is the cheapest antialiasing there is.
  const clipOptionsNow = (): ClipOptions => ({
    frames: Math.round(duration * fps), fps, turns: 1, bobCycles: 1, maxSize: size, colors: 256,
    render: outputSize(ratio, Math.min(size * 2, 1600)),
  });

  const makeClip = async (name: string, signal: AbortSignal) => {
    const onProgress = (fraction: number) => setProgress(fraction * 100);
    frameAsset(fillRef.current, elevationRef.current);
    if (format === "GIF") {
      const clip = await renderClip({ ...clipOptionsNow(), onProgress, signal });
      download(new Blob([clip.bytes as BlobPart], { type: "image/gif" }), exportName(name, sceneNameRef.current, moveRef.current, "gif"));
      return `GIF saved · ${clip.width}×${clip.height} · ${clip.frames} frames · ${(clip.bytes.length / 1048576).toFixed(1)} MB`;
    }
    const [width, height] = outputSize(ratio, videoSize);
    const clip = await renderVideo({ width, height, fps: videoFps, seconds: duration, onProgress, signal });
    download(clip.blob, exportName(name, sceneNameRef.current, moveRef.current, clip.ext));
    return `${clip.ext.toUpperCase()} saved · ${clip.width}×${clip.height} · ${duration} s · ${(clip.blob.size / 1048576).toFixed(1)} MB`;
  };

  /** Run an export with the progress bar, the cancel button and one place for errors. */
  const runExport = async (work: (signal: AbortSignal) => Promise<string>) => {
    if (busyRef.current || exporting) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setExporting(true);
    setProgress(0);
    try { setNotice(await work(controller.signal)); }
    catch (error) { setNotice(controller.signal.aborted ? "Export cancelled" : messageOf(error, "The export failed")); }
    finally { abortRef.current = null; setExporting(false); setProgress(0); }
  };

  const startExport = () => runExport(async (signal) => {
    if (!queue.length) { setNotice(`Rendering the ${format === "GIF" ? "GIF" : "video"}…`); return makeClip(assetName, signal); }
    // The queue: a file that fails is reported and left in the queue, and the rest go on.
    const failed: File[] = [], reasons: string[] = [];
    for (const [index, file] of queue.entries()) {
      signal.throwIfAborted();
      setProgress(0);
      let problem = await loadFiles([file]);
      if (!problem) {
        setNotice(`Rendering ${index + 1} of ${queue.length} · ${file.name}`);
        try { await makeClip(file.name.replace(/\.(glb|gltf)$/i, ""), signal); }
        catch (error) { signal.throwIfAborted(); problem = messageOf(error, "it did not render"); }
      }
      if (problem) { failed.push(file); reasons.push(problem); }
    }
    setQueue(failed);
    const done = queue.length - failed.length;
    return failed.length ? `${done} of ${queue.length} saved · still queued: ${reasons[0]}${failed.length > 1 ? ` and ${failed.length - 1} more` : ""}` : `${done} clip${done === 1 ? "" : "s"} saved`;
  });

  const exportPoster = () => runExport(async () => {
    frameAsset(fillRef.current, elevationRef.current);
    const poster = await renderPoster(0, outputSize(ratio, 2880));
    download(poster.blob, exportName(assetName, sceneNameRef.current, moveRef.current, "png").replace(/\.png$/, "__poster.png"));
    return `Poster saved · ${poster.width}×${poster.height}`;
  });

  const changePlaying = () => {
    const next = !playingRef.current;
    playingRef.current = next;
    setPlaying(next);
  };

  const resetView = () => {
    orbitRef.current.angle = 0.55; orbitRef.current.view = 0.55; zoomRef.current = 1;
    frameAsset(fillRef.current, elevationRef.current);
    setNotice("View reset");
  };
  const turnView = (radians: number) => {
    if (moveRef.current === "turntable") orbitRef.current.view += radians; else orbitRef.current.angle += radians;
    dirtyRef.current = true;
  };
  const zoomView = (factor: number) => {
    zoomRef.current = Math.max(0.6, Math.min(1.6, zoomRef.current * factor));
    orbitRef.current.radius = frameRef.current.distance * zoomRef.current;
    dirtyRef.current = true;
  };
  const updateFx = (index: number, change: Partial<FxInstance>) => setFx(fx.map((f, i) => (i === index ? { ...f, ...change } : f)));

  const stepWorld = useCallback((delta: number) => {
    const list = shownWorlds.length ? shownWorlds : worldNames;
    const at = list.indexOf(sceneName);
    const next = list[(at + delta + list.length) % list.length];
    setSceneName(next);
    setNotice(`${sceneMeta[next].kicker} loaded`);
  }, [shownWorlds, worldNames, sceneName]);

  const surpriseWorld = useCallback(() => {
    const list = shownWorlds.length ? shownWorlds : worldNames;
    const next = list[Math.floor(Math.random() * list.length)];
    setSceneName(next);
    setNotice(`Surprise: ${next}`);
  }, [shownWorlds, worldNames]);

  // Shortcuts. They stay out of the way of typing, of menus and of system shortcuts such
  // as Cmd+R, and SPACE still presses a focused button.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape" && abortRef.current) { abortRef.current.abort(); return; }
      const target = e.target as HTMLElement;
      if (target.closest?.("input, textarea, select, [contenteditable]")) return;
      if (e.key === " " && target.closest?.("button, a, summary")) return;
      const key = e.key.toLowerCase();
      if (key === " ") { e.preventDefault(); changePlaying(); }
      else if (exporting || e.repeat) return;
      else if (key === "r") resetView();
      else if (key === "[") stepWorld(-1);
      else if (key === "]") stepWorld(1);
      else if (key === "e") startExport();
      else if (key === "p") exportPoster();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // A file dropped anywhere loads. Without this, a near miss made the window open the
  // file itself and the session was gone.
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes("Files");
    const enter = (e: DragEvent) => { if (hasFiles(e)) { depth++; setDraggingFile(true); } };
    const leave = () => { depth = Math.max(0, depth - 1); if (!depth) setDraggingFile(false); };
    const over = (e: DragEvent) => { if (hasFiles(e)) e.preventDefault(); };
    const drop = (e: DragEvent) => {
      depth = 0; setDraggingFile(false);
      if (!hasFiles(e)) return;
      const taken = e.defaultPrevented; e.preventDefault();
      if (taken || busyRef.current) return;
      const files = Array.from(e.dataTransfer?.files ?? []);
      const models = files.filter((f) => /\.glb$/i.test(f.name)), images = files.filter((f) => f.type.startsWith("image/") && !/\.svg$/i.test(f.name));
      const project = files.find((f) => /\.json$/i.test(f.name));
      if (models.length > 1) { setQueue((q) => [...q, ...models]); setNotice(`${models.length} GLBs queued`); }
      else if (project) openProjectFile(project);
      else if (images.length && images.length === files.length) { setTool("wrap"); loadArt(images[0], images[0].name.replace(/\.[a-z0-9]+$/i, "")); }
      else if (files.length) loadFiles(files);
    };
    window.addEventListener("dragenter", enter); window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", over); window.addEventListener("drop", drop);
    return () => { window.removeEventListener("dragenter", enter); window.removeEventListener("dragleave", leave); window.removeEventListener("dragover", over); window.removeEventListener("drop", drop); };
  });

  const TOOLS: Array<[Tool, string]> = [["worlds", "Worlds"], ["library", "Library"], ["forge", "Forge"], ["wrap", "Wrap"], ["fx", "FX"]];
  const libraryItems = library?.[libraryTab] ?? [], find = librarySearch.trim().toLowerCase();
  const shownItems = find ? libraryItems.filter((i) => `${i.label} ${i.source} ${i.credit}`.toLowerCase().includes(find)) : libraryItems;
  const wrapSet = (change: Partial<WrapOptions>) => { const next = { ...wrapOptions, ...change }; setWrapOptions(next); if (wrapped) wrapNow(next); };
  const [outWidth, outHeight] = outputSize(ratio, format === "GIF" ? size : videoSize);
  const chooseWorld = (name: SceneName) => { setSceneName(name); setNotice(`${name} · ${sceneMeta[name].kicker}`); };

  return (
    <main className="app-shell">
      <header className="topbar">
        <h1 className="brand"><span className="brand-mark" aria-hidden>S</span><span>SPINLAB</span><em>V6 · DESKTOP</em></h1>
        <p className={`status ${loading || exporting ? "working" : ""}`} role="status"><i aria-hidden />{notice}</p>
        <ActionButton onClick={() => fileRef.current?.click()} disabled={exporting}>Load a piece</ActionButton>
      </header>
      <input ref={fileRef} hidden multiple type="file" aria-label="Load a piece" accept=".glb,.gltf,.svg,.bin,.png,.jpg,.jpeg,.webp,.ktx2,model/gltf-binary,image/*" onChange={(e) => { if (e.target.files?.length) loadFiles(e.target.files); e.target.value = ""; }} />
      <input ref={queueRef} hidden multiple type="file" aria-label="Add GLBs to the queue" accept=".glb,model/gltf-binary" onChange={(e) => {
        const chosen = Array.from(e.target.files ?? []).filter((item) => /\.glb$/i.test(item.name));
        e.target.value = "";
        if (chosen.length) { setQueue((q) => [...q, ...chosen]); setNotice(`${chosen.length} GLB${chosen.length === 1 ? "" : "s"} queued`); }
      }} />

      <section className="workspace" inert={!!fatal}>
        <aside className="sidebar left-panel" aria-label="Piece and world">
          <div className="piece-card">
            <div className="piece-name"><small>On the plinth<span className="tip-tools"><button onClick={() => tipPiece("x")} disabled={exporting} title="Lying down? Tip it a quarter turn">Tip forward</button><button onClick={() => tipPiece("z")} disabled={exporting} title="Lying down? Tip it a quarter turn">Tip sideways</button></span></small><b title={assetName}>{assetName}</b><span title={assetInfo}>{assetInfo}</span></div>
            {heavy > 0 && <div className="heavy"><span>{countLabel(heavy)} triangles will render slowly.</span><button onClick={lighten} disabled={exporting}>Lighten</button></div>}
            <DropTarget label="Drop a GLB or SVG, or browse" onPick={() => fileRef.current?.click()} onFiles={(files) => loadFiles(files)} disabled={exporting} />
            <div className="examples" role="group" aria-label="Built-in examples">{(["Crystal", "Ring", "Relic", "Bloom"] as const).map((item) => <button key={item} onClick={() => loadExample(item)} disabled={exporting}>{item}</button>)}</div>
          </div>

          <div className="tabs" role="tablist" aria-label="Tools" onKeyDown={(e) => {
            const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            if (!step) return;
            const next = TOOLS[(TOOLS.findIndex(([k]) => k === tool) + step + TOOLS.length) % TOOLS.length][0];
            setTool(next); document.getElementById(`tab-${next}`)?.focus();
          }}>
            {TOOLS.map(([k, label]) => <button key={k} id={`tab-${k}`} role="tab" aria-selected={tool === k} aria-controls="tool-panel" tabIndex={tool === k ? 0 : -1} onClick={() => setTool(k)}>{label}{k === "fx" && fx.length ? <sup>{fx.length}</sup> : null}</button>)}
          </div>
          <div id="tool-panel" role="tabpanel" aria-labelledby={`tab-${tool}`} className="tool-panel">
            {tool === "worlds" && <>
              <div className="finder"><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Find one of ${worldNames.length} worlds`} aria-label="Find a world" /><button onClick={surpriseWorld}>Surprise</button></div>
              <div className="chips" role="group" aria-label="Filter worlds">{(["All", "Rooms", "Voids", "Arsham", "Hadid", "Wright", "Abloh"] as const).map((v) => <button key={v} aria-pressed={voice === v} onClick={() => setVoice(v)}>{v}</button>)}</div>
              <div className="card-grid worlds">
                {shownWorlds.map((name) => (
                  <button key={name} aria-pressed={sceneName === name} title={`${name} · ${sceneMeta[name].kicker} · after ${sceneMeta[name].lead}`} onClick={() => chooseWorld(name)}>
                    <img src={`./worlds/${slug(name)}.jpg`} alt="" loading="lazy" style={{ background: `linear-gradient(145deg,${sceneMeta[name].colors[0]},${sceneMeta[name].colors[1]})` }} />
                    <b>{name}</b><small>{sceneMeta[name].kicker}</small>
                  </button>
                ))}
              </div>
              {!shownWorlds.length && <p className="empty">No world matches. <button onClick={() => { setSearch(""); setVoice("All"); }}>Show all</button></p>}
            </>}

            {tool === "library" && <>
              <Segmented label="Collection" value={libraryTab} onChange={setLibraryTab} options={[["museum", `Museum scans${library ? ` · ${library.museum.length}` : ""}`], ["wrapped", `WRAPPED${library ? ` · ${library.wrapped.length}` : ""}`]]} />
              <div className="finder"><input type="search" value={librarySearch} onChange={(e) => setLibrarySearch(e.target.value)} placeholder="Find a piece" aria-label="Find a piece" /><button disabled={!shownItems.length || exporting} onClick={() => loadLibraryItem(shownItems[Math.floor(Math.random() * shownItems.length)])}>Surprise</button></div>
              {libraryError && <p className="empty">The library did not load. <button onClick={() => loadManifest()}>Try again</button></p>}
              {!library && !libraryError && <p className="empty">Loading the library…</p>}
              <div className="card-grid pieces">
                {shownItems.map((item) => (
                  <button key={item.key} aria-pressed={libraryKey === item.key} title={`${item.label} · ${item.source} · ${item.license}`} disabled={exporting} onClick={() => loadLibraryItem(item)}>
                    <img src={item.thumb} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /><b>{item.label}</b>
                  </button>
                ))}
              </div>
              {library && !shownItems.length && <p className="empty">No piece matches. <button onClick={() => setLibrarySearch("")}>Show all</button></p>}
              <p className="note">{libraryTab === "museum" ? "Three D Scans, Smithsonian Open Access and Wikimedia Commons. All CC0 or public domain, lightened for the plinth." : "MLow's WRAPPED pieces, streamed from IPFS. The art is MLow's; the objects underneath are CC0."}</p>
            </>}

            {tool === "forge" && <>
              <Section title="From type">
                <textarea value={typeText} onChange={(e) => setTypeText(e.target.value)} spellCheck={false} maxLength={400} aria-label="Words to forge" />
                <label className="field"><span>Font</span><select value={typeFont} onChange={(e) => { setTypeFont(e.target.value); if (forgeSourceRef.current?.kind === "text") forgeNow(forge, undefined, e.target.value); }}>
                  {[["Helvetica Neue, Helvetica, Arial, sans-serif", "Helvetica"], ["Impact, Haettenschweiler, sans-serif", "Impact"], ["Georgia, Times New Roman, serif", "Georgia"], ["Courier New, monospace", "Courier"], ["Arial Black, Arial, sans-serif", "Arial Black"], ["Futura, Avenir Next, sans-serif", "Futura"], ["Brush Script MT, cursive", "Brush Script"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select></label>
                <ActionButton primary disabled={exporting || !typeText.trim()} onClick={() => loadType(typeText, undefined, typeFont)}>Forge type</ActionButton>
              </Section>
              <Section title="From an SVG">
                <DropTarget label="Drop an SVG, or browse" onPick={() => svgRef.current?.click()} onFiles={(files) => loadFiles(files)} disabled={exporting} />
                <input ref={svgRef} hidden type="file" aria-label="SVG to forge" accept=".svg,image/svg+xml" onChange={(e) => { if (e.target.files?.length) loadFiles(e.target.files); e.target.value = ""; }} />
              </Section>
              <Section title="Shape and finish" note="Changes re-forge the last SVG or type.">
                <Slider label="Depth" min={0.2} max={3} step={0.05} value={forge.depth} onChange={(depth) => reforge({ ...forge, depth })} />
                <Slider label="Bevel" min={0} max={1} step={0.05} value={forge.bevel} onChange={(bevel) => reforge({ ...forge, bevel })} />
                <Segmented label="Finish" columns={3} value={forge.material} onChange={(material) => reforge({ ...forge, material })} options={(Object.keys(FORGE_MATERIALS) as Array<keyof typeof FORGE_MATERIALS>).map((m) => [m, m === "holographic" ? "Holo" : m[0].toUpperCase() + m.slice(1)])} />
                <Segmented label="Colour" value={forge.preserveColors ? "svg" : "one"} onChange={(v) => reforge({ ...forge, preserveColors: v === "svg" })} options={[["svg", "SVG colours"], ["one", "One colour"]]} />
                <label className="field"><span>Paint</span><input type="color" value={forge.color} onChange={(e) => reforge({ ...forge, color: e.target.value })} /></label>
              </Section>
            </>}

            {tool === "wrap" && <Section title="Wrap the piece in a painting" note="Skin lays the painting on. Drape turns the form to cloth, tied with cords. Dissolve eats it away where the painting is dark. All three save into the GLB.">
              <DropTarget label={artName ? `${artName} · drop another` : "Drop a painting, or browse"} onPick={() => artFileRef.current?.click()} onFiles={(files) => { if (files[0]) loadArt(files[0], files[0].name.replace(/\.[a-z0-9]+$/i, "")); }} disabled={exporting} />
              <input ref={artFileRef} hidden type="file" aria-label="Painting to wrap with" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) loadArt(f, f.name.replace(/\.[a-z0-9]+$/i, "")); e.target.value = ""; }} />
              <Segmented label="Treatment" columns={3} value={wrapOptions.treatment} onChange={(treatment) => wrapSet({ treatment })} options={[["skin", "Skin"], ["drape", "Drape"], ["dissolve", "Dissolve"]]} />
              <Segmented label="Projection" columns={3} value={wrapOptions.mode} onChange={(mode) => wrapSet({ mode })} options={[["box", "Box"], ["sphere", "Sphere"], ["cylinder", "Cylinder"], ["planar", "Planar"], ["native", "Its own UVs"]]} />
              <Slider label="Tiles" min={1} max={8} step={1} value={wrapOptions.tiles} onChange={(tiles) => setWrapOptions({ ...wrapOptions, tiles })} onCommit={(tiles) => wrapSet({ tiles })} />
              {wrapOptions.treatment !== "skin" && <Slider label="Amount" min={0.2} max={2} step={0.1} value={wrapOptions.amount} onChange={(amount) => setWrapOptions({ ...wrapOptions, amount })} onCommit={(amount) => wrapSet({ amount })} />}
              <div className="pair"><ActionButton primary disabled={!artName || exporting} onClick={() => wrapNow(wrapOptions)}>{wrapped ? "Wrap again" : "Wrap the piece"}</ActionButton><ActionButton disabled={!wrapped || exporting} onClick={unwrapNow}>Unwrap</ActionButton></div>
            </Section>}

            {tool === "fx" && <>
              <Section title={`${FX.length} effects from MOSH LAB`} note="Stack them. Each one closes with the loop, on the whole frame or on the piece alone.">
                <div className="finder"><select value={fxPick} onChange={(e) => setFxPick(e.target.value)} aria-label="Effect to add">
                  {[1, 2, 3, 4, 5].map((stage) => <optgroup key={stage} label={STAGE_NAMES[stage]}>{FX.filter((f) => f.stage === stage).map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</optgroup>)}
                </select><button disabled={fx.length >= 12} onClick={() => { const def = fxById(fxPick); if (def) setFx([...fx, { id: def.id, params: fxDefaults(def), target: "frame" }]); }}>Add</button></div>
                <div className="pair"><ActionButton onClick={() => { const picks = [...FX].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2)).sort((a, b) => a.stage - b.stage); setFx(picks.map((def) => ({ id: def.id, params: fxRandom(def), target: Math.random() > 0.5 ? "piece" : "frame" }))); setNotice(picks.map((p) => p.name).join(" + ")); }}>Surprise mosh</ActionButton><ActionButton disabled={!fx.length} onClick={() => setFx([])}>Clear all</ActionButton></div>
              </Section>
              {fx.map((instance, index) => { const def = fxById(instance.id)!; return (
                <Section key={`${instance.id}-${index}`} title={def.name}>
                  <div className="fx-tools">
                    <Segmented label={`${def.name} applies to`} hideLabel value={instance.target ?? "frame"} onChange={(target) => updateFx(index, { target })} options={[["frame", "Frame"], ["piece", "Piece"]]} />
                    <button onClick={() => updateFx(index, { params: fxRandom(def) })}>Dice</button>
                    <button aria-label={`Remove ${def.name}`} onClick={() => setFx(fx.filter((_, i) => i !== index))}>Remove</button>
                  </div>
                  {def.params.map((p) => { const value = instance.params[p.k] ?? p.def, change = (v: number | string) => updateFx(index, { params: { ...instance.params, [p.k]: v } });
                    return p.type === "select" ? <label className="field" key={p.k}><span>{p.label}</span><select value={Number(value)} onChange={(e) => change(Number(e.target.value))}>{(p.options ?? []).map((o, k) => <option key={o} value={k}>{o}</option>)}</select></label>
                      : p.type === "color" ? <label className="field" key={p.k}><span>{p.label}</span><input type="color" value={String(value)} onChange={(e) => change(e.target.value)} /></label>
                      : <Slider key={p.k} label={p.label} min={p.min ?? 0} max={p.max ?? 1} step={p.step ?? 0.01} digits={p.int ? 0 : 2} value={Number(value)} onChange={change} />; })}
                </Section>); })}
            </>}
          </div>
        </aside>

        <section className="stage-column" aria-label="Stage">
          <div className="stage-fit">
            <div className="stage-wrap" style={{ "--ratio": ratio.replace(":", " / "), "--ratio-n": outWidth / outHeight } as React.CSSProperties}>
              <div
                className="render-stage" ref={mountRef} tabIndex={0} role="application"
                aria-label="3D preview. Arrow keys turn the view, plus and minus zoom, space plays or pauses."
                onKeyDown={(e) => {
                  if (e.metaKey || e.ctrlKey || e.altKey) return;
                  if (e.key === "ArrowLeft") turnView(-0.08); else if (e.key === "ArrowRight") turnView(0.08);
                  else if (e.key === "+" || e.key === "=") zoomView(0.95); else if (e.key === "-") zoomView(1.05); else return;
                  e.preventDefault();
                }}
                onPointerDown={(e) => { if (e.button) return; orbitRef.current.dragging = true; orbitRef.current.x = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
                onPointerMove={(e) => { if (!orbitRef.current.dragging) return; turnView((orbitRef.current.x - e.clientX) * 0.008); orbitRef.current.x = e.clientX; }}
                onLostPointerCapture={() => { orbitRef.current.dragging = false; }}
                onWheel={(e) => zoomView(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0015))}
              />
              {draggingFile && <div className="drop-veil">Drop to load</div>}
              {exporting && <div className="render-veil">Rendering {Math.round(progress)}%</div>}
            </div>
          </div>
          <div className="transport">
            <button className="play-button" onClick={changePlaying} disabled={exporting} aria-label={playing ? "Pause" : "Play"}>{playing ? "❚❚" : "▶"}</button>
            <span ref={scrubTimeRef} className="time">0.0 s</span>
            <input ref={scrubRef} className="scrub" type="range" min={0} max={1} step={0.001} defaultValue={0} disabled={exporting} aria-label="Position in the loop" onChange={(e) => { if (playingRef.current) changePlaying(); orbitRef.current.angle = Number(e.target.value) * Math.PI * 2; dirtyRef.current = true; }} />
            <span className="time">{duration.toFixed(1)} s</span>
            <button className="text-button" onClick={resetView} disabled={exporting}>Reset view</button>
          </div>
          <p className="stage-caption"><b>{sceneName}</b> {sceneMeta[sceneName].kicker}<span className="keys"><kbd>Space</kbd> play <kbd>[</kbd> <kbd>]</kbd> worlds <kbd>E</kbd> export <kbd>P</kbd> poster <kbd>R</kbd> reset</span></p>
        </section>

        <aside className="sidebar right-panel" aria-label="Shot and export">
          <div className="right-scroll">
            <Section title="Shot">
              <Group label="Camera move"><div className="move-grid">
                {(Object.keys(moveMeta) as CameraMove[]).map((kind) => <button key={kind} aria-pressed={move === kind} onClick={() => setMove(kind)}><b>{moveMeta[kind].label}</b><small>{moveMeta[kind].blurb}</small></button>)}
              </div></Group>
              <Segmented label="Shape" columns={3} value={ratio} onChange={setRatio} options={[["1:1", "1:1"], ["9:16", "9:16"], ["16:9", "16:9"]]} />
              <Segmented label="Length, one full turn" columns={5} value={duration} onChange={setDuration} options={[3, 4, 5, 6, 8].map((v) => [v, `${v} s`])} />
            </Section>
            <Section title="Look">
              <Segmented label="Film" hint={lookMeta[look].blurb} columns={3} value={look} onChange={setLook} options={[["AgX", "AgX"], ["ACES", "ACES"], ["Neutral", "Neutral"]]} />
              <Segmented label="Lens" hint={lensMeta[lens].blurb} columns={3} value={lens} onChange={setLens} options={[["deep", "f/16"], ["portrait", "f/2.8"], ["macro", "f/1.4"]]} />
              <Segmented label="Grain" columns={3} value={grain} onChange={setGrain} options={[[0, "Clean"], [1, "Fine"], [2, "Film"]]} />
              <div className="switches">
                <label><input type="checkbox" checked={ao} onChange={(e) => setAo(e.target.checked)} /> Soft contact shadows</label>
                <label><input type="checkbox" checked={float} onChange={(e) => setFloat(e.target.checked)} /> Piece floats</label>
                <label><input type="checkbox" checked={spin || move === "turntable"} disabled={move === "turntable"} onChange={(e) => setSpin(e.target.checked)} /> Piece spins</label>
                <label><input type="checkbox" checked={brand} onChange={(e) => setBrand(e.target.checked)} /> MLOW house marks</label>
              </div>
            </Section>
            <details className="fold"><summary>Photos in the room <span>{photoEggs.length ? `${photoEggs.length} of ${EGG_LIMIT}` : "none"}</span></summary>
              <p className="note">{eggMode === "plinth" ? "Photos stand round the piece on the plinth." : `This world has ${eggSlots} frame${eggSlots === 1 ? "" : "s"}. ${eggMode === "both" ? "The rest stand round the plinth." : "Extra photos stay out."}`}</p>
              <Segmented label="Hang them" columns={3} value={eggMode} onChange={setEggMode} options={[["both", "Both"], ["room", "Room"], ["plinth", "Plinth"]]} />
              {photoEggs.length > 0 && <div className="egg-thumbs">{photoEggs.map((egg, index) => <button key={`${egg.name}-${index}`} aria-label={`Remove ${egg.name}`} title={`Remove ${egg.name}`} onClick={() => setPhotoEggs((list) => list.filter((_, k) => k !== index))}><img src={egg.dataUrl} alt="" /><i aria-hidden>×</i></button>)}</div>}
              <div className="pair"><ActionButton onClick={() => photoRef.current?.click()} disabled={photoEggs.length >= EGG_LIMIT}>Add photos</ActionButton><ActionButton onClick={() => setPhotoEggs([])} disabled={!photoEggs.length}>Clear</ActionButton></div>
              <input ref={photoRef} hidden multiple type="file" aria-label="Photos to hang" accept="image/*" onChange={(e) => { if (e.target.files?.length) addPhotoEggs(e.target.files); e.target.value = ""; }} />
            </details>
            <details className="fold" open={queue.length > 0 || undefined}><summary>Batch queue <span>{queue.length || "empty"}</span></summary>
              <p className="note">Every GLB in the queue renders with this world, move and format.</p>
              {queue.length > 0 && <ul className="queue">{queue.map((file, index) => <li key={`${file.name}-${index}`}><span>{file.name}</span><button aria-label={`Remove ${file.name}`} disabled={exporting} onClick={() => setQueue((q) => q.filter((_, i) => i !== index))}>×</button></li>)}</ul>}
              <div className="pair"><ActionButton disabled={exporting} onClick={() => queueRef.current?.click()}>Add GLBs</ActionButton><ActionButton disabled={!queue.length || exporting} onClick={() => setQueue([])}>Clear</ActionButton></div>
            </details>
            <details className="fold"><summary>Project file <span>{saved === "failed" ? "autosave failed" : saved === "saved" ? "autosaved" : ""}</span></summary>
              <p className="note">{saved === "failed" ? "This device refused the autosave, so save a file to keep your work." : "Settings, photos and effects save on this device as you work. Library and forged pieces come back too; load your own GLB again."}</p>
              <div className="pair"><ActionButton onClick={saveProjectFile}>Save a file</ActionButton><ActionButton onClick={() => projectRef.current?.click()} disabled={exporting}>Open</ActionButton></div>
              <input ref={projectRef} hidden type="file" aria-label="Project file to open" accept=".json" onChange={(e) => { if (e.target.files?.[0]) openProjectFile(e.target.files[0]); e.target.value = ""; }} />
            </details>
          </div>
          <div className="export-dock">
            <Segmented label="Format" hideLabel value={format} onChange={setFormat} options={[["GIF", "GIF"], ["VIDEO", "Video"]]} disabled={exporting} />
            {format === "GIF" ? <>
              <Segmented label="Size" inline columns={4} value={size} onChange={setSize} options={[360, 480, 640, 800].map((v) => [v, String(v)])} disabled={exporting} />
              <Segmented label="Frames / s" inline columns={4} value={fps} onChange={setFps} options={[12, 18, 24, 30].map((v) => [v, String(v)])} disabled={exporting} />
            </> : <>
              <Segmented label="Size" inline columns={3} value={videoSize} onChange={setVideoSize} options={[720, 1080, 1440].map((v) => [v, String(v)])} disabled={exporting} />
              <Segmented label="Frames / s" inline columns={3} value={videoFps} onChange={setVideoFps} options={[24, 30, 60].map((v) => [v, String(v)])} disabled={exporting} />
            </>}
            {exporting
              ? <button className="make-button cancel" onClick={() => abortRef.current?.abort()}><span>Cancel · {Math.round(progress)}%</span><em style={{ width: `${progress}%` }} /></button>
              : <button className="make-button" onClick={startExport} disabled={loading}><span>{queue.length ? `Export ${queue.length} ${format === "GIF" ? "GIF" : "video"}${queue.length === 1 ? "" : "s"}` : `Export ${format === "GIF" ? "GIF" : "video"}`}</span><small>{outWidth}×{outHeight} · {duration} s</small></button>}
            <div className="pair"><ActionButton onClick={exportPoster} disabled={exporting || loading}>Poster PNG</ActionButton><ActionButton onClick={saveGLB} disabled={exporting || loading}>Piece as GLB</ActionButton></div>
          </div>
        </aside>
      </section>
      {fatal && <div className="fatal" role="alert"><p>{fatal}</p><ActionButton primary onClick={() => window.location.reload()}>Reload</ActionButton></div>}
    </main>
  );
}

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const countLabel = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${Math.round(n / 1000)}k` : String(Math.round(n)));

/** Fetch a piece. An IPFS one tries a second gateway when the first is slow or refuses. */
async function fetchPiece(url: string) {
  const cid = url.match(/\/ipfs\/(.+)$/)?.[1];
  const sources = cid ? [url, `https://ipfs.io/ipfs/${cid}`, `https://dweb.link/ipfs/${cid}`] : [url];
  let last: unknown;
  for (const source of sources) {
    try {
      const response = await fetch(source, { signal: AbortSignal.timeout(cid ? 30_000 : 60_000) });
      if (!response.ok) throw new Error(`the server answered ${response.status}`);
      return await response.arrayBuffer();
    } catch (error) { last = error; }
  }
  throw last instanceof DOMException ? new Error("the server took too long") : last instanceof TypeError ? new Error("no connection") : last;
}

/** Shrink a photo to 1024 px on its longest side, JPEG. Keeps 36 eggs light. */
async function shrinkPhoto(dataUrl: string, max = 1024) {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const k = Math.min(1, max / Math.max(img.width, img.height));
  if (k === 1 && dataUrl.startsWith("data:image/jpeg")) return dataUrl;
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.86);
}

/** The site build replaces this with MLow's mark. The desktop app leaves frames clean. */
function stampFrame(ctx: CanvasRenderingContext2D, width: number, height: number) { void ctx; void width; void height; }

const messageOf = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message.slice(0, 120) : fallback);

/** Batch: a step that failed must stop its job, or the clip shows the piece before it. */
function mustPass(problem: string | null) { if (problem) throw new Error(problem); }

function exportName(asset: string, scene: string, move: CameraMove, ext: string) {
  const clean = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${clean(asset) || "asset"}__${clean(scene)}__${move}.${ext}`;
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const studioMoves = STUDIO_MOVES;
