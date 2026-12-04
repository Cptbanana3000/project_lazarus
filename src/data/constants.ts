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
    maxHp: 2000,
    hitRadius: 30,
  },
} as const;

export const SPAWN_BOUNDS = {
  PLAYER_SPAWN_X: 96,
  ENEMY_SPAWN_X: 444,
  MIN_BATTLE_X: 86,
  MAX_BATTLE_X: 454,
} as const;

export type UnitTier = 'standard' | 'veteran' | 'elite';

export const UNIT_TIER_MULTIPLIERS: Record<
  UnitTier,
  { readonly hp: number; readonly damage: number }
> = {
  standard: { hp: 1.0, damage: 1.0 },
  veteran: { hp: 1.6, damage: 1.4 },
  elite: { hp: 2.2, damage: 1.8 },
};

export const LOCK_CONFIG = {
  MAX_LOCKS: 3,
  ENERGY_PER_LOCK: 1,
} as const;

export const ORBITAL_STRIKE_CONFIG = {
  BASE_DAMAGE: 180,
  CHARGE_PER_SCRAP: 25,
  MAX_CHARGE: 100,
} as const;

export const PLASMA_BUFF = {
  DAMAGE_MULT: 1.5,
  SHIELD_HP_RATIO: 0.4,
  SOLO_ENERGY_FALLBACK: 1,
} as const;

export const SPEED_MULTIPLIERS = [1, 2, 3] as const;
export type SpeedMultiplier = (typeof SPEED_MULTIPLIERS)[number];

export const COLORS = {
  BG_OBSIDIAN: 0x0d0f14,
  SURFACE_SLATE: 0x161a23,
  CONSOLE_SLATE: 0x141821,
  SURFACE_ELEVATED: 0x1e2430,
  BORDER_SUBTLE: 0x2c3444,
  BORDER_ACTIVE: 0x475569,
  LANE_BG_ALT: 0x11151d,
  LANE_DIVIDER: 0x242b38,
  TEXT_PRIMARY: '#E6E9EF',
  TEXT_MUTED: '#8B95A7',
  ACCENT_AMBER: 0xd97706,
  ACCENT_AMBER_HEX: '#D97706',
  ACCENT_GOLD: 0xfbbf24,
  ACCENT_CRIMSON: 0xdc2626,
  ACCENT_CRIMSON_HEX: '#DC2626',
  ACCENT_STEEL: 0x64748b,
  SHIELD_CYAN: 0x38bdf8,
  SHIELD_CYAN_HEX: '#7DD3FC',
  HP_PLAYER: 0x22c55e,
  HP_ENEMY: 0xef4444,
  HP_BG: 0x090b0f,
  DAMAGE_TEXT_PLAYER: '#FDE68A',
  DAMAGE_TEXT_ENEMY: '#FCA5A5',
  ENERGY_FILL: 0xf59e0b,
} as const;

export const SCENE_KEYS = {
  BOOT: 'BootScene',
  BATTLE: 'BattleScene',
  HUD: 'HUDScene',
} as const;
