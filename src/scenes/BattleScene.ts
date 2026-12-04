import Phaser from 'phaser';
import {
  SCENE_KEYS,
  SPEED_MULTIPLIERS,
  type LaneIndex,
  type SpeedMultiplier,
  type UnitTier,
} from '../data/constants';
import type { EnemyId } from '../data/enemies';
import type { PlayerUnitId } from '../data/units';
import type { UpgradeId } from '../data/upgrades';
import type { BaseEntity, Faction } from '../entities/BaseEntity';
import { SpriteFactory } from '../rendering/SpriteFactory';
import { EnergySystem } from '../systems/EnergySystem';
import type { LaneCombatSystem } from '../systems/LaneCombatSystem';
import { ReelSystem, type GridEvaluation, type ReelGrid } from '../systems/ReelSystem';
import { WaveSystem } from '../systems/WaveSystem';
import { BattleModifiers } from './BattleModifiers';
import { createMatchWorld, spawnEnemyInLane, spawnPlayerUnitInLane } from './BattleSpawner';

export interface BaseHpSnapshot {
  bunkerHp: number;
  bunkerMaxHp: number;
  riftHp: number;
  riftMaxHp: number;
}
export interface WaveSnapshot {
  waveNumber: number;
  label: string;
}

export class BattleScene extends Phaser.Scene {
  private bunker!: BaseEntity;
  private hellRift!: BaseEntity;
  private combat!: LaneCombatSystem;
  private readonly energy = new EnergySystem();
  private readonly waves = new WaveSystem();
  private readonly reel = new ReelSystem();
  private readonly modifiers = new BattleModifiers();
  private speedIndex = 0;
  private nextUid = 1;

  constructor() {
    super({ key: SCENE_KEYS.BATTLE });
  }

  public create(): void {
    SpriteFactory.createBattlefield(this);
    this.initMatch();
  }

  public update(_time: number, delta: number): void {
    if (this.combat.isEnded() || this.modifiers.isPausedForDraft()) {
      return;
    }
    const simDt = Math.min(delta, 100) * this.getSpeedMultiplier();
    this.energy.update(simDt, this.modifiers.draft.getRegenBonusPerSec());

    const waveStep = this.waves.update(simDt);
    for (const spawn of waveStep.spawns) {
      this.spawnEnemy(spawn.enemyId, spawn.lane);
    }
    if (waveStep.waveChanged) {
      this.events.emit('battle:wave-changed', this.getWaveSnapshot());
    }
    if (waveStep.waveCompleted) {
      const choices = this.modifiers.queueOrOpenDraft();
      if (choices) {
        this.events.emit('battle:draft-opened', choices);
      }
    }

    this.combat.update(simDt);
    this.emitHpSnapshot();
    this.emitEnergySnapshot();
  }

  public requestReelSpin(
    lockedMask: readonly boolean[][],
    currentGrid: ReelGrid
  ): { grid: ReelGrid; evaluation: GridEvaluation } | null {
    if (this.combat.isEnded()) {
      return null;
    }
    const res = this.modifiers.requestSpin(this.energy, this.reel, lockedMask, currentGrid);
    if (res) {
      this.emitEnergySnapshot();
    }
    return res;
  }

  public resolveReelSpin(evaluation: GridEvaluation): void {
    const deferredChoices = this.modifiers.resolveSpin(
      this,
      this.combat,
      this.energy,
      evaluation,
      () => this.nextUid++
    );
    this.emitEnergySnapshot();
    this.emitOrbitalSnapshot();
    if (deferredChoices && !this.combat.isEnded()) {
      this.events.emit('battle:draft-opened', deferredChoices);
    }
  }

  public fireOrbitalStrike(): void {
    if (this.modifiers.fireOrbitalStrike(this, this.combat)) {
      this.emitOrbitalSnapshot();
      this.emitHpSnapshot();
    }
  }

  public selectDraftUpgrade(upgradeId: UpgradeId): void {
    this.modifiers.applyDraftSelection(upgradeId, this.bunker);
    this.emitHpSnapshot();
    this.events.emit('battle:draft-closed');
  }

  public spawnPlayerUnit(
    unitId: PlayerUnitId,
    lane: LaneIndex,
    tier: UnitTier = 'standard',
    xOffset = 0,
    supercharged = false
  ): void {
    if (!this.combat.isEnded()) {
      spawnPlayerUnitInLane(
        this, this.combat, this.nextUid++, unitId, lane, tier, xOffset, supercharged,
        this.modifiers.draft.getPlayerDamageMult()
      );
    }
  }

  public spawnEnemy(enemyId: EnemyId, lane: LaneIndex): void {
    if (!this.combat.isEnded()) {
      spawnEnemyInLane(this, this.combat, this.nextUid++, enemyId, lane);
    }
  }

  public debugAddEnergy(amount: number): void {
    this.energy.add(amount);
    this.emitEnergySnapshot();
  }

  public debugAddOrbitalCharge(amount: number): void {
    this.modifiers.orbital.addCharge(amount);
    this.emitOrbitalSnapshot();
  }

  public debugTriggerDraft(): void {
    if (!this.combat.isEnded()) {
      this.events.emit('battle:draft-opened', this.modifiers.forceOpenDraft());
    }
  }

  public debugToggleWavePause(): boolean {
    return this.waves.togglePause();
  }

  public debugForceRow1Mech(): void {
    this.reel.forceNextRow1('mech');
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

  public getEnergySnapshot(): { current: number; max: number } {
    return { current: this.energy.getCurrent(), max: this.energy.max };
  }

  public getOrbitalCharge(): number {
    return this.modifiers.orbital.getCharge();
  }

  public getWaveSnapshot(): WaveSnapshot {
    return {
      waveNumber: this.waves.getCurrentWaveNumber(),
      label: this.waves.getCurrentWaveLabel(),
    };
  }

  public restartBattle(): void {
    this.combat.clearAll();
    this.bunker.destroy();
    this.hellRift.destroy();
    this.energy.reset();
    this.waves.reset();
    this.reel.clearForced();
    this.modifiers.reset();
    this.initMatch();
    this.events.emit('battle:restarted');
  }

  private initMatch(): void {
    const world = createMatchWorld(
      this,
      () => {
        this.energy.onEnemyKilled();
        this.emitEnergySnapshot();
      },
      (winner: Faction) => {
        this.emitHpSnapshot();
        this.events.emit('battle:ended', winner);
      }
    );
    this.bunker = world.bunker;
    this.hellRift = world.hellRift;
    this.combat = world.combat;
    this.emitHpSnapshot();
    this.emitEnergySnapshot();
    this.emitOrbitalSnapshot();
    this.events.emit('battle:wave-changed', this.getWaveSnapshot());
  }

  private emitHpSnapshot(): void { this.events.emit('battle:hp-changed', this.getBaseSnapshot()); }
  private emitEnergySnapshot(): void { this.events.emit('battle:energy-changed', this.getEnergySnapshot()); }
  private emitOrbitalSnapshot(): void { this.events.emit('battle:orbital-changed', this.modifiers.orbital.getCharge()); }
}
