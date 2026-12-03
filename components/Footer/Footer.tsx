import Link from 'next/link';
import { Section } from '@/components/Section';
import { LogoWordmark } from '@/components/Brand/Logo';
import SocialTile from '@/components/Contact/SocialTile';
import { Text } from '@/components/Type/Type';
import { SOCIAL_LINKS } from '@/lib/site';
import type { SocialId } from '@/content/contact';

/** The company footer: the name, the official channels, the year. Not shown inside HyperSo. */
export default function Footer() {
  return (
    <Section
      tone="terminal"
      pad="none"
      as="footer"
      className="relative px-6 md:px-10 pt-[clamp(2.5rem,5vw,3.5rem)] pb-[calc(env(safe-area-inset-bottom,0px)+1.75rem)]"
    >
      <div className="mx-auto flex w-full max-w-[1072px] flex-col items-center gap-7 md:flex-row md:justify-between">
        <Link
          href="/"
          className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--surface-2)]"
        >
          <LogoWordmark size="24px" />
        </Link>
        <ul className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {SOCIAL_LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`SlideIn Venture on ${link.label}`}
                title={link.label}
                className="block rounded-[13px] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-95 motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-ring)]"
              >
                <SocialTile id={link.label.toLowerCase() as SocialId} size={40} />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="mx-auto mt-8 w-full max-w-[1072px] border-t border-[var(--rule-strong)] pt-5 text-center md:text-left">
        <Text variant="small" text={`© ${new Date().getFullYear()} SlideIn Venture`} />
      </div>
    </Section>
  );
}
