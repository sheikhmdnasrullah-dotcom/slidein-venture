/* Decides what HyperSo does next: a short scene for each spot, interrupted by reactions to the visitor. */
import type { Act, Beat, Feeling, Mood, Move, Pose, PropSet } from './acts';

const b = (pose: Pose, mood: Mood, dur: number, move: Move = 'none'): Beat => ({ pose, mood, dur, move });

/* each scene plays in order; `back` is where it loops to, so a greeting happens only once.
   `still` is the moment shown when the visitor prefers reduced motion. */
type Scene = { beats: Beat[]; back?: number; prop?: PropSet; still: { beat: number; at: number } };
const scene = (beats: Beat[], still = { beat: 0, at: 5.6 }, prop?: PropSet, back?: number): Scene => ({ beats: prop ? beats.map((x) => ({ ...x, prop })) : beats, prop, still, back });

/* Qualify is choreographed to its props: one decision every 0.95s, matching props.ts */
const SORT = [true, false, true, false, false, true].flatMap((keep) => keep
  ? [b('sort-l', 'focused', 0.38, 'pick'), b('sort-r', 'happy', 0.57, 'pick')]
  : [b('sort-l', 'focused', 0.38, 'pick'), b('shrug', 'determined', 0.57, 'shake')]);

const SCENES: Record<Act, Scene> = {
  hello: scene([b('wave', 'happy', 2.4, 'wave'), b('wave', 'wink', 1.0, 'wave'),
    b('stand', 'smile', 2.2, 'sway'), b('peek', 'curious', 2.2, 'scan'), b('stand', 'neutral', 2.4), b('clap', 'happy', 1.4, 'clap'), b('proud', 'proud', 2.0, 'nod'), b('wave', 'happy', 1.8, 'wave')],
    { beat: 0, at: 0 }, undefined, 2),
  /* preparing the master playbook: gathers the loose pages from both sides, binds them, presents the book */
  playbook: scene([b('stand', 'curious', 0.7, 'scan'), b('sort-l', 'focused', 0.55, 'pick'), b('sort-r', 'focused', 0.55, 'pick'), b('sort-l', 'determined', 0.55, 'pick'), b('sort-r', 'determined', 0.55, 'pick'),
    b('tune', 'focused', 1.3, 'tune'), b('present', 'excited', 1.2, 'pop'), b('present', 'proud', 2.2, 'nod'), b('cheer', 'happy', 1.3, 'bounce')], { beat: 7, at: 6 }, 'playbook'),
  /* one person at a time: the light moves along the people, and he turns to each in turn (props.ts) */
  single: scene([b('stand', 'curious', 0.5, 'scan'), b('sort-l', 'focused', 1.1, 'pick'), b('sort-l', 'happy', 1.1, 'pick'), b('sort-r', 'focused', 1.1, 'pick'), b('sort-r', 'happy', 1.1, 'pick'), b('sort-r', 'wink', 1.1, 'pick'), b('point', 'proud', 1.6, 'nod')], { beat: 1, at: 1.4 }, 'single'),
  /* sleeves up, turn the settings, check them off */
  configure: scene([b('stretch', 'determined', 0.7, 'pop'), b('tune', 'focused', 2.4, 'tune'), b('tune', 'determined', 1.8, 'tune'), b('clap', 'happy', 0.9, 'clap'), b('proud', 'proud', 1.8, 'nod')], { beat: 2, at: 5.6 }, 'configure'),
  discover: scene([b('scope', 'curious', 3.2, 'scope'), b('oh', 'surprised', 0.8, 'pop'), b('point', 'excited', 1.4, 'nod'), b('scope', 'curious', 1.8, 'scope'), b('cheer', 'excited', 1.2, 'bounce')], { beat: 3, at: 6 }, 'discover'),
  research: scene([b('type', 'focused', 2.4, 'type'), b('type', 'curious', 1.8, 'type'), b('type', 'thinking', 1.4, 'type'), b('type', 'surprised', 0.8, 'pop'), b('type', 'smile', 2.2, 'type')], { beat: 4, at: 6.4 }, 'research'),
  qualify: scene([b('stand', 'curious', 0.8, 'scan'), ...SORT, b('proud', 'proud', 2.1, 'nod')], { beat: 13, at: 7.4 }, 'qualify'),
  personalize: scene([b('write', 'focused', 2.4, 'write'), b('write', 'curious', 1.4, 'write'), b('write', 'smile', 1.7, 'write'), b('write', 'proud', 2.3, 'nod')], { beat: 3, at: 6.4 }, 'personalize'),
  outreach: scene([b('stop-and-ask', 'asking', 2.35, 'tilt'), b('stop-and-ask', 'excited', 0.65, 'pop'), b('fly', 'excited', 2.7, 'fly'), b('fly', 'happy', 2.7, 'fly'), b('wave', 'proud', 1.8, 'wave')], { beat: 0, at: 1 }, 'outreach'),
  converse: scene([b('listen', 'curious', 1.8, 'tilt'), b('sort-r', 'happy', 0.75, 'nod'), b('listen', 'smile', 1.45, 'tilt'), b('sort-r', 'determined', 0.75, 'nod'), b('listen', 'thinking', 1.45, 'tilt'), b('sort-r', 'happy', 0.75, 'nod'), b('proud', 'proud', 1.4, 'sway')], { beat: 2, at: 3.4 }, 'converse'),
  guard: scene([b('guard', 'determined', 2.4, 'sway'), b('guard', 'focused', 1.8, 'shake'), b('guard', 'proud', 2.2, 'nod'), b('guard', 'wink', 1.0)], { beat: 2, at: 5 }, 'guard'),
  lounge: scene([b('sit', 'smile', 3.2, 'swing'), b('sit', 'curious', 2.0, 'scan'), b('sit', 'neutral', 3.0, 'swing'), b('sit', 'wink', 1.0), b('sit', 'proud', 2.4, 'sway')], { beat: 0, at: 0 }),
  greet: scene([b('wave', 'happy', 2.4, 'wave'), b('wave', 'wink', 1.2, 'wave'), b('step', 'smile', 1.6, 'walk'), b('kick', 'happy', 1.4, 'dance'), b('stand', 'curious', 2.0, 'scan')], { beat: 0, at: 0 }),
  celebrate: scene([b('cheer', 'excited', 2.0, 'bounce'), b('kick', 'happy', 1.4, 'dance'), b('clap', 'happy', 1.4, 'clap'), b('proud', 'proud', 1.8, 'nod')], { beat: 0, at: 1 }, 'confetti'),
  travel: scene([b('run', 'determined', Infinity, 'walk')], { beat: 0, at: 0 }),
};

