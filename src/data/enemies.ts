export type EnemyId = 'imp' | 'hell_spitter' | 'cyber_brute';

export type EnemyAttackType = 'melee' | 'projectile';

export interface EnemyConfig {
  readonly id: EnemyId;
  readonly name: string;
  readonly shortLabel: string;
  readonly maxHp: number;
  readonly damage: number;
  readonly attackRange: number;
  readonly attackCooldownMs: number;
  readonly moveSpeed: number;
  readonly attackType: EnemyAttackType;
  readonly projectileSpeed: number;
  readonly projectileRadius: number;
  readonly radius: number;
  readonly fillColor: number;
  readonly strokeColor: number;
  readonly projectileColor: number;
}

export const ENEMIES: Record<EnemyId, EnemyConfig> = {
  imp: {
    id: 'imp',
    name: 'Imp',
    shortLabel: 'IMP',
    maxHp: 68,
    damage: 12,
    attackRange: 26,
    attackCooldownMs: 650,
    moveSpeed: 64,
    attackType: 'melee',
    projectileSpeed: 0,
    projectileRadius: 0,
    radius: 11,
    fillColor: 0xdc2626,
    strokeColor: 0xfca5a5,
    projectileColor: 0xef4444,
  },
  hell_spitter: {
    id: 'hell_spitter',
    name: 'Hell Spitter',
    shortLabel: 'SPT',
    maxHp: 115,
    damage: 20,
    attackRange: 140,
    attackCooldownMs: 1100,
    moveSpeed: 38,
    attackType: 'projectile',
    projectileSpeed: 230,
    projectileRadius: 5,
    radius: 13,
    fillColor: 0x9a3412,
    strokeColor: 0xfdba74,
    projectileColor: 0xf97316,
  },
  cyber_brute: {
    id: 'cyber_brute',
    name: 'Cyber-Brute',
    shortLabel: 'BRT',
    maxHp: 420,
    damage: 46,
    attackRange: 34,
    attackCooldownMs: 1350,
    moveSpeed: 24,
    attackType: 'melee',
    projectileSpeed: 0,
    projectileRadius: 0,
    radius: 19,
    fillColor: 0x7f1d1d,
    strokeColor: 0xf87171,
    projectileColor: 0xef4444,
  },
};

export const ENEMY_LIST: readonly EnemyConfig[] = [
  ENEMIES.imp,
  ENEMIES.hell_spitter,
  ENEMIES.cyber_brute,
];
