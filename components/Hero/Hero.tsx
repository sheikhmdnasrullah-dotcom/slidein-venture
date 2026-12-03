'use client';

/**
 * HERO: meet HyperSo. The robot waves and laughs ("ha ha", about a second of sound), then the
 * headline introduces it and the product sentence follows. Browsers only allow sound after the
 * visitor has clicked, tapped or pressed a key: if it is refused on load, the laugh plays on the
 * first such action, and the speech bubble is always there to play it. Copy comes from
 * content/home.ts; "Meet HyperSo." and "Ha ha!" are the owner's words.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import '@/app/styles/hero-meet.css';
import { playGiggle } from '@/components/HyperSo/giggle';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HOME } from '@/content/home';
import Spot from '@/components/HyperSo/Spot';
import { BAND_DISORDER } from '@/content/stages';

const WORDS = ['needs', 'behavior', 'intent'] as const;
const EASE_WORD = [0.65, 0, 0.35, 1] as const; // ease-in-out
const MOVE_S = 0.45;
const HOLD_MS = 2000;
const FIRST_CHANGE_MS = 3000; // entrance (~1.6s) + one full hold

/**
 * Inline vertical word rotator. The slot is as wide as "behavior" so nothing
 * around it moves; the word is the one orange thing on the first line pair.
 */
