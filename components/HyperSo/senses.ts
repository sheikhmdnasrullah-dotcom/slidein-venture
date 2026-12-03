/* What HyperSo notices about the visitor. Pure arithmetic on the pointer, so it can be tested
   without a browser. Distances are measured in his own body heights, from the middle of him. */
import type { Feeling } from './acts';

export type Sense = {
  t: number; dt: number;
  /* the pointer, from his middle, and how fast it is moving (body heights, and a second) */
  x: number; y: number; vx: number; vy: number;
  /* the same speed in screen pixels a second, so small robots are not frightened by ordinary movement */
  px: number;
  mouse: boolean; inWindow: boolean;
};

/* how long before the same thing can move him again, in seconds */
const REST: Partial<Record<Feeling, number>> = { scared: 9, love: 8, shy: 22, curious: 16, sad: 30, relieved: 12 };

export function makeSenses() {
  const last: Partial<Record<Feeling, number>> = {};
  let strokes: number[] = [], side = 0, resting = 0, away = 0, gone = 0, missed = false, any = -9;

  const may = (f: Feeling, t: number) => t - (last[f] ?? -99) > (REST[f] ?? 4) && t - any > 1.2;
  const take = (f: Feeling, t: number) => { last[f] = any = t; return f; };

  return function sense(s: Sense): Feeling | null {
    if (!s.mouse) return null;
    /* the visitor's pointer left the window: he misses them, and is relieved when they come back */
    if (!s.inWindow) {
      gone += s.dt; resting = 0;
      if (gone > 1.5 && !missed && may('sad', s.t)) { missed = true; return take('sad', s.t); }
      return null;
    }
    if (gone > 0) { gone = 0; if (missed) { missed = false; any = -9; return take('relieved', s.t); } }

    const far = Math.hypot(s.x, s.y), speed = Math.hypot(s.vx, s.vy);
    const on = Math.abs(s.x) < 0.42 && Math.abs(s.y) < 0.6;

    /* something rushing at him */
    if (far < 1.15 && speed > 5 && s.px > 1700 && s.x * s.vx + s.y * s.vy < 0 && may('scared', s.t)) { strokes = []; return take('scared', s.t); }

    /* gentle strokes back and forth across him */
    if (on && Math.abs(s.vx) > 0.25 && speed < 3.5) {
      const now = Math.sign(s.vx);
      if (side && now !== side) strokes.push(s.t);
      side = now;
    } else if (!on) side = 0;
    strokes = strokes.filter((at) => s.t - at < 2);
    if (strokes.length >= 3 && may('love', s.t)) { strokes = []; return take('love', s.t); }

    /* resting on him and just looking */
    resting = on && speed < 0.06 ? resting + s.dt : 0;
    if (resting > 3 && may('shy', s.t)) { resting = 0; return take('shy', s.t); }

    /* someone coming over after being far off */
    if (far > 3) away += s.dt;
    else if (far < 1.5) { const long = away > 4; away = 0; if (long && may('curious', s.t)) return take('curious', s.t); }
    return null;
  };
}
