import {
  PLASMA_BUFF,
  SPAWN_BOUNDS,
  UNIT_TIER_MULTIPLIERS,
  type LaneIndex,
  type UnitTier,
} from '../data/constants';
import type { EnemyConfig } from '../data/enemies';
import type { PlayerUnitConfig } from '../data/units';
import type { UnitVisual } from '../rendering/SpriteFactory';
import type { Faction } from './BaseEntity';

export interface CombatantStats {
  readonly id: string;
  readonly name: string;
  readonly maxHp: number;
  readonly maxShield: number;
  readonly damage: number;
  readonly attackRange: number;
  readonly attackCooldownMs: number;
  readonly moveSpeed: number;
  readonly attackType: 'projectile' | 'cone' | 'melee';
  readonly projectileSpeed: number;
  readonly projectileRadius: number;
  readonly coneLength: number;
  readonly coneHalfHeight: number;
  readonly knockbackPx: number;
  readonly decayPerSec: number;
  readonly radius: number;
  readonly projectileColor: number;
}

export function fromPlayerUnitConfig(
  cfg: PlayerUnitConfig,
  tier: UnitTier = 'standard',
  supercharged = false,
  damageMultiplier = 1
): CombatantStats {
  const mult = UNIT_TIER_MULTIPLIERS[tier];
  const maxHp = Math.round(cfg.maxHp * mult.hp);
  const plasmaMult = supercharged ? PLASMA_BUFF.DAMAGE_MULT : 1;
  return {
    id: cfg.id,
    name: cfg.name,
    maxHp,
    maxShield: supercharged ? Math.round(maxHp * PLASMA_BUFF.SHIELD_HP_RATIO) : 0,
    damage: Math.round(cfg.damage * mult.damage * damageMultiplier * plasmaMult),
    attackRange: cfg.attackRange,
    attackCooldownMs: cfg.attackCooldownMs,
    moveSpeed: cfg.moveSpeed,
    attackType: cfg.attackType,
    projectileSpeed: cfg.projectileSpeed,
    projectileRadius: cfg.projectileRadius,
    coneLength: cfg.coneLength,
    coneHalfHeight: cfg.coneHalfHeight,
    knockbackPx: cfg.knockbackPx,
    decayPerSec: cfg.decayPerSec,
    radius: cfg.radius,
    projectileColor: cfg.projectileColor,
  };
}

export function fromEnemyConfig(cfg: EnemyConfig): CombatantStats {
  return {
    id: cfg.id,
    name: cfg.name,
    maxHp: cfg.maxHp,
    maxShield: 0,
    damage: cfg.damage,
    attackRange: cfg.attackRange,
    attackCooldownMs: cfg.attackCooldownMs,
    moveSpeed: cfg.moveSpeed,
    attackType: cfg.attackType,
    projectileSpeed: cfg.projectileSpeed,
    projectileRadius: cfg.projectileRadius,
    coneLength: 0,
    coneHalfHeight: 0,
    knockbackPx: 0,
    decayPerSec: 0,
    radius: cfg.radius,
    projectileColor: cfg.projectileColor,
  };
}

export class CombatantEntity {
  public readonly uid: number;
  public readonly faction: Faction;
  public readonly lane: LaneIndex;
  public readonly stats: CombatantStats;
  public x: number;
  public readonly y: number;
  public hp: number;
  public shield: number;
  public cooldownRemainingMs = 0;
  private readonly visual: UnitVisual;

  constructor(
    uid: number,
    faction: Faction,
    lane: LaneIndex,
    x: number,
    y: number,
    stats: CombatantStats,
    visual: UnitVisual
  ) {
    this.uid = uid;
    this.faction = faction;
    this.lane = lane;
    this.x = x;
    this.y = y;
    this.stats = stats;
    this.hp = stats.maxHp;
    this.shield = stats.maxShield;
    this.visual = visual;
    this.syncVisual();
  }

  public isAlive(): boolean {
    return this.hp > 0;
  }

  public takeDamage(amount: number): number {
    if (this.hp <= 0 || amount <= 0) {
      return 0;
    }
    const absorbed = Math.min(this.shield, amount);
    this.shield = Math.max(0, this.shield - absorbed);

    const remaining = amount - absorbed;
    const hpLost = Math.min(this.hp, remaining);
    this.hp = Math.max(0, this.hp - hpLost);
    this.syncVisual();
    return absorbed + hpLost;
  }

  public applyKnockback(deltaX: number): void {
    if (deltaX === 0) {
      return;
    }
    this.x = Math.max(
      SPAWN_BOUNDS.MIN_BATTLE_X,
      Math.min(SPAWN_BOUNDS.MAX_BATTLE_X, this.x + deltaX)
    );
    this.syncVisual();
  }

  public syncVisual(): void {
    this.visual.container.setPosition(this.x, this.y);
    const hpRatio = Math.max(0, Math.min(1, this.hp / this.stats.maxHp));
    this.visual.hpFill.width = this.visual.hpBarWidth * hpRatio;

    if (this.visual.shieldFill && this.stats.maxShield > 0) {
      const shieldRatio = Math.max(0, Math.min(1, this.shield / this.stats.maxShield));
      this.visual.shieldFill.width = this.visual.hpBarWidth * shieldRatio;
      this.visual.shieldFill.setVisible(this.shield > 0);
    }
    if (this.visual.shieldRing) {
      this.visual.shieldRing.setVisible(this.shield > 0);
    }
  }

  public destroy(): void {
    this.visual.container.destroy();
  }
}
