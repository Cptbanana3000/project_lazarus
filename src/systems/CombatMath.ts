import { BASES, SPAWN_BOUNDS } from '../data/constants';
import type { Faction } from '../entities/BaseEntity';
import type { CombatantEntity } from '../entities/CombatantEntity';

export function findClosestTargetInRange(
  attacker: CombatantEntity,
  candidates: readonly CombatantEntity[]
): CombatantEntity | null {
  const isPlayer = attacker.faction === 'player';
  let best: CombatantEntity | null = null;
  let bestDist = Number.POSITIVE_INFINITY;

  for (const target of candidates) {
    if (!target.isAlive() || target.lane !== attacker.lane) {
      continue;
    }
    const forwardDist = isPlayer ? target.x - attacker.x : attacker.x - target.x;
    const minOverlap = -attacker.stats.radius;
    const maxReach = attacker.stats.attackRange + target.stats.radius;
    if (forwardDist >= minOverlap && forwardDist <= maxReach) {
      const absDist = Math.abs(forwardDist);
      if (absDist < bestDist) {
        bestDist = absDist;
        best = target;
      }
    }
  }

  return best;
}

export function isEnemyBaseInRange(attacker: CombatantEntity): boolean {
  if (attacker.faction === 'player') {
    const dist = BASES.HELL_RIFT.x - attacker.x;
    return dist <= attacker.stats.attackRange + BASES.HELL_RIFT.hitRadius;
  }
  const dist = attacker.x - BASES.BUNKER.x;
  return dist <= attacker.stats.attackRange + BASES.BUNKER.hitRadius;
}

export function findTargetsInCone(
  attacker: CombatantEntity,
  candidates: readonly CombatantEntity[]
): CombatantEntity[] {
  const hits: CombatantEntity[] = [];
  for (const target of candidates) {
    if (!target.isAlive() || target.lane !== attacker.lane) {
      continue;
    }
    const forwardDist = target.x - attacker.x;
    if (
      forwardDist >= -attacker.stats.radius &&
      forwardDist <= attacker.stats.coneLength + target.stats.radius
    ) {
      hits.push(target);
    }
  }
  return hits;
}

export function clampBattleX(x: number): number {
  return Math.max(SPAWN_BOUNDS.MIN_BATTLE_X, Math.min(SPAWN_BOUNDS.MAX_BATTLE_X, x));
}

export function computeForwardStopX(faction: Faction): number {
  return faction === 'player' ? BASES.HELL_RIFT.x : BASES.BUNKER.x;
}
