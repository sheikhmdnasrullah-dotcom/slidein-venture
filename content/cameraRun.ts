/**
 * The one example run shown across the HyperSo page. Everything here is made up to show the
 * screens; HyperSo is still being built. Words follow the master plan: plain, no names of
 * workers, no judgement of intent.
 */
export const EXAMPLE = 'Example data';
export const site = { name: 'Example warehouse', profile: '24 cameras' };

export const cameras = ['Dock door 2', 'Forklift aisle', 'East fire exit', 'Stock room'] as const;

export const rules = [
  { zone: 'East fire exit', rule: 'Blocked for 2 minutes' },
  { zone: 'Dock door 2', rule: 'Trailer waiting 45 minutes' },
  { zone: 'Stock room', rule: 'Entry after closing' },
] as const;

export const calibration = [
  ['Glare on the aisle lens', 'masked'],
  ['Shift change crowd', 'rule adjusted'],
  ['Parked pallet jack', 'ignored'],
] as const;

export const alert = {
  to: 'Shift lead',
  title: 'East fire exit blocked',
  detail: '2 minutes',
  time: '10:02',
};

export const escalation = [
  ['10:02', 'Sent to the shift lead'],
  ['10:07', 'No tap. Sent to the warehouse manager'],
  ['10:11', 'Marked Fixed'],
] as const;

export const report = [
  { zone: 'East fire exit', tag: 'Fixed', tone: 'sg-tag--yes' },
  { zone: 'Dock door 2', tag: 'Fixed', tone: 'sg-tag--yes' },
  { zone: 'Stock room', tag: 'Not an issue', tone: '' },
] as const;

export const cameraHealth = [
  ['Dock door 2', 'Online'],
  ['Forklift aisle', 'Online'],
  ['East fire exit', 'Online'],
  ['Stock room', 'Picture too dark'],
] as const;
