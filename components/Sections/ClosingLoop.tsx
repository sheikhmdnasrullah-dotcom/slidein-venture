'use client';

/**
 * CLOSING LOOP: seven stages on one perfectly even ring, the Master Playbook as a disc at
 * its centre. Geometry first: seven nodes 360/7 degrees apart, a dial of fine ticks, three
 * concentric rings, and seven orange arcs that each run from one stage to the next, brightening
 * clockwise so the direction reads without an arrow. The last arc returns to the first.
 * The last stage, Converse, hands its result straight back to the centre.
 * Words: the stage names, the playbook caption and the booking label are the site's own;
 * only the headline and the one plain line under it are new.
 */

import { useEffect, useRef, useState } from 'react';
import '@/app/styles/home-sections.css';
import SplitTitle from '@/components/Sections/SplitTitle';
import Link from 'next/link';
import Spot from '@/components/HyperSo/Spot';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { StageAct } from '@/components/HyperSo/acts';
import { ArrowRight } from 'lucide-react';
import { Band } from '@/components/Sections/primitives';
import { HOME } from '@/content/home';
import { BOOK_LABEL, CALENDAR_URL } from '@/content/contact';

const STAGES = ['Configure', 'Discover', 'Research', 'Qualify', 'Personalize', 'Outreach', 'Converse'];
const C = 320; // centre of a 640 box
const R = 206; // the stage ring
const N = STAGES.length;
const STEP = 360 / N;
const rad = (d: number) => (d * Math.PI) / 180;
const pt = (deg: number, r: number) => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))] as const;
const ang = (i: number) => -90 + i * STEP;
const f = (n: number) => n.toFixed(2);

/* an arc along the stage ring from stage i to stage i+1, stopping short of both nodes */
function arc(i: number) {
  const pad = 5.2; // degrees of clear air around each node
  const [x1, y1] = pt(ang(i) + pad, R);
  const [x2, y2] = pt(ang(i + 1) - pad, R);
  return `M ${f(x1)} ${f(y1)} A ${R} ${R} 0 0 1 ${f(x2)} ${f(y2)}`;
}

gsap.registerPlugin(ScrollTrigger);

const TICKS = Array.from({ length: 84 }, (_, k) => k);

/* HyperSo goes round the ring as the visitor scrolls (GSAP ScrollTrigger). The ring holds still on
   screen while the scroll carries him from stage to stage: slowly, he runs between them and acts
   each one out where he stops; fast, he pulls on his cape and flies round. */
const SCREEN_PER_STEP = 0.5; /* screens of scrolling from one stage to the next */
const DASH = 5; /* stages a second: faster than this he flies */
const RATE = 1.45; /* scenes play a little brisker here */
const smoothstep = (k: number) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };
/* most of each step's scroll is spent moving, a little at each end resting on the stage */
const stepped = (p: number) => { const n = Math.floor(p); return n + smoothstep((p - n - 0.16) / 0.68); };

