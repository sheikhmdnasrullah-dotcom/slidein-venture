'use client';

/**
 * THE ONE HYPERSO. A single live robot for the whole product section. He lives in the page
 * itself: while you scroll he stays exactly on his spot, and when your attention moves to the next
 * one he crouches, leaps across (spinning on long jumps), lands and plays that spot's scene.
 * Scroll fast and he pulls on a black leather cape and flies with you, then drops onto the next
 * spot. His eyes and body follow the pointer. He has feelings about what the visitor does: scared
 * by a rushing pointer, melted by gentle strokes, shy under a long look, sad when they leave and
 * relieved when they return; left alone he gets bored, goes into overtime, then dozes off.
 * Reduced motion: he simply appears, still.
 */
import { Component, Suspense, useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import '@/app/styles/hyperso.css';
import { makeRig } from './rig';
import { makeDirector, stillOf } from './director';
import { makeSenses } from './senses';
import type { Act, Beat, Feeling } from './acts';

const MODEL = '/hyperso/hyperso-web.glb';
const BOX = 420;      /* size reference: 420px of "box" shows 3.2 units of him; spots scale it down */
const UNIT = BOX / 3.2;
/* the canvas is wider and taller than him, so props and flight have room */
const VIEW = { w: 4.8, h: 4, y: 1.35, dist: 13, rise: 1.7 };
const CW = VIEW.w * UNIT, CH = VIEW.h * UNIT;
const FOV = (2 * Math.atan(VIEW.h / 2 / VIEW.dist) * 180) / Math.PI;
const aim = (camera: THREE.Camera) => { camera.position.set(0, VIEW.y + VIEW.rise, VIEW.dist); camera.lookAt(0, VIEW.y, 0); camera.updateMatrixWorld(); };
/* where the ground under his feet lands inside the canvas */
const FEET_PX = (() => { const c = new THREE.PerspectiveCamera(FOV, CW / CH, 0.1, 60); aim(c); return ((1 - new THREE.Vector3(0, 0, 0).project(c).y) / 2) * CH; })();
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const travel = gsap.parseEase('power2.inOut');
const whirl = gsap.parseEase('power3.inOut');
/* page pixels a second: past TAKE_OFF he pulls on the cape and flies with you, under LAND he drops in */
const TAKE_OFF = 1700, LAND = 750;

type Place = { x: number; y: number; size: number };
/* what GSAP animates during a hop: flight 0 to 1, and his squash and stretch */
type Leap = { k: number; sx: number; sy: number };
type Journey = {
  spot: HTMLElement | null; act: string; path: string; at: Place; from: Place; leap: Leap; tl: gsap.core.Timeline | null; spin: number;
  arrived: number; scroll: number; vel: number;
  /* flight: x and y are screen coordinates; wear is how far the outfit is on */
  fly: { on: boolean; x: number; y: number; calm: number; side: number; roll: number; wear: number; landing: boolean };
};

/* a quick crouch, spring, fly, land, wobble back into shape. Mid-air changes of plan skip the crouch. */
function leapTimeline(m: Leap, flight: number, midair: boolean, onLand: () => void) {
  const tl = gsap.timeline().set(m, { k: 0 });
  if (!midair) tl.to(m, { sx: 1.11, sy: 0.85, duration: 0.07, ease: 'power2.out' });
  return tl
    .to(m, { sx: 0.93, sy: 1.12, duration: 0.08, ease: 'power2.out' })
    .to(m, { k: 1, duration: flight, ease: 'none' }, '<')
    .to(m, { sx: 1, sy: 1, duration: flight * 0.55, ease: 'sine.inOut' }, '<0.08')
    .to(m, { sx: 1.18, sy: 0.8, duration: 0.055, ease: 'power1.out' })
    .call(onLand)
    .to(m, { sx: 1, sy: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)' });
}

function placeOf(spot: HTMLElement): Place {
  const r = spot.getBoundingClientRect();
  const size = Math.min(r.width * 1.22, BOX * 1.3);
  const vw = document.documentElement.clientWidth;
  /* a scene with props needs more room at the sides than he does alone */
  const half = Math.min(size * (spot.dataset.hs === 'hello' ? 0.4 : 0.62), vw / 2);
  return { x: clamp(r.left + r.width / 2 + window.scrollX, half, vw - half), y: r.bottom + window.scrollY, size };
}

/* the spot nearest the reading line; the current one is kept until another is clearly nearer */
function nearest(current: HTMLElement | null) {
  const line = window.innerHeight * 0.56;
  let best: HTMLElement | null = null, score = Infinity;
  for (const s of document.querySelectorAll<HTMLElement>('[data-hs]')) {
    const r = s.getBoundingClientRect();
    if (!r.width) continue;
    const d = Math.abs(r.top + r.height / 2 - line) - (s === current ? 90 : 0);
    if (d < score) { score = d; best = s; }
  }
  return best;
}

function Robot({ box, still, path, onReady }: { box: RefObject<HTMLDivElement | null>; still: boolean; path: string; onReady: () => void }) {
  const { scene } = useGLTF(MODEL, false, false);
  const group = useRef<THREE.Group>(null);
  const [rig] = useState(() => makeRig(scene as unknown as THREE.Group));
  /* x, y: where the pointer is seen from him; px, py: on screen; v: its speed; k: attention */
  const pointer = useRef({ x: 0, y: 0, k: 0, px: -1, py: -1, vx: 0, vy: 0, at: 0, was: 0, mouse: true, inWindow: true });
  const [sense] = useState(makeSenses);
  const [director] = useState(makeDirector);
  const clock = useRef(0);
  const j = useRef<Journey>({ spot: null, act: '', path: '', at: { x: 0, y: 0, size: 200 }, from: { x: 0, y: 0, size: 200 }, leap: { k: 1, sx: 1, sy: 1 }, tl: null, spin: 0, arrived: 0, scroll: -1, vel: 0,
    fly: { on: false, x: 0, y: 0, calm: 0, side: 1, roll: 0, wear: 0, landing: false } });
  const sharp = useRef(0);
  const greeted = useRef(false);

  const { gl, camera, scene: world } = useThree();
  useEffect(() => {
    /* a frame later, when the lights and the studio reflection are in place */
    const id = requestAnimationFrame(() => rig.warm(gl, world, camera));
    return () => cancelAnimationFrame(id);
  }, [rig, gl, world, camera]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const p = pointer.current, now = performance.now(), gap = (now - p.was) / 1000;
      if (p.px >= 0 && gap > 0.004 && gap < 0.2) { const k = Math.min(1, gap * 25); p.vx += ((e.clientX - p.px) / gap - p.vx) * k; p.vy += ((e.clientY - p.py) / gap - p.vy) * k; }
      else if (gap >= 0.2) p.vx = p.vy = 0;
      p.px = e.clientX; p.py = e.clientY; p.was = p.at = now; p.mouse = e.pointerType === 'mouse'; p.inWindow = true;
      director.stir();
    };
    const out = (e: PointerEvent) => { if (e.pointerType === 'mouse' && !e.relatedTarget) pointer.current.inWindow = false; };
    /* a call to action under the pointer is worth getting excited about */
    let lastLink = -99;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !(e.target as Element | null)?.closest?.('main a[href*="contact"], main a[href*="connect"], main a[href*="pricing"]')) return;
      if (clock.current - lastLink > 14) { lastLink = clock.current; director.feel('excited'); }
    };
    /* came back to the tab after a while */
    let hiddenAt = 0;
    const seen = () => { if (document.hidden) hiddenAt = performance.now(); else if (hiddenAt && performance.now() - hiddenAt > 6000) { hiddenAt = 0; director.feel('relieved'); } };
    /* any part of the page may ask him to feel something */
    const asked = (e: Event) => director.feel((e as CustomEvent<Feeling>).detail);
    const stir = () => director.stir();
    const press = () => director.cue('press', clock.current);
    const hover = (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse') director.cue('hover', clock.current); };
    const hit = box.current?.querySelector('.hs-one__hit');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', move, { passive: true });
    window.addEventListener('pointerout', out, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('visibilitychange', seen);
    if (!still) window.addEventListener('hs:feel', asked);
    window.addEventListener('scroll', stir, { passive: true });
    window.addEventListener('keydown', stir);
    hit?.addEventListener('pointerdown', press);
    hit?.addEventListener('pointerenter', hover);
    const laugh = () => director.laugh();
    window.addEventListener('hs:laugh', laugh);
    onReady();
    const journey = j.current;
    return () => {
      journey.tl?.kill();
      window.removeEventListener('hs:laugh', laugh);
      window.removeEventListener('pointerdown', move); window.removeEventListener('pointerout', out); window.removeEventListener('pointerover', over);
      document.removeEventListener('visibilitychange', seen); window.removeEventListener('hs:feel', asked);
      window.removeEventListener('pointermove', move); window.removeEventListener('scroll', stir); window.removeEventListener('keydown', stir);
      hit?.removeEventListener('pointerdown', press); hit?.removeEventListener('pointerenter', hover);
    };
  }, [box, onReady, director, still]);

  useFrame((state, delta) => {
    const el = state.gl.domElement.closest<HTMLElement>('.hs-one'), g = group.current;
    if (!el || !g) return;
    const dt = Math.min(delta, 0.05), t = state.clock.elapsedTime, s = j.current, f = s.fly;
    const near = nearest(s.spot?.isConnected ? s.spot : null);
    const hidden = !near || !!document.querySelector('[aria-modal="true"], dialog[open]');
    el.style.opacity = hidden ? '0' : '1';
    el.style.visibility = hidden ? 'hidden' : 'visible';
    if (!near) return;
    clock.current = t;

    /* how fast the page is moving under him */
    if (path !== s.path) { s.scroll = -1; s.vel = 0; f.on = false; }
    const raw = s.scroll < 0 ? 0 : (window.scrollY - s.scroll) / clamp(delta, 0.008, 0.25);
    s.scroll = window.scrollY;
    s.vel += (raw - s.vel) * (1 - Math.exp(-dt * 20));
    const speed = Math.abs(s.vel);
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const resolution = (size: number) => {
      /* sharp at the size he is shown, changed only in clear steps so the canvas is not rebuilt often */
      const dpr = clamp(Math.round(window.devicePixelRatio * Math.max(0.5, size / BOX) * 1.35 * 4) / 4, 1, 2.5);
      if (dpr !== sharp.current) { sharp.current = dpr; state.setDpr(dpr); }
    };

    /* on the closing ring the scroll carries him round, so he never leaves it to fly down the page */
    if (f.on && near.dataset.ride !== undefined) f.on = false;
    /* take off */
    if (path !== '/hyperso' && !still && !f.on && s.spot && path === s.path && speed > TAKE_OFF && near.dataset.ride === undefined) {
      s.tl?.kill(); s.tl = null; Object.assign(s.leap, { k: 1, sx: 1, sy: 1 });
      f.on = true; f.calm = 0; f.landing = false;
      f.x = clamp(s.at.x - window.scrollX, 0, vw); f.y = clamp(s.at.y - window.scrollY, s.at.size * 0.2, vh + s.at.size * 0.3);
    }
    if (f.on) { f.calm = speed < LAND ? f.calm + dt : 0; if (f.calm > 0.06) f.on = false; }
    const justLanding = !f.on && f.wear > 0.5 && !f.landing && s.arrived >= 0 && !s.tl?.isActive();

    const spot = f.on ? (s.spot?.isConnected ? s.spot : near) : near;
    if (!f.on && spot === s.spot && path === s.path && (spot.dataset.hs ?? '') !== s.act) { s.act = spot.dataset.hs ?? ''; director.arrive(s.act as Act); }
    if (!f.on && (spot !== s.spot || path !== s.path || justLanding)) {
      const to = placeOf(spot);
      const first = !s.spot || path !== s.path, midair = s.arrived < 0 || justLanding;
      if (justLanding) { s.at = { x: f.x + window.scrollX, y: f.y + window.scrollY, size: s.at.size }; f.landing = true; }
      else if (first) s.at = (spot.dataset.hs === 'hello') ? { ...to } : { x: to.x, y: window.scrollY - 40, size: to.size };
      /* never start a hop from far outside the screen */
      s.from = { ...s.at, y: clamp(s.at.y, window.scrollY + 20, window.scrollY + vh + 60) };
      const dist = Math.hypot(to.x - s.from.x, to.y - s.from.y);
      s.spot = spot; s.path = path;
      s.act = spot.dataset.hs ?? '';
      director.arrive(s.act as Act);
      resolution(to.size);
      s.spin = !justLanding && dist > 420 && speed < 700 ? Math.sign(to.x - s.from.x || 1) : 0;
      s.tl?.kill();
      if (still || (first && s.act === 'hello')) { s.tl = null; Object.assign(s.leap, { k: 1, sx: 1, sy: 1 }); s.arrived = t; }
      else {
        /* the faster you scroll, the shorter the hop */
        const flight = justLanding ? clamp(0.16 + dist / 5200, 0.19, 0.32) : clamp(0.24 + dist / 3600, 0.26, 0.52) / (1 + Math.min(speed, 1600) / 1800);
        s.arrived = -1; s.tl = leapTimeline(s.leap, flight, midair, () => { s.arrived = state.clock.elapsedTime; j.current.fly.landing = false; });
      }
    }
    if (!greeted.current && s.act === 'hello' && s.arrived >= 0) { greeted.current = true; window.dispatchEvent(new Event('hs:hello')); }

    const to = placeOf(spot);
    const { k, sx: squashX, sy: squashY } = s.leap;
    const hopping = !f.on && s.arrived < 0;
    const air = f.on || (hopping && k > 0 && k < 1);
    let turn = 0;
    if (f.on) {
      /* flying with you: held in screen coordinates, so he never shakes against the scroll */
      const size = vw < 900 ? clamp(to.size, 160, 185) : clamp(to.size, 250, 300);
      const down = s.vel >= 0;
      const tx = clamp(to.x - window.scrollX + Math.sin(t * 5) * 22, size * 0.55, vw - size * 0.55);
      if (Math.abs(tx - f.x) > 50) f.side = Math.sign(tx - f.x);
      const ty = vh * (down ? 0.66 : 0.6) + Math.sin(t * 9) * 7;
      f.x += (tx - f.x) * (1 - Math.exp(-dt * 6));
      f.y += (ty - f.y) * (1 - Math.exp(-dt * (10 + speed / 350)));
      const lean = -f.side * (down ? 1.95 : 0.45);
      f.roll += (lean - f.roll) * (1 - Math.exp(-dt * 13));
      s.at = { x: f.x + window.scrollX, y: f.y + window.scrollY, size: s.at.size + (size - s.at.size) * (1 - Math.exp(-dt * 12)) };
      resolution(size);
    } else if (hopping) {
      const e = travel(k);
      const arc = Math.sin(k * Math.PI) * clamp(40 + Math.abs(to.y - s.from.y) * 0.08 + Math.abs(to.x - s.from.x) * 0.14, 40, f.landing ? 50 : 160);
      if (air) turn = s.spin * whirl(k) * Math.PI * 2;
      s.at = { x: s.from.x + (to.x - s.from.x) * e, y: s.from.y + (to.y - s.from.y) * e - arc, size: s.from.size + (to.size - s.from.size) * e };
    } else {
      /* standing on his spot: part of the page, exactly where it is */
      s.at = { x: to.x, y: to.y, size: to.size };
    }
    /* riding the ring: how fast, in stages a second (0 unless he is flying round it) */
    const riding = !f.on && !hopping && spot.dataset.ride !== undefined;
    const dash = riding && !still ? Number(spot.dataset.dash || 0) : 0;
    /* the ring is held still on screen, so he is too (no shaking against the scroll) */
    const onScreen = f.on || (riding && spot.dataset.pinned === '1');
    /* the outfit goes on fast and comes off as he lands */
    const wearing = f.on || dash !== 0 || (f.landing && k < 0.7);
    f.wear = still ? 0 : clamp(f.wear + (wearing ? dt / 0.12 : -dt / 0.18), 0, 1);
    if (dash) f.roll += (Number(spot.dataset.roll || 0) - f.roll) * (1 - Math.exp(-dt * 12));
    else if (!f.on) f.roll *= Math.exp(-dt * (f.landing ? 9 : 14));

    /* where the pointer is, seen from him, and what it is doing */
    const p = pointer.current, nowMs = performance.now();
    const cx = s.at.x - window.scrollX, feet = s.at.y - window.scrollY, tall = Math.max(60, s.at.size * 0.69);
    const seenAt = p.px >= 0;
    p.x = seenAt ? Math.tanh((p.px - cx) / Math.max(240, s.at.size * 0.8)) : 0;
    p.y = seenAt ? Math.tanh((p.py - (feet - s.at.size * 0.37)) / Math.max(200, s.at.size * 0.7)) : 0;
    /* his eyes are on the pointer while it moves, and drift back to his own business after */
    const attention = seenAt && p.inWindow ? clamp(1 - (nowMs - p.at - 2600) / 700, 0, 1) : 0;
    p.k += (attention - p.k) * (1 - Math.exp(-dt * 7));
    if (nowMs - p.was > 90) { p.vx *= Math.exp(-dt * 14); p.vy *= Math.exp(-dt * 14); }
    if (!still && !f.on && !hopping && !riding && seenAt && t > 4) {
      const feeling = sense({ t, dt, x: (p.px - cx) / tall, y: (p.py - (feet - tall / 2)) / tall, vx: p.vx / tall, vy: p.vy / tall, px: Math.hypot(p.vx, p.vy), mouse: p.mouse, inWindow: p.inWindow });
      if (feeling) director.feel(feeling);
    }

    const act = (s.act || 'greet') as Act;
    const played = director.step(f.on || hopping ? 0 : dt * Number(spot.dataset.rate || 1));
    let beat: Beat = played.beat, sceneClock = played.clock;
    if (still) { const q = stillOf(act); beat = { ...q.beat, move: 'none' }; sceneClock = q.clock; }
    else if (f.on || dash || (f.landing && k < 0.6)) beat = { pose: 'super', mood: speed > 4200 || Math.abs(dash) > 5 ? 'excited' : 'determined', move: 'none', dur: 1 };
    else if (air) beat = { pose: s.spin ? 'cheer' : 'run', mood: s.spin ? 'excited' : 'determined', move: 'none', dur: 1 };
    else if (hopping) beat = { pose: 'stand', mood: k < 0.5 ? 'determined' : 'happy', move: 'none', dur: 1 };

    rig.update(g, { pose: beat.pose, mood: beat.mood, move: beat.move, prop: beat.prop ?? null, clock: sceneClock, age: played.age, t, dt, still, pointer: p, air: air || f.landing, fly: f.wear, roll: f.roll, speed: f.on ? speed : dash ? Math.abs(dash) * 900 : 900 });
    g.rotation.y += turn;

    const scale = s.at.size / BOX;
    el.style.position = onScreen ? 'fixed' : 'absolute';
    const x = f.on ? f.x : onScreen ? s.at.x - window.scrollX : s.at.x, y = f.on ? f.y : onScreen ? s.at.y - window.scrollY : s.at.y;
    el.style.transform = `translate3d(${x - CW / 2}px, ${y - FEET_PX}px, 0) scale(${scale * squashX}, ${scale * squashY})`;
    el.toggleAttribute('data-flying', f.on || f.landing || dash !== 0);
    el.dataset.scene = act;
    el.dataset.act = beat.pose;
    el.dataset.mood = beat.mood;
    el.dataset.feeling = beat.feel ?? '';
    el.dataset.look = `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.k.toFixed(2)}`;
  });

  return (
    <>
      <primitive object={rig.shadow} />
      <primitive object={rig.stage} />
      <group ref={group}>
        <primitive object={scene} />
        <primitive object={rig.held} />
      </group>
    </>
  );
}

