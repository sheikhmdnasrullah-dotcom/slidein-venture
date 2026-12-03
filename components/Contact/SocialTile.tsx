/** A platform's logo as a solid tile in its own colours: recognised at a glance. */
import type { SocialId } from '@/content/contact';
import { SocialGlyph, SOCIAL_BRAND } from './SocialGlyphs';

const FILL: Partial<Record<SocialId, string>> = {
  instagram: 'radial-gradient(circle at 30% 108%, #FFD776 0%, #F3732E 24%, #E1306C 48%, #A12FA6 70%, #4F5BD5 94%)',
};

export default function SocialTile({ id, size = 44 }: { id: SocialId; size?: number }) {
  const { brand, on } = SOCIAL_BRAND[id];
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        color: on,
        background: FILL[id] ?? brand,
        boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.22), inset 0 0 0 1px rgb(255 255 255 / 0.10), 0 10px 18px -12px rgb(0 0 0 / 0.55)',
      }}
    >
      <SocialGlyph id={id} size={Math.round(size * (id === 'x' ? 0.42 : id === 'facebook' || id === 'github' ? 0.56 : 0.48))} />
    </span>
  );
}
