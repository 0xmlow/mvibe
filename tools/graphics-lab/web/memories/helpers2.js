// Shared drawing tools for the expansion packs: projection, light, time,
// geography and noise. Packs 3 and up import from here and from core.js.
//
// ON DETERMINISM, WHICH IS THE WHOLE BALL GAME
// A memory has to draw the same way forever. So "changes with the time of day"
// never means "changes while you look at it". It means the memory remembers
// the hour it was kept, and draws that hour permanently. Same for place: the
// coordinates are the event's, fixed when the event was created.
//
// ctx carries:
//   keptAt : unix seconds the token was claimed. Fixed onchain, forever.
//   hour   : 0 to 23, derived from keptAt in UTC. Fixed.
//   lat,lon: the event's coordinates, or null. Fixed.
//   live   : false in the canonical render. Only a viewer may set it true,
//            and only ambient motion may respond to it. Never the composition.
//
// If a renderer reads `Date.now()` it is broken. Read ctx.hour.
import {clamp, RNG, hashStr} from './core.js';

// ------------------------------------------------------------------ color
/// Accepts #rgb, #rrggbb, and the same without the hash. Shorthand has to
/// expand here: a creator picking #fff would otherwise poison every colour
/// derived from it with NaN, and the failure is silent because NaN flows
/// straight into a fill string.
export const hex2rgb = (h) => {
  let s = String(h == null ? '' : h).trim().replace(/^#/, '');
  if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  if (s.length !== 6 || /[^0-9a-fA-F]/.test(s)) return [0, 0, 0];
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
};
export const rgb2hex = (r, g, b) =>
  '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');

/// Blend two colors. t=0 gives a, t=1 gives b.
export function mix(a, b, t) {
  const A = hex2rgb(a), B = hex2rgb(b);
  return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
/// Lighten (positive) or darken (negative) by an amount from 0 to 1.
export const shade = (c, amt) => (amt >= 0 ? mix(c, '#ffffff', amt) : mix(c, '#000000', -amt));

export function luma(c) {
  const [r, g, b] = hex2rgb(c);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}
/// Pick whichever of two inks stays legible on a ground.
export const readable = (ground, a, b) =>
  Math.abs(luma(ground) - luma(a)) >= Math.abs(luma(ground) - luma(b)) ? a : b;

// ------------------------------------------------------------------- time
/// The hour a memory was kept, 0 to 23. Falls back to a seeded hour so a
/// preview of an unminted token still looks like something.
export function hourOf(c) {
  if (typeof c.hour === 'number') return clamp(Math.floor(c.hour), 0, 23);
  if (c.keptAt) return new Date(c.keptAt * 1000).getUTCHours();
  return RNG(hashStr('hour:' + c.seed + ':' + c.token))() * 24 | 0;
}

/// Five bands through a day. Returns colors plus the sun's height and angle,
/// so a renderer can light a scene and cast a shadow consistently.
export function daylight(hour) {
  const bands = [
    { at: 0, key: 'NIGHT', sky: '#070b18', far: '#131c33', light: '#9fb4ff', warm: '#3b4a7a' },
    { at: 6, key: 'DAWN', sky: '#2a2140', far: '#7d5b7a', light: '#ffcf9e', warm: '#ff9e7d' },
    { at: 9, key: 'MORNING', sky: '#8fb8e8', far: '#cfe2f5', light: '#fff6e0', warm: '#ffd9a0' },
    { at: 14, key: 'DAY', sky: '#5fa8f0', far: '#bfe0ff', light: '#ffffff', warm: '#ffeec9' },
    { at: 19, key: 'DUSK', sky: '#3a2b4d', far: '#a06a7a', light: '#ffb47d', warm: '#ff7d5b' },
    { at: 22, key: 'NIGHT', sky: '#070b18', far: '#131c33', light: '#9fb4ff', warm: '#3b4a7a' },
  ];
  let i = 0;
  for (let k = 0; k < bands.length - 1; k++) if (hour >= bands[k].at) i = k;
  const a = bands[i], b = bands[Math.min(i + 1, bands.length - 1)];
  const span = Math.max(1, b.at - a.at);
  const t = clamp((hour - a.at) / span, 0, 1);
  // Sun rides from 0 at 6h to 1 at 13h and back to 0 at 20h.
  const height = clamp(Math.sin(((hour - 6) / 14) * Math.PI), 0, 1);
  return {
    key: t < 0.5 ? a.key : b.key,
    sky: mix(a.sky, b.sky, t),
    far: mix(a.far, b.far, t),
    light: mix(a.light, b.light, t),
    warm: mix(a.warm, b.warm, t),
    height,
    isNight: height <= 0.02,
    // Shadows run long at the edges of the day and short at noon.
    shadowLen: 1.9 - 1.55 * height,
    shadowDir: hour < 13 ? 1 : -1,
    angle: (hour / 24) * 360,
  };
}

export const clockAngles = (hour, minute) => ({
  h: ((hour % 12) + (minute || 0) / 60) * 30,
  m: (minute || 0) * 6,
});

export const pad2 = (n) => String(n).padStart(2, '0');
export const hhmm = (c) => {
  const h = hourOf(c);
  const m = c.keptAt ? new Date(c.keptAt * 1000).getUTCMinutes() : (hashStr('m:' + c.seed + ':' + c.token) % 60);
  return pad2(h) + ':' + pad2(m);
};

// -------------------------------------------------------------- geography
/// True when the event carries real coordinates.
export const hasGeo = (c) => typeof c.lat === 'number' && typeof c.lon === 'number';

/// Coordinates to fall back on when an event has none. Seeded, so a
/// map-based direction still composes rather than collapsing to a blank.
export function geoOf(c) {
  if (hasGeo(c)) return { lat: c.lat, lon: c.lon, real: true };
  const r = RNG(hashStr('geo:' + c.seed));
  return { lat: (r() - 0.5) * 140, lon: (r() - 0.5) * 350, real: false };
}

export const dms = (v, posChar, negChar) => {
  const s = v < 0 ? negChar : posChar;
  const a = Math.abs(v);
  const d = Math.floor(a);
  const m = Math.floor((a - d) * 60);
  return d + '°' + pad2(m) + "' " + s;
};
export const coordLabel = (g) => dms(g.lat, 'N', 'S') + '  ' + dms(g.lon, 'E', 'W');

/// Web Mercator, clamped so the poles do not run to infinity.
export function mercator(lat, lon, w, h) {
  const x = ((lon + 180) / 360) * w;
  const la = clamp(lat, -85, 85) * Math.PI / 180;
  const y = (0.5 - Math.log(Math.tan(Math.PI / 4 + la / 2)) / (2 * Math.PI)) * h;
  return [x, y];
}

/// Orthographic globe: a point on a sphere seen from `lat0,lon0`. Returns
/// null when the point is round the back, so callers can hide it.
export function ortho(lat, lon, lat0, lon0, cx, cy, r) {
  const p = lat * Math.PI / 180, l = (lon - lon0) * Math.PI / 180, p0 = lat0 * Math.PI / 180;
  const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
  if (cosc < 0) return null;
  return [cx + r * Math.cos(p) * Math.sin(l), cy - r * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l))];
}

