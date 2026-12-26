import { ArrowRight } from 'lucide-react';
import { BOOK_LABEL, CALENDAR_URL } from '@/content/contact';
import { Band } from './primitives';

export default function ClosingLoop() {
  return (
    <Band id="loop">
      <div className="hs-finish">
        <h2>Every week tunes the next.</h2>
        <p>Each Fixed or Not an issue tap is recorded, so your rules get sharper over time.</p>
        <a href={CALENDAR_URL} target="_blank" rel="noopener noreferrer">
          {BOOK_LABEL}<ArrowRight size={18} aria-hidden />
        </a>
      </div>
    </Band>
  );
}