function useRound() {
  const root = useRef<HTMLDivElement>(null);
  const orbit = useRef<SVGGElement>(null);
  const trail = useRef<SVGCircleElement>(null);
  const [step, setStep] = useState(0);
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const spot = el.querySelector<HTMLElement>('.cl-runner [data-hs]');
    const track = el.querySelector<HTMLElement>('.cl-runner__track'), up = el.querySelector<HTMLElement>('.cl-runner__up');
    if (!spot || !track || !up) return;
    const act = (i: number) => STAGES[((i % N) + N) % N].toLowerCase() as StageAct;
    const mm = gsap.matchMedia();
    mm.add({ wide: '(min-width: 900px)', narrow: '(max-width: 899.98px)', calm: '(prefers-reduced-motion: reduce)' }, (ctx) => {
      const { wide, calm } = ctx.conditions as { wide: boolean; calm: boolean };
      if (calm) return;
      /* positions are counted in stages: 0 is Configure, N is Configure again after the full circle */
      let raw = 0, at = 0, moved = 0, shown = -1, speed = 0;
      const place = () => {
        const deg = at * STEP;
        track.style.transform = `rotate(${deg}deg)`; up.style.transform = `rotate(${-deg}deg)`;
        if (orbit.current) orbit.current.style.transform = `rotate(${deg}deg)`;
        if (trail.current) trail.current.style.strokeDashoffset = String(1 - Math.min(1, at / N));
      };
      const st = ScrollTrigger.create({
        trigger: el,
        pin: true,
        /* on a phone the words and ring are taller than the screen: hold them with the ring fully in view */
        start: wide ? 'center center+=28' : 'bottom bottom-=10',
        end: () => `+=${Math.round(window.innerHeight * SCREEN_PER_STEP * N)}`,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        refreshPriority: -1,
        onUpdate: (self) => { raw = self.progress * N; moved = performance.now(); },
        onToggle: (self) => { spot.dataset.pinned = self.isActive ? '1' : ''; },
      });
      raw = at = st.progress * N;
      spot.dataset.ride = ''; spot.dataset.rate = String(RATE); spot.dataset.pinned = st.isActive ? '1' : '';
      const frame = (_time: number, ms: number) => {
        const dt = Math.min(0.05, ms / 1000) || 0.016;
        /* while scrolling he follows it; when it stops he settles on the nearest stage */
        const goal = performance.now() - moved > 160 ? Math.round(raw) : stepped(raw);
        const next = at + (goal - at) * (1 - Math.exp(-dt * (9 + Math.min(14, Math.abs(goal - at) * 8))));
        speed += ((next - at) / dt - speed) * (1 - Math.exp(-dt * 14));
        at = Math.abs(goal - next) < 0.001 ? goal : next;
        place();
        const node = Math.round(at);
        const resting = Math.abs(at - node) < 0.05 && Math.abs(speed) < 0.9;
        const want = resting ? act(node) : 'travel';
        if (spot.dataset.hs !== want) spot.dataset.hs = want;
        const key = resting ? node % N : -1;
        if (key !== shown) { shown = key; setMoving(!resting); if (resting) setStep(node % N); }
        /* for the robot: how fast he is going round, and which way his head should point */
        const dash = Math.abs(speed) > DASH ? speed : 0;
        spot.dataset.dash = dash ? speed.toFixed(2) : '';
        if (dash) {
          let lean = -((at * STEP * Math.PI) / 180) - Math.PI / 2 + (speed < 0 ? Math.PI : 0);
          lean = Math.atan2(Math.sin(lean), Math.cos(lean));
          spot.dataset.roll = Math.max(-2.1, Math.min(2.1, lean)).toFixed(3);
        }
      };
      place(); spot.dataset.hs = act(Math.round(at));
      gsap.ticker.add(frame);
      return () => {
        gsap.ticker.remove(frame);
        for (const k of ['ride', 'rate', 'pinned', 'dash', 'roll']) delete spot.dataset[k];
        track.style.transform = up.style.transform = ''; if (orbit.current) orbit.current.style.transform = '';
      };
    });
    return () => mm.revert();
  }, []);
  return { root, orbit, trail, step, moving };
}

