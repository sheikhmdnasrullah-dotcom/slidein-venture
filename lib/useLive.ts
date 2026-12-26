'use client';

import { useEffect, useRef } from 'react';

/** Sets data-live on the element while it is on screen, so loops only run when seen. */
export function useLive<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      el.toggleAttribute('data-live', e.isIntersecting);
      if (e.isIntersecting) el.setAttribute('data-seen', '');
    }, {
      threshold: 0.35,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}
