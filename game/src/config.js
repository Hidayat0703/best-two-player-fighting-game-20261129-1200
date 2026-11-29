export const WIDTH = 1280;
export const HEIGHT = 720;
export const FLOOR = 556;
export const STEP = 1 / 60;

export const PALETTE = {
  ink: '#151a30',
  midnight: '#202743',
  dusk: '#384268',
  coral: '#ff795f',
  gold: '#ffc477',
  ember: '#f15a4d',
  emberDeep: '#7c2b42',
  emberLight: '#ffac64',
  tide: '#50d8d0',
  tideDeep: '#177986',
  tideLight: '#a0f3e5',
  cream: '#fff1d8',
  muted: '#bdc5d9',
  green: '#a8edbf',
};

export const RULES = {
  roundsToWin: 2,
  roundSeconds: 60,
  introFrames: 110,
  hitStopFrames: 3,
  gravity: 0.62,
  jumpPower: 13.3,
  walkSpeed: 4.45,
  bodyRadius: 36,
  floor: FLOOR,
  inputBufferFrames: 8,
};

export const PLAYERS = [
  {
    id: 'ember', name: 'EMBER', epithet: 'THE CINDER GUARD', color: PALETTE.ember,
    light: { name: 'CINDER PALM', reach: 78, startup: 6, active: 4, recovery: 17, damage: 6, knockback: 3.0, lunge: 0, kind: 'palm' },
    heavy: { name: 'FURNACE HOOK', reach: 122, startup: 15, active: 5, recovery: 32, damage: 12, knockback: 7.2, lunge: 9, kind: 'hook' },
  },
  {
    id: 'tide', name: 'TIDE', epithet: 'THE RAIN LINE', color: PALETTE.tide,
    light: { name: 'SPRAY KICK', reach: 100, startup: 5, active: 4, recovery: 18, damage: 6, knockback: 3.8, lunge: 0, kind: 'kick' },
    heavy: { name: 'UNDERTOW', reach: 168, startup: 12, active: 5, recovery: 29, damage: 12, knockback: 6.1, lunge: 6, kind: 'sweep' },
  },
];

export const CONTROLS = [
  { move: 'MOVE', keys: 'A / D', detail: 'advance / retreat' },
  { move: 'JUMP', keys: 'W', detail: 'evade high' },
  { move: 'GUARD', keys: 'S', detail: 'hold • 1 chip' },
  { move: 'CINDER PALM', keys: 'F', detail: '0.8 m • quick' },
  { move: 'FURNACE HOOK', keys: 'G', detail: '1.2 m • punish' },
  { move: 'MOVE', keys: '← / →', detail: 'advance / retreat' },
  { move: 'JUMP', keys: '↑', detail: 'evade high' },
  { move: 'GUARD', keys: '↓', detail: 'hold • 1 chip' },
  { move: 'SPRAY KICK', keys: 'K', detail: '1.0 m • quick' },
  { move: 'UNDERTOW', keys: 'L', detail: '1.7 m • punish' },
];
