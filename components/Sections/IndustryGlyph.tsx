/**
 * One small line mark per industry, drawn on a 48 x 48 grid with a 1.5 stroke.
 * Ink paths carry the shape; the accent path is the one thing that matters
 * for that business (the roof, the cross, the flag). Every path has
 * pathLength 1 so the same CSS can draw any of them in.
 */
import type { CSSProperties } from 'react';

const circ = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;

type Mark = { ink: string[]; accent: string[] };

const MARKS: Record<string, Mark> = {
  warehousing: {
    ink: ['M6 41 H42', 'M9 41 V19 L24 10 L39 19 V41', 'M16 41 V26 H32 V41'],
    accent: ['M16 31 H32', 'M16 36 H32'],
  },
  'cold-storage': {
    ink: ['M24 7 V41', 'M9.3 15.5 L38.7 32.5', 'M38.7 15.5 L9.3 32.5'],
    accent: ['M19 10 L24 15 L29 10', 'M19 38 L24 33 L29 38'],
  },
  manufacturing: {
    ink: ['M6 41 H42', 'M9 41 V22 L19 29 V22 L29 29 V22 L39 29 V41'],
    accent: ['M33 25 V9 H39 V29'],
  },
  retail: {
    ink: ['M11 18 H37 L34.5 41 H13.5 Z'],
    accent: ['M18.5 18 V14.5 C18.5 8 29.5 8 29.5 14.5 V18'],
  },
  garments: {
    ink: ['M17 9 L7 16 L11 24 L15 22 V40 H33 V22 L37 24 L41 16 L31 9'],
    accent: ['M17 9 C19 15 29 15 31 9'],
  },
};

const FALLBACK: Mark = { ink: [circ(24, 24, 16)], accent: [circ(24, 24, 5)] };

export function IndustryGlyph({ slug, className }: { slug: string; className?: string }) {
  const m = MARKS[slug] ?? FALLBACK;
  let k = 0;
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`ig ${className ?? ''}`}>
      {m.ink.map((d) => (
        <path key={`i${k}`} d={d} pathLength={1} className="ig-p" style={{ '--k': k++ } as CSSProperties} />
      ))}
      {m.accent.map((d) => (
        <path key={`a${k}`} d={d} pathLength={1} className="ig-p ig-a" style={{ '--k': k++ } as CSSProperties} />
      ))}
    </svg>
  );
}

export default IndustryGlyph;
