'use client';

/**
 * HERO: meet HyperSo. The robot waves and laughs, silently, while the headline introduces it and
 * the product sentence follows. The page plays no sound and has no sound button. Copy comes from
 * content/home.ts; "Meet HyperSo." is the owner's words.
 */

import { useEffect, useState } from 'react';
import '@/app/styles/hero-meet.css';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HOME } from '@/content/home';
import Spot from '@/components/HyperSo/Spot';
import { BAND_DISORDER } from '@/content/stages';

const WORDS = ['needs', 'behavior', 'intent'] as const;
const EASE_WORD = [0.65, 0, 0.35, 1] as const; // ease-in-out
const MOVE_S = 0.45;
const HOLD_MS = 2000;
const FIRST_CHANGE_MS = 3600; // entrance (~2s) + one hold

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
      <AnimatePresence initial={false}>
        <motion.span
          key={WORDS[i]}
          className="hh-roll__word"
          style={{ top: '0.02em' }}
          initial={reduce ? false : { y: '110%' }}
          animate={{ y: 0, transition: { duration: MOVE_S, ease: EASE_WORD } }}
          exit={{ y: '-110%', transition: { duration: MOVE_S, ease: EASE_WORD, delay: 0 } }}
        >
          {WORDS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** One word, rising out of its own line box (the .hm-w mask clips it). The rise is plain CSS, so
    the words never wait for scripts or for the 3D robot. */
function W({ children, delay }: { children: React.ReactNode; delay: number }) {
  return (
    <span className="hm-w" aria-hidden="true">
      <span className="hm-w__in" style={{ animationDelay: `${delay.toFixed(3)}s` }}>{children}</span>
    </span>
  );
}

/** A run of plain words, each on its own stagger. */
function Run({ text, start }: { text: string; start: number }) {
  return (
    <>
      {text
        .trim()
        .split(/\s+/)
        .map((w, i) => (
          <span key={`${w}-${i}`}>
            <W delay={start + i * 0.055}>{w}</W>{' '}
          </span>
        ))}
    </>
  );
}

/* The product sentence, set quietly like the company page: plain ink, words rising once, and only
   the rotating word in orange. */
function Sentence() {
  const { line1, line2, line3 } = HOME.heroLines;
  const step = 0.045;
  const l1 = 0.6;
  const n1 = line1.trim().split(/\s+/).length;
  const l2 = l1 + n1 * step;
  const n2 = line2.trim().split(/\s+/).length;
  const l3 = l2 + (n2 + 1) * step + 0.05;

  return (
    <p className="hh-line" aria-label={`${line1} ${line2} ${WORDS[0]} ${line3}`}>
      <span aria-hidden="true">
        <Run text={line1} start={l1} />
      </span>
      <span aria-hidden="true">
        <Run text={line2} start={l2} />
        <W delay={l2 + n2 * step}>
          <Rotator />
        </W>
      </span>
      <span aria-hidden="true">
        <Run text={line3} start={l3} />
      </span>
    </p>
  );
}

/* he greets once per visit; coming back from another page, everything is simply there */
let hasGreeted = false;

/* The greeting: he waves and laughs, and the ground under him rings. It starts when the live robot
   is standing there, or after a short wait on a slow connection. The words come in on their own and
   do not wait for it. */
function useGreeting() {
  const [seen] = useState(() => hasGreeted);
  const [talking, setTalking] = useState(false);

  useEffect(() => {
    if (hasGreeted) return;
    let started = false;
    let quiet: ReturnType<typeof setTimeout>;
    const start = () => {
      window.dispatchEvent(new Event('hs:laugh'));
      if (started) return; /* the live robot arrived late: he laughs now that he is there */
      started = true; hasGreeted = true;
      setTalking(true);
      quiet = setTimeout(() => setTalking(false), 2300);
    };
    window.addEventListener('hs:hello', start, { once: true });
    const late = setTimeout(() => { if (!started) start(); }, 2200);
    return () => { window.removeEventListener('hs:hello', start); clearTimeout(late); clearTimeout(quiet); };
  }, []);

  return { seen, talking };
}

export default function Hero() {
  const { seen, talking } = useGreeting();
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <section data-testid="hero" data-disorder={BAND_DISORDER.hero} className="hm-hero" onPointerMove={onMove}>
      <div className="hm-aurora" aria-hidden="true">
        <i className="hm-aurora__a" />
        <i className="hm-aurora__b" />
        <i className="hm-aurora__c" />
        <i className="hm-aurora__grid" />
        <i className="hm-aurora__spot" />
      </div>
      <div className="hh" data-seen={seen || undefined}>
        <h1 data-testid="hero-headline" className="hh-title" aria-label="Meet HyperSo.">
          <W delay={0.35}>Meet</W>{' '}
          <W delay={0.44}>
            HyperSo<span className="hh-dot">.</span>
          </W>
        </h1>
        <div className="hh-stage" data-talking={talking || undefined}>
          <div className="hh-floor" aria-hidden="true">
            <i /><i /><i />
          </div>
          <Spot act="hello" className="hs-hero" poster />
        </div>
        <Sentence />
      </div>
      <span className="hm-cue" aria-hidden="true" />
    </section>
  );
}
