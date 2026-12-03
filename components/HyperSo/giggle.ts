/* HyperSo's laugh: a one-second "ha ha", synthesised in the browser, so there is no audio file to
   load and no third-party sound to license. Two syllables: a puff of breath, then a small bright
   voice shaped like the vowel "a", the second one a little higher. */
const SYLLABLES = [
  { at: 0.02, dur: 0.3, pitch: 430 },
  { at: 0.4, dur: 0.46, pitch: 505 },
];
export const GIGGLE_S = 0.95;

export function scheduleGiggle(ctx: BaseAudioContext, start: number) {
  const out = ctx.createDynamicsCompressor();
  out.threshold.value = -16; out.ratio.value = 4;
  const master = ctx.createGain(); master.gain.value = 0.55;
  out.connect(master).connect(ctx.destination);

  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.2), ctx.sampleRate);
  const data = noise.getChannelData(0);
  let seed = 7;
  for (let i = 0; i < data.length; i++) { seed = (seed * 16807) % 2147483647; data[i] = (seed / 2147483647) * 2 - 1; }

  const band = (hz: number, q: number, level: number, to: AudioNode) => {
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = level; f.connect(g).connect(to); return f;
  };

  for (const s of SYLLABLES) {
    const t = start + s.at, end = t + s.dur;
    /* the "h" */
    const breath = ctx.createBufferSource(); breath.buffer = noise;
    const puff = ctx.createGain();
    puff.gain.setValueAtTime(0.0001, t);
    puff.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
    puff.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    breath.connect(band(1500, 0.9, 1, puff)); puff.connect(out);
    breath.start(t); breath.stop(t + 0.12);
    /* the "a" */
    const voice = ctx.createGain();
    voice.gain.setValueAtTime(0.0001, t + 0.035);
    voice.gain.exponentialRampToValueAtTime(1, t + 0.085);
    voice.gain.exponentialRampToValueAtTime(0.35, t + s.dur * 0.65);
    voice.gain.exponentialRampToValueAtTime(0.001, end);
    voice.connect(out);
    const formants = [band(920, 5, 1.7, voice), band(1420, 8, 1.1, voice), band(3050, 9, 0.7, voice)];
    const body = ctx.createBiquadFilter(); body.type = 'lowpass'; body.frequency.value = 700;
    const warmth = ctx.createGain(); warmth.gain.value = 0.22; body.connect(warmth).connect(voice);
    const wobble = ctx.createOscillator(); wobble.frequency.value = 22;
    const depth = ctx.createGain(); depth.gain.value = s.pitch * 0.025; wobble.connect(depth);
    for (const [type, ratio, level] of [['sawtooth', 1, 0.8], ['triangle', 2.005, 0.35]] as const) {
      const o = ctx.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(s.pitch * ratio * 1.02, t);
      o.frequency.exponentialRampToValueAtTime(s.pitch * ratio * 1.2, t + 0.1);
      o.frequency.exponentialRampToValueAtTime(s.pitch * ratio * 0.82, end);
      depth.connect(o.frequency);
      const g = ctx.createGain(); g.gain.value = level; o.connect(g);
      for (const f of formants) g.connect(f);
      g.connect(body);
      o.start(t); o.stop(end + 0.02);
    }
    wobble.start(t); wobble.stop(end + 0.02);
  }
}

let shared: AudioContext | null = null;

/** Plays the laugh now. Resolves false when the browser will not allow sound yet
    (before the visitor has clicked, tapped or pressed a key). */
export async function playGiggle(): Promise<boolean> {
  try {
    shared ??= new AudioContext();
    const ctx = shared;
    if (ctx.state !== 'running') {
      await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 220))]);
      if ((ctx.state as string) !== 'running') return false;
    }
    scheduleGiggle(ctx, ctx.currentTime + 0.03);
    return true;
  } catch {
    return false;
  }
}
