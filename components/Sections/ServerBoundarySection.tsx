import Image from 'next/image';
import { PRIVACY_LINE } from '@/content/useCases';
import { Band } from './primitives';

export default function ServerBoundarySection() {
  return (
    <Band id="server">
      <div className="hs-safe">
        <div className="hs-safe-art">
          <Image src="/hyperso/objects/privacy.webp" width={840} height={760} unoptimized alt="" />
        </div>
        <div>
          <h2>We never store your video.</h2>
          <p>{PRIVACY_LINE}</p>
        </div>
      </div>
    </Band>
  );
}
