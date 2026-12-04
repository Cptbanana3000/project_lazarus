export const GAME_TITLE = 'PROJECT_LAZARUS';

export const CANVAS_WIDTH = 540;
export const CANVAS_HEIGHT = 960;

export const LAYOUT = {
  TOP_BAR_HEIGHT: 70,
  BATTLEFIELD_TOP: 70,
  BATTLEFIELD_BOTTOM: 470,
  CONSOLE_TOP: 470,
  CONSOLE_HEIGHT: 490,
} as const;

export type LaneIndex = 0 | 1 | 2;

export const LANE_INDICES: readonly LaneIndex[] = [0, 1, 2];

export const LANE_Y: Record<LaneIndex, number> = {
  0: 150,
  1: 270,
  2: 390,
};

export const LANE_DIVIDER_Y: readonly number[] = [210, 330];

export const BASES = {
  BUNKER: {
    id: 'bunker' as const,
    name: 'ARMORED BUNKER',
    x: 55,
    y: 270,
    width: 56,
    height: 310,
    maxHp: 1200,
    hitRadius: 30,
  },
  HELL_RIFT: {
    id: 'hell_rift' as const,
    name: 'HELL RIFT',
    x: 485,
    y: 270,
    width: 56,
    height: 310,
    maxHp: 1500,
    hitRadius: 30,
  },
} as const;

export const SPAWN_BOUNDS = {
  PLAYER_SPAWN_X: 96,
  ENEMY_SPAWN_X: 444,
  MIN_BATTLE_X: 86,
  MAX_BATTLE_X: 454,
} as const;

export const SPEED_MULTIPLIERS = [1, 2, 3] as const;
export type SpeedMultiplier = (typeof SPEED_MULTIPLIERS)[number];

export const COLORS = {
  BG_OBSIDIAN: 0x0d0f14,
  SURFACE_SLATE: 0x161a23,
  SURFACE_ELEVATED: 0x1e2430,
  BORDER_SUBTLE: 0x2c3444,
  BORDER_ACTIVE: 0x475569,
  LANE_BG_ALT: 0x11151d,
  LANE_DIVIDER: 0x242b38,
  TEXT_PRIMARY: '#E6E9EF',
  TEXT_MUTED: '#8B95A7',
  ACCENT_AMBER: 0xd97706,
  ACCENT_AMBER_HEX: '#D97706',
  ACCENT_CRIMSON: 0xdc2626,
  ACCENT_CRIMSON_HEX: '#DC2626',
  ACCENT_STEEL: 0x64748b,
  HP_PLAYER: 0x22c55e,
  HP_ENEMY: 0xef4444,
  HP_BG: 0x090b0f,
  DAMAGE_TEXT_PLAYER: '#FDE68A',
  DAMAGE_TEXT_ENEMY: '#FCA5A5',
} as const;

export const CONSOLE_PLACEHOLDER = {
  LABEL: 'DROP-POD REEL (SPRINT 2)',
  SUBLABEL: '3×3 ORBITAL DEPLOYMENT MATRIX // OFFLINE',
} as const;

export const SCENE_KEYS = {
  BOOT: 'BootScene',
  BATTLE: 'BattleScene',
  HUD: 'HUDScene',
} as const;
