export const META = {
  title: 'Pricing · HyperSo',
  description: 'Planned monthly prices for HyperSo by number of cameras. The product is still being built.',
} as const;

/**
 * PLANNED PACKAGES, copied from the master plan, chapter 5.2 (international). They are not yet
 * tested with customers. Change them together with docs/pricing/quote.py.
 */
export const PACKAGES = [
  { name: 'Warehouse Core', upTo: 24, monthly: 1320, setup: 999 },
  { name: 'Industrial Pro', upTo: 64, monthly: 2920, setup: 1999 },
  { name: 'Multi-Site Enterprise', upTo: 150, monthly: 5328, setup: 3999 },
] as const;

export const DEFAULT_CAMERAS = 24;
export const MAX_CAMERAS = 9999;
export const AUDIT_USD = 490;

export const packageFor = (cameras: number) => PACKAGES.find((p) => cameras <= p.upTo);
