'use client';

/**
 * LIVE HYPERSO: the rigged model from the mascot pack, alive. He waves hello, breathes,
 * blinks, turns to wherever the pointer is, hops when pressed and waves again now and then.
 * Reduced motion shows a still picture instead.
 */
import { Suspense, useEffect, useRef, useState, useSyncExternalStore, Component, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import '@/app/styles/hyperso.css';

const MODEL = '/hyperso/hyperso.glb';
type Clip = 'idle' | 'blink' | 'wave' | 'hop';

function Robot({ onReady }: { onReady: () => void }) {
  const group = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(MODEL, false, false);
  const { actions, mixer } = useAnimations(animations, group);
  const play = useRef<(name: Clip) => void>(() => {});
  const look = useRef({ x: 0, y: 0 });
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    const idle = actions.idle;
    if (!idle) return;
    idle.reset().play();
    let busy: THREE.AnimationAction | null = null;
    play.current = (name) => {
      const a = actions[name];
      if (!a || busy) return;
      busy = a;
      a.reset().setLoop(THREE.LoopOnce, 1);
      a.clampWhenFinished = false;
      idle.fadeOut(0.18);
      a.fadeIn(0.18).play();
    };
    const done = (e: { action: THREE.AnimationAction }) => {
      if (e.action !== busy) return;
      busy = null;
      e.action.fadeOut(0.25);
      idle.reset().fadeIn(0.25).play();
    };
    mixer.addEventListener('finished', done);
    const hello = setTimeout(() => play.current('wave'), 500);
    const again = setInterval(() => play.current('wave'), 9000);
    const blink = setInterval(() => play.current('blink'), 3400);
    onReady();
    const move = (e: PointerEvent) => {
      const r = gl.domElement.getBoundingClientRect();
      look.current.x = THREE.MathUtils.clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1);
      look.current.y = THREE.MathUtils.clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2), -1, 1);
    };
    const press = () => play.current('hop');
    window.addEventListener('pointermove', move, { passive: true });
    gl.domElement.addEventListener('pointerdown', press);
    return () => {
      clearTimeout(hello);
      clearInterval(again);
      clearInterval(blink);
      mixer.removeEventListener('finished', done);
      window.removeEventListener('pointermove', move);
      gl.domElement.removeEventListener('pointerdown', press);
    };
  }, [actions, mixer, gl, onReady]);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const k = 1 - Math.exp(-dt * 6);
    g.rotation.y += (look.current.x * 0.75 - g.rotation.y) * k;
    g.rotation.x += (look.current.y * 0.16 - g.rotation.x) * k;
  });

  return (
    <group position={[0, -1.22, 0]}>
      <group ref={group}>
        <primitive object={scene} />
      </group>
      <ContactShadows position={[0, 0, 0]} opacity={0.32} scale={4} blur={2.6} far={2} resolution={256} color="#7a2a00" />
    </group>
  );
}

class Fallback extends Component<{ children: ReactNode; to: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.to : this.props.children;
  }
}

const REDUCE = '(prefers-reduced-motion: reduce)';
const useStill = () =>
  useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(REDUCE);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(REDUCE).matches,
    () => true,
  );

export default function LiveRobot({ className = '' }: { className?: string }) {
  const still = useStill();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [onReady] = useState(() => () => setReady(true));

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const poster = (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="hs-live__poster" src="/hyperso/wave.webp" alt="" width={480} height={600} />
  );

  return (
    <div ref={ref} className={`hs-live ${className}`} data-testid="live-robot" data-ready={ready || undefined} aria-hidden="true">
      {still ? (
        poster
      ) : (
        <Fallback to={poster}>
          {!ready && poster}
          <Canvas
            flat
            dpr={[1, 2]}
            frameloop={visible ? 'always' : 'never'}
            camera={{ position: [0, 0.35, 6.4], fov: 26 }}
            gl={{ alpha: true, antialias: true }}
            style={{ position: 'absolute', inset: 0, opacity: ready ? 1 : 0 }}
          >
            <hemisphereLight args={['#ffffff', '#ffb98c', 2.5]} />
            <directionalLight position={[-3, 4, 6]} intensity={1.7} />
            <directionalLight position={[4, 1, 3]} intensity={0.8} color="#ffe3cf" />
            <Suspense fallback={null}>
              <Robot onReady={onReady} />
            </Suspense>
          </Canvas>
        </Fallback>
      )}
    </div>
  );
}
