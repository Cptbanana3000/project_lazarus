export type PlayerUnitId = 'marine' | 'pyro' | 'siege_mech' | 'auto_turret';

export type UnitAttackType = 'projectile' | 'cone';

export interface PlayerUnitConfig {
  readonly id: PlayerUnitId;
  readonly name: string;
  readonly shortLabel: string;
  readonly maxHp: number;
  readonly damage: number;
  readonly attackRange: number;
  readonly attackCooldownMs: number;
  readonly moveSpeed: number;
  readonly attackType: UnitAttackType;
  readonly projectileSpeed: number;
  readonly projectileRadius: number;
  readonly coneLength: number;
  readonly coneHalfHeight: number;
  readonly knockbackPx: number;
  readonly decayPerSec: number;
  readonly deployXOffset: number;
  readonly radius: number;
  readonly fillColor: number;
  readonly strokeColor: number;
  readonly projectileColor: number;
}

export const PLAYER_UNITS: Record<PlayerUnitId, PlayerUnitConfig> = {
  marine: {
    id: 'marine',
    name: 'Marine',
    shortLabel: 'MAR',
    maxHp: 110,
    damage: 18,
    attackRange: 145,
    attackCooldownMs: 650,
    moveSpeed: 48,
    attackType: 'projectile',
    projectileSpeed: 310,
    projectileRadius: 4,
    coneLength: 0,
    coneHalfHeight: 0,
    knockbackPx: 0,
    decayPerSec: 0,
    deployXOffset: 0,
    radius: 13,
    fillColor: 0x3b82f6,
    strokeColor: 0x93c5fd,
    projectileColor: 0xfbbf24,
  },
  pyro: {
    id: 'pyro',
    name: 'Pyro',
    shortLabel: 'PYR',
    maxHp: 145,
    damage: 24,
    attackRange: 72,
    attackCooldownMs: 850,
    moveSpeed: 44,
    attackType: 'cone',
    projectileSpeed: 0,
    projectileRadius: 0,
    coneLength: 82,
    coneHalfHeight: 34,
    knockbackPx: 0,
    decayPerSec: 0,
    deployXOffset: 0,
    radius: 14,
    fillColor: 0xd97706,
    strokeColor: 0xfde68a,
    projectileColor: 0xf97316,
  },
  siege_mech: {
    id: 'siege_mech',
    name: 'Siege Mech',
    shortLabel: 'MCH',
    maxHp: 340,
    damage: 52,
    attackRange: 130,
    attackCooldownMs: 1450,
    moveSpeed: 26,
    attackType: 'projectile',
    projectileSpeed: 240,
    projectileRadius: 7,
    coneLength: 0,
    coneHalfHeight: 0,
    knockbackPx: 26,
    decayPerSec: 0,
    deployXOffset: 0,
    radius: 18,
    fillColor: 0x475569,
    strokeColor: 0xcbd5e1,
    projectileColor: 0xf59e0b,
  },
  auto_turret: {
    id: 'auto_turret',
    name: 'Auto-Turret',
    shortLabel: 'TUR',
    maxHp: 130,
    damage: 14,
    attackRange: 165,
    attackCooldownMs: 420,
    moveSpeed: 0,
    attackType: 'projectile',
    projectileSpeed: 360,
    projectileRadius: 3.5,
    coneLength: 0,
    coneHalfHeight: 0,
    knockbackPx: 0,
    decayPerSec: 7.5,
    deployXOffset: 110,
    radius: 13,
    fillColor: 0x0f766e,
    strokeColor: 0x5eead4,
    projectileColor: 0xfef08a,
  },
};

export const PLAYER_UNIT_LIST: readonly PlayerUnitConfig[] = [
  PLAYER_UNITS.marine,
  PLAYER_UNITS.pyro,
  PLAYER_UNITS.siege_mech,
  PLAYER_UNITS.auto_turret,
];