/** How long one full pass of a scene takes, in seconds. */
export const period = (act: Act) => SCENES[act].beats.reduce((s, x) => s + x.dur, 0);
export const stillOf = (act: Act) => { const s = SCENES[act]; return { beat: s.beats[s.still.beat], clock: s.still.at }; };

/* ── feelings: short scenes of their own. The unhappy ones are brief and always end well, because a
   visitor should never be made to feel blamed. ── */
const felt = (feel: Feeling, prop: PropSet | undefined, beats: Beat[]): Beat[] => beats.map((x) => ({ ...x, feel, prop }));
const FEELINGS: Record<Feeling, Beat[]> = {
  happy: felt('happy', 'sparkle', [b('cheer', 'happy', 1.5, 'bounce'), b('wave', 'wink', 1.0, 'wave')]),
  excited: felt('excited', 'sparkle', [b('oh', 'excited', 0.6, 'pop'), b('kick', 'excited', 1.4, 'dance'), b('cheer', 'excited', 1.0, 'bounce')]),
  scared: [...felt('scared', 'alarm', [b('oh', 'scared', 0.45, 'recoil'), b('cower', 'scared', 1.5, 'tremble')]), ...felt('relieved', undefined, [b('peek', 'worried', 0.8, 'scan'), b('stand', 'smile', 0.9, 'nod')])],
  sad: felt('sad', 'rain', [b('droop', 'sad', 1.4, 'sigh'), b('droop', 'sad', 2.2, 'shake'), b('stand', 'worried', 1.6, 'scan')]),
  relieved: felt('relieved', 'sparkle', [b('oh', 'surprised', 0.5, 'pop'), b('cheer', 'happy', 1.2, 'bounce'), b('wave', 'love', 1.3, 'wave')]),
  bored: felt('bored', 'dots', [b('slump', 'bored', 2.4, 'sigh'), b('slump', 'bored', 1.4, 'scan'), b('kick', 'bored', 1.2, 'sway'), b('stretch', 'sleepy', 1.4, 'sigh')]),
  workaholic: felt('workaholic', 'overtime', [b('stretch', 'driven', 0.7, 'pop'), b('type', 'driven', 2.8, 'type'), b('type', 'focused', 2.0, 'type'), b('type', 'driven', 2.6, 'type'), b('type', 'worried', 0.9, 'tremble')]),
  proud: felt('proud', 'sparkle', [b('proud', 'proud', 2.2, 'nod')]),
  love: felt('love', 'hearts', [b('clap', 'love', 2.2, 'melt'), b('clap', 'love', 1.2, 'bounce')]),
  shy: felt('shy', 'hearts', [b('cower', 'smile', 1.6, 'sway'), b('peek', 'wink', 1.2, 'tilt')]),
  curious: felt('curious', 'wonder', [b('peek', 'curious', 1.7, 'tilt')]),
  annoyed: [...felt('annoyed', 'steam', [b('proud', 'annoyed', 1.1, 'stomp'), b('proud', 'annoyed', 1.1, 'shake')]), ...felt('relieved', undefined, [b('stand', 'wink', 1.0, 'nod')])],
  dizzy: felt('dizzy', undefined, [b('shrug', 'confused', 2.2, 'dizzy'), b('droop', 'sad', 1.2, 'shake'), b('stand', 'smile', 1.0, 'nod')]),
  surprised: felt('surprised', undefined, [b('oh', 'surprised', 0.9, 'pop'), b('wave', 'happy', 1.3, 'wave')]),
  sleepy: felt('sleepy', 'zzz', [b('stretch', 'sleepy', 2.0), b('droop', 'sleepy', Infinity, 'doze')]),
};
/* a feeling only breaks into another one that matters less */
const WEIGHT: Record<Feeling, number> = { curious: 1, bored: 1, workaholic: 1, proud: 1, sleepy: 1, shy: 2, sad: 2, excited: 3, happy: 3, relieved: 3, surprised: 3, love: 4, scared: 5, dizzy: 6, annoyed: 7 };

