import type { PlayerUnitId } from './units';

export type ReelSymbolId = 'marine' | 'pyro' | 'turret' | 'mech' | 'plasma' | 'scrap';

export interface ReelSymbolConfig {
  readonly id: ReelSymbolId;
  readonly label: string;
  readonly shortTag: string;
  readonly rarity: 'Common' | 'Uncommon' | 'Rare' | 'Modifier' | 'Hazard';
  readonly color: number;
  readonly colorHex: string;
  readonly weight: number;
  readonly unitId: PlayerUnitId | null;
  readonly energyBonus: number;
}

export const REEL_SYMBOLS: Record<ReelSymbolId, ReelSymbolConfig> = {
  marine: {
    id: 'marine',
    label: 'Marine',
    shortTag: 'MAR',
    rarity: 'Common',
    color: 0x3b82f6,
    colorHex: '#93C5FD',
    weight: 32,
    unitId: 'marine',
    energyBonus: 0,
  },
  pyro: {
    id: 'pyro',
    label: 'Pyro',
    shortTag: 'PYR',
    rarity: 'Uncommon',
    color: 0xd97706,
    colorHex: '#FDE68A',
    weight: 18,
    unitId: 'pyro',
    energyBonus: 0,
  },
  turret: {
    id: 'turret',
    label: 'Auto-Turret',
    shortTag: 'TUR',
    rarity: 'Uncommon',
    color: 0x0f766e,
    colorHex: '#5EEAD4',
    weight: 16,
    unitId: 'auto_turret',
    energyBonus: 0,
  },
  mech: {
    id: 'mech',
    label: 'Siege Mech',
    shortTag: 'MCH',
    rarity: 'Rare',
    color: 0x64748b,
    colorHex: '#E2E8F0',
    weight: 10,
    unitId: 'siege_mech',
    energyBonus: 0,
  },
  plasma: {
    id: 'plasma',
    label: 'Plasma Core',
    shortTag: 'PLS',
    rarity: 'Modifier',
    color: 0x16a34a,
    colorHex: '#86EFAC',
    weight: 12,
    unitId: null,
    energyBonus: 2,
  },
  scrap: {
    id: 'scrap',
    label: 'Scrap',
    shortTag: 'SCR',
    rarity: 'Hazard',
    color: 0x991b1b,
    colorHex: '#FCA5A5',
    weight: 12,
    unitId: null,
    energyBonus: 0,
  },
};

export const REEL_SYMBOL_LIST: readonly ReelSymbolConfig[] = [
  REEL_SYMBOLS.marine,
  REEL_SYMBOLS.pyro,
  REEL_SYMBOLS.turret,
  REEL_SYMBOLS.mech,
  REEL_SYMBOLS.plasma,
  REEL_SYMBOLS.scrap,
];

export const REEL_CONFIG = {
  ROWS: 3,
  COLS: 3,
  STOP_DELAYS_MS: [250, 500, 800] as const,
  CYCLE_INTERVAL_MS: 65,
  ROW_SPAWN_X_STEP: 18,
  SURGE_ENERGY_BONUS: 3,
  DROP_POD_X: 180,
  DROP_POD_RADIUS: 72,
  DROP_POD_CRUSH_DAMAGE: 75,
} as const;
