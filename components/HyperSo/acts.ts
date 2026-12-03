/** The official poses (02_BRAND_KIT/09_Mascot_Pip). */
export type Pose =
  | 'stand' | 'wave' | 'point' | 'cheer' | 'hold-letter' | 'deliver' | 'search' | 'think' | 'stop-and-ask' | 'present' | 'run' | 'sit'
  | 'shrug' | 'proud' | 'clap' | 'peek' | 'droop' | 'stretch' | 'step' | 'kick' | 'oh'
  | 'tune' | 'tune-b' | 'scope' | 'type' | 'type-b' | 'write' | 'write-b' | 'sort-l' | 'sort-r' | 'fly' | 'listen' | 'super' | 'guard';

/** The seven stages of a run: each has its own scene and props. */
export type StageAct = 'configure' | 'discover' | 'research' | 'qualify' | 'personalize' | 'outreach' | 'converse';

/** What a spot asks of him. "travel" is the run between two stages of the closing ring. */
export type Act = StageAct | 'hello' | 'playbook' | 'single' | 'guard' | 'lounge' | 'greet' | 'celebrate' | 'travel';

/** The emotions his two strokes of light and his cap can show. */
export type Mood =
  | 'neutral' | 'smile' | 'happy' | 'excited' | 'proud' | 'surprised' | 'curious' | 'thinking' | 'focused'
  | 'determined' | 'confused' | 'worried' | 'sad' | 'asking' | 'sleepy' | 'blink' | 'wink';

/** Body movements laid on top of a pose. */
export type Move = 'none' | 'nod' | 'shake' | 'bounce' | 'sway' | 'scan' | 'tilt' | 'dance' | 'pop' | 'spin' | 'dizzy' | 'swing' | 'walk' | 'wave' | 'clap' | 'doze'
  | 'tune' | 'scope' | 'type' | 'write' | 'pick' | 'fly' | 'laugh';

export type PropSet = StageAct | 'guard' | 'playbook' | 'single' | 'confetti';

export type Beat = { pose: Pose; mood: Mood; move: Move; dur: number; prop?: PropSet };
