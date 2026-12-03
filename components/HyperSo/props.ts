/* The things HyperSo works with. Each stage of a run has its own set of 3D props, animated on the
   same clock as his scene. "held" parts ride on his body; "stage" parts stand around him. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Pose, PropSet } from './acts';

type Weights = Record<Pose, number>;
type V3 = [number, number, number];

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k: number) => { const c = clamp(k); return c * c * (3 - 2 * c); };
const span = (u: number, from: number, dur: number) => ease((u - from) / dur);
const back = (k: number) => { const c = clamp(k); return c === 0 ? 0 : 1 + 2.7 * Math.pow(c - 1, 3) + 1.7 * Math.pow(c - 1, 2); };
const pop = (u: number, at: number, dur = 0.35) => back((u - at) / dur);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const std = (color: string, roughness = 0.42, metalness = 0.05) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const C = {
  orange: std('#FF6112', 0.38), deep: std('#A83C02', 0.4), ivory: std('#F4ECE0', 0.46), graphite: std('#2B2724', 0.4, 0.55),
  silver: std('#C9C2B8', 0.32, 0.7), tan: std('#C99A6C', 0.55), teal: std('#22646A', 0.4), grey: std('#8F857B', 0.55), page: std('#EBDDC9', 0.5),
  white: new THREE.MeshBasicMaterial({ color: '#FFFDF8' }), glass: std('#14100D', 0.12, 0.2),
};
const glow = (color: string, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });

const add = <T extends THREE.Object3D>(to: THREE.Object3D, o: T, at: V3 = [0, 0, 0], rot?: V3) => {
  o.position.set(...at); if (rot) o.rotation.set(...rot); to.add(o); return o;
};
const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => new THREE.Mesh(g, m);
const box = (w: number, h: number, d: number, m: THREE.Material, r = 0.03) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, Math.min(w, h, d) * 0.49)), m);
const ball = (r: number, m: THREE.Material) => mesh(new THREE.SphereGeometry(r, 28, 20), m);
const rod = (r1: number, r2: number, h: number, m: THREE.Material) => mesh(new THREE.CylinderGeometry(r1, r2, h, 32), m);
const ring = (R: number, r: number, m: THREE.Material, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(R, r, 12, 56, arc), m);
const group = () => new THREE.Group();
/* a bar that grows from its left end */
const line = (to: THREE.Object3D, w: number, h: number, m: THREE.Material, at: V3) => {
  const g = add(to, group(), at); add(g, box(w, h, 0.02, m, h / 2), [w / 2, 0, 0]);
  return (k: number) => { g.visible = k > 0.02; g.scale.x = Math.max(0.02, k); };
};
const tick = (size: number, m: THREE.Material) => {
  const g = group();
  add(g, box(size * 0.42, size * 0.16, size * 0.14, m), [-size * 0.2, -size * 0.07, 0], [0, 0, -0.8]);
  add(g, box(size * 0.76, size * 0.16, size * 0.14, m), [size * 0.13, size * 0.04, 0], [0, 0, 0.9]);
  return g;
};
const badge = (r: number) => {
  const g = group();
  add(g, rod(r, r, 0.07, C.teal), [0, 0, 0], [Math.PI / 2, 0, 0]);
  add(g, tick(r * 1.25, C.white), [0, 0, 0.055]);
  return g;
};
const person = (m: THREE.Material) => {
  const g = group();
  const body = add(g, mesh(new THREE.CapsuleGeometry(0.095, 0.09, 6, 20), m), [0, 0.14, 0]);
  const head = add(g, ball(0.082, m), [0, 0.36, 0]);
  return { g, paint: (next: THREE.Material) => { body.material = next; head.material = next; } };
};
const extrude = (shape: THREE.Shape, depth: number, m: THREE.Material) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 20 });
  g.translate(0, 0, -depth / 2); return mesh(g, m);
};
const gear = (R: number, teeth: number, m: THREE.Material) => {
  const s = new THREE.Shape();
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2, r = i % 4 < 2 ? R : R * 0.76;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const hole = new THREE.Path(); hole.absarc(0, 0, R * 0.3, 0, Math.PI * 2, true); s.holes.push(hole);
  return extrude(s, 0.09, m);
};
const envelope = () => {
  const g = group();
  add(g, box(0.72, 0.48, 0.07, C.ivory, 0.03));
  add(g, box(0.42, 0.018, 0.012, C.tan), [-0.175, 0.095, 0.042], [0, 0, -0.52]);
  add(g, box(0.42, 0.018, 0.012, C.tan), [0.175, 0.095, 0.042], [0, 0, 0.52]);
  add(g, rod(0.07, 0.07, 0.03, C.orange), [0, -0.01, 0.05], [Math.PI / 2, 0, 0]);
  return g;
};
const bubble = (m: THREE.Material, tail: 1 | -1) => {
  const g = group();
  add(g, box(0.74, 0.46, 0.1, m, 0.05));
  add(g, mesh(new THREE.ConeGeometry(0.09, 0.2, 4), m), [tail * 0.22, -0.28, 0], [0, 0, Math.PI - tail * 0.55]);
  const dots = [-0.17, 0, 0.17].map((x) => add(g, ball(0.045, m === C.ivory ? C.graphite : C.white), [x, 0, 0.07]));
  return { g, dots };
};

/* the delivery flight: shared by his body and by the trail he leaves */
export function flight(u: number) {
  const k = clamp((u - 3) / 5.4), env = Math.sin(Math.PI * k);
  const lift = Math.sqrt(Math.max(0, env));
  return { k, x: Math.sin(k * Math.PI * 2) * 0.46, y: lift * 0.5 + Math.sin(k * Math.PI * 4) * 0.13 * env, rz: -Math.cos(k * Math.PI * 2) * 0.2 * env, ry: Math.cos(k * Math.PI * 2) * 0.34 * env };
}

