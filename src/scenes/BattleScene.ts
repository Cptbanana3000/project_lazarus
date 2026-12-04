import Phaser from 'phaser';
import {
  BASES,
  LANE_Y,
  SCENE_KEYS,
  SPAWN_BOUNDS,
  SPEED_MULTIPLIERS,
  type LaneIndex,
  type SpeedMultiplier,
} from '../data/constants';
import { ENEMIES, type EnemyId } from '../data/enemies';
import { PLAYER_UNITS, type PlayerUnitId } from '../data/units';
import { BaseEntity, type Faction } from '../entities/BaseEntity';
import {
  CombatantEntity,
  fromEnemyConfig,
  fromPlayerUnitConfig,
} from '../entities/CombatantEntity';
import { ProjectileEntity } from '../entities/ProjectileEntity';
import { SpriteFactory } from '../rendering/SpriteFactory';
import { LaneCombatSystem } from '../systems/LaneCombatSystem';

export interface BaseHpSnapshot {
  bunkerHp: number;
  bunkerMaxHp: number;
  riftHp: number;
  riftMaxHp: number;
}

export class BattleScene extends Phaser.Scene {
  private bunker!: BaseEntity;
  private hellRift!: BaseEntity;
  private combat!: LaneCombatSystem;
  private speedIndex = 0;
  private nextUid = 1;

  constructor() {
    super({ key: SCENE_KEYS.BATTLE });
  }

  public create(): void {
    SpriteFactory.createBattlefield(this);
    SpriteFactory.createConsolePlaceholder(this);
    this.initMatch();
  }

  public update(_time: number, delta: number): void {
    if (this.combat.isEnded()) {
      return;
    }
    const clampedDelta = Math.min(delta, 100);
    const speed = this.getSpeedMultiplier();
    this.combat.update(clampedDelta * speed);
    this.emitHpSnapshot();
  }

  public spawnPlayerUnit(unitId: PlayerUnitId, lane: LaneIndex): void {
    if (this.combat.isEnded()) {
      return;
    }
    const config = PLAYER_UNITS[unitId];
    const spawnX = SPAWN_BOUNDS.PLAYER_SPAWN_X + config.deployXOffset;
    const spawnY = LANE_Y[lane];
    const visual = SpriteFactory.createPlayerUnit(this, config, spawnX, spawnY);
    const entity = new CombatantEntity(
      this.nextUid++,
      'player',
      lane,
      spawnX,
      spawnY,
      fromPlayerUnitConfig(config),
      visual
    );
    this.combat.addCombatant(entity);
  }

  public spawnEnemy(enemyId: EnemyId, lane: LaneIndex): void {
    if (this.combat.isEnded()) {
      return;
    }
    const config = ENEMIES[enemyId];
    const spawnX = SPAWN_BOUNDS.ENEMY_SPAWN_X;
    const spawnY = LANE_Y[lane];
    const visual = SpriteFactory.createEnemy(this, config, spawnX, spawnY);
    const entity = new CombatantEntity(
      this.nextUid++,
      'enemy',
      lane,
      spawnX,
      spawnY,
      fromEnemyConfig(config),
      visual
    );
    this.combat.addCombatant(entity);
  }

  public cycleSpeed(): SpeedMultiplier {
    this.speedIndex = (this.speedIndex + 1) % SPEED_MULTIPLIERS.length;
    const speed = this.getSpeedMultiplier();
    this.events.emit('battle:speed-changed', speed);
    return speed;
  }

  public getSpeedMultiplier(): SpeedMultiplier {
    return SPEED_MULTIPLIERS[this.speedIndex] ?? 1;
  }

  public getBaseSnapshot(): BaseHpSnapshot {
    return {
      bunkerHp: Math.ceil(this.bunker.hp),
      bunkerMaxHp: this.bunker.maxHp,
      riftHp: Math.ceil(this.hellRift.hp),
      riftMaxHp: this.hellRift.maxHp,
    };
  }

  public restartBattle(): void {
    this.combat.clearAll();
    this.bunker.destroy();
    this.hellRift.destroy();
    this.initMatch();
    this.events.emit('battle:restarted');
  }

  private initMatch(): void {
    const bunkerVisual = SpriteFactory.createBase(this, true);
    const riftVisual = SpriteFactory.createBase(this, false);

    this.bunker = new BaseEntity(
      'player',
      BASES.BUNKER.x,
      BASES.BUNKER.hitRadius,
      BASES.BUNKER.maxHp,
      bunkerVisual
    );

    this.hellRift = new BaseEntity(
      'enemy',
      BASES.HELL_RIFT.x,
      BASES.HELL_RIFT.hitRadius,
      BASES.HELL_RIFT.maxHp,
      riftVisual
    );

    this.combat = new LaneCombatSystem(this.bunker, this.hellRift, {
      onSpawnProjectile: (faction, lane, x, y, speed, damage, radius, knockbackPx, color) => {
        const arc = SpriteFactory.createProjectile(this, x, y, radius, color);
        const proj = new ProjectileEntity(
          faction,
          lane,
          x,
          y,
          speed,
          damage,
          radius,
          knockbackPx,
          arc
        );
        this.combat.addProjectile(proj);
      },
      onConeAttack: (x, y, length, halfHeight, color) => {
        SpriteFactory.spawnConeFlash(this, x, y, length, halfHeight, color);
      },
      onDamageDealt: (x, y, amount, targetIsEnemy) => {
        SpriteFactory.spawnFloatingDamage(this, x, y, amount, targetIsEnemy);
      },
      onMatchEnded: (winner: Faction) => {
        this.emitHpSnapshot();
        this.events.emit('battle:ended', winner);
      },
    });

    this.emitHpSnapshot();
  }

  private emitHpSnapshot(): void {
    this.events.emit('battle:hp-changed', this.getBaseSnapshot());
  }
}
