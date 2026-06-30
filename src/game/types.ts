export type PlayerId = 'player1' | 'player2';

export type MechAction = 'idle' | 'walk' | 'attack' | 'defend' | 'hurt' | 'dead';

export type Facing = 'left' | 'right';

export interface MechState {
  id: PlayerId;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  health: number;
  maxHealth: number;
  energy: number;
  maxEnergy: number;
  facing: Facing;
  state: MechAction;
  attackCooldown: number;
  invincibleTimer: number;
  animFrame: number;
  animTimer: number;
  isOnGround: boolean;
}

export type GamePhase = 'start' | 'playing' | 'gameover';

export interface GameState {
  phase: GamePhase;
  winner: PlayerId | null;
  player1: MechState;
  player2: MechState;
  time: number;
  effects: Effect[];
}

export interface Effect {
  id: number;
  type: 'hit' | 'attack' | 'defend' | 'spark';
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  attack: boolean;
  defend: boolean;
}

export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const GROUND_Y = 450;

export const MECH_CONFIG = {
  width: 48,
  height: 64,
  maxHealth: 100,
  maxEnergy: 100,
  moveSpeed: 3.5,
  jumpForce: -11,
  gravity: 0.55,
  attackDamage: 15,
  attackRange: 65,
  attackCooldown: 28,
  attackDuration: 12,
  defendEnergyCost: 0.7,
  energyRegen: 0.25,
  invincibleFrames: 18,
  defendDamageReduction: 0.8,
  hurtDuration: 10,
} as const;

export interface MechColors {
  primary: string;
  secondary: string;
  dark: string;
  light: string;
}

export const COLORS: {
  player1: MechColors;
  player2: MechColors;
  background: string;
  ground: string;
  groundLine: string;
  star: string;
} = {
  player1: {
    primary: '#00d9ff',
    secondary: '#0099cc',
    dark: '#006688',
    light: '#66eaff',
  },
  player2: {
    primary: '#ff6b35',
    secondary: '#cc5529',
    dark: '#993f1f',
    light: '#ff9966',
  },
  background: '#0a0a1a',
  ground: '#1a1a2e',
  groundLine: '#2a2a4e',
  star: '#ffffff',
};