type Draw = (u: number, w: Weights, t: number) => void;
type Part = { g: THREE.Group; held: boolean };
type Kit = { part: (at: V3, held?: boolean) => THREE.Group };
const holding = (w: Weights, ...poses: Pose[]) => back((poses.reduce((s, p) => s + w[p], 0) - 0.3) / 0.55);

const SETS: Record<PropSet, (k: Kit) => Draw> = {
  /* Configure: a control panel he tunes, and gears that turn with it */
  configure: ({ part }) => {
    const panel = part([1.43, 1.28, 0.12]); panel.rotation.y = -0.42;
    add(panel, box(0.92, 1.06, 0.07, C.ivory, 0.035));
    add(panel, box(0.92, 0.17, 0.085, C.orange, 0.03), [0, 0.445, 0]);
    [-0.34, -0.27, -0.2].forEach((x) => add(panel, ball(0.022, C.white), [x, 0.445, 0.055]));
    const moves: V3[] = [[-0.24, 0.18, 0.19], [0.22, -0.1, -0.06], [-0.18, 0.06, -0.31]]; /* from, to, height */
    const knobs = moves.map(([, , y]) => {
      add(panel, box(0.62, 0.045, 0.02, C.grey), [0, y, 0.045]);
      const fill = line(panel, 0.62, 0.045, C.orange, [-0.31, y, 0.055]);
      return { fill, knob: add(panel, ball(0.07, C.graphite), [0, y, 0.09]) };
    });
    add(panel, box(0.26, 0.12, 0.03, C.grey, 0.06), [-0.17, -0.44, 0.045]);
    const lamp = add(panel, ball(0.052, C.white), [-0.24, -0.44, 0.085]);
    const done = add(panel, badge(0.15), [0.4, 0.55, 0.1]);
    const big = part([-1.38, 1.78, -0.1]), small = part([-1.0, 1.36, 0]);
    const g1 = add(big, gear(0.31, 9, C.orange)), g2 = add(small, gear(0.2, 7, C.graphite));
    /* a spanner tightening the big gear */
    const spanner = part([-1.38, 1.78, 0.06]), arm = add(spanner, group());
    add(arm, box(0.11, 0.56, 0.06, C.silver, 0.03), [0, -0.34, 0]); add(arm, ring(0.12, 0.04, C.silver, Math.PI * 1.5), [0, 0, 0], [0, 0, Math.PI * 0.75]);
    return (u) => {
      arm.rotation.z = 0.85 + Math.max(0, Math.sin(u * 6.5)) * 0.55 * (1 - span(u, 4.6, 0.4));
      knobs.forEach((s, i) => {
        const [from, to] = moves[i], x = lerp(from, to, span(u, 0.35 + i * 1.3, 1.0));
        s.knob.position.x = x; s.fill((x + 0.31) / 0.62);
      });
      lamp.position.x = lerp(-0.24, -0.1, span(u, 4.3, 0.3)); lamp.material = u > 4.45 ? C.orange : C.white;
      done.scale.setScalar(pop(u, 5.0));
      const turn = u * 1.4 + span(u, 4.4, 1.2) * 4;
      g1.rotation.z = turn; g2.rotation.z = -turn * 9 / 7 + 0.2;
    };
  },
  /* Discover: a telescope, a sweeping radar, and people coming into view */
  discover: ({ part }) => {
    const scope = part([0, 0, 0], true);
    const from = new THREE.Vector3(0.34, 1.12, 0.74), to = new THREE.Vector3(1.4, 1.42, 0.92), dir = to.clone().sub(from).normalize();
    const tube = add(scope, group(), [0, 0, 0]); tube.position.copy(from); tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    add(tube, rod(0.085, 0.085, 0.48, C.graphite), [0, 0.24, 0]);
    add(tube, rod(0.12, 0.12, 0.46, C.orange), [0, 0.68, 0]);
    add(tube, rod(0.14, 0.14, 0.09, C.graphite), [0, 0.95, 0]);
    add(tube, rod(0.108, 0.108, 0.012, C.glass), [0, 1.0, 0]);
    add(tube, ring(0.088, 0.018, C.graphite), [0, 0.01, 0], [Math.PI / 2, 0, 0]);
    const floor = part([0, 0.02, 0]);
    const waves = [0, 1, 2].map(() => { const m = glow('#FF6112', 0.5); return { m, o: add(floor, ring(1, 0.014, m), [0, 0, 0], [-Math.PI / 2, 0, 0]) }; });
    const spots: V3[] = [[-1.62, 0, 0.05], [-1.12, 0, 0.7], [1.66, 0, 0.15], [-1.5, 0, -0.65], [1.22, 0, -0.6]];
    const crowd = spots.map((p) => { const o = part(p), who = person(C.grey); add(o, who.g); const mark = add(o, group(), [0, 0.72, 0]); add(mark, mesh(new THREE.OctahedronGeometry(0.1), C.orange)); const halo = add(o, ring(0.2, 0.016, C.orange), [0, 0.02, 0], [-Math.PI / 2, 0, 0]); return { who, mark, halo }; });
    const found: Record<number, number> = { 2: 3.2, 1: 5.4 };
    return (u, w, t) => {
      scope.scale.setScalar(holding(w, 'scope'));
      waves.forEach((v, i) => { const k = (u * 0.5 + i / 3) % 1; v.o.scale.setScalar(0.55 + k * 1.35); v.m.opacity = (1 - k) * 0.6; });
      crowd.forEach((c, i) => {
        const seen = pop(u, 0.3 + i * 0.55), hit = found[i] !== undefined && u > found[i];
        c.who.g.scale.setScalar(seen * (hit ? 1.18 : 1)); c.who.paint(hit ? C.orange : C.grey);
        c.who.g.position.y = hit ? Math.abs(Math.sin(Math.min(1, (u - found[i]) / 0.6) * Math.PI * 2)) * 0.14 : 0;
        c.mark.scale.setScalar(hit ? pop(u, found[i] + 0.1) : 0); c.mark.position.y = 0.74 + Math.sin(t * 4 + i) * 0.04; c.mark.rotation.y = t * 2;
        c.halo.scale.setScalar(hit ? pop(u, found[i]) : 0);
      });
    };
  },
  /* Research: he types on a laptop while findings about the lead rise out of it */
  research: ({ part }) => {
    const top = part([0, 0.5, 0.99], true);
    add(top, box(0.8, 0.055, 0.46, C.silver, 0.025));
    add(top, box(0.62, 0.012, 0.22, C.graphite), [0, 0.032, -0.06]);
    const lid = add(top, group(), [0, 0.02, 0.22], [0.2, 0, 0]);
    add(lid, box(0.8, 0.44, 0.035, C.silver, 0.017), [0, 0.22, 0]);
    add(lid, rod(0.062, 0.062, 0.012, C.orange), [0, 0.23, 0.024], [Math.PI / 2, 0, 0]);
    const screen = add(lid, box(0.72, 0.37, 0.006, C.glass), [0, 0.225, -0.021]);
    screen.visible = true;
    const dests: V3[] = [[-1.45, 1.78, 0.05], [1.46, 2.02, 0], [1.52, 1.12, 0.2]];
    const cards = dests.map((d, i) => {
      const o = part(d), face = add(o, group());
      add(face, box(0.78, 0.5, 0.045, C.ivory, 0.022));
      add(face, ball(0.075, i === 1 ? C.teal : C.orange), [-0.25, 0.1, 0.02]);
      const rows = [line(face, 0.34, 0.045, C.graphite, [-0.1, 0.13, 0.03]), line(face, 0.24, 0.04, C.grey, [-0.1, 0.05, 0.03]),
        line(face, 0.58, 0.045, C.grey, [-0.31, -0.06, 0.03]), line(face, 0.46, 0.05, i === 2 ? C.orange : C.grey, [-0.31, -0.16, 0.03])];
      return { o, d, face, rows };
    });
    const lens = part([0, 0, 0]); add(lens, ring(0.15, 0.028, C.orange)); add(lens, box(0.05, 0.19, 0.05, C.graphite), [0.15, -0.16, 0], [0, 0, 0.8]);
    return (u, w, t) => {
      top.scale.setScalar(holding(w, 'type', 'type-b'));
      cards.forEach((c, i) => {
        const at = 0.7 + i * 1.7, k = span(u, at, 0.75);
        c.face.scale.setScalar(pop(u, at, 0.6));
        c.o.position.set(lerp(c.d[0] * 0.78, c.d[0], k), lerp(c.d[1] - 0.55, c.d[1], k) + Math.sin(t * 2 + i * 2) * 0.03 * k, c.d[2]);
        c.face.rotation.y = (1 - k) * 1.5 + (c.d[0] > 0 ? -0.2 : 0.2);
        c.rows.forEach((r, n) => r(span(u, at + 0.6 + n * 0.22, 0.3)));
      });
      lens.scale.setScalar(u > 5.6 ? pop(u, 5.6) : 0);
      lens.position.set(1.42 + Math.sin((u - 5.6) * 2.6) * 0.2, 0.99 + Math.sin((u - 5.6) * 5.2) * 0.03, 0.42);
    };
  },
  /* Qualify: a crowd on one side; he sends the strong fits to the other and lets the rest go */
  qualify: ({ part }) => {
    const homes: V3[] = [[-1.86, 0, -0.35], [-1.5, 0, -0.45], [-1.14, 0, -0.35], [-1.9, 0, 0.12], [-1.52, 0, 0.08], [-1.16, 0, 0.18], [-1.72, 0, 0.56], [-1.3, 0, 0.62]];
    const slots: V3[] = [[1.22, 0.06, 0.34], [1.56, 0.06, -0.12], [1.84, 0.06, 0.38]];
    const order = [5, 7, 2, 4, 1, 3], keep = [true, false, true, false, false, true];
    const crowd = homes.map((h) => { const o = part([0, 0, 0]), who = person(C.grey); add(o, who.g); return { o, who, h }; });
    const tray = part([1.52, 0.025, 0.2]);
    add(tray, rod(0.6, 0.62, 0.05, C.ivory)); add(tray, ring(0.6, 0.022, C.orange), [0, 0.03, 0], [-Math.PI / 2, 0, 0]);
    const done = part([1.55, 0.95, 0.2]); const mark = add(done, badge(0.17));
    return (u) => {
      let slot = 0;
      crowd.forEach((c, i) => {
        const n = order.indexOf(i), at = 0.8 + n * 0.95;
        let [x, y, z] = c.h, s = pop(u, 0.05 + i * 0.07), paint: THREE.Material = C.grey;
        if (n >= 0 && u > at) {
          paint = C.silver;
          if (keep[n]) {
            const to = slots[keep.slice(0, n).filter(Boolean).length], k = span(u, at + 0.2, 0.72);
            paint = C.orange; x = lerp(x, to[0], k); z = lerp(z, to[2], k); y = lerp(y, to[1], k) + Math.sin(Math.PI * k) * 2.3; s *= 1 + Math.sin(Math.PI * k) * 0.25; slot++;
          } else {
            const k = span(u, at + 0.45, 0.4);
            x += Math.sin((u - at) * 34) * 0.03 * (1 - k); y -= k * 0.12; s *= 1 - k;
          }
        } else if (n < 0) s *= 1 - span(u, 6.6, 0.5);
        c.o.position.set(x, y, z); c.who.g.scale.setScalar(s); c.who.paint(paint);
        c.who.g.rotation.z = paint === C.orange && u > at + 0.95 ? Math.sin(u * 7 + i) * 0.06 : 0;
      });
      mark.scale.setScalar(slot >= 3 ? pop(u, 6.7) : 0);
    };
  },
  /* Personalize: one letter, written for one person, from what is known about them */
  personalize: ({ part }) => {
    const sheet = part([-0.2, 0.62, 0.97], true); sheet.rotation.set(-0.3, 0.05, 0.02);
    add(sheet, box(0.74, 0.62, 0.035, C.ivory, 0.017));
    const rows = [line(sheet, 0.22, 0.07, C.orange, [-0.29, 0.2, 0.025]), line(sheet, 0.56, 0.034, C.graphite, [-0.29, 0.07, 0.025]),
      line(sheet, 0.48, 0.034, C.orange, [-0.29, -0.02, 0.025]), line(sheet, 0.54, 0.034, C.graphite, [-0.29, -0.11, 0.025]), line(sheet, 0.3, 0.034, C.graphite, [-0.29, -0.2, 0.025])];
    const seal = add(sheet, group(), [0.25, -0.2, 0.04]); add(seal, rod(0.085, 0.085, 0.035, C.deep), [0, 0, 0], [Math.PI / 2, 0, 0]); add(seal, tick(0.1, C.white), [0, 0, 0.032]);
    const pen = part([0, 0, 0], true); const shaft = add(pen, group(), [0, 0, 0], [0.55, 0, -0.75]);
    add(shaft, rod(0.032, 0.032, 0.34, C.graphite), [0, 0.02, 0]); add(shaft, rod(0.034, 0.034, 0.06, C.orange), [0, 0.21, 0]);
    add(shaft, mesh(new THREE.ConeGeometry(0.032, 0.08, 20), C.silver), [0, -0.19, 0], [Math.PI, 0, 0]);
    const who = part([1.42, 1.52, 0]); add(who, rod(0.43, 0.43, 0.035, C.page), [0, 0.32, -0.16], [Math.PI / 2, 0, 0]); const face = person(C.teal); add(who, face.g); face.g.scale.setScalar(1.55);
    const halo = add(who, ring(0.46, 0.017, C.orange), [0, 0.32, -0.05]);
    const link = [0, 1, 2, 3, 4].map((i) => { const k = (i + 1) / 6; const o = part([lerp(0.28, 1.1, k), lerp(0.95, 1.6, k) + Math.sin(Math.PI * k) * 0.55, lerp(0.8, 0, k)]); add(o, ball(0.032, C.orange)); return o.children[0]; });
    const facts: V3[] = [[-1.5, 1.85, 0], [-1.62, 1.3, 0.2], [-1.18, 2.22, -0.1]];
    const tags = facts.map((f) => { const o = part(f), t = add(o, group()); add(t, box(0.46, 0.17, 0.05, C.orange, 0.025)); add(t, box(0.26, 0.032, 0.012, C.white), [0.03, 0, 0.032]); add(t, ball(0.028, C.white), [-0.16, 0, 0.03]); return { o, t, f }; });
    return (u, w, t) => {
      const h = holding(w, 'write', 'write-b'); sheet.scale.setScalar(h); pen.scale.setScalar(h);
      const k = w['write-b'] / Math.max(0.01, w.write + w['write-b']);
      pen.position.set(lerp(0.27, -0.01, k), lerp(0.87, 0.71, k), 1.1);
      tags.forEach((g, i) => {
        const go = span(u, 1.0 + i * 1.15, 0.55);
        g.t.scale.setScalar(pop(u, 0.15 + i * 0.2) * (1 - go * 0.85)); g.t.visible = go < 0.98;
        g.o.position.set(lerp(g.f[0], -0.2, go), lerp(g.f[1], 0.72, go) + Math.sin(t * 2.2 + i) * 0.035 * (1 - go), lerp(g.f[2], 1.08, go));
      });
      rows.forEach((r, i) => r(span(u, 0.55 + i * 0.95, 0.75)));
      link.forEach((d, i) => d.scale.setScalar(pop(u, 3.3 + i * 0.17)));
      halo.scale.setScalar(pop(u, 4.3)); halo.rotation.z = t;
      seal.scale.setScalar(u > 5.5 ? pop(u, 5.5) : 0);
    };
  },
  /* Outreach: he waits for the yes, then flies the letter out */
  outreach: ({ part }) => {
    const held = part([0, 0, 0], true); add(held, envelope());
    const gate = part([-1.36, 1.72, 0.05]);
    const wait = add(gate, group()); add(wait, rod(0.25, 0.25, 0.07, C.ivory), [0, 0, 0], [Math.PI / 2, 0, 0]); const rim = add(wait, ring(0.25, 0.028, C.orange)); add(wait, box(0.045, 0.15, 0.03, C.graphite), [0, 0.05, 0.05]); const hand = add(wait, box(0.1, 0.045, 0.03, C.graphite), [0.045, -0.005, 0.05]);
    const yes = add(gate, badge(0.27));
    /* sparks that pour from under his feet and fall away along the path he has just flown */
    const trail = Array.from({ length: 16 }, (_, i) => { const o = part([0, 0, 0]); add(o, ball(0.07, glow(i % 3 ? '#FF6112' : '#FFB48A', 0.85))); return o.children[0]; });
    const puffs = [-0.5, -0.17, 0.2, 0.52].map((x, i) => { const o = part([x, 0.08, 0.15 - (i % 2) * 0.3]); const m = glow('#D9CFC3', 0.8); add(o, ball(0.16, m)); return { o: o.children[0], m }; });
    const sent = part([0, 0, 0]); const away = add(sent, envelope());
    return (u, w, t) => {
      const k = w.fly / Math.max(0.01, w.fly + w['stop-and-ask'] + w.wave);
      held.position.set(lerp(1.17, 1.45, k), lerp(1.62, 1.58, k) + Math.sin(t * 5) * 0.012, lerp(0.68, 0.36, k));
      held.rotation.set(0, lerp(-0.15, -0.32, k), lerp(0.08, -0.16, k) + Math.sin(t * 9) * 0.03 * k);
      held.scale.setScalar(u < 8.4 ? 1 : 0);
      const ok = u > 2.35;
      wait.scale.setScalar(ok ? 0 : 1 + Math.sin(u * 6) * 0.06); rim.scale.setScalar(1 + ((u * 1.2) % 1) * 0.12); hand.rotation.z = -u * 2;
      yes.scale.setScalar(ok ? pop(u, 2.35) * (1 - span(u, 3.5, 0.4)) : 0);
      trail.forEach((d, i) => {
        const age = (i / trail.length + t * 1.5) % 1, p = flight(u - age * 0.6), high = p.y + 0.1 - age * 0.5;
        d.parent!.position.set(p.x + Math.sin(i * 2.4) * (0.1 + age * 0.22), high, 0.18 + Math.cos(i * 3.1) * 0.18);
        d.scale.setScalar(u > 3.3 && p.y > 0.12 && high > 0.02 ? (1 - age) * (0.55 + (i % 4) * 0.18) : 0);
      });
      puffs.forEach((p, i) => { const k2 = clamp((u - 3.0 - i * 0.04) / 0.8); p.o.scale.setScalar(k2 > 0 && k2 < 1 ? 0.4 + k2 : 0); p.m.opacity = (1 - k2) * 0.75; });
      const go = clamp((u - 8.4) / 0.9);
      sent.position.set(lerp(1.17, 1.9, go), lerp(1.6, 2.95, ease(go)), lerp(0.6, -0.4, go));
      away.rotation.z = go * 0.9; away.scale.setScalar(u >= 8.4 ? 1 - go : 0);
    };
  },
  /* Converse: replies arrive, he listens, and each is sorted by intent */
  converse: ({ part }) => {
    const kinds = [C.ivory, C.orange, C.ivory], tint = [C.orange, C.teal, C.grey];
    const starts: V3[] = [[-1.42, 1.86, 0.05], [1.42, 1.9, 0], [-1.52, 1.1, 0.25]];
    const bins: V3[] = [[1.1, 0, 0.66], [1.6, 0, 0.38], [1.98, 0, -0.14]];
    const trays = bins.map((p, i) => { const o = part(p); add(o, rod(0.23, 0.19, 0.22, tint[i]), [0, 0.11, 0]); add(o, ring(0.23, 0.022, C.page), [0, 0.225, 0], [-Math.PI / 2, 0, 0]); return o.children; });
    const replies = starts.map((p, i) => { const o = part(p), b = bubble(kinds[i], p[0] < 0 ? 1 : -1); add(o, b.g); return { o, b, p }; });
    return (u, w, t) => {
      replies.forEach((r, i) => {
        const at = 0.25 + i * 2.2, go = span(u, at + 1.55, 0.6), to = bins[i];
        r.b.g.scale.setScalar(pop(u, at, 0.45) * (1 - go * 0.86)); r.b.g.visible = go < 0.97;
        r.o.position.set(lerp(r.p[0], to[0], go), lerp(r.p[1], to[1] + 0.2, go) + Math.sin(Math.PI * go) * (r.p[0] < 0 ? 1.35 : 0.2) + Math.sin(t * 2.4 + i) * 0.03 * (1 - go), lerp(r.p[2], to[2], go));
        r.b.dots.forEach((d, n) => { d.position.y = Math.max(0, Math.sin(t * 9 - n * 1.1)) * 0.075; });
        const bump = clamp((u - at - 2.1) / 0.4);
        trays[i].forEach((c) => c.scale.setScalar(1 + (bump > 0 && bump < 1 ? Math.sin(bump * Math.PI) * 0.28 : 0)));
      });
    };
  },
  /* the server promise: a shield, a lock, and a ring around what is yours */
  guard: ({ part }) => {
    const shield = part([-1.12, 0.98, 0.7], true); shield.rotation.y = 0.2;
    const s = new THREE.Shape(); s.moveTo(-0.3, 0.32); s.lineTo(0.3, 0.32); s.lineTo(0.29, 0.02); s.quadraticCurveTo(0.24, -0.26, 0, -0.4); s.quadraticCurveTo(-0.24, -0.26, -0.29, 0.02); s.closePath();
    add(shield, extrude(s, 0.08, C.orange)); const inner = add(shield, extrude(s, 0.03, C.ivory), [0, 0, 0.055]); inner.scale.set(0.74, 0.74, 1);
    add(shield, box(0.17, 0.14, 0.05, C.graphite), [0, -0.05, 0.11]); const hoop = add(shield, ring(0.058, 0.02, C.graphite, Math.PI), [0, 0.04, 0.11]);
    const fence = part([0, 0.03, 0]);
    const posts = Array.from({ length: 22 }, () => add(fence, ball(0.038, C.orange)));
    const rail = add(fence, ring(1, 0.007, glow('#FF6112', 0.45)), [0, 0.02, 0], [-Math.PI / 2, 0, 0]); rail.scale.set(1.62, 0.85, 1);
    return (u, w, t) => {
      shield.scale.setScalar(holding(w, 'guard'));
      hoop.position.y = lerp(0.12, 0.025, span(u, 0.9, 0.3));
      rail.visible = u > 1.2;
      posts.forEach((p, i) => { const a = (i / posts.length) * Math.PI * 2 + t * 0.45; p.position.set(Math.cos(a) * 1.62, 0.03 + Math.max(0, Math.sin(t * 3 + i * 0.57)) * 0.05, Math.sin(a) * 0.85); p.scale.setScalar(pop(u, 0.2 + i * 0.05)); });
    };
  },
  /* one person at a time: a row of people, and one light that visits each of them in turn */
  single: ({ part }) => {
    const homes: V3[] = [[-1.86, 0, 0.1], [-1.22, 0, 0.34], [1.2, 0, 0.42], [1.66, 0, 0.08], [2.02, 0, -0.36]];
    const people = homes.map((h) => { const o = part(h), who = person(C.grey); add(o, who.g); return { who, o }; });
    const light = part([0, 0, 0]);
    const beam = add(light, mesh(new THREE.ConeGeometry(0.34, 1.35, 32, 1, true), glow('#FF8A3D', 0.22)), [0, 0.72, 0]);
    (beam.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide;
    add(light, ring(0.31, 0.022, C.orange), [0, 0.03, 0], [-Math.PI / 2, 0, 0]);
    const card = part([0, 0, 0]); add(card, box(0.5, 0.3, 0.05, C.ivory, 0.025)); add(card, ball(0.05, C.orange), [-0.15, 0.03, 0.03]); add(card, box(0.2, 0.034, 0.012, C.graphite), [0.07, 0.05, 0.032]); add(card, box(0.26, 0.03, 0.012, C.grey), [0.07, -0.04, 0.032]);
    const done = homes.map((h) => { const o = part([h[0], 0.62, h[2]]); add(o, badge(0.1)); return o.children[0]; });
    return (u, _w, t) => {
      const turn = Math.max(0, Math.min(4, Math.floor((u - 0.5) / 1.1))), into = clamp((u - 0.5 - turn * 1.1) / 0.4);
      const from = homes[Math.max(0, turn - 1)], to = homes[turn];
      light.position.set(lerp(from[0], to[0], ease(into)), 0, lerp(from[2], to[2], ease(into)));
      light.scale.setScalar(u > 0.45 ? pop(u, 0.45) : 0);
      people.forEach((p, i) => {
        const lit = u > 0.7 && i === turn && u < 6, seen = u > 1.35 + i * 1.1;
        p.who.g.scale.setScalar(pop(u, 0.05 + i * 0.07) * (lit ? 1.4 : 1)); p.who.paint(lit || seen ? C.orange : C.grey);
        p.who.g.position.y = lit ? Math.abs(Math.sin(t * 6)) * 0.09 : 0;
        done[i].scale.setScalar(seen && !lit ? pop(u, 1.35 + i * 1.1) : 0);
      });
      card.position.set(light.position.x * 0.94, 1.55 + Math.sin(t * 3) * 0.04, light.position.z);
      card.scale.setScalar(u > 0.8 && u < 6 ? back(into) : 0);
    };
  },
  /* the playbook: loose pages gather into one book */
  playbook: ({ part }) => {
    const loose: V3[] = [[-1.9, 2.1, -0.2], [-1.2, 2.55, 0], [1.5, 2.2, -0.1], [1.9, 1.2, 0.2], [-1.95, 0.45, 0.4]];
    const home: V3 = [-1.48, 1.02, 0.35];
    const pages = loose.map((p) => { const o = part(p), g = add(o, group()); add(g, box(0.4, 0.5, 0.025, C.page, 0.012)); add(g, box(0.24, 0.05, 0.01, C.orange), [-0.03, 0.12, 0.018]); add(g, box(0.28, 0.026, 0.01, C.grey), [-0.01, 0.02, 0.018]); add(g, box(0.2, 0.026, 0.01, C.grey), [-0.05, -0.07, 0.018]); return { o, g, p }; });
    const book = part(home); book.rotation.y = 0.38;
    add(book, box(0.52, 0.62, 0.035, C.graphite), [0, 0, -0.07]); add(book, box(0.48, 0.58, 0.09, C.ivory), [0.012, 0, 0]);
    const hinge = add(book, group(), [-0.26, 0, 0.06]); add(hinge, box(0.52, 0.62, 0.035, C.graphite), [0.26, 0, 0]); add(hinge, box(0.2, 0.08, 0.012, C.orange), [0.26, 0.1, 0.025]);
    return (u, w, t) => {
      pages.forEach((q, i) => {
        const go = span(u, 0.7 + i * 0.55, 0.75);
        q.g.scale.setScalar(pop(u, 0.05 + i * 0.1) * (1 - go * 0.25)); q.g.visible = go < 0.99;
        q.o.position.set(lerp(q.p[0], home[0], go), lerp(q.p[1], home[1], go) + Math.sin(Math.PI * go) * 0.3 + Math.sin(t * 2 + i * 1.7) * 0.05 * (1 - go), lerp(q.p[2], home[2] + 0.02, go));
        q.g.rotation.set(0, go * 0.38, (1 - go) * (i - 2) * 0.22);
      });
      hinge.rotation.y = -2.5 * (1 - span(u, 4.2, 0.6));
      /* once bound, the finished book lifts and turns to be seen */
      const shown = span(u, 4.9, 0.7);
      book.position.set(home[0] + shown * 0.12, home[1] + shown * 0.3 + Math.sin(t * 2.4) * 0.03 * shown, home[2] + shown * 0.2); book.scale.multiplyScalar(1 + shown * 0.25); book.rotation.y = 0.38 - shown * 0.3;
      book.children.forEach((c) => c.updateMatrix());
    };
  },
  /* ── signs of a feeling: eyes alone are easy to misread, so each one gets something to see ── */
  alarm: ({ part }) => {
    const mark = part([0.86, 2.3, 0.2]); add(mark, box(0.13, 0.36, 0.1, C.orange, 0.06), [0, 0.1, 0]); add(mark, ball(0.075, C.orange), [0, -0.21, 0]);
    const drops = [-1, 1].map((side) => { const o = part([0, 0, 0]); const m = glow('#8FD0DA', 0.95); add(o, ball(0.065, m)); add(o, mesh(new THREE.ConeGeometry(0.055, 0.13, 16), m), [0, 0.085, 0]); return { o, side }; });
    return (u, _w, t) => {
      mark.scale.setScalar(pop(u, 0.05, 0.3)); mark.rotation.z = -0.18 + Math.sin(t * 30) * 0.05;
      drops.forEach((d, i) => { const k = (u * 1.15 + i * 0.5) % 1; d.o.position.set(d.side * (0.66 + k * 0.38), 1.72 + Math.sin(k * Math.PI) * 0.28 - k * 0.36, 0.45); d.o.rotation.z = -d.side * (0.5 + k); d.o.scale.setScalar(u > 0.15 ? 1 - k * 0.55 : 0); });
    };
  },
  rain: ({ part }) => {
    const cloud = part([0, 2.45, 0.1]);
    ([[-0.3, 0, 0.2], [0, 0.1, 0.28], [0.31, 0, 0.2], [0.05, -0.04, 0.24]] as V3[]).forEach(([x, y, r]) => add(cloud, ball(r, C.grey), [x, y, 0]));
    const drops = Array.from({ length: 9 }, (_, i) => { const o = part([0, 0, 0]); add(o, box(0.035, 0.12, 0.035, glow('#6FB7C4', 0.85), 0.017)); return { o, x: -0.45 + (i % 5) * 0.22 + (i > 4 ? 0.11 : 0), at: (i * 0.37) % 1 }; });
    return (u, _w, t) => {
      cloud.scale.setScalar(pop(u, 0.1, 0.5) * 0.78); cloud.position.x = Math.sin(t * 1.3) * 0.08;
      drops.forEach((d) => { const k = (t * 0.9 + d.at) % 1; d.o.position.set(d.x * 0.85 + cloud.position.x, 2.3 - k * 0.45, 0.42); d.o.scale.setScalar(u > 0.5 ? 1 - k * 0.5 : 0); });
    };
  },
  dots: ({ part }) => {
    const dots = [0, 1, 2].map((i) => { const o = part([0.72 + i * 0.27, 2.12 + i * 0.1, 0.15]); add(o, ball(0.07 + i * 0.012, C.graphite)); return o; });
    return (u) => dots.forEach((d, i) => { const k = (u % 2.4) - i * 0.4; d.scale.setScalar(k > 0 ? pop(k, 0, 0.3) : 0); });
  },
  /* overtime: laptop, a stack of papers that keeps growing, coffee, and a clock running away */
  overtime: ({ part }) => {
    const top = part([0, 0.5, 0.99], true);
    add(top, box(0.8, 0.055, 0.46, C.silver, 0.025)); add(top, box(0.62, 0.012, 0.22, C.graphite), [0, 0.032, -0.06]);
    const lid = add(top, group(), [0, 0.02, 0.22], [0.2, 0, 0]); add(lid, box(0.8, 0.44, 0.035, C.silver, 0.017), [0, 0.22, 0]); add(lid, rod(0.062, 0.062, 0.012, C.orange), [0, 0.23, 0.024], [Math.PI / 2, 0, 0]);
    const stack = part([-1.32, 0.04, 0.35]);
    const sheets = Array.from({ length: 16 }, (_, i) => add(stack, box(0.5, 0.045, 0.38, i % 4 === 3 ? C.orange : C.page, 0.01), [Math.sin(i * 2.1) * 0.035, i * 0.052, 0], [0, Math.sin(i * 1.3) * 0.2, 0]));
    const mug = part([1.3, 0.2, 0.55]); add(mug, rod(0.17, 0.15, 0.34, C.orange)); add(mug, rod(0.145, 0.145, 0.01, C.graphite), [0, 0.172, 0]); add(mug, ring(0.1, 0.028, C.orange), [0.2, 0, 0]);
    const steam = [0, 1, 2].map(() => { const m = glow('#B9AEA2', 0.7); const o = part([0, 0, 0]); add(o, ball(0.06, m)); return { o, m }; });
    const clock = part([1.34, 1.95, 0]); add(clock, rod(0.28, 0.28, 0.07, C.ivory), [0, 0, 0], [Math.PI / 2, 0, 0]); add(clock, ring(0.28, 0.03, C.graphite));
    const hands = [add(clock, group(), [0, 0, 0.055]), add(clock, group(), [0, 0, 0.062])]; add(hands[0], box(0.035, 0.2, 0.02, C.graphite), [0, 0.09, 0]); add(hands[1], box(0.045, 0.13, 0.02, C.orange), [0, 0.055, 0]);
    return (u, w, t) => {
      top.scale.setScalar(holding(w, 'type', 'type-b'));
      sheets.forEach((s, i) => s.scale.setScalar(pop(u, 0.4 + i * 0.5, 0.3)));
      mug.scale.setScalar(pop(u, 0.2));
      steam.forEach((p, i) => { const k = (t * 0.6 + i / 3) % 1; p.o.position.set(1.3 + Math.sin(k * 6 + i) * 0.06, 0.45 + k * 0.5, 0.55); p.o.scale.setScalar(u > 0.4 ? 0.5 + k : 0); p.m.opacity = (1 - k) * 0.7; });
      clock.scale.setScalar(pop(u, 0.3)); hands[0].rotation.z = -u * 7; hands[1].rotation.z = -u * 0.6;
    };
  },
  hearts: ({ part }) => {
    const s = new THREE.Shape(); s.moveTo(0, -0.14); s.bezierCurveTo(-0.24, 0.02, -0.15, 0.2, 0, 0.07); s.bezierCurveTo(0.15, 0.2, 0.24, 0.02, 0, -0.14);
    const hearts = Array.from({ length: 5 }, (_, i) => { const o = part([0, 0, 0]); add(o, extrude(s, 0.07, i % 2 ? C.deep : C.orange)); return { o, side: i % 2 ? 1 : -1, at: i / 5 }; });
    return (u, _w, t) => hearts.forEach((h, i) => { const k = (t * 0.42 + h.at) % 1; h.o.position.set(h.side * (0.72 + Math.sin(t * 2 + i) * 0.14), 1.25 + k * 1.4, 0.3); h.o.rotation.z = Math.sin(t * 3 + i) * 0.25; h.o.scale.setScalar(u > i * 0.14 ? Math.sin(k * Math.PI) * 1.25 : 0); });
  },
  steam: ({ part }) => {
    const puffs = Array.from({ length: 8 }, (_, i) => { const m = glow('#C9BDB0', 0.85); const o = part([0, 0, 0]); add(o, ball(0.12, m)); return { o, m, side: i % 2 ? 1 : -1, at: (i >> 1) / 4 }; });
    return (u, _w, t) => puffs.forEach((p) => { const k = (t * 1.3 + p.at) % 1; p.o.position.set(p.side * (0.66 + k * 0.62), 1.65 + k * 0.45, 0.2); p.o.scale.setScalar(u > 0.1 ? 0.35 + k : 0); p.m.opacity = (1 - k) * 0.85; });
  },
  zzz: ({ part }) => {
    const letters = [0, 1, 2].map(() => { const o = part([0, 0, 0]); add(o, box(0.2, 0.045, 0.04, C.teal), [0, 0.09, 0]); add(o, box(0.045, 0.24, 0.04, C.teal), [0, 0, 0], [0, 0, -0.72]); add(o, box(0.2, 0.045, 0.04, C.teal), [0, -0.09, 0]); return o; });
    return (u, _w, t) => letters.forEach((l, i) => { const k = (t * 0.3 + i / 3) % 1; l.position.set(0.62 + k * 0.75 + Math.sin(k * 8) * 0.07, 1.7 + k * 0.95, 0.2); l.rotation.z = Math.sin(k * 6) * 0.25; l.scale.setScalar(u > 1 ? Math.sin(k * Math.PI) * (0.65 + k) : 0); });
  },
  wonder: ({ part }) => {
    const mark = part([0.88, 2.28, 0.2]); add(mark, ring(0.15, 0.055, C.teal, Math.PI * 1.45), [0, 0.15, 0], [0, 0, -Math.PI * 0.45]); add(mark, box(0.105, 0.13, 0.09, C.teal, 0.045), [0, -0.05, 0]); add(mark, ball(0.07, C.teal), [0, -0.24, 0]);
    return (u, _w, t) => { mark.scale.setScalar(pop(u, 0.1, 0.35)); mark.rotation.z = -0.2 + Math.sin(t * 3) * 0.1; };
  },
  sparkle: ({ part }) => {
    const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 0.045 : 0.17; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(r, 0); }
    const spots: V3[] = [[-1.0, 2.0, 0.2], [0.98, 2.22, 0.1], [-1.14, 1.05, 0.35], [1.16, 1.28, 0.3], [-0.55, 2.52, 0]];
    const stars = spots.map((p, i) => { const o = part(p); add(o, extrude(s, 0.05, i % 2 ? C.tan : C.orange)); return o; });
    return (u, _w, t) => stars.forEach((o, i) => { o.scale.setScalar(u > 0.08 + i * 0.1 ? 0.35 + Math.abs(Math.sin(t * 5 + i * 1.8)) * 0.8 : 0); o.rotation.z = t * 1.5 + i; });
  },
  confetti: ({ part }) => {
    const tints = [C.orange, C.teal, C.ivory, C.deep, C.tan];
    /* a scatter that looks random but is the same every time */
    const dice = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
    const bits = Array.from({ length: 34 }, (_, i) => { const o = part([0, 0, 0]); add(o, box(0.085, 0.045, 0.012, tints[i % 5])); return { o, x: dice(i + 1) * 4 - 2, z: dice(i + 41) * 1.2 - 0.8, v: 0.45 + dice(i + 83) * 0.5, from: dice(i + 127) }; });
    return (_u, _w, t) => bits.forEach((b, i) => {
      const fall = (t * b.v * 0.55 + b.from) % 1;
      b.o.position.set(b.x + Math.sin(t * 2 + i) * 0.1, 2.5 - fall * 2.45, b.z - 0.2); b.o.rotation.set(t * 4 + i, t * 3 + i * 2, i);
      b.o.scale.setScalar(Math.sin(Math.min(1, fall * 1.15) * Math.PI) > 0.1 ? 1 : 0.2);
    });
  },
};

