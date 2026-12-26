/**
 * USE CASES: one short slide article per industry, the five priority industries in the master
 * plan. HyperSo is still being built, so every screen and number here is an example. No
 * customers, no results, no figures without a source.
 */

export type UseCase = {
  slug: string;
  name: string;
  /** Slide 1: two or three plain sentences about the situation. */
  situation: string;
  /** Slide 2: camera views the business already has. */
  views: string[];
  /** Slide 2: what goes unnoticed on them today. */
  missed: string;
  /** Slide 3: one rule. */
  rule: { zone: string; signals: string[]; to: string };
  /** Slide 4: the alert that rule would send. */
  alert: { title: string; line: string };
};

export const USE_CASES_TITLE = 'Use cases';

export const SLIDE_TITLES = [
  'Why it fits',
  'What your cameras already see',
  'You choose the rule',
  'The alert',
  'Privacy and limits',
] as const;

/** The approved wording for the default international set-up (master plan, 3.4, mode 2A). */
export const PRIVACY_LINE =
  'Faces are blurred on your own PC before any picture leaves your site. Your private server processes blurred frames in memory and does not store video.';

export const PRIVACY_RULES = [
  PRIVACY_LINE,
  'No facial recognition, and no tracking of a person from camera to camera.',
  'Reports cover zones and delays, never named workers or shoppers.',
  'A person always decides. An alert is a moment to check, not an accusation.',
  'HyperSo assists your team. It is not a certified fire-safety device.',
] as const;

export const USE_CASES: UseCase[] = [
  {
    slug: 'warehousing',
    name: 'Warehousing and 3PL',
    situation:
      'Trucks wait at the dock while forklifts and people share the aisles. The cameras record it, and nobody has time to watch.',
    views: ['Dock doors', 'Forklift aisles', 'Fire exits', 'Yard and cage'],
    missed: 'A trailer standing at the door with nothing moving, or a pallet left across an exit.',
    rule: { zone: 'Dock door 2', signals: ['A trailer is at the door', 'No movement for 45 minutes', 'During shift hours'], to: 'Shift lead' },
    alert: { title: 'Dock door 2 waiting', line: 'A trailer has been at the door for 45 minutes with no movement.' },
  },
  {
    slug: 'cold-storage',
    name: 'Cold storage',
    situation:
      'A freezer door propped open costs power and puts stock at risk. It is easy to miss on a busy shift.',
    views: ['Freezer doors', 'Cold dock', 'Staging area', 'Cold-room exit'],
    missed: 'A door left open, or pallets waiting outside the cold room.',
    rule: { zone: 'Freezer door 1', signals: ['The door is open', 'For longer than your limit', 'At any hour'], to: 'Site manager' },
    alert: { title: 'Freezer door 1 open', line: 'The door has stayed open past the limit you set.' },
  },
  {
    slug: 'manufacturing',
    name: 'Food and manufacturing',
    situation:
      'Safety gear, machine zones and exits are checked on a walk round. Between walks, nobody is looking.',
    views: ['Line ends', 'Machine areas', 'Dispatch bay', 'Exits'],
    missed: 'Someone in a marked zone without a vest, or a blocked exit.',
    rule: { zone: 'Machine area', signals: ['A person is inside the zone', 'No safety vest is seen', 'While the line runs'], to: 'Safety manager' },
    alert: { title: 'Safety gear missing', line: 'A person is in the machine area and no vest is seen.' },
  },
  {
    slug: 'retail',
    name: 'Retail chains',
    situation:
      'Queues build at the till and the back door opens after hours. The store manager cannot watch every screen in every store.',
    views: ['Checkouts', 'Receiving door', 'Stock room', 'Aisles'],
    missed: 'A long queue, a shelf left empty, or an entry to the stock room after closing.',
    rule: { zone: 'Stock room', signals: ['Someone enters', 'After closing time', 'Any day of the week'], to: 'Store manager' },
    alert: { title: 'Entry after closing', line: 'Someone entered the stock room after closing time.' },
  },
  {
    slug: 'garments',
    name: 'Garment factories',
    situation:
      'A blocked exit can fail a buyer audit. This is planned for Bangladesh after our first international customers.',
    views: ['Stairs and exits', 'Fabric store', 'Dispatch dock', 'Cutting and packing'],
    missed: 'Cartons stacked across an exit, or work piling up between sections.',
    rule: { zone: 'Stair exit', signals: ['Something is in the exit zone', 'For more than 2 minutes', 'During working hours'], to: 'Floor supervisor' },
    alert: { title: 'Stair exit blocked', line: 'The exit has been blocked for 2 minutes.' },
  },
];