class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

/* Without graphics acceleration every 3D frame is drawn by the processor and freezes the page,
   so those computers get the still picture instead. */
let accelerated: boolean | undefined;
function canRender3D() {
  if (accelerated !== undefined) return accelerated;
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!gl) return (accelerated = false);
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return (accelerated = !/swiftshader|llvmpipe|software|basic render/i.test(name));
}

const REDUCE = '(prefers-reduced-motion: reduce)';
const subscribe = (cb: () => void) => { const m = window.matchMedia(REDUCE); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };

export default function Companion() {
  const path = usePathname() || '';
  const still = useSyncExternalStore(subscribe, () => window.matchMedia(REDUCE).matches, () => false);
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const box = useRef<HTMLDivElement>(null);
  const [onReady] = useState(() => () => { document.documentElement.dataset.hsReady = ''; });
  useEffect(() => () => { delete document.documentElement.dataset.hsReady; }, []);
  const lite = useSyncExternalStore(() => () => {}, () => !canRender3D(), () => false);
  useEffect(() => {
    if (!lite) return;
    document.documentElement.dataset.hsLite = '';
    return () => { delete document.documentElement.dataset.hsLite; };
  }, [lite]);
  if (!mounted || lite) return null;

  return createPortal(
    <div className="hs-layer">
    <div ref={box} className="hs-one" data-testid="hyperso-robot" aria-hidden="true" style={{ width: CW, height: CH, transformOrigin: `50% ${FEET_PX}px`, visibility: 'hidden' }}>
      <Quiet>
        <Canvas
          dpr={[1, 2.5]}
          camera={{ fov: FOV, near: 0.5, far: 60, position: [0, VIEW.y + VIEW.rise, VIEW.dist] }}
          gl={{ alpha: true, antialias: true }}
          onCreated={({ camera, gl, scene }) => {
            aim(camera);
            gl.toneMapping = THREE.NoToneMapping; /* keeps the brand orange true */
            /* a small studio around him, so paint, glass and metal have something to reflect */
            const studio = new THREE.PMREMGenerator(gl);
            scene.environment = studio.fromScene(new RoomEnvironment(), 0.04).texture;
            scene.environmentIntensity = 0.28;
            studio.dispose();
          }}
          style={{ pointerEvents: 'none' }}
          resize={{ offsetSize: true }}
        >
          <hemisphereLight args={['#ffffff', '#ffb485', 1.25]} />
          <directionalLight position={[-3.5, 5, 5]} intensity={1.35} color="#fff6ee" />
          <directionalLight position={[4, 1.5, 3]} intensity={0.4} color="#eef3ff" />
          <directionalLight position={[2.5, 3, -4]} intensity={1.6} color="#ffd9bc" />
          <Suspense fallback={null}>
            <Robot box={box} still={still} path={path} onReady={onReady} />
          </Suspense>
        </Canvas>
      </Quiet>
      <span className="hs-one__hit" style={{ left: CW / 2 - UNIT * 0.65, width: UNIT * 1.3, top: FEET_PX - UNIT * 1.95, height: UNIT * 1.95 }} />
    </div>
    </div>,
    document.body,
  );
}
