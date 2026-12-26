'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import '@/app/styles/hero-meet.css';
import { Pause, Play } from 'lucide-react';
import Image from 'next/image';
import { HOME } from '@/content/home';
import { BAND_DISORDER } from '@/content/stages';

/* POSTER is the film's first frame, so playback starts without a jump.
   STILL is the detection itself: shown when the film will not play. */
const POSTER = '/hyperso/exit-poster.webp';
const STILL = '/hyperso/exit-still.webp';

function ExitSimulation() {
  const video = useRef<HTMLVideoElement>(null);
  const wantsPlayback = useRef(false);
  const [status, setState] = useState<'poster' | 'playing' | 'paused' | 'failed'>('poster');
  /* 'failed' is final: a late pause or observer callback must not bring the dead video back. */
  const setStatus = useCallback((next: 'playing' | 'paused' | 'failed') => setState((s) => (s === 'failed' ? s : next)), []);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    wantsPlayback.current = !reduced.matches;
    if (reduced.matches) player.poster = STILL;
    let visible = false;

    // Only manual playback can override reduced motion or a visitor's pause.
    const sync = () => {
      if (visible && !document.hidden && wantsPlayback.current) {
        void player.play().catch(() => {
          if (player.paused) setStatus('paused');
        });
      } else {
        player.pause();
        setStatus('paused');
      }
    };
    const onPreference = () => {
      if (reduced.matches) wantsPlayback.current = false;
      sync();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(player);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', onPreference);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', onPreference);
    };
  }, [setStatus]);

  const toggle = () => {
    const player = video.current;
    if (!player) return;
    wantsPlayback.current = player.paused;
    if (player.paused) {
      void player.play().catch(() => setStatus('failed'));
    } else {
      player.pause();
    }
  };

  const playing = status === 'playing';
  return (
    <>
      <div className="hh-monitor">
        {status === 'failed' ? (
          <Image className="hh-movie" src={STILL} width={1920} height={1080} unoptimized
            alt={HOME.heroFilm.description} />
        ) : (
          <video ref={video} className="hh-movie" width={1920} height={1080} poster={POSTER}
            playsInline muted loop preload="none" aria-label={HOME.heroFilm.description}
            onPlaying={() => setStatus('playing')} onPause={() => setStatus('paused')}
            onError={() => setStatus('failed')}>
            <source src="/hyperso/exit-loop-small.webm" type="video/webm" media="(max-width: 640px)" />
            <source src="/hyperso/exit-loop-small.mp4" type="video/mp4" media="(max-width: 640px)" />
            <source src="/hyperso/exit-loop.webm" type="video/webm" />
            <source src="/hyperso/exit-loop.mp4" type="video/mp4" onError={() => setStatus('failed')} />
            {HOME.heroFilm.description}
          </video>
        )}
      </div>
      {/* The label and the control sit under the film, never on it. The row keeps its height from first paint. */}
      <div className="hh-under">
        <p>{HOME.heroFilm.note}</p>
        {(playing || status === 'paused') && (
          <button type="button" className="hh-toggle" onClick={toggle}
            aria-label={playing ? 'Pause simulation' : 'Play simulation'}>
            {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
          </button>
        )}
      </div>
    </>
  );
}

export default function Hero() {
  return (
    <section data-testid="hero" data-disorder={BAND_DISORDER.hero} className="hm-hero hh-studio">
      <div className="hh">
        <h1 data-testid="hero-headline" className="hh-title">{HOME.heroFilm.headline}</h1>
        <div className="hh-stage">
          <ExitSimulation />
        </div>
      </div>
    </section>
  );
}
