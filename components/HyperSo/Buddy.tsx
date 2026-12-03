'use client';

/**
 * BUDDY: one picture of HyperSo doing one job beside the section he belongs to.
 * The pictures are the official pose renders (02_BRAND_KIT/09_Mascot_Pip), never redrawn
 * or mirrored. He steps in when seen, breathes while on screen and hops when pressed.
 * HyperSo product pages only.
 */
import { useEffect, useRef, type CSSProperties } from 'react';
import '@/app/styles/hyperso.css';

export type Pose =
  | 'present' | 'search' | 'search-turned' | 'think' | 'hold-letter' | 'stop-and-ask'
  | 'point-turned' | 'point' | 'sit' | 'stand' | 'run-turned' | 'cheer' | 'deliver' | 'wave';

export default function Buddy({ pose, className = '', delay = 0 }: { pose: Pose; className?: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        el.toggleAttribute('data-live', e.isIntersecting);
        if (e.isIntersecting) el.setAttribute('data-in', '');
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hop = () => {
    const el = ref.current;
    if (!el) return;
    el.removeAttribute('data-hop');
    void el.offsetWidth; /* restart the hop */
    el.setAttribute('data-hop', '');
  };

  return (
    <span ref={ref} className={`hs-buddy ${className}`} aria-hidden="true" style={{ '--d': `${delay}ms` } as CSSProperties}>
      <span className="hs-buddy__in" onPointerDown={hop} onPointerEnter={(e) => e.pointerType === 'mouse' && hop()}>
        <span className="hs-buddy__hop" onAnimationEnd={(e) => e.animationName === 'hs-hop' && ref.current?.removeAttribute('data-hop')}>
          <span className="hs-buddy__bob">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/hyperso/${pose}.webp`} alt="" width={480} height={600} loading="lazy" draggable={false} />
          </span>
        </span>
      </span>
    </span>
  );
}
