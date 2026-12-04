import type { LaneIndex } from '../data/constants';
import type { BaseEntity, Faction } from '../entities/BaseEntity';
import type { CombatantEntity } from '../entities/CombatantEntity';
import type { ProjectileEntity } from '../entities/ProjectileEntity';
import {
  clampBattleX,
  findClosestTargetInRange,
  findTargetsInCone,
  isEnemyBaseInRange,
} from './CombatMath';
import { stepProjectiles } from './ProjectileSystem';

export interface CombatCallbacks {
  onSpawnProjectile(
    faction: Faction,
    lane: LaneIndex,
    x: number,
    y: number,
    speed: number,
    damage: number,
    radius: number,
    knockbackPx: number,
    color: number
  ): void;
  onConeAttack(
    x: number,
    y: number,
    length: number,
    halfHeight: number,
    color: number
  ): void;
  onDamageDealt(x: number, y: number, amount: number, targetIsEnemy: boolean): void;
  onEnemyKilled?: () => void;
  onMatchEnded(winner: Faction): void;
}

export class LaneCombatSystem {
  public readonly playerUnits: CombatantEntity[] = [];
  public readonly enemies: CombatantEntity[] = [];
  public readonly projectiles: ProjectileEntity[] = [];

  private readonly bunker: BaseEntity;
  private readonly hellRift: BaseEntity;
  private readonly callbacks: CombatCallbacks;
  private ended = false;

  constructor(bunker: BaseEntity, hellRift: BaseEntity, callbacks: CombatCallbacks) {
    this.bunker = bunker;
    this.hellRift = hellRift;
    this.callbacks = callbacks;
  }

  public addCombatant(unit: CombatantEntity): void {
    if (unit.faction === 'player') {
      this.playerUnits.push(unit);
    } else {
      this.enemies.push(unit);
    }
  }

  public addProjectile(projectile: ProjectileEntity): void {
    this.projectiles.push(projectile);
  }

  public isEnded(): boolean {
    return this.ended;
  }

  public update(dtMs: number): void {
    if (this.ended || dtMs <= 0) {
      return;
    }

    const dtSec = dtMs / 1000;
    this.stepCombatants(this.playerUnits, this.enemies, this.hellRift, dtMs, dtSec);
    this.stepCombatants(this.enemies, this.playerUnits, this.bunker, dtMs, dtSec);
    stepProjectiles(
      this.projectiles,
      this.playerUnits,
      this.enemies,
      this.bunker,
      this.hellRift,
      dtSec,
      this.callbacks.onDamageDealt
    );
    this.pruneDead();
    this.checkEndCondition();
  }

  private stepCombatants(
    actors: CombatantEntity[],
    opponents: CombatantEntity[],
    enemyBase: BaseEntity,
    dtMs: number,
    dtSec: number
  ): void {
    for (const actor of actors) {
      if (!actor.isAlive()) {
        continue;
      }

      if (actor.stats.decayPerSec > 0) {
        actor.takeDamage(actor.stats.decayPerSec * dtSec);
        if (!actor.isAlive()) {
          continue;
        }
      }

      actor.cooldownRemainingMs = Math.max(0, actor.cooldownRemainingMs - dtMs);

      const target = findClosestTargetInRange(actor, opponents);
      const baseInRange = target === null && isEnemyBaseInRange(actor);

      if (target !== null || baseInRange) {
        if (actor.cooldownRemainingMs <= 0) {
          this.performAttack(actor, target, opponents, enemyBase);
          actor.cooldownRemainingMs = actor.stats.attackCooldownMs;
        }
      } else if (actor.stats.moveSpeed > 0) {
        const dir = actor.faction === 'player' ? 1 : -1;
        actor.x = clampBattleX(actor.x + dir * actor.stats.moveSpeed * dtSec);
        actor.syncVisual();
      }
    }
  }

  private performAttack(
    actor: CombatantEntity,
    target: CombatantEntity | null,
    opponents: CombatantEntity[],
    enemyBase: BaseEntity
  ): void {
    const dir = actor.faction === 'player' ? 1 : -1;
    const targetIsEnemy = actor.faction === 'player';

    if (actor.stats.attackType === 'projectile') {
      this.callbacks.onSpawnProjectile(
        actor.faction,
        actor.lane,
        actor.x + dir * (actor.stats.radius + 4),
        actor.y,
        actor.stats.projectileSpeed * dir,
        actor.stats.damage,
        actor.stats.projectileRadius,
        actor.stats.knockbackPx,
        actor.stats.projectileColor
      );
      return;
    }

    if (actor.stats.attackType === 'cone') {
      this.callbacks.onConeAttack(
        actor.x + actor.stats.radius,
        actor.y,
        actor.stats.coneLength,
        actor.stats.coneHalfHeight,
        actor.stats.projectileColor
      );
      const coneHits = findTargetsInCone(actor, opponents);
      if (coneHits.length > 0) {
        for (const hit of coneHits) {
          const dealt = hit.takeDamage(actor.stats.damage);
          if (dealt > 0) {
            this.callbacks.onDamageDealt(hit.x, hit.y, dealt, targetIsEnemy);
          }
        }
        return;
      }
      const baseDealt = enemyBase.takeDamage(actor.stats.damage);
      if (baseDealt > 0) {
        this.callbacks.onDamageDealt(enemyBase.x, actor.y, baseDealt, targetIsEnemy);
      }
      return;
    }

    if (target !== null) {
      const dealt = target.takeDamage(actor.stats.damage);
      if (dealt > 0) {
        this.callbacks.onDamageDealt(target.x, target.y, dealt, targetIsEnemy);
      }
    } else {
      const baseDealt = enemyBase.takeDamage(actor.stats.damage);
      if (baseDealt > 0) {
        this.callbacks.onDamageDealt(enemyBase.x, actor.y, baseDealt, targetIsEnemy);
      }
    }
  }

  public pruneDead(): void {
    this.pruneList(this.playerUnits);
    this.pruneList(this.enemies);
  }

  private pruneList(list: CombatantEntity[]): void {
    for (let i = list.length - 1; i >= 0; i--) {
      const entity = list[i];
      if (entity && !entity.isAlive()) {
        if (entity.faction === 'enemy') {
          this.callbacks.onEnemyKilled?.();
        }
        entity.destroy();
        list.splice(i, 1);
      }
    }
  }

  private checkEndCondition(): void {
    if (this.hellRift.isDestroyed()) {
      this.ended = true;
      this.callbacks.onMatchEnded('player');
    } else if (this.bunker.isDestroyed()) {
      this.ended = true;
      this.callbacks.onMatchEnded('enemy');
    }
  }

  public clearAll(): void {
    for (const unit of this.playerUnits) {
      unit.destroy();
    }
    for (const enemy of this.enemies) {
      enemy.destroy();
    }
    for (const proj of this.projectiles) {
      proj.destroy();
    }
    this.playerUnits.length = 0;
    this.enemies.length = 0;
    this.projectiles.length = 0;
    this.ended = false;
  }
}
