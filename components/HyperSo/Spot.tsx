/**
 * SPOT: a place HyperSo can jump to, and the act he performs there. It only reserves room;
 * the one robot on the page (Companion) comes to whichever spot the visitor is looking at.
 */
import '@/app/styles/hyperso.css';
import type { Act } from './acts';

export default function Spot({ act, className = '', poster = false }: { act: Act; className?: string; poster?: boolean }) {
  return (
    <span className={`hs-spot ${className}`} data-hs={act} aria-hidden="true">
      {/* the still picture holds his place until the live robot has loaded */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {poster && <img className="hs-spot__poster" src="/hyperso/wave.webp" alt="" width={900} height={900} />}
    </span>
  );
}
