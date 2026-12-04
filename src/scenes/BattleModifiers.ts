import type Phaser from 'phaser';
import { LOCK_CONFIG } from '../data/constants';
import type { UpgradeConfig, UpgradeId } from '../data/upgrades';
import { ENERGY_CONFIG } from '../data/waves';
import type { BaseEntity } from '../entities/BaseEntity';
import { SpriteFactory } from '../rendering/SpriteFactory';
import { DraftSystem } from '../systems/DraftSystem';
import type { EnergySystem } from '../systems/EnergySystem';
import type { LaneCombatSystem } from '../systems/LaneCombatSystem';
import { OrbitalStrikeSystem } from '../systems/OrbitalStrikeSystem';
import type { GridEvaluation, ReelGrid, ReelSystem } from '../systems/ReelSystem';
import { executeApexDropPod, spawnPlayerUnitInLane } from './BattleSpawner';

export class BattleModifiers {
  public readonly orbital = new OrbitalStrikeSystem();
  public readonly draft = new DraftSystem();

  private draftActive = false;
  private pendingDraft = false;
  private spinInProgress = false;

  public isPausedForDraft(): boolean {
    return this.draftActive;
  }

  public requestSpin(
    energy: EnergySystem,
    reel: ReelSystem,
    lockedMask: readonly boolean[][],
    currentGrid: ReelGrid
  ): { grid: ReelGrid; evaluation: GridEvaluation } | null {
    if (this.draftActive) {
      return null;
    }
    const lockCount = lockedMask.flat().filter(Boolean).length;
    const cost = ENERGY_CONFIG.SPIN_COST + lockCount * LOCK_CONFIG.ENERGY_PER_LOCK;
    if (!energy.spend(cost)) {
      return null;
    }
    this.spinInProgress = true;
    const grid = reel.rollGrid(lockedMask, currentGrid, (id) => this.draft.getSymbolWeight(id));
    return { grid, evaluation: reel.evaluateGrid(grid) };
  }

  public resolveSpin(
    scene: Phaser.Scene,
    combat: LaneCombatSystem,
    energy: EnergySystem,
    evaluation: GridEvaluation,
    allocateUid: () => number
  ): UpgradeConfig[] | null {
    this.spinInProgress = false;
    if (combat.isEnded()) {
      return null;
    }
    if (evaluation.energyGain > 0) {
      energy.add(evaluation.energyGain);
    }
    if (evaluation.scrapCount > 0) {
      this.orbital.addScrapTiles(evaluation.scrapCount);
    }

    const dmgMult = this.draft.getPlayerDamageMult();
    for (const dep of evaluation.deployments) {
      const uid = allocateUid();
      if (dep.isApexDropPod) {
        executeApexDropPod(scene, combat, uid, dep.lane, dep.unitId, dep.supercharged, dmgMult);
      } else {
        spawnPlayerUnitInLane(
          scene,
          combat,
          uid,
          dep.unitId,
          dep.lane,
          dep.tier,
          dep.xOffset,
          dep.supercharged,
          dmgMult
        );
      }
    }
    return this.consumePendingDraft();
  }

  public queueOrOpenDraft(): UpgradeConfig[] | null {
    if (this.draftActive) {
      return null;
    }
    if (this.spinInProgress) {
      this.pendingDraft = true;
      return null;
    }
    this.draftActive = true;
    return this.draft.rollChoices();
  }

  public consumePendingDraft(): UpgradeConfig[] | null {
    if (!this.pendingDraft || this.draftActive) {
      return null;
    }
    this.pendingDraft = false;
    this.draftActive = true;
    return this.draft.rollChoices();
  }

  public forceOpenDraft(): UpgradeConfig[] {
    this.pendingDraft = false;
    this.draftActive = true;
    return this.draft.rollChoices();
  }

  public applyDraftSelection(upgradeId: UpgradeId, bunker: BaseEntity): void {
    const applied = this.draft.applyUpgrade(upgradeId);
    if (applied?.orbitalDamageBonus) {
      this.orbital.addBonusDamage(applied.orbitalDamageBonus);
    }
    if (applied?.bunkerReinforceHp) {
      bunker.reinforce(applied.bunkerReinforceHp);
    }
    this.draftActive = false;
  }

  public fireOrbitalStrike(scene: Phaser.Scene, combat: LaneCombatSystem): boolean {
    if (this.draftActive || combat.isEnded()) {
      return false;
    }
    const damage = this.orbital.fire();
    if (damage === null) {
      return false;
    }

    SpriteFactory.spawnOrbitalStrikeBeam(scene);
    for (const enemy of combat.enemies) {
      if (!enemy.isAlive()) {
        continue;
      }
      const dealt = enemy.takeDamage(damage);
      if (dealt > 0) {
        SpriteFactory.spawnHitFlash(scene, enemy.x, enemy.y);
        SpriteFactory.spawnFloatingDamage(scene, enemy.x, enemy.y, dealt, true);
      }
    }
    combat.pruneDead();
    return true;
  }

  public reset(): void {
    this.orbital.reset();
    this.draft.reset();
    this.draftActive = false;
    this.pendingDraft = false;
    this.spinInProgress = false;
  }
}