export function makeProps() {
  const held = group(), stage = group();
  const sets = (Object.keys(SETS) as PropSet[]).map((name) => {
    const parts: Part[] = [];
    const draw = SETS[name]({ part: (at, isHeld = false) => { const g = add(isHeld ? held : stage, group(), at); g.visible = false; parts.push({ g, held: isHeld }); return g; } });
    return { name, parts, draw, k: 0, u: 0 };
  });
  /* `set` is the scene being played (or none); each set grows in and shrinks away on its own */
  function update(set: PropSet | null, u: number, w: Weights, t: number, dt: number, still: boolean, cut = false) {
    for (const s of sets) {
      const on = s.name === set;
      s.k = cut ? 0 : still ? (on ? 1 : 0) : clamp(s.k + (on ? dt / 0.32 : -dt / 0.2));
      if (on) s.u = u;
      const seen = s.k > 0.001, size = back(s.k);
      for (const p of s.parts) p.g.visible = seen;
      if (!seen) continue;
      for (const p of s.parts) p.g.scale.setScalar(1);
      s.draw(s.u, w, t);
      for (const p of s.parts) p.g.scale.multiplyScalar(size);
    }
  }
  /* every set made visible for one moment, so the graphics card can prepare them all up front */
  const reveal = (on: boolean) => { for (const s of sets) for (const p of s.parts) p.g.visible = on; };
  return { held, stage, update, reveal };
}