/// Latitude and longitude lines on an orthographic globe.
export function graticule(cx, cy, r, lat0, lon0, step, stroke, width, op) {
  const out = [];
  const seg = (pts) => {
    let d = '', pen = false;
    for (const p of pts) {
      if (!p) { pen = false; continue; }
      d += (pen ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
      pen = true;
    }
    if (d) out.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${op}"/>`);
  };
  for (let la = -60; la <= 60; la += step) {
    const pts = [];
    for (let lo = -180; lo <= 180; lo += 4) pts.push(ortho(la, lo, lat0, lon0, cx, cy, r));
    seg(pts);
  }
  for (let lo = -180; lo < 180; lo += step) {
    const pts = [];
    for (let la = -85; la <= 85; la += 4) pts.push(ortho(la, lo, lat0, lon0, cx, cy, r));
    seg(pts);
  }
  return out.join('');
}

/// A procedural coastline. Not real geography: a believable landmass grown
/// from the seed, so a map direction has something to sit on.
export function landmass(rng, cx, cy, r, lobes) {
  const n = 46;
  const phase = [];
  for (let i = 0; i < (lobes || 5); i++) phase.push({ f: 1 + i, a: (rng() - 0.5) * 0.42 / (i + 1), p: rng() * Math.PI * 2 });
  let d = '';
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * Math.PI * 2;
    let rr = r;
    for (const q of phase) rr += r * q.a * Math.sin(th * q.f + q.p);
    const x = cx + rr * Math.cos(th), y = cy + rr * Math.sin(th) * 0.82;
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d + 'Z';
}

/// Concentric distance rings with labels, the way a range map reads.
export function rangeRings(cx, cy, rs, stroke, op) {
  return rs.map((r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="1" opacity="${op}" stroke-dasharray="3 5"/>`).join('');
}

/// Stars whose rotation follows the latitude and the hour. North of the
/// equator they wheel one way, south the other, and the pole sits where the
/// latitude puts it.
export function starfield(rng, cx, cy, r, lat, hour, count, fill) {
  const out = [];
  const spin = (hour / 24) * 360 * (lat >= 0 ? 1 : -1);
  for (let i = 0; i < count; i++) {
    const th = rng() * Math.PI * 2, rad = Math.sqrt(rng()) * r;
    const a = th + (spin * Math.PI) / 180;
    const x = cx + rad * Math.cos(a), y = cy + rad * Math.sin(a) * (0.55 + 0.45 * Math.abs(lat) / 90);
    const s = 0.5 + rng() * 1.7;
    out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(2)}" fill="${fill}" opacity="${(0.35 + rng() * 0.65).toFixed(2)}"/>`);
  }
  return out.join('');
}

// ------------------------------------------------------------- projection
/// Isometric projection. Unit vectors 30 degrees off horizontal.
export function iso(x, y, z, ox, oy, s) {
  const k = s || 1;
  return [ (ox || 0) + (x - y) * 0.8660254 * k, (oy || 0) + ((x + y) * 0.5 - (z || 0)) * k ];
}

/// One isometric box, three shaded faces, back to front.
export function box3d(x, y, z, w, d, h, ox, oy, s, base) {
  const P = (a, b, c) => iso(a, b, c, ox, oy, s);
  const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const left = [P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)];
  const right = [P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)];
  const poly = (pts, fill) =>
    `<polygon points="${pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="${fill}"/>`;
  return poly(left, shade(base, -0.34)) + poly(right, shade(base, -0.16)) + poly(top, shade(base, 0.14));
}

