'use client';

/**
 * SMOOTH SCROLL — Lenis, driven by the GSAP ticker so scroll and every GSAP
 * timeline (including the hero's pinned ScrollTrigger) share one clock.
 *
 * Off under prefers-reduced-motion (native scroll). Overlays and nested
 * scrollers opt out with `data-lenis-prevent`.
 */

import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let smooth: Lenis | null = null;

/* Tapping a link to a page starts it from the top. Any glide still running is dropped first, so it
   cannot carry the visitor into the middle of the next page; tapping the page you are on jumps up. */
function useStartAtTop() {
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.hash) return;
      const here = url.pathname === location.pathname && url.search === location.search;
      const y = here ? 0 : window.scrollY;
      if (smooth) smooth.scrollTo(y, { immediate: true, force: true });
      else if (here) window.scrollTo({ top: 0, behavior: 'instant' });
    };
    document.addEventListener('click', click, true);
    return () => document.removeEventListener('click', click, true);
  }, []);
}

export function SmoothScroll() {
  useStartAtTop();
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo-out: fast to answer, long to settle
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
      anchors: true,
    });
    smooth = lenis;
    // ScrollTrigger reads the same eased position Lenis writes to the page.
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      smooth = null;
    };
  }, []);

  return null;
}
