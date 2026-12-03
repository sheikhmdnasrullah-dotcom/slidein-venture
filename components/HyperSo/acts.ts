/** The official poses (02_BRAND_KIT/09_Mascot_Pip). */
export type Pose =
  | 'stand' | 'wave' | 'point' | 'cheer' | 'hold-letter' | 'deliver' | 'search' | 'think' | 'stop-and-ask' | 'present' | 'run' | 'sit'
  | 'shrug' | 'proud' | 'clap' | 'peek' | 'droop' | 'stretch' | 'step' | 'kick' | 'oh'
  | 'cower' | 'slump' | 'tune' | 'tune-b' | 'scope' | 'type' | 'type-b' | 'write' | 'write-b' | 'sort-l' | 'sort-r' | 'fly' | 'listen' | 'super' | 'guard';

/** The seven stages of a run: each has its own scene and props. */
export type StageAct = 'configure' | 'discover' | 'research' | 'qualify' | 'personalize' | 'outreach' | 'converse';

/** What a spot asks of him. "travel" is the run between two stages of the closing ring. */
export type Act = StageAct | 'hello' | 'playbook' | 'single' | 'guard' | 'lounge' | 'greet' | 'celebrate' | 'travel';

/** The emotions his two strokes of light and his cap can show. */
export type Mood =
  | 'neutral' | 'smile' | 'happy' | 'excited' | 'proud' | 'surprised' | 'curious' | 'thinking' | 'focused'
  | 'determined' | 'confused' | 'worried' | 'sad' | 'asking' | 'sleepy' | 'blink' | 'wink'
  | 'scared' | 'bored' | 'annoyed' | 'love' | 'driven';

/** Body movements laid on top of a pose. */
export type Move = 'none' | 'nod' | 'shake' | 'bounce' | 'sway' | 'scan' | 'tilt' | 'dance' | 'pop' | 'spin' | 'dizzy' | 'swing' | 'walk' | 'wave' | 'clap' | 'doze'
  | 'tune' | 'scope' | 'type' | 'write' | 'pick' | 'fly' | 'laugh' | 'recoil' | 'tremble' | 'sigh' | 'stomp' | 'melt';

export type PropSet = StageAct | 'guard' | 'playbook' | 'single' | 'confetti'
  /* the small signs that go with a feeling */
  | 'alarm' | 'rain' | 'dots' | 'overtime' | 'hearts' | 'steam' | 'zzz' | 'wonder' | 'sparkle';

/** What he is going through, on top of whatever job the spot gives him. */
export type Feeling = 'happy' | 'sad' | 'scared' | 'bored' | 'workaholic' | 'proud' | 'love' | 'curious' | 'shy'
  | 'annoyed' | 'excited' | 'relieved' | 'sleepy' | 'dizzy' | 'surprised';

export type Beat = { pose: Pose; mood: Mood; move: Move; dur: number; prop?: PropSet; feel?: Feeling };
