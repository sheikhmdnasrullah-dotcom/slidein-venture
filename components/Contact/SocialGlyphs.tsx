/**
 * SOCIAL GLYPHS — one 24×24 path set, drawn as FILLS, in real brand colour.
 *
 * Brand marks are solid shapes, not line icons: stroking them at 1.8 like the
 * rest of the site's iconography turns the LinkedIn "in" into mush at 20px.
 * They are the one place the page uses filled glyphs.
 *
 * ── WHY THESE HEXES ARE ALLOWED TO BE HEXES ───────────────────────────────
 * Every other colour on this site comes from the tone contract, and a raw hex
 * in a component is normally a bug (see app/styles/tokens.css). A platform
 * mark is the documented exception, for the same reason the verified badge in
 * ContactSurface keeps its #42A5F5: LinkedIn blue is not a design decision this
 * project gets to make, it is LinkedIn's asset, and re-tinting it to brand
 * orange makes the row read as five orange squares rather than as five
 * recognisable logos. Recognition IS the function here.
 *
 * `website` is the exception's exception — tanim.social is Tanim's own, so it
 * takes the site's own brand orange from the token layer rather than a literal.
 *
 * Each mark also carries an `on` colour: what the glyph becomes once the plate
 * fills with `brand` on hover. GitHub's near-black and LinkedIn's blue both
 * need a paper-coloured glyph on top; none of them is ever pure white (Rule 2).
 */

import type { SocialId } from '@/content/contact';

export interface GlyphBrand {
  /** The plate fill on hover — the platform's own colour. */
  brand: string;
  /** The glyph colour once the plate is filled. */
  on: string;
}

export const SOCIAL_BRAND: Record<SocialId, GlyphBrand> = {
  linkedin: { brand: '#0A66C2', on: '#FFFFFF' },
  youtube: { brand: '#FF0000', on: '#FFFFFF' },
  instagram: { brand: '#E1306C', on: '#FFFFFF' },
  github: { brand: '#0A0A0A', on: '#FFFFFF' },
  x: { brand: '#000000', on: '#FFFFFF' },
  facebook: { brand: '#1877F2', on: '#FFFFFF' },
  crunchbase: { brand: '#146AFF', on: '#FFFFFF' },
  website: { brand: 'var(--scaffold-accent)', on: '#FFFFFF' },
};

const PATHS: Record<SocialId, React.ReactNode> = {
  linkedin: (
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6.5 0h3.83v1.64h.05c.53-.95 1.83-1.96 3.77-1.96C21.3 8.68 22 11.05 22 14.13V21h-4v-6.09c0-1.45-.03-3.32-2.06-3.32-2.06 0-2.38 1.58-2.38 3.21V21h-4V9Z" />
  ),
  github: (
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  ),
  youtube: (
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
  ),
  instagram: (
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849s-.011 3.584-.069 4.849c-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849s.012-3.584.07-4.849c.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948s-.014-3.667-.073-4.948c-.197-4.358-2.621-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
  ),
  x: (
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933Zm-1.29 19.489h2.039L6.486 3.24H4.298Z" />
  ),
  facebook: (
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
  ),
  /* Crunchbase "cb" mark, path from Simple Icons (CC0). */
  crunchbase: <path d="M21.6 0H2.4A2.41 2.41 0 0 0 0 2.4v19.2A2.41 2.41 0 0 0 2.4 24h19.2a2.41 2.41 0 0 0 2.4-2.4V2.4A2.41 2.41 0 0 0 21.6 0zM7.045 14.465A2.11 2.11 0 0 0 9.84 13.42h1.66a3.69 3.69 0 1 1 0-1.75H9.84a2.11 2.11 0 1 0-2.795 2.795zm11.345.845a3.55 3.55 0 0 1-1.06.63 3.68 3.68 0 0 1-3.39-.38v.38h-1.51V5.37h1.5v4.11a3.74 3.74 0 0 1 1.8-.63H16a3.67 3.67 0 0 1 2.39 6.46zm-.223-2.766a2.104 2.104 0 1 1-4.207 0 2.104 2.104 0 0 1 4.207 0z" />,
  website: (
    <path d="M12 1.75A10.25 10.25 0 1 0 22.25 12 10.26 10.26 0 0 0 12 1.75Zm7.4 6.5h-2.85a15.6 15.6 0 0 0-1.6-4.28 8.29 8.29 0 0 1 4.45 4.28ZM12 3.86a13.8 13.8 0 0 1 1.98 4.39h-3.96A13.8 13.8 0 0 1 12 3.86ZM3.94 13.9a8.28 8.28 0 0 1 0-3.8h3.24a17.6 17.6 0 0 0 0 3.8Zm.66 2.1h2.85a15.6 15.6 0 0 0 1.6 4.28A8.29 8.29 0 0 1 4.6 16Zm2.85-8H4.6a8.29 8.29 0 0 1 4.45-4.28A15.6 15.6 0 0 0 7.45 8.1Zm4.55 12.14a13.8 13.8 0 0 1-1.98-4.39h3.96A13.8 13.8 0 0 1 12 20.24Zm2.4-6.34h-4.8a15.7 15.7 0 0 1 0-3.8h4.8a15.7 15.7 0 0 1 0 3.8Zm.55 6.14a15.6 15.6 0 0 0 1.6-4.28h2.85a8.29 8.29 0 0 1-4.45 4.28Zm1.87-6.14a17.6 17.6 0 0 0 0-3.8h3.24a8.28 8.28 0 0 1 0 3.8Z" />
  ),
};

export function SocialGlyph({ id, size = 20 }: { id: SocialId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {PATHS[id]}
    </svg>
  );
}

export default SocialGlyph;
