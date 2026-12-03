/**
 * SITE ORIGIN — the single source of truth for the public base URL.
 * Used by canonical metadata, the sitemap and robots. Never invent a
 * fallback: if the deployment origin changes, it changes here.
 */
export const SITE_ORIGIN = 'https://www.slideinventure.com';

/** Official company channels (founder, 2026-12-03). Used by structured data and any future footer. */
export const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/slideinventure/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@SlideInVenture' },
  { label: 'Instagram', href: 'https://www.instagram.com/slidein_venture/' },
  { label: 'GitHub', href: 'https://github.com/SlideIn-Venture' },
  { label: 'X', href: 'https://x.com/SlideIn_Venture' },
  { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61557605615492' },
  { label: 'Crunchbase', href: 'https://www.crunchbase.com/organization/slidein-venture' },
] as const;

/** The official company GitHub organisation (FD-27). */
export const COMPANY_GITHUB = 'https://github.com/SlideIn-Venture';

/** Company bio (founder, 2026-12-03): the subtitle on the parent homepage. */
export const COMPANY_BIO =
  'SlideIn Venture builds intelligent, agentic products and AI-powered solutions that help businesses understand their customers, make better decisions, and serve them better.';

/** Locked brand lines (FD-24/FD-25): do not edit. */
export const COMPANY_TAGLINE = 'Building AI-driven solutions for businesses';
export const COMPANY_DESCRIPTION =
  'SlideIn Venture builds AI products and delivers AI solutions that help businesses understand and serve their customers.';
