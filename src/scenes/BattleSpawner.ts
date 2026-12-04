import type Phaser from 'phaser';
import { BASES, LANE_Y, SPAWN_BOUNDS, type LaneIndex, type UnitTier } from '../data/constants';
import { ENEMIES, type EnemyId } from '../data/enemies';
import { REEL_CONFIG } from '../data/symbols';
import { PLAYER_UNITS, type PlayerUnitId } from '../data/units';
import { BaseEntity, type Faction } from '../entities/BaseEntity';
import {
  CombatantEntity,
  fromEnemyConfig,
  fromPlayerUnitConfig,
} from '../entities/CombatantEntity';
import { ProjectileEntity } from '../entities/ProjectileEntity';
import { SpriteFactory } from '../rendering/SpriteFactory';
import { clampBattleX } from '../systems/CombatMath';
import { LaneCombatSystem } from '../systems/LaneCombatSystem';

export function createMatchWorld(
  scene: Phaser.Scene,
  onEnemyKilled: () => void,
  onMatchEnded: (winner: Faction) => void
): { bunker: BaseEntity; hellRift: BaseEntity; combat: LaneCombatSystem } {
  const bunker = new BaseEntity(
    'player',
    BASES.BUNKER.x,
    BASES.BUNKER.hitRadius,
    BASES.BUNKER.maxHp,
    SpriteFactory.createBase(scene, true)
  );
  const hellRift = new BaseEntity(
    'enemy',
    BASES.HELL_RIFT.x,
    BASES.HELL_RIFT.hitRadius,
    BASES.HELL_RIFT.maxHp,
    SpriteFactory.createBase(scene, false)
  );

  const combat = new LaneCombatSystem(bunker, hellRift, {
    onSpawnProjectile: (faction, lane, x, y, speed, damage, radius, knockbackPx, color) => {
      SpriteFactory.spawnMuzzleFlash(scene, x, y, color);
      const arc = SpriteFactory.createProjectile(scene, x, y, radius, color);
      combat.addProjectile(
        new ProjectileEntity(faction, lane, x, y, speed, damage, radius, knockbackPx, arc)
      );
    },
    onConeAttack: (x, y, length, halfHeight, color) => {
      SpriteFactory.spawnConeFlash(scene, x, y, length, halfHeight, color);
    },
    onDamageDealt: (x, y, amount, targetIsEnemy) => {
      SpriteFactory.spawnHitFlash(scene, x, y);
      SpriteFactory.spawnFloatingDamage(scene, x, y, amount, targetIsEnemy);
    },
    onEnemyKilled,
    onMatchEnded,
  });

  return { bunker, hellRift, combat };
}

export function spawnPlayerUnitInLane(
  scene: Phaser.Scene,
  combat: LaneCombatSystem,
  uid: number,
  unitId: PlayerUnitId,
  lane: LaneIndex,
  tier: UnitTier = 'standard',
  xOffset = 0,
  supercharged = false,
  damageMultiplier = 1,
  spawnXOverride?: number
): void {
  const config = PLAYER_UNITS[unitId];
  const spawnX =
    spawnXOverride ?? clampBattleX(SPAWN_BOUNDS.PLAYER_SPAWN_X + config.deployXOffset + xOffset);
  const spawnY = LANE_Y[lane];
  const visual = SpriteFactory.createPlayerUnit(scene, config, spawnX, spawnY, tier, supercharged);
  combat.addCombatant(
    new CombatantEntity(
      uid,
      'player',
      lane,
      spawnX,
      spawnY,
      fromPlayerUnitConfig(config, tier, supercharged, damageMultiplier),
      visual
    )
  );
}

export function spawnEnemyInLane(
  scene: Phaser.Scene,
  combat: LaneCombatSystem,
  uid: number,
  enemyId: EnemyId,
  lane: LaneIndex
): void {
  const config = ENEMIES[enemyId];
  const spawnX = SPAWN_BOUNDS.ENEMY_SPAWN_X;
  const spawnY = LANE_Y[lane];
  const visual = SpriteFactory.createEnemy(scene, config, spawnX, spawnY);
  combat.addCombatant(
    new CombatantEntity(uid, 'enemy', lane, spawnX, spawnY, fromEnemyConfig(config), visual)
  );
}

export function executeApexDropPod(
  scene: Phaser.Scene,
  combat: LaneCombatSystem,
  uid: number,
  lane: LaneIndex,
  unitId: PlayerUnitId,
  supercharged = false,
  damageMultiplier = 1
): void {
  const podX = REEL_CONFIG.DROP_POD_X;
  const podY = LANE_Y[lane];
  SpriteFactory.spawnDropPodImpact(scene, podX, podY, REEL_CONFIG.DROP_POD_RADIUS);

  for (const enemy of combat.enemies) {
    if (!enemy.isAlive() || enemy.lane !== lane) {
      continue;
    }
    if (Math.abs(enemy.x - podX) <= REEL_CONFIG.DROP_POD_RADIUS + enemy.stats.radius) {
      const dealt = enemy.takeDamage(REEL_CONFIG.DROP_POD_CRUSH_DAMAGE);
      if (dealt > 0) {
        SpriteFactory.spawnHitFlash(scene, enemy.x, enemy.y);
        SpriteFactory.spawnFloatingDamage(scene, enemy.x, enemy.y, dealt, true);
      }
    }
  }
  combat.pruneDead();

  spawnPlayerUnitInLane(
    scene,
    combat,
    uid,
    unitId,
    lane,
    'elite',
    0,
    supercharged,
    damageMultiplier,
    podX
  );
}
