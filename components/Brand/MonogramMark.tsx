/**
 * BRAND — the S monogram for brand surfaces that are not the homepage header.
 * The artwork is the approved brand-kit favicon copied into /public; it is
 * painted as a background so the header stays a single inline element and no
 * second image asset has to be declared. The homepage keeps the full wordmark.
 */
import { cn } from '@/lib/utils';

export function MonogramMark({
  size = 24,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn('inline-block shrink-0', className)}
      style={{
        width: size,
        height: size,
        backgroundImage: 'url(/favicon.svg?v=3)',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        backgroundSize: 'contain',
      }}
    />
  );
}

export default MonogramMark;
