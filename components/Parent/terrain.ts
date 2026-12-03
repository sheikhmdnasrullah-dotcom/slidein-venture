/* SIGNAL TERRAIN, live. Geometry ported from the founder-approved cover
   (SLIDEIN_VENTURE_DIGITAL_PRESENCE/05_VISUAL_ASSETS/_source/signal_terrain.mjs):
   a dotted landscape, three routes to one summit, and the last piece arriving. */
const ORANGE = '#FF6E29', APRICOT = '#FFD9C4', DEEP = '#A43D00', WHITE = '#FFFFFF', WARM = '#FFF3EA';
const TILT = (36 * Math.PI) / 180;

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], clamp(t)))).join(',')})`; };
const height = (u: number, v: number) => {
  const peak = Math.exp(-(((u - 0.8) / 0.2) ** 2 + ((v - 0.55) / 0.34) ** 2)) * 250;
  const ridge = Math.exp(-(((u - 0.55) / 0.16) ** 2 + ((v - 0.3) / 0.25) ** 2)) * 95;
  return peak + ridge + sm(0.15, 1, u) * (Math.sin(u * 17 + v * 6) * 11 + Math.sin(v * 21 - u * 9) * 7) + Math.sin(u * 34 + v * 19) * 2.4;
};

type Pt = [number, number];
type Dot = { x: number; y: number; r: number; k: string; a: number };
type Route = { pts: Pt[]; len: number[]; width: number; stops: [number, number][] };
export type Scene = { w: number; h: number; ground: HTMLCanvasElement; dots: Dot[]; routes: Route[]; summit: Pt; rs: number; ps: number };

function sky(g: CanvasRenderingContext2D, w: number, h: number) {
  const s = g.createLinearGradient(0, 0, w, h);
  s.addColorStop(0, WHITE); s.addColorStop(1, WARM);
  return s;
}

export function buildScene(w: number, h: number, dpr: number): Scene {
  const narrow = w < 760;
  const sx = narrow ? 0.56 : clamp(w / 1500, 0.62, 1.5);
  const sy = narrow ? clamp((h * 0.3) / 310, 0.5, 0.9) : clamp((h * 0.5) / 310, 0.8, 1.7);
  const right = narrow ? w + 46 : w * 0.965;
  const X = (x: number) => right - (1420 - x) * sx, Y = (y: number) => h - (500 - y) * sy;
  const pr = (u: number, v: number): [number, number, number] => { const d = 0.55 + v * 0.62; return [X(800 + (u - 0.5) * 1560 * d), Y(205 + v * 320 - height(u, v) * d * 0.86), d]; };
  const rs = clamp((sx + sy) / 2, 0.6, 1.35), ps = clamp(sy, 0.52, 1.35);
  const extend = X(1500) < w - 20;
  const uMax = extend ? 0.5 + ((w - X(800)) / sx + 120) / (1560 * 0.55) : 1.05;
  const rows = Math.round(60 * clamp(sy, 0.62, 1.1)), cols = Math.round(190 * clamp(sx, 0.75, 1.15));

  const ground = document.createElement('canvas');
  ground.width = Math.round(w * dpr); ground.height = Math.round(h * dpr);
  const g = ground.getContext('2d')!;
  g.scale(dpr, dpr);
  const bg = sky(g, w, h);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);

  const dots: Dot[] = [];
  for (let j = 0, v = 0; v <= 1.05; j++, v = j / (rows - 1)) {
    if (j > 4) { /* nearer ground covers what is behind it */
      g.beginPath();
      let first: Pt | null = null, last: Pt = [0, 0];
      for (let i = -4; i <= uMax * cols + 4; i++) { const p = pr(i / cols, v); last = [p[0], p[1] + 6 * rs]; if (!first) { first = last; g.moveTo(...last); } else g.lineTo(...last); }
      g.lineTo(last[0], h + 60); g.lineTo(first![0], h + 60); g.closePath();
      g.globalAlpha = 0.86; g.fillStyle = bg; g.fill();
    }
    for (let i = 0; (i + 0.5) / cols < uMax; i++) {
      const u = (i + (j % 2) * 0.5) / cols, [x, y, d] = pr(u, v), z = height(u, v), t = clamp(z / 240);
      if (x < -6 || x > w + 6 || y < -6 || y > h + 6) continue;
      const a = sm(0.04, 0.34, u) * (0.46 + 0.54 * Math.min(v, 1)) * (extend ? 1 : sm(1.05, 0.9, u)) * sm(0, 0.12, v);
      if (a < 0.015) continue;
      const dot = { x, y, a, r: (0.72 + t * 2.3) * Math.min(d, 1.3) * rs, k: t < 0.55 ? mix(APRICOT, ORANGE, t / 0.55 + 0.3) : mix(ORANGE, DEEP, (t - 0.55) / 0.47) };
      dots.push(dot);
      g.globalAlpha = a; g.fillStyle = dot.k; g.beginPath(); g.arc(x, y, dot.r, 0, 7); g.fill();
    }
  }
  g.globalAlpha = 1;

  const SU = 0.8, SV = 0.55;
  const route = (u0: number, v0: number, bow: number, width: number, stops: [number, number][]): Route => {
    const pts: Pt[] = [];
    for (let n = 0; n <= 240; n++) { const t = n / 240, p = pr(lerp(u0, SU, t) + Math.sin(t * Math.PI) * bow, lerp(v0, SV, t * t * (3 - 2 * t))); pts.push([p[0], p[1]]); }
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, len, width, stops };
  };
  const routes = [route(0.27, 0.7, -0.01, 1.9, [[0.52, 3.8]]), route(0.93, 0.9, 0.045, 2.0, [[0.56, 3.8]]), route(0.25, 0.93, 0.07, 2.9, [[0.4, 4.2], [0.72, 4.9]])];
  return { w, h, ground, dots, routes, summit: routes[2].pts[240], rs, ps };
}

const ease = (t: number) => 1 - (1 - clamp(t)) ** 4;
const at = (r: Route, s: number): Pt => { const L = s * r.len[r.len.length - 1]; const i = r.len.findIndex((l) => l >= L); return r.pts[i < 0 ? r.pts.length - 1 : i]; };

/** One frame. `time` is seconds since the page opened; pass Infinity-safe large values for the resting picture. */
export function drawScene(c: CanvasRenderingContext2D, S: Scene, time: number, pointer: Pt | null, live: boolean) {
  const { w, h, rs, ps, summit } = S;
  const circle = (x: number, y: number, r: number, k: string, a = 1) => { c.globalAlpha = a; c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  c.globalAlpha = 1; c.fillStyle = sky(c, w, h); c.fillRect(0, 0, w, h);

  /* the ground sweeps in from the left, once */
  const land = ease(time / 1.5);
  c.save(); c.beginPath(); c.rect(0, 0, w * land * 1.02, h); c.clip(); c.drawImage(S.ground, 0, 0, w, h); c.restore();

  /* the ground answers the pointer */
  if (pointer && land > 0.99) {
    const R = 150;
    for (const d of S.dots) {
      const q = Math.hypot(d.x - pointer[0], d.y - pointer[1]);
      if (q < R) { const f = (1 - q / R) ** 2; circle(d.x, d.y - f * 8, d.r * (1 + f * 0.45), d.k, clamp(d.a + f * 0.7)); }
    }
  }

  /* three routes climb to the same point */
  S.routes.forEach((r, k) => {
    const grow = ease((time - 0.55 - k * 0.18) / 1.7), n = Math.floor(240 * grow);
    for (let i = 0; i < n; i += 3) {
      const t = i / 240, a = sm(0, 0.34, t), seg = r.pts.slice(i, Math.min(i + 4, n + 1)), sw = r.width * (0.45 + t * 0.75) * rs;
      if (a < 0.01 || seg.length < 2) continue;
      c.beginPath(); seg.forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p)));
      c.lineCap = 'round'; c.globalAlpha = a; c.strokeStyle = mix(ORANGE, DEEP, sm(0, 0.8, t)); c.lineWidth = sw; c.stroke();
    }
    for (const [s, rad] of r.stops) if (grow > s) { const p = at(r, s); circle(p[0], p[1], (rad + 3.2) * rs, WHITE); circle(p[0], p[1], rad * rs, DEEP); }
    /* a signal travels each route */
    if (live && time > 2.6) {
      const s = ((time - 2.6) / (4.6 + k * 0.7) + k * 0.31) % 1, e = s * s * (3 - 2 * s);
      for (let tail = 9; tail >= 0; tail--) { const p = at(r, Math.max(0, e - tail * 0.011)); circle(p[0], p[1], (5.2 - tail * 0.42) * rs, ORANGE, sm(0.05, 0.3, e) * (1 - tail / 11)); }
      if (e > 0.96) { const q = (e - 0.96) / 0.04; c.globalAlpha = (1 - q) * 0.55; c.strokeStyle = ORANGE; c.lineWidth = 1.6 * rs; c.beginPath(); c.arc(summit[0], summit[1], (15 + q * 26) * rs, 0, 7); c.stroke(); }
    }
  });

  const born = ease((time - 2.0) / 0.5);
  if (born > 0) {
    c.globalAlpha = 0.45 * born; c.strokeStyle = DEEP; c.lineWidth = 1.2 * rs; c.beginPath(); c.arc(summit[0], summit[1], 15 * rs * born, 0, 7); c.stroke();
    circle(summit[0], summit[1], 9.5 * rs * born, WHITE); circle(summit[0], summit[1], 6 * rs * born, DEEP);
  }

  /* the last piece slides in along its own angle and settles over the summit */
  const arrive = ease((time - 1.7) / 1.25);
  if (arrive > 0) {
    const R = 62 * ps, back = (1 - arrive) * 220, hover = live ? Math.sin(time * 1.1) * 3 * arrive : 0;
    const qx = summit[0] + 8 * ps - Math.cos(TILT) * back, qy = summit[1] - 40 * ps - Math.sin(TILT) * back + hover;
    c.globalAlpha = arrive; c.fillStyle = DEEP; c.beginPath(); c.moveTo(qx - R, qy); c.arc(qx, qy, R, Math.PI, Math.PI * 1.5); c.lineTo(qx, qy); c.closePath(); c.fill();
    [[-R - 6 * ps, -R * 0.66, 62 * ps], [-R - 14 * ps, -R * 0.2, 40 * ps]].forEach(([dx, dy, l]) => {
      const x1 = qx + dx, y1 = qy + dy, len = l * (1 + (1 - arrive) * 1.6), x0 = x1 - Math.cos(TILT) * len, y0 = y1 - Math.sin(TILT) * len;
      const grad = c.createLinearGradient(x0, y0, x1, y1); grad.addColorStop(0, 'rgba(164,61,0,0)'); grad.addColorStop(0.6, DEEP);
      c.strokeStyle = grad; c.lineWidth = 2.6 * rs; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    });
  }
  c.globalAlpha = 1;
}
