'use client';

/**
 * USE CASES: every industry as one tile in a hairline grid. Tapping a tile
 * opens a pop-up holding a five-slide article on a fixed 16:9 stage:
 *   1 Why it fits   2 What your cameras already see   3 You choose the rule
 *   4 The alert   5 Privacy and limits
 * The stage keeps 16:9 and scales as one piece (all sizes are in container
 * units). On phones the slides stack as readable cards instead.
 *
 * The pop-up is a native <dialog>: focus is trapped, Esc closes it, the
 * backdrop closes it, focus returns to the tile. Arrow keys move between
 * slides. Lenis leaves its scroll alone (data-lenis-prevent).
 */

import { ArrowLeft, ArrowRight, ArrowUpRight, Check, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { Band, SectionHeader } from '@/components/Sections/primitives';
import { IndustryGlyph } from '@/components/Sections/IndustryGlyph';
import { BAND_DISORDER } from '@/content/stages';
import {
  PRIVACY_RULES,
  SLIDE_TITLES,
  USE_CASES,
  USE_CASES_TITLE,
  type UseCase,
} from '@/content/useCases';
import CameraView from '@/components/Sections/CameraView';

const MUTED = 'var(--dx-muted-foreground)';

/* ── the four slides ─────────────────────────────────────────────────────── */

const v = (n: number) => ({ '--i': n }) as CSSProperties;
function SlideWhy({ uc }: { uc: UseCase }) {
  return (
    <div className="uc-s uc-s--why">
      <div className="uc-s__main">
        <h3 id="uc-title" className="uc-h1">
          <span style={{ color: MUTED }}>HyperSo for </span>
          {uc.name}
        </h3>
        <p className="uc-lead">{uc.situation}</p>
      </div>
      <aside className="uc-fact uc-fact--plain" aria-hidden="true">
        <CameraView label={uc.rule.zone} />
      </aside>
    </div>
  );
}

function SlideRead({ uc }: { uc: UseCase }) {
  return (
    <div className="uc-s uc-s--two">
      <div className="uc-col">
        <p className="uc-k">Cameras you already have</p>
        <ul className="uc-rows">
          {uc.views.map((d, i) => (
            <li key={d} className="uc-row" style={v(i)}>
              <span className="uc-row__dot" aria-hidden="true" />
              {d}
            </li>
          ))}
        </ul>
        <p className="uc-note">No camera is replaced.</p>
      </div>
      <div className="uc-col uc-col--accent">
        <p className="uc-k">What goes unnoticed</p>
        <p className="uc-body">{uc.missed}</p>
      </div>
    </div>
  );
}

function SlideMatch({ uc }: { uc: UseCase }) {
  return (
    <div className="uc-s uc-s--match">
      <div className="uc-card">
        <p className="uc-k">{uc.rule.zone}</p>
        <ul className="uc-signals">
          {uc.rule.signals.map((s, i) => (
            <li key={s} style={v(i)}>
              {s}
            </li>
          ))}
        </ul>
      </div>
      <div className="uc-arrow" aria-hidden="true">
        <ArrowRight strokeWidth={1.6} />
      </div>
      <div className="uc-card uc-card--offer">
        <p className="uc-k" style={{ color: 'oklch(100% 0 0 / 0.75)' }}>
          Who hears
        </p>
        <p className="uc-offer">{uc.rule.to}</p>
        <p className="uc-note" style={{ color: 'oklch(100% 0 0 / 0.7)' }}>
          One named person, on their phone.
        </p>
      </div>
    </div>
  );
}

function SlideAlert({ uc }: { uc: UseCase }) {
  return (
    <div className="uc-s uc-s--email">
      <div className="uc-mbox">
        <div className="uc-mbox__bar" aria-hidden="true">
          <span className="uc-mbox__dots">
            <i />
            <i />
            <i />
          </span>
          <span className="uc-mbox__folder">Alert</span>
        </div>
        <div className="uc-mbox__head">
          <p className="uc-mbox__subj">{uc.alert.title}</p>
          <div className="uc-mbox__meta">
            <span className="uc-mbox__av" aria-hidden="true">
              HS
            </span>
            <div className="uc-mbox__who">
              <p>
                <b>HyperSo</b>
              </p>
              <p>to {uc.rule.to}</p>
            </div>
            <span className="uc-mbox__date">Example</span>
          </div>
        </div>
        <div className="uc-mbox__body">
          <p>{uc.alert.line}</p>
        </div>
      </div>

      <div className="uc-why">
        <p className="uc-k">What happens next</p>
        <ol className="uc-srcs">
          {[
            ['Tap', 'Fixed or Not an issue. Nothing to install.'],
            ['No tap', 'After five minutes it goes to the manager.'],
            ['Weekly', 'The event goes into the report.'],
          ].map(([k, note], i) => (
            <li key={k} className="uc-src uc-src--record" data-n={i + 1} style={v(i + 1)}>
              <span className="uc-src__n">{i + 1}</span>
              <span className="uc-src__txt">
                <b>{k}</b>
                {note}
              </span>
            </li>
          ))}
        </ol>
        <p className="uc-note">An example alert. HyperSo is still being built.</p>
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function SlideRules(_props: { uc: UseCase }) {
  return (
    <div className="uc-s uc-s--send">
      <ul className="uc-rules">
        {PRIVACY_RULES.map((r, i) => (
          <li key={r} style={v(i)}>
            <span className="uc-rules__tick" aria-hidden="true">
              <Check strokeWidth={2.4} />
            </span>
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}

const SLIDES: ReadonlyArray<(p: { uc: UseCase }) => ReactNode> = [SlideWhy, SlideRead, SlideMatch, SlideAlert, SlideRules];

/* ── the 16:9 deck ───────────────────────────────────────────────────────── */

function Deck({ uc, index, go }: { uc: UseCase; index: number; go: (i: number) => void }) {
  /* slides enter from the side you are moving toward */
  const prev = useRef(index);
  const [dir, setDir] = useState(1);
  useEffect(() => {
    if (index !== prev.current) setDir(index > prev.current ? 1 : -1);
    prev.current = index;
  }, [index]);
  return (
    <div className="uc-deck">
      {/* progress rail */}
      <ol className="uc-rail" aria-label="Slides">
        {SLIDE_TITLES.map((t, i) => (
          <li key={t}>
            <button
              type="button"
              onClick={() => go(i)}
              aria-current={i === index ? 'step' : undefined}
              className="uc-rail__btn"
              data-done={i < index ? '' : undefined}
            >
              <span className="uc-rail__bar" />
              <span className="uc-rail__label">{t}</span>
            </button>
          </li>
        ))}
      </ol>

      {/* desktop and tablet: one fixed 16:9 stage */}
      <div className="uc-stage" aria-live="polite" style={{ '--dir': dir } as CSSProperties}>
        {SLIDES.map((S, i) => (
          <section
            key={i}
            className="uc-slide"
            data-active={i === index ? '' : undefined}
            aria-hidden={i !== index}
            aria-label={`${i + 1} of ${SLIDES.length}: ${SLIDE_TITLES[i]}`}
          >
            <p className="uc-slide__title">{SLIDE_TITLES[i]}</p>
            <S uc={uc} />
          </section>
        ))}
      </div>

      {/* phones: the same slides, stacked */}
      <div className="uc-stack">
        {SLIDES.map((S, i) => (
          <section key={i} className="uc-stack__card">
            <p className="uc-slide__title">{SLIDE_TITLES[i]}</p>
            <S uc={uc} />
          </section>
        ))}
      </div>

      <div className="uc-ctrl">
        <button type="button" className="uc-ctrl__btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide">
          <ArrowLeft size={16} strokeWidth={1.7} />
        </button>
        <span className="uc-ctrl__count" style={{ color: MUTED }}>
          {index + 1} / {SLIDES.length}
        </span>
        <button
          type="button"
          className="uc-ctrl__btn"
          onClick={() => go(index + 1)}
          disabled={index === SLIDES.length - 1}
          aria-label="Next slide"
        >
          <ArrowRight size={16} strokeWidth={1.7} />
        </button>
      </div>
    </div>
  );
}

/* ── section ─────────────────────────────────────────────────────────────── */

export default function UseCasesSection() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<UseCase | null>(null);
  const [index, setIndex] = useState(0);

  const go = useCallback((i: number) => setIndex(Math.max(0, Math.min(SLIDES.length - 1, i))), []);

  const show = (uc: UseCase, from?: HTMLElement) => {
    setOpen(uc);
    setIndex(0);
    const d = dialogRef.current;
    /* the pop-up grows out of the tile that opened it, and shrinks back into it */
    if (d && from) {
      const r = from.getBoundingClientRect();
      d.style.setProperty('--ox', `${Math.round(r.left + r.width / 2 - window.innerWidth / 2)}px`);
      d.style.setProperty('--oy', `${Math.round(r.top + r.height / 2 - window.innerHeight / 2)}px`);
    }
    if (d && !d.open) d.showModal();
  };
  const close = () => dialogRef.current?.close();

  /* one light follows the pointer across the grid and lights the hairlines near it */
  const onGridMove = (e: RPointerEvent<HTMLUListElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onClose = () => {
      document.documentElement.style.overflow = '';
      setOpen(null);
    };
    d.addEventListener('close', onClose);
    return () => d.removeEventListener('close', onClose);
  }, []);

  /* while open: lock the page, and let the arrow keys move between slides */
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(SLIDES.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <Band tone="flat" id="use-cases" disorder={BAND_DISORDER['use-cases']}>
      <SectionHeader section={{ eyebrow: '', title: USE_CASES_TITLE, lead: '' }} align="center" as="h1" />

      <div className="uc-frame mx-auto mt-14 max-w-[1080px]">
        {/* registration marks at the four corners of the grid */}
        <i className="uc-reg uc-reg--tl" aria-hidden="true" />
        <i className="uc-reg uc-reg--tr" aria-hidden="true" />
        <i className="uc-reg uc-reg--bl" aria-hidden="true" />
        <i className="uc-reg uc-reg--br" aria-hidden="true" />
        <ul className="uc-grid" onPointerMove={onGridMove}>
          {USE_CASES.map((uc, i) => (
            <li key={uc.slug} className="uc-cell" style={{ '--d': (i % 4) + Math.floor(i / 4) } as CSSProperties}>
              <button type="button" onClick={(e) => show(uc, e.currentTarget)} aria-haspopup="dialog" className="uc-tile">
                <span className="uc-tile__corners" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span className="uc-tile__top">
                  <IndustryGlyph slug={uc.slug} className="uc-tile__glyph" />
                  <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" className="uc-tile__go" />
                </span>
                <span className="uc-tile__name">{uc.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="uc-title"
        className="uc-pop"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="uc-pop__inner" data-lenis-prevent>
          <button type="button" onClick={close} aria-label="Close" className="uc-close">
            <X size={18} strokeWidth={1.7} />
          </button>
          {open ? <Deck uc={open} index={index} go={go} /> : null}
        </div>
      </dialog>
    </Band>
  );
}
