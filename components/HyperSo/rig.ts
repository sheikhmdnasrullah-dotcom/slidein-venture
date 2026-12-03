/* The one robot's body: moves smoothly between the official poses and emotions exported from the
   master file (pip_studio.py --web). Limbs carry one morph target per pose, each eye one per
   emotion, and the cap is its own part; shapes are never changed. */
import * as THREE from 'three';
import DATA from './poses.json';
import { makeCostume } from './costume';
import { flight, makeProps } from './props';
import type { Mood, Move, Pose, PropSet } from './acts';

type Info = { look: number[]; expr: string; lift: number; lean: number; prop: boolean };
const INFO = DATA.poses as Record<Pose, Info>;
const CAP = DATA.emotions as unknown as Record<Mood, [number, number]>;
const NAMES = Object.keys(INFO) as Pose[];
const MOODS = Object.keys(CAP) as Mood[];
const LIMBS = ['arm_R', 'arm_L', 'leg_R', 'leg_L'] as const;
const RAD = Math.PI / 180;

export type Frame = { pose: Pose; mood: Mood; move: Move; prop: PropSet | null; clock: number; age: number; t: number; dt: number; still: boolean;
  /* where the visitor's pointer is seen from him (-1 to 1), and how much he is paying attention to it */
  pointer: { x: number; y: number; k: number }; air: boolean; fly: number; roll: number; speed: number };

const meshesOf = (o: THREE.Object3D | undefined) => {
  const out: THREE.Mesh[] = [];
  o?.traverse((c) => { if ((c as THREE.Mesh).isMesh) { out.push(c as THREE.Mesh); c.frustumCulled = false; } });
  return out;
};
const morph = (meshes: THREE.Mesh[], weights: Record<string, number>) => {
  for (const m of meshes) for (const n in weights) { const i = m.morphTargetDictionary?.[n]; if (i !== undefined) m.morphTargetInfluences![i] = weights[n]; }
};

