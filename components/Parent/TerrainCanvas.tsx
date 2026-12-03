'use client';

import { useEffect, useRef } from 'react';
import { buildScene, drawScene, type Scene } from './terrain';

/** The living Signal Terrain behind the parent hero. Rests when off screen, and shows the
    finished picture without motion when the visitor prefers reduced motion. */
export default function TerrainCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let scene: Scene | null = null;
    let pointer: [number, number] | null = null;
    let frame = 0;
    let visible = true;

    const paint = () => {
      if (!scene) return;
      drawScene(ctx, scene, still ? 60 : (performance.now() - start) / 1000, still ? null : pointer, !still);
    };
    const loop = () => {
      paint();
      frame = visible && !still && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = buildScene(width, height, dpr);
      paint();
      run();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = canvas.getBoundingClientRect();
      pointer = [e.clientX - r.left, e.clientY - r.top];
    };
    const leave = () => {
      pointer = null;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) run();
    });
    io.observe(host);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', run);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', run);
    };
  }, []);

  return <canvas ref={ref} data-testid="terrain" className="pv-terrain" aria-hidden="true" />;
}