/* a press picks the next one of these; three quick presses make him dizzy, more make him cross */
const PRESSED: Beat[] = [...FEELINGS.happy.slice(0, 1), b('wave', 'wink', 1.6, 'wave'), b('kick', 'happy', 1.4, 'spin'), b('clap', 'love', 1.4, 'clap'), b('oh', 'surprised', 1.1, 'pop'), b('kick', 'excited', 1.8, 'dance')];
const HOVER = FEELINGS.curious;
const WAKE = FEELINGS.surprised;
const NAP = FEELINGS.sleepy;
const NAP_AFTER = 45;
/* left alone he gets bored, then buries himself in work, then is pleased with himself */
const BORED_AFTER = 14;
const RESTLESS = [...FEELINGS.bored, ...FEELINGS.workaholic, ...FEELINGS.proud];

export type Cue = 'press' | 'hover';

/* the greeting at the top of the page: the sound and this are started together */
const LAUGH = [b('wave', 'excited', 1.05, 'laugh'), b('wave', 'happy', 1.3, 'wave'), b('wave', 'wink', 0.8, 'wave')];

export function makeDirector() {
  let act: Act = 'hello', started = false, index = 0, left = 0, age = 0;
  let queue: Beat[] = [], now: Beat | null = null, napping = false, restless = false, reacting = 0;
  let quiet = 0, presses: number[] = [], pick = 0, lastHover = -99, clock = 0;

  const next = (beats: Beat[]) => { queue = beats.slice(1); now = beats[0]; left = now.dur; age = 0; };
  /* a reaction starts its own clock, which its little signs follow */
  const play = (beats: Beat[]) => { reacting = 0; next(beats); };
  const resume = () => { now = SCENES[act].beats[index]; left = now.dur; age = 0; };
  /* the visitor is back: if he was asleep or had wandered off into boredom or work, he notices */
  const wake = () => { quiet = 0; if (napping || restless) { napping = restless = false; play(WAKE); } };

  const arrive = (to: Act) => { act = SCENES[to] ? to : 'greet'; started = true; index = 0; queue = []; napping = restless = false; quiet = 0; clock = 0; resume(); };

  return {
    arrive,
    laugh() { napping = restless = false; quiet = 0; play(LAUGH); },
    /* the visitor did something */
    stir: wake,
    feel(kind: Feeling) {
      const busy = now?.feel && (queue.length || left > 0) && !napping && !restless;
      if (busy && WEIGHT[now!.feel!] >= WEIGHT[kind]) return;
      napping = restless = false; quiet = 0; play(FEELINGS[kind]);
    },
    cue(kind: Cue, t: number) {
      if (kind === 'hover') {
        if (napping || restless) return wake();
        if (!queue.length && !now?.prop && t - lastHover > 7) { lastHover = t; play(HOVER); }
        return;
      }
      quiet = 0; napping = restless = false;
      presses = [...presses.filter((p) => t - p < 5), t];
      const quick = presses.filter((p) => t - p < 1.6).length;
      if (presses.length >= 7) { presses = []; play(FEELINGS.annoyed); }
      else if (quick >= 3) play(FEELINGS.dizzy);
      else play([{ feel: 'happy', ...PRESSED[pick++ % PRESSED.length] }]);
    },
    step(dt: number): { beat: Beat; age: number; clock: number } {
      if (!started) arrive('greet');
      quiet += dt; age += dt; left -= dt; reacting += dt;
      if (!napping && quiet > NAP_AFTER && act !== 'travel') { napping = true; restless = false; play(NAP); }
      else if (!napping && !restless && !queue.length && act !== 'travel' && quiet > Math.max(BORED_AFTER, period(act) + 3) && quiet < BORED_AFTER + 12) { restless = true; play(RESTLESS); }
      if (left <= 0) {
        const spare = -left;
        if (queue.length) next(queue);
        else if (napping) resume();
        else {
          const s = SCENES[act];
          restless = false;
          if (s.beats[index] === now) index = index + 1 < s.beats.length ? index + 1 : s.back ?? 0;
          resume(); left -= spare; age = spare;
        }
      }
      /* the scene clock: how far into this pass of the scene we are, which the props follow */
      const s = SCENES[act];
      if (s.beats[index] === now) clock = s.beats.slice(0, index).reduce((sum, x) => sum + x.dur, 0) + age;
      else if (now!.feel) clock = reacting;
      return { beat: now!, age, clock };
    },
  };
}