/* what a movement adds on top of the pose: offsets for the whole body, and a second pose to swing towards */
function movement(move: Move, a: number, t: number, clock: number) {
  const o = { x: 0, y: 0, rx: 0, ry: 0, rz: 0, sq: 0, mix: null as Pose | null, k: 0 };
  const fade = Math.max(0, 1 - a / 1.6);
  switch (move) {
    case 'nod': o.rx = Math.sin(a * 10) * 0.13 * fade; break;
    case 'shake': o.ry = Math.sin(a * 12) * 0.28 * fade; break;
    case 'bounce': { const s = Math.sin(a * 7.5); o.y = Math.abs(s) * 0.15; o.sq = (0.35 - Math.abs(s)) * 0.09; break; }
    case 'sway': o.rz = Math.sin(a * 2.4) * 0.07; o.x = -Math.sin(a * 2.4) * 0.05; break;
    case 'scan': o.ry = Math.sin(a * 1.7) * 0.5; o.rx = Math.sin(a * 3.4) * 0.04; break;
    case 'tilt': o.rz = Math.sin(a * 1.5) * 0.12; break;
    case 'dance': { const s = Math.sin(a * 8); o.rz = s * 0.17; o.x = -s * 0.08; o.y = Math.abs(s) * 0.09; o.mix = 'cheer'; o.k = 0.5 + 0.5 * s; break; }
    case 'pop': { const k = Math.min(1, a / 0.45); o.y = Math.sin(k * Math.PI) * 0.26; o.sq = k < 1 ? -Math.sin(k * Math.PI) * 0.07 : Math.max(0, 0.7 - a) * 0.2; break; }
    case 'spin': { const k = Math.min(1, a / 0.8); o.ry = (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2) * Math.PI * 2; o.y = Math.sin(k * Math.PI) * 0.22; break; }
    case 'dizzy': o.rz = Math.sin(a * 7) * 0.2 * (1 - a / 3); o.rx = Math.cos(a * 7) * 0.12 * (1 - a / 3); break;
    case 'swing': o.rz = Math.sin(t * 1.8) * 0.045; o.mix = 'run'; o.k = 0.07 + 0.07 * Math.sin(t * 3.6); break;
    case 'walk': { const s = Math.sin(a * 9); o.y = Math.abs(s) * 0.07; o.rz = s * 0.06; o.mix = 'stand'; o.k = 0.5 - 0.5 * s; break; }
    case 'wave': o.rz = Math.sin(a * 8) * 0.025; o.mix = 'stop-and-ask'; o.k = 0.5 + 0.5 * Math.sin(a * 8.5); break;
    case 'clap': o.y = Math.abs(Math.sin(a * 9)) * 0.04; o.mix = 'oh'; o.k = 0.3 * Math.abs(Math.sin(a * 9)); break;
    case 'tune': o.mix = 'tune-b'; o.k = 0.5 - 0.5 * Math.cos(a * 4.4); o.ry = 0.16 + Math.sin(a * 2.2) * 0.07; break;
    case 'scope': o.ry = Math.sin(a * 1.5) * 0.3; o.rz = Math.sin(a * 3) * 0.025; break;
    case 'type': o.mix = 'type-b'; o.k = 0.5 + 0.5 * Math.sin(a * 17); o.ry = -0.3 + Math.sin(a * 0.9) * 0.05; o.y = Math.abs(Math.sin(a * 8.5)) * 0.012; break;
    case 'write': o.mix = 'write-b'; o.k = 0.5 - 0.5 * Math.cos(a * 6.5); o.rz = Math.sin(a * 3.2) * 0.025; break;
    case 'pick': o.ry = -0.06; o.y = Math.sin(Math.min(1, a / 0.3) * Math.PI) * 0.05; break;
    case 'fly': { const p = flight(clock); o.x = p.x; o.y = p.y; o.rz = p.rz; o.ry = p.ry; o.rx = Math.sin(t * 7) * 0.025; break; }
    /* two quick hops in time with "ha ha" */
    case 'laugh': { const hop = (from: number, len: number) => (a > from && a < from + len ? Math.sin(((a - from) / len) * Math.PI) : 0); const h = hop(0.03, 0.3) + hop(0.4, 0.42) * 1.35; o.y = h * 0.17; o.sq = -h * 0.055 + (a < 0.95 && h === 0 ? 0.03 : 0); o.rz = Math.sin(a * 26) * 0.05 * Math.max(0, 1 - a); o.rx = -h * 0.09; break; }
    /* jumps back, then shakes */
    case 'recoil': { const k = Math.min(1, a / 0.45); o.y = Math.sin(k * Math.PI) * 0.3; o.rx = -0.2 * Math.sin(k * Math.PI * 0.8); o.sq = -Math.sin(k * Math.PI) * 0.08; break; }
    case 'tremble': o.x = Math.sin(t * 52) * 0.018; o.rz = Math.sin(t * 43) * 0.025; o.sq = -0.035 + Math.sin(t * 31) * 0.008; break;
    /* a long breath in, and a longer one out that sinks him */
    case 'sigh': { const k = (a % 2.4) / 2.4; const s = k < 0.35 ? Math.sin((k / 0.35) * Math.PI / 2) : Math.cos(((k - 0.35) / 0.65) * Math.PI / 2); o.sq = s * 0.045 - 0.015; o.rx = 0.07 - s * 0.09; break; }
    case 'stomp': { const s = Math.abs(Math.sin(a * 11)); o.y = s * 0.1 * fade; o.sq = (0.4 - s) * 0.08 * fade; o.rz = Math.sin(a * 22) * 0.03; break; }
    case 'melt': o.rz = Math.sin(a * 3) * 0.14; o.x = -Math.sin(a * 3) * 0.07; o.sq = Math.sin(a * 6) * 0.025; break;
    case 'doze': o.rz = Math.sin(t * 0.9) * 0.07; o.rx = 0.04 + Math.sin(t * 1.8) * 0.03; o.sq = Math.sin(t * 1.8) * 0.02; break;
  }
  return o;
}

/* how far the shell comes forward at a point on his face (the egg of pip_core.py) */
const bulge = (x: number, y: number) => 0.558 * Math.sqrt(Math.max(0, 1 - (x / 0.62) ** 2 - ((y - 0.98) / 0.73) ** 2));

