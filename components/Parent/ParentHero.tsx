import Link from 'next/link';
import type { CSSProperties } from 'react';
import '@/app/styles/parent.css';
import TerrainCanvas from './TerrainCanvas';
import { COMPANY_BIO, COMPANY_GITHUB, COMPANY_TAGLINE } from '@/lib/site';

/** The parent company page: title, subtitle, GitHub, Connect. Nothing else (founder, 2026-12-03). */
export default function ParentHero() {
  return (
    <section data-testid="parent-hero" className="pv-hero">
      <TerrainCanvas />
      <div className="pv-hero__inner">
        <h1 className="pv-title font-display-xl" aria-label={COMPANY_TAGLINE}>
          {COMPANY_TAGLINE.split(' ').map((word, i) => (
            <span key={word} aria-hidden="true">
              <span className="pv-word">
                <span style={{ '--i': i } as CSSProperties}>{word}</span>
              </span>{' '}
            </span>
          ))}
        </h1>
        <p className="pv-sub">
          {COMPANY_BIO.split(/(AI-powered)/).map((part) => (part === 'AI-powered' ? <span key={part} className="pv-keep">{part}</span> : part))}
        </p>
        <div className="pv-actions">
          <Link className="pv-btn pv-btn--solid" href="/contact">
            Connect
            <span className="pv-btn__well" aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path d="M3.25 10.75 10.75 3.25M5.25 3.25h5.5v5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
          <a className="pv-btn pv-btn--quiet" href={COMPANY_GITHUB} target="_blank" rel="noopener noreferrer">
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
