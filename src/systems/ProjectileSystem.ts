import { CANVAS_WIDTH } from '../data/constants';
import type { BaseEntity } from '../entities/BaseEntity';
import type { CombatantEntity } from '../entities/CombatantEntity';
import type { ProjectileEntity } from '../entities/ProjectileEntity';

export function stepProjectiles(
  projectiles: ProjectileEntity[],
  playerUnits: readonly CombatantEntity[],
  enemies: readonly CombatantEntity[],
  bunker: BaseEntity,
  hellRift: BaseEntity,
  dtSec: number,
  onDamageDealt: (x: number, y: number, amount: number, targetIsEnemy: boolean) => void
): void {
  for (const proj of projectiles) {
    if (!proj.active) {
      continue;
    }

    proj.x += proj.speed * dtSec;
    proj.syncVisual();

    const targets = proj.faction === 'player' ? enemies : playerUnits;
    const enemyBase = proj.faction === 'player' ? hellRift : bunker;
    const targetIsEnemy = proj.faction === 'player';

    let hitTarget: CombatantEntity | null = null;
    for (const candidate of targets) {
      if (!candidate.isAlive() || candidate.lane !== proj.lane) {
        continue;
      }
      if (Math.abs(proj.x - candidate.x) <= proj.radius + candidate.stats.radius) {
        hitTarget = candidate;
        break;
      }
    }

    if (hitTarget !== null) {
      const dealt = hitTarget.takeDamage(proj.damage);
      if (proj.knockbackPx > 0 && hitTarget.isAlive()) {
        const pushDir = proj.faction === 'player' ? 1 : -1;
        hitTarget.applyKnockback(proj.knockbackPx * pushDir);
      }
      if (dealt > 0) {
        onDamageDealt(hitTarget.x, hitTarget.y, dealt, targetIsEnemy);
      }
      proj.destroy();
      continue;
    }

    if (Math.abs(proj.x - enemyBase.x) <= proj.radius + enemyBase.hitRadius) {
      const baseDealt = enemyBase.takeDamage(proj.damage);
      if (baseDealt > 0) {
        onDamageDealt(enemyBase.x, proj.y, baseDealt, targetIsEnemy);
      }
      proj.destroy();
      continue;
    }

    if (proj.x < 0 || proj.x > CANVAS_WIDTH) {
      proj.destroy();
    }
  }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const proj = projectiles[i];
    if (proj && !proj.active) {
      projectiles.splice(i, 1);
    }
  }
}
