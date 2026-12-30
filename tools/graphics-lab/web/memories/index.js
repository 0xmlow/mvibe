// The renderer catalog: every direction, one module.
// core.js holds the shared drawing helpers and directions 1 to 30.
// pack2.js holds directions 31 to 100 and imports those helpers.
// Every renderer is `render(params, ctx) -> full SVG string, 512x512`.
import {DIRECTIONS, RNG, hashStr, wrap, esc} from './core.js';
import {DIRECTIONS2} from './pack2.js';
import {DIRECTIONS_PACK10} from './pack10.js';
import {DIRECTIONS_PACK9} from './pack9.js';
import {DIRECTIONS_PACK8} from './pack8.js';
import {DIRECTIONS_PACK7} from './pack7.js';
import {DIRECTIONS_PACK3} from './pack3.js';
import {DIRECTIONS_PACK4} from './pack4.js';
import {DIRECTIONS_PACK5} from './pack5.js';
import {DIRECTIONS_PACK6} from './pack6.js';
import {DIRECTIONS_PACK14} from './pack14.js';

export const ALL = [
  ...DIRECTIONS_PACK14,
  ...DIRECTIONS, ...DIRECTIONS2,
  ...DIRECTIONS_PACK3, ...DIRECTIONS_PACK4,
  ...DIRECTIONS_PACK5, ...DIRECTIONS_PACK6,
  ...DIRECTIONS_PACK7, ...DIRECTIONS_PACK8,
  ...DIRECTIONS_PACK9, ...DIRECTIONS_PACK10,
];
export const byId = Object.fromEntries(ALL.map((d) => [d.id, d]));
export const FAMILIES = [...new Set(ALL.map((d) => d.fam))];

export const defaultsFor = (d) =>
  Object.fromEntries((d.params || []).map((p) => [p.k, p.d]));

/// Rarity from the token hash. Fixed odds, checkable by anyone.
export function rarityOf(tokenHash) {
  const r = (hashStr(String(tokenHash) + ":rarity") % 10000) / 100;
  if (r < 1) return "LEGENDARY";
  if (r < 5) return "EPIC";
  if (r < 15) return "RARE";
  return "COMMON";
}

/// Build the context a renderer expects. Deterministic in seed and token.
///
/// `keptAt`, `hour`, `lat` and `lon` are fixed facts about the memory: when it
/// was claimed and where the event was. They never change, so a direction that
/// draws the time of day draws the SAME time of day forever. `live` is the one
/// escape hatch, off by default, and only a viewer may turn it on.
export function contextFor(o) {
  const seed = o.seed >>> 0;
  const token = o.token || 1;
  const keptAt = o.keptAt || 0;
  const hour = typeof o.hour === "number"
    ? o.hour
    : (keptAt ? new Date(keptAt * 1000).getUTCHours() : null);
  return {
    name: o.name || "", date: o.date || "", place: o.place || "",
    seed, token,
    wallet: o.wallet || "0x0000000000000000000000000000000000000000",
    claims: o.claims || 0, total: o.total || 0,
    bg: o.bg, ink: o.ink, accent: o.accent,
    photo: o.photo || null, lum: o.lum || null,
    keptAt,
    hour: hour == null ? undefined : hour,
    lat: typeof o.lat === "number" ? o.lat : null,
    lon: typeof o.lon === "number" ? o.lon : null,
    live: !!o.live,
    rarity: o.rarity || rarityOf(seed + ":" + token),
    rng: RNG(hashStr(String(seed) + ":" + String(token))),
  };
}

const LETTERS = new Set("board_letters flap_cycle name_rain extrude_type punch_tape split_flap_hour iso_plinth_field name_wall keep_worn_coin banknote".split(" "));

/// Render one memento. Never throws: a broken direction returns a visible
/// error card rather than taking the page down.
export function render(dirId, params, ctx) {
  const d = byId[dirId];
  if (!d) return wrap('<text x="24" y="40" font-size="13" fill="#f00">unknown direction</text>', "#fff");
  const p = Object.assign(defaultsFor(d), params || {});
  // These set a name one letter at a time on tiles that only hold letters, so emoji are left out.
  if (LETTERS.has(dirId)) ctx = { ...ctx, name: [...String(ctx.name || "")].filter(ch => ch.codePointAt(0) < 0x2600).join("").trim() || "N3W YORKERS" };
  try {
    return d.render(p, contextFor(ctx));
  } catch (e) {
    return wrap('<text x="24" y="40" font-size="13" fill="#f00">' + esc(e.message) + "</text>", "#fff");
  }
}

export {RNG, hashStr} from './core.js';