function Rotator() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reduce) return;
    let timer: ReturnType<typeof setTimeout>;
    const next = (delay: number) => {
      timer = setTimeout(() => {
        setI((n) => (n + 1) % WORDS.length);
        next(HOLD_MS + MOVE_S * 1000);
      }, delay);
    };
    next(FIRST_CHANGE_MS);
    return () => clearTimeout(timer);
  }, [reduce]);

  return (
    <span className="hh-roll">
      <span className="invisible" aria-hidden="true">
        behavior
      </span>
      <AnimatePresence initial={true}>
        <motion.span
          key={WORDS[i]}
          className="hh-roll__word"
          style={{ top: '0.02em' }}
          initial={reduce ? false : { y: '110%' }}
          animate={{ y: 0, transition: { duration: MOVE_S, ease: EASE_WORD, delay: i === 0 && !reduce ? 0.35 : 0 } }}
          exit={{ y: '-110%', transition: { duration: MOVE_S, ease: EASE_WORD, delay: 0 } }}
        >
          {WORDS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const EASE_EXPO = [0.16, 1, 0.3, 1] as const;

/** One word, rising out of its own line box (the .hm-w mask clips it). */
function W({ children, delay, reduce, show }: { children: React.ReactNode; delay: number; reduce: boolean | null; show: boolean }) {
  return (
    <span className="hm-w" aria-hidden="true">
      <motion.span
        className="hm-w__in"
        initial={reduce ? false : { y: '150%' }}
        animate={{ y: show || reduce ? 0 : '150%' }}
        transition={{ duration: 0.9, delay, ease: EASE_EXPO }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** A run of plain words, each on its own stagger. */
function Run({ text, start, reduce, show }: { text: string; start: number; reduce: boolean | null; show: boolean }) {
  return (
    <>
      {text
        .trim()
        .split(/\s+/)
        .map((w, i) => (
          <span key={`${w}-${i}`}>
            <W delay={start + i * 0.055} reduce={reduce} show={show}>
              {w}
            </W>{' '}
          </span>
        ))}
    </>
  );
}

/* The product sentence, set quietly like the company page: plain ink, words rising once, and only
   the rotating word in orange. */
function Sentence({ show }: { show: boolean }) {
  const reduce = useReducedMotion();
  const { line1, line2, line3 } = HOME.heroLines;
  const step = 0.045;
  const n1 = line1.trim().split(/\s+/).length;
  const l2 = 0.25 + n1 * step;
  const n2 = line2.trim().split(/\s+/).length;
  const l3 = l2 + (n2 + 1) * step + 0.05;
  const w = { reduce, show };

  return (
    <p className="hh-line" aria-label={`${line1} ${line2} ${WORDS[0]} ${line3}`}>
      <span aria-hidden="true">
        <Run text={line1} start={0.25} {...w} />
      </span>
      <span aria-hidden="true">
        <Run text={line2} start={l2} {...w} />
        <W delay={l2 + n2 * step} {...w}>
          <Rotator />
        </W>
      </span>
      <span aria-hidden="true">
        <Run text={line3} start={l3} {...w} />
      </span>
    </p>
  );
}

type Phase = 'wait' | 'laugh' | 'meet';

/* he greets once per visit; coming back from another page, everything is simply there */
let hasGreeted = false;

/* The greeting, in order: he waves and laughs, the headline introduces him, the sentence follows.
   It starts when the live robot is standing there, or after a short wait on a slow connection. */
function useGreeting() {
  const [phase, setPhase] = useState<Phase>(() => (hasGreeted ? 'meet' : 'wait'));
  const [talking, setTalking] = useState(false);
  const [heard, setHeard] = useState(false);
  const quiet = useRef<ReturnType<typeof setTimeout>>(undefined);

  const laugh = useCallback(async () => {
    window.dispatchEvent(new Event('hs:laugh'));
    setTalking(true);
    clearTimeout(quiet.current);
    quiet.current = setTimeout(() => setTalking(false), 2300);
    const played = await playGiggle();
    if (played) setHeard(true);
    return played;
  }, []);

  useEffect(() => {
    if (hasGreeted) return;
    let started = false, done = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const unlock = ['pointerup', 'keydown', 'touchend'] as const;
    const drop = () => unlock.forEach((n) => window.removeEventListener(n, first));
    /* sound was refused on load: play it on the visitor's first action, if they are still here */
    function first(e: Event) {
      drop();
      if (done || window.scrollY > window.innerHeight * 0.5 || (e.target as Element | null)?.closest?.('.hh-bubble')) return;
      done = true; laugh();
    }
    const start = async () => {
      if (started) { window.dispatchEvent(new Event('hs:laugh')); return; } /* the live robot arrived late */
      started = true; hasGreeted = true;
      setPhase('laugh');
      timers.push(setTimeout(() => setPhase('meet'), 750));
      if (await laugh()) done = true;
      else unlock.forEach((n) => window.addEventListener(n, first));
    };
    window.addEventListener('hs:hello', start, { once: true });
    timers.push(setTimeout(() => { if (!started) start(); }, 2200));
    return () => { drop(); window.removeEventListener('hs:hello', start); timers.forEach(clearTimeout); clearTimeout(quiet.current); };
  }, [laugh]);

  return { phase, talking, heard, laugh };
}

export default function Hero() {
  const reduce = useReducedMotion();
  const { phase, talking, heard, laugh } = useGreeting();
  const meet = phase === 'meet';
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <section data-testid="hero" data-disorder={BAND_DISORDER.hero} className="hm-hero" data-phase={phase} onPointerMove={onMove}>
      <div className="hm-aurora" aria-hidden="true">
        <i className="hm-aurora__a" />
        <i className="hm-aurora__b" />
        <i className="hm-aurora__c" />
        <i className="hm-aurora__grid" />
        <i className="hm-aurora__spot" />
      </div>
      <div className="hh">
        <h1 data-testid="hero-headline" className="hh-title" aria-label="Meet HyperSo.">
          <W delay={0} reduce={reduce} show={meet}>Meet</W>{' '}
          <W delay={0.09} reduce={reduce} show={meet}>
            HyperSo<span className="hh-dot">.</span>
          </W>
        </h1>
        <div className="hh-stage" data-talking={talking || undefined}>
          <div className="hh-floor" aria-hidden="true">
            <i /><i /><i />
          </div>
          <Spot act="hello" className="hs-hero" poster />
          <button type="button" className="hh-bubble" data-on={phase !== 'wait' || undefined} data-small={(heard && !talking) || undefined} onClick={laugh} aria-label="Play HyperSo’s laugh">
            <span className="hh-bubble__say" aria-hidden="true">Ha ha!</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z" />
              <path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4" fill="none" />
            </svg>
          </button>
        </div>
        <Sentence show={meet} />
      </div>
      <span className="hm-cue" aria-hidden="true" />
    </section>
  );
}