function Dial({ orbit, trail, away }: { orbit: React.Ref<SVGGElement>; trail: React.Ref<SVGCircleElement>; away: number }) {
  const [cx, cy] = pt(ang(N - 1), R);
  const [ix, iy] = pt(ang(N - 1), 104);
  return (
    <svg viewBox="0 0 640 640" className="cl-ring" role="img" aria-label="The seven stages in a ring around the Master Playbook, each feeding the next and the last returning to the centre">
      {/* dial ticks */}
      {TICKS.map((k) => {
        const a = -90 + (k / TICKS.length) * 360;
        const major = k % 12 === 0;
        const [x1, y1] = pt(a, major ? 150 : 154);
        const [x2, y2] = pt(a, 162);
        return <line key={k} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} stroke="#1d1d1f" strokeOpacity={major ? 0.28 : 0.12} strokeWidth={major ? 1.4 : 1} />;
      })}

      {/* three concentric rings */}
      <circle cx={C} cy={C} r={R} fill="none" stroke="#1d1d1f" strokeOpacity="0.1" />
      <circle cx={C} cy={C} r="132" fill="none" stroke="#1d1d1f" strokeOpacity="0.07" strokeDasharray="2 6" />
      <circle cx={C} cy={C} r="96" fill="none" stroke="var(--color-brand)" strokeOpacity="0.35" />

      {/* seven arcs, each a little stronger than the last */}
      {STAGES.map((_, i) => (
        <path key={i} d={arc(i)} fill="none" stroke="var(--color-brand)" strokeOpacity={0.28 + (i / (N - 1)) * 0.72} strokeWidth="2.2" strokeLinecap="round" />
      ))}

      {/* the way he has come, drawn as the visitor scrolls */}
      <circle ref={trail} className="cl-trail" cx={C} cy={C} r={R} fill="none" stroke="var(--color-brand)" strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} transform={`rotate(-90 ${C} ${C})`} />

      {/* the last stage hands straight back to the centre */}
      <line x1={f(cx + (ix - cx) * 0.06)} y1={f(cy + (iy - cy) * 0.06)} x2={f(ix)} y2={f(iy)} stroke="var(--color-brand)" strokeWidth="1.6" strokeDasharray="1 6" strokeLinecap="round" />

      {STAGES.map((name, i) => {
        const [x, y] = pt(ang(i), R);
        const [lx, ly] = pt(ang(i), R + 30);
        const c = Math.cos(rad(ang(i)));
        const anchor = Math.abs(c) < 0.2 ? 'middle' : c > 0 ? 'start' : 'end';
        return (
          <g key={name}>
            <circle cx={f(x)} cy={f(y)} r="9" fill="#fff" stroke="#1d1d1f" strokeWidth="1.5" />
            <circle cx={f(x)} cy={f(y)} r="3.4" fill={i === 0 ? 'var(--color-brand)' : '#1d1d1f'} />
            <text x={f(lx)} y={f(ly + 4.5)} textAnchor={anchor} className="cl-label" data-away={away === STAGES.indexOf(name) ? '' : undefined}>
              {name}
            </text>
          </g>
        );
      })}

      {/* one point travels with him from stage to stage */}
      <g ref={orbit} className="cl-orbit">
        <circle cx={C} cy={C - R} r="5" fill="var(--color-brand)" />
      </g>
    </svg>
  );
}

export default function ClosingLoop() {
  const { root: ref, orbit, trail, step, moving } = useRound();
  return (
    <Band id="loop" tone="flat">
      <div ref={ref} className="cl mx-auto max-w-[1272px]">
        <div className="cl-copy">
          <SplitTitle className="cl-h" parts={['Every run ', { mark: 'feeds the next' }, '.']} />
          <p className="cl-lead">Everything it does is saved, so your next run starts from what you already learned.</p>
          <div className="cl-cta">
            <a href={CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="cl-btn">
              {BOOK_LABEL}
              <span aria-hidden="true">
                <ArrowRight size={15} strokeWidth={2} />
              </span>
            </a>
            <Link href="/hyperso/pricing" className="cl-link">
              See pricing
            </Link>
          </div>
        </div>
        <div className="cl-stage">
          <Dial orbit={orbit} trail={trail} away={moving ? -1 : step} />
          <div className="cl-runner">
            <div className="cl-runner__pins">
              {STAGES.map((name, i) => {
                const [x, y] = pt(ang(i), R);
                return (
                  <span key={name} className="cl-pin" data-on={!moving && step === i ? '' : undefined} style={{ left: `${(x / 640) * 100}%`, top: `${(y / 640) * 100}%` }}>
                    {name}
                  </span>
                );
              })}
            </div>
            <div className="cl-runner__track">
              <div className="cl-runner__seat">
                <span className="cl-runner__up">
                  <Spot act="configure" />
                </span>
              </div>
            </div>
          </div>
          <div className="cl-core">
            <b>Master Playbook</b>
            <span>{HOME.playbookCaptions.scene4}</span>
          </div>
        </div>
      </div>
    </Band>
  );
}