export function makeRig(scene: THREE.Group) {
  /* the face glass is kept soft, so a reflection never sits over his eyes */
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (m?.name?.toUpperCase().startsWith('#0F0C0A')) { m.roughness = 0.36; m.metalness = 1; m.color.set('#1E1815'); /* deep glass with one soft glint */ }
  });
  const get = (n: string) => scene.getObjectByName(n);
  const limbs = LIMBS.flatMap((n) => meshesOf(get(n)));
  const eyes = ['eye_R', 'eye_L'].map((n) => get(n)!);
  const lids = eyes.flatMap((e) => meshesOf(e));
  const homes = eyes.map((e) => e.position.clone());
  const cap = get('cap')!;
  const capHome = cap.position.clone();
  const carried = NAMES.filter((n) => INFO[n].prop).map((n) => ({ n, o: get(`prop_${n.replace(/-/g, '_')}`) }));
  const w = Object.fromEntries(NAMES.map((n) => [n, n === 'stand' ? 1 : 0])) as Record<Pose, number>;
  const face = Object.fromEntries(MOODS.map((n) => [n, n === 'neutral' ? 1 : 0])) as Record<Mood, number>;
  const look = { x: 0, y: 0 };
  const body = { yaw: 0, tilt: 0, pitch: 0 };
  /* the cap is on a loose spring, so it pops and settles after each change of mood */
  const lid = { a: 0, va: 0, y: 0, vy: 0 };
  let flinch = 0;
  let blinkAt = 2.4, glanceAt = 3, glance = { x: 0, y: 0 };
  const props = makeProps();
  const costume = makeCostume(scene);
  /* a soft shadow on the ground that shrinks as he leaves it */
  const paint = document.createElement('canvas'); paint.width = paint.height = 128;
  const ink = paint.getContext('2d')!, fade = ink.createRadialGradient(64, 64, 4, 64, 64, 62);
  fade.addColorStop(0, 'rgba(96,40,6,0.42)'); fade.addColorStop(1, 'rgba(96,40,6,0)');
  ink.fillStyle = fade; ink.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(paint), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.004; shadow.renderOrder = -1;

  function update(group: THREE.Group, f: Frame) {
    const { t, dt, still } = f;
    const snap = still ? 1 : 1 - Math.exp(-dt * (f.air ? 15 : 11));
    const mv = movement(still || f.air ? 'none' : f.move, f.age, t, f.clock);

    /* body pose */
    const goal = Object.fromEntries(NAMES.map((n) => [n, 0])) as Record<Pose, number>;
    goal[f.pose] = 1;
    if (mv.mix) { goal[f.pose] = 1 - mv.k; goal[mv.mix] += mv.k; }
    const follow = mv.mix ? 1 - Math.exp(-dt * 30) : snap;
    for (const n of NAMES) w[n] += (goal[n] - w[n]) * (still ? 1 : follow);
    morph(limbs, w);

    let lift = 0, lean = 0, lx = 0, ly = 0;
    for (const n of NAMES) { lift += w[n] * INFO[n].lift; lean += w[n] * INFO[n].lean; lx += w[n] * INFO[n].look[0]; ly += w[n] * INFO[n].look[1]; }

    /* face: the mood, with blinks over the open-eyed ones */
    const faceSnap = still ? 1 : 1 - Math.exp(-dt * 16);
    for (const n of MOODS) face[n] += ((n === f.mood ? 1 : 0) - face[n]) * faceSnap;
    let blink = 0;
    const open = !['happy', 'excited', 'proud', 'sleepy', 'love', 'scared'].includes(f.mood);
    if (!still && open) {
      if (t > blinkAt + 0.16) blinkAt = t + (Math.random() < 0.2 ? 0.12 : 1.8 + Math.random() * 3.2);
      if (t > blinkAt) blink = Math.sin(((t - blinkAt) / 0.16) * Math.PI);
    }
    const shown = {} as Record<string, number>;
    for (const n of MOODS) shown[n] = face[n] * (1 - blink);
    shown.blink = face.blink * (1 - blink) + blink;
    morph(lids, shown);

    /* gaze: the pose's own, or the visitor's pointer, with little glances of its own */
    const free = lx === 0 && ly === 0 ? true : Math.abs(lx) + Math.abs(ly) < 0.3;
    if (!still && t > glanceAt) { glanceAt = t + 1.4 + Math.random() * 2.6; glance = Math.random() < 0.45 ? { x: Math.random() * 1.4 - 0.7, y: Math.random() * 0.8 - 0.4 } : { x: 0, y: 0 }; }
    const reading = f.move === 'type' ? Math.sin(t * 5.5) * 0.45 : 0;
    /* what he would look at by himself, then pulled to the pointer whenever the visitor is moving it */
    const ownX = free ? glance.x * 0.5 : lx + reading, ownY = free ? glance.y * 0.5 : ly;
    const pull = f.pointer.k * (free ? 1 : 0.85);
    const ex = ownX + (f.pointer.x - ownX) * pull, ey = ownY + (-f.pointer.y - ownY) * pull;
    const quick = still ? 1 : 1 - Math.exp(-dt * 18);
    look.x += ((still ? lx : ex) - look.x) * quick; look.y += ((still ? ly : ey) - look.y) * quick;
    eyes.forEach((e, i) => {
      const x = homes[i].x + look.x * 0.062, y = homes[i].y + look.y * 0.052;
      /* the face is curved: the eyes slide over it, never into it */
      e.position.set(x, y, homes[i].z + bulge(x, y) - bulge(homes[i].x, homes[i].y));
    });

    /* cap */
    const [tilt, up] = CAP[f.mood];
    if (still) { lid.a = tilt; lid.y = up; }
    else {
      lid.va += ((tilt - lid.a) * 150 - lid.va * 11) * dt; lid.a += lid.va * dt;
      lid.vy += ((up - lid.y) * 190 - lid.vy * 12 + (f.air ? 1.6 : 0)) * dt; lid.y = Math.max(-0.05, Math.min(0.2, lid.y + lid.vy * dt));
    }
    cap.position.set(capHome.x, capHome.y + lid.y - Math.abs(lid.a) * 0.0009, capHome.z);
    cap.rotation.z = -lid.a * RAD;

    for (const p of carried) if (p.o) { p.o.visible = w[p.n] > 0.5; const s = Math.min(1, Math.max(0, (w[p.n] - 0.5) * 2)); p.o.scale.setScalar(0.85 + 0.15 * s); p.o.position.y = (1 - s) * 0.2; }

    /* whole body */
    const heed = 0.35 + 0.65 * f.pointer.k;
    const turnTo = still || f.fly > 0.5 ? 0 : f.pointer.x * heed * (f.prop ? 0.18 : free ? 0.62 : 0.34);
    body.yaw += (turnTo - body.yaw) * snap;
    body.tilt += ((still ? 0 : f.pointer.x * heed * 0.05) - body.tilt) * snap;
    body.pitch += ((still ? 0 : f.pointer.y * heed * (f.prop ? 0.1 : 0.2)) - body.pitch) * snap;
    const breath = still ? 0 : Math.sin(t * 2.6) * 0.012 + mv.sq;
    /* frightened, he edges away from where the pointer is */
    flinch += (((f.move === 'recoil' || f.mood === 'scared') && !still ? -Math.sign(f.pointer.x || 1) * 0.2 : 0) - flinch) * snap;
    group.position.set(mv.x + flinch, lift + mv.y, 0);
    group.rotation.set(lean + body.pitch + mv.rx, body.yaw + mv.ry, body.tilt + mv.rz);
    group.scale.set(1 + (breath < 0 ? -breath : -breath * 0.8), 1 + breath, 1 + (breath < 0 ? -breath : -breath * 0.8));
    if (f.fly > 0.001) {
      /* in flight he turns about his middle, so his head leads the way */
      const k = f.fly, a = f.roll * k, stretch = 1 + Math.min(0.1, f.speed / 40000) * k;
      group.rotation.set(group.rotation.x * (1 - k), group.rotation.y * (1 - k) + Math.sign(-f.roll) * 0.32 * k, group.rotation.z * (1 - k) + a);
      group.position.x = group.position.x * (1 - k) + Math.sin(a);
      group.position.y = group.position.y * (1 - k) + 1 - Math.cos(a);
      group.scale.set(group.scale.x / Math.sqrt(stretch), group.scale.y * stretch, group.scale.z);
    }
    costume.update(f.fly, f.roll * f.fly, f.speed, t, dt);

    props.update(f.air ? null : f.prop, f.clock, w, still ? 0 : t, dt, still, f.fly > 0.3);
    const high = Math.max(0, group.position.y);
    shadow.position.x = group.position.x;
    shadow.scale.setScalar(Math.max(0.35, 1 - high * 0.7));
    shadow.visible = !f.air && f.fly < 0.1 && w.sit < 0.5;
    (shadow.material as THREE.MeshBasicMaterial).opacity = Math.max(0.25, 1 - high * 1.1);
  }
  const held = new THREE.Group(); held.add(props.held, costume.held);
  const stage = new THREE.Group(); stage.add(props.stage, costume.stage);
  /* build every shader before it is first needed, so taking off never stutters */
  function warm(gl: THREE.WebGLRenderer, world: THREE.Scene, camera: THREE.Camera) {
    props.reveal(true); costume.update(1, 0, 2000, 0, 0.016);
    gl.compileAsync(world, camera).catch(() => {});
    props.reveal(false); costume.update(0, 0, 0, 0, 0.016);
  }
  return { update, warm, held, stage, shadow };
}