/// Weak one-point perspective, for corridors and floors.
export function persp(x, y, z, cx, cy, f) {
  const k = (f || 320) / Math.max(1, (f || 320) + (z || 0));
  return [cx + (x - cx) * k, cy + (y - cy) * k];
}

/// A ground shadow for an object standing at ground level, stretched and
/// swung by the sun.
export function groundShadow(px, py, w, day, fill) {
  const len = w * day.shadowLen;
  const dir = day.shadowDir;
  return `<ellipse cx="${(px + dir * len * 0.34).toFixed(1)}" cy="${py.toFixed(1)}" rx="${(len * 0.62).toFixed(1)}" ry="${(w * 0.2).toFixed(1)}" fill="${fill}" opacity="${(0.13 + 0.2 * (1 - day.height)).toFixed(2)}"/>`;
}

// ------------------------------------------------------------------ noise
/// Value noise, seeded. Smooth, cheap, good enough for terrain and flow.
export function noise2d(seed) {
  const perm = new Uint8Array(512);
  const r = RNG(seed >>> 0);
  for (let i = 0; i < 256; i++) perm[i] = i;
  for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + (b - a) * t;
  const grad = (h, x, y) => ((h & 1) ? -x : x) + ((h & 2) ? -y : y);
  return (x, y) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
    const xf = x - Math.floor(x), yf = y - Math.floor(y);
    const u = fade(xf), v = fade(yf);
    const aa = perm[perm[X] + Y], ab = perm[perm[X] + Y + 1];
    const ba = perm[perm[X + 1] + Y], bb = perm[perm[X + 1] + Y + 1];
    const n = lerp(lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u),
                   lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u), v);
    return (n + 1) / 2;
  };
}

/// Marching-squares contour lines over any height function. The backbone of
/// topographic and terrain directions.
export function contours(h, x0, y0, w, hgt, cols, rows, levels, stroke, width, op) {
  const out = [];
  const cw = w / cols, ch = hgt / rows;
  for (const lv of levels) {
    let d = '';
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = x0 + i * cw, y = y0 + j * ch;
        const a = h(i, j), b = h(i + 1, j), c = h(i + 1, j + 1), e = h(i, j + 1);
        const idx = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (e > lv ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const T = (p, q, va, vb) => { const t = (lv - va) / (vb - va || 1e-6); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
        const TL = [x, y], TR = [x + cw, y], BR = [x + cw, y + ch], BL = [x, y + ch];
        const top = T(TL, TR, a, b), right = T(TR, BR, b, c), bot = T(BL, BR, e, c), left = T(TL, BL, a, e);
        const seg = (p, q) => { d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
        if (idx === 1 || idx === 14) seg(left, bot);
        else if (idx === 2 || idx === 13) seg(bot, right);
        else if (idx === 3 || idx === 12) seg(left, right);
        else if (idx === 4 || idx === 11) seg(top, right);
        else if (idx === 6 || idx === 9) seg(top, bot);
        else if (idx === 7 || idx === 8) seg(left, top);
        else { seg(left, top); seg(bot, right); }
      }
    }
    if (d) out.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${op}"/>`);
  }
  return out.join('');
}

// ------------------------------------------------------------------- defs
export function linGrad(id, stops, x1, y1, x2, y2) {
  const s = stops.map(([o, c, op]) =>
    `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('');
  return `<linearGradient id="${id}" x1="${x1 ?? 0}" y1="${y1 ?? 0}" x2="${x2 ?? 0}" y2="${y2 ?? 1}">${s}</linearGradient>`;
}
export function radGrad(id, stops, cx, cy, r) {
  const s = stops.map(([o, c, op]) =>
    `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('');
  return `<radialGradient id="${id}" cx="${cx ?? 0.5}" cy="${cy ?? 0.5}" r="${r ?? 0.5}">${s}</radialGradient>`;
}

/// A unique id suffix so two instances of a direction on one page cannot
/// collide on defs ids.
export const uid = (c, tag) => tag + '_' + (hashStr(String(c.seed) + ':' + String(c.token) + ':' + tag) % 100000);

// ------------------------------------------------------------ interaction
/// Interaction only exists in the HTML view. Inside an <img> a memory is a
/// still, which is correct and expected. Anything wrapped here must look
/// finished before a single pointer ever touches it.
export function hoverable(inner, hoverCss, id) {
  return `<g class="${id}">${inner}</g><style>.${id}{transition:transform .25s ease,opacity .25s ease}${hoverCss}</style>`;
}
